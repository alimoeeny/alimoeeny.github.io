/* girih.js · round 6
   A small, dependency-free girih (Islamic star pattern) engine for canvas,
   using Hankin's "polygons in contact" method on two tilings:
     '488' : octagons + squares  -> eight-point stars (khatam)
     'hex' : hexagons            -> six-point stars
   The contact angle is bent locally by the pointer (Ali's #2, #7, #10),
   rippled by clicks, and breathes slowly while visible. One seed per visit
   (?seed=1234 to pin it), shared by every canvas on the page.

   Girih.mount(canvas, options) -> { redraw, set, destroy }
*/
(function () {
  'use strict';

  var DEG = Math.PI / 180;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- seed (one per visit) ---------- */
  function readSeed() {
    var q = new URLSearchParams(location.search).get('seed');
    if (q && /^\d+$/.test(q)) return parseInt(q, 10) % 10000;
    try {
      var s = sessionStorage.getItem('r6-seed');
      if (s) return parseInt(s, 10);
      s = String(1 + Math.floor(Math.random() * 9999));
      sessionStorage.setItem('r6-seed', s);
      return parseInt(s, 10);
    } catch (e) { return 1 + Math.floor(Math.random() * 9999); }
  }

  function rng(seed) {
    var s = (seed * 2654435761) >>> 0 || 1;
    return function () {
      s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }

  function styleFor(seed) {
    var r = rng(seed);
    return {
      tiling: r() < 0.7 ? '488' : 'hex',
      theta: 58 + r() * 14,           // contact angle, degrees
      rotate: [0, 0, 22.5, 45][Math.floor(r() * 4)],
      scale: 0.9 + r() * 0.3
    };
  }

  /* ---------- tilings ---------- */
  function regular(cx, cy, R, n, a0) {
    var v = [];
    for (var k = 0; k < n; k++) {
      var t = a0 + k * 2 * Math.PI / n;
      v.push([cx + R * Math.cos(t), cy + R * Math.sin(t)]);
    }
    return v;
  }

  function tiling488(a, W, H) {
    var P = a * (1 + Math.SQRT2);
    var R8 = a / (2 * Math.sin(Math.PI / 8));
    var R4 = a / Math.SQRT2;
    var out = [];
    var ni = Math.ceil(W / P) + 1, nj = Math.ceil(H / P) + 1;
    for (var i = -1; i <= ni; i++) {
      for (var j = -1; j <= nj; j++) {
        out.push({ c: [i * P, j * P], n: 8, v: regular(i * P, j * P, R8, 8, 22.5 * DEG) });
        out.push({ c: [(i + .5) * P, (j + .5) * P], n: 4, v: regular((i + .5) * P, (j + .5) * P, R4, 4, 0) });
      }
    }
    return out;
  }

  function tilingHex(a, W, H) {
    var dx = a * Math.sqrt(3), dy = 1.5 * a;
    var out = [];
    var ni = Math.ceil(W / dx) + 1, nj = Math.ceil(H / dy) + 1;
    for (var j = -1; j <= nj; j++) {
      for (var i = -1; i <= ni; i++) {
        var cx = dx * (i + ((j & 1) ? .5 : 0)), cy = dy * j;
        out.push({ c: [cx, cy], n: 6, v: regular(cx, cy, a, 6, -90 * DEG) });
      }
    }
    return out;
  }

  /* ---------- Hankin construction for one polygon ---------- */
  function hankin(poly, theta) {
    var v = poly.v, n = v.length, c = poly.c;
    var mids = [], r0 = [], r1 = [];
    var ct = Math.cos(theta), st = Math.sin(theta);
    for (var i = 0; i < n; i++) {
      var a = v[i], b = v[(i + 1) % n];
      var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      dx /= L; dy /= L;
      var nx = -dy, ny = dx;                                   // a normal…
      if ((c[0] - mx) * nx + (c[1] - my) * ny < 0) { nx = -nx; ny = -ny; }   // …pointing inward
      mids.push([mx, my]);
      r1.push([dx * ct + nx * st, dy * ct + ny * st]);         // leans towards b
      r0.push([-dx * ct + nx * st, -dy * ct + ny * st]);       // leans towards a
    }
    var pts = [];
    for (var k = 0; k < n; k++) {
      var m1 = mids[k], d1 = r1[k], m2 = mids[(k + 1) % n], d2 = r0[(k + 1) % n];
      var den = d1[0] * d2[1] - d1[1] * d2[0];
      var t = den === 0 ? 0 : ((m2[0] - m1[0]) * d2[1] - (m2[1] - m1[1]) * d2[0]) / den;
      pts.push(m1, [m1[0] + d1[0] * t, m1[1] + d1[1] * t]);
    }
    return pts;   // m0, x0, m1, x1, … : the star outline
  }

  /* ---------- shared pointer ---------- */
  var pointer = { x: -1e4, y: -1e4, active: false, t: 0 };
  var ripples = [];
  var mounts = [];
  window.addEventListener('pointermove', function (e) {
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; pointer.t = performance.now();
    wakeAll();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', function () { pointer.active = false; wakeAll(); });
  window.addEventListener('blur', function () { pointer.active = false; wakeAll(); });

  function wakeAll() { for (var i = 0; i < mounts.length; i++) mounts[i].wake(); }

  /* ---------- mount ---------- */
  var DEFAULTS = {
    size: 34,                 // edge length in CSS px
    line: 'rgba(217,196,139,.85)',
    lineWidth: 1.25,
    band: 0,                  // >0 draws strapwork: a wide line with a ground-coloured core
    bg: '#0a1430',
    fill8: 'rgba(29,58,134,.55)',
    fill4: 'rgba(16,31,71,.9)',
    fill6: 'rgba(29,58,134,.45)',
    glow: '#35c2c1',
    reach: 220,               // pointer influence radius, CSS px
    bend: 16,                 // degrees the pointer bends the contact angle
    breathe: true,
    interactive: true,
    clear: true
  };

  function mount(canvas, options) {
    var o = {}, k;
    for (k in DEFAULTS) o[k] = DEFAULTS[k];
    for (k in (options || {})) o[k] = options[k];
    var style = styleFor(Girih.seed);
    var tiling = o.tiling || style.tiling;
    var baseTheta = (o.theta || style.theta) * DEG;
    var rotate = (o.rotate != null ? o.rotate : style.rotate) * DEG;
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, dpr = 1, polys = [], visible = true, raf = 0, born = performance.now();
    var hover = { x: -1e4, y: -1e4 };

    function build() {
      var r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      var a = o.size * (o.scale || style.scale);
      var span = Math.hypot(W, H);           // cover the canvas at any rotation
      var raw = tiling === 'hex' ? tilingHex(a, span * 1.2, span * 1.2) : tiling488(a, span * 1.2, span * 1.2);
      var cx = W / 2, cy = H / 2, cos = Math.cos(rotate), sin = Math.sin(rotate), off = span * .6;
      polys = [];
      for (var i = 0; i < raw.length; i++) {
        var p = raw[i], tr = function (q) {
          var x = q[0] - off, y = q[1] - off;
          return [cx + x * cos - y * sin, cy + x * sin + y * cos];
        };
        var c = tr(p.c);
        if (c[0] < -a * 3 || c[1] < -a * 3 || c[0] > W + a * 3 || c[1] > H + a * 3) continue;
        polys.push({ c: c, n: p.n, v: p.v.map(tr) });
      }
    }

    function influence(c, now, rect) {
      var f = 0;
      var dx = c[0] - hover.x, dy = c[1] - hover.y;
      if (o.interactive) f = Math.exp(-(dx * dx + dy * dy) / (o.reach * o.reach));
      var rip = 0;
      for (var i = 0; i < ripples.length; i++) {
        var R = ripples[i], age = (now - R.t) / 1000;
        var rx = R.x - rect.left, ry = R.y - rect.top;
        var d = Math.hypot(c[0] - rx, c[1] - ry), front = age * 520;
        rip += Math.exp(-Math.pow((d - front) / 60, 2)) * Math.max(0, 1 - age / 1.6);
      }
      return { f: f, rip: rip };
    }

    function draw(now) {
      var r = canvas.getBoundingClientRect();
      // ease the local pointer towards the real one
      var tx = pointer.active ? pointer.x - r.left : -1e4, ty = pointer.active ? pointer.y - r.top : -1e4;
      if (hover.x < -1e3 || tx < -1e3 || reduced) { hover.x = tx; hover.y = ty; }
      else { hover.x += (tx - hover.x) * .18; hover.y += (ty - hover.y) * .18; }

      var t = (now - born) / 1000;
      var bloom = reduced ? 1 : Math.min(1, t / 1.4);
      bloom = 1 - Math.pow(1 - bloom, 3);
      var breath = (o.breathe && !reduced) ? Math.sin(t * .6) * 2.2 * DEG : 0;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (o.clear) { ctx.fillStyle = o.bg; ctx.fillRect(0, 0, W, H); }

      var base = new Path2D(), hot = new Path2D(), fills = { 8: new Path2D(), 4: new Path2D(), 6: new Path2D() }, glowFill = new Path2D();
      for (var i = 0; i < polys.length; i++) {
        var p = polys[i];
        var inf = influence(p.c, now, r);
        var th = (20 * DEG) + (baseTheta + breath - 20 * DEG) * bloom + (inf.f * o.bend + inf.rip * 10) * DEG;
        th = Math.max(25 * DEG, Math.min(84 * DEG, th));
        var pts = hankin(p, th);
        var path = (inf.f > .35 || inf.rip > .3) ? hot : base;
        var star = new Path2D();
        star.moveTo(pts[0][0], pts[0][1]);
        for (var j = 1; j < pts.length; j++) star.lineTo(pts[j][0], pts[j][1]);
        star.closePath();
        path.addPath(star);
        if (inf.f > .5) glowFill.addPath(star); else if (fills[p.n]) fills[p.n].addPath(star);
      }
      if (o.fill8) { ctx.fillStyle = o.fill8; ctx.fill(fills[8]); }
      if (o.fill4) { ctx.fillStyle = o.fill4; ctx.fill(fills[4]); }
      if (o.fill6) { ctx.fillStyle = o.fill6; ctx.fill(fills[6]); }
      ctx.globalAlpha = .5; ctx.fillStyle = o.glow; ctx.fill(glowFill); ctx.globalAlpha = 1;

      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      if (o.band > 0) {
        ctx.strokeStyle = o.line; ctx.lineWidth = o.band; ctx.stroke(base);
        ctx.strokeStyle = o.glow; ctx.stroke(hot);
        ctx.strokeStyle = o.bg; ctx.lineWidth = Math.max(1, o.band - 2 * o.lineWidth); ctx.stroke(base); ctx.stroke(hot);
      } else {
        ctx.strokeStyle = o.line; ctx.lineWidth = o.lineWidth; ctx.stroke(base);
        ctx.strokeStyle = o.glow; ctx.lineWidth = o.lineWidth + .75; ctx.stroke(hot);
      }

      // keep animating while blooming, breathing on screen, easing or rippling
      var easing = pointer.active && Math.hypot(tx - hover.x, ty - hover.y) > .5;
      var rippling = ripples.length > 0;
      var live = visible && !document.hidden && (bloom < 1 || easing || rippling || (o.breathe && !reduced));
      raf = live ? requestAnimationFrame(draw) : 0;
    }

    function wake() { if (!raf && visible) raf = requestAnimationFrame(draw); }

    var ro = new ResizeObserver(function () { build(); wake(); });
    ro.observe(canvas);
    var io = new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) wake(); });
    io.observe(canvas);
    document.addEventListener('visibilitychange', wake);

    if (o.interactive) {
      (canvas.closest('[data-girih-host]') || canvas.parentElement).addEventListener('click', function (e) {
        if (document.documentElement.classList.contains('review-pick')) return;
        if (!reduced) { ripples.push({ x: e.clientX, y: e.clientY, t: performance.now() }); wakeAll(); }
      });
    }

    build();
    var api = {
      wake: wake,
      redraw: function () { build(); wake(); },
      set: function (opts) { for (var q in opts) o[q] = opts[q]; build(); wake(); },
      reseed: function () {
        style = styleFor(Girih.seed);
        tiling = (options && options.tiling) || style.tiling;
        baseTheta = ((options && options.theta) || style.theta) * DEG;
        rotate = ((options && options.rotate != null) ? options.rotate : style.rotate) * DEG;
        born = performance.now(); build(); wake();
      },
      destroy: function () { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); mounts.splice(mounts.indexOf(api), 1); }
    };
    mounts.push(api);
    wake();
    return api;
  }

  // prune finished ripples
  setInterval(function () {
    var now = performance.now();
    ripples = ripples.filter(function (r) { return now - r.t < 1800; });
  }, 500);

  var Girih = {
    seed: readSeed(),
    mount: mount,
    hankin: hankin,
    tiling488: tiling488,
    tilingHex: tilingHex,
    styleFor: styleFor,
    reseed: function (n) {
      Girih.seed = n || (1 + Math.floor(Math.random() * 9999));
      try { sessionStorage.setItem('r6-seed', String(Girih.seed)); } catch (e) {}
      mounts.forEach(function (m) { m.reseed(); });
      document.dispatchEvent(new CustomEvent('girih:seed', { detail: Girih.seed }));
    }
  };
  window.Girih = Girih;
})();
