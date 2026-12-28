/*
 * girih.js — the round-5 pattern engine (from round 3's Girih Engine, rebuilt).
 *
 * Persian star patterns by Hankin's "polygons in contact" method: tile the plane
 * with regular polygons, shoot two rays from every edge midpoint into the polygon
 * at a contact angle, and stop each ray where it first meets another. The angle
 * turns a plain grid (0°) into stars (60–72°), so one number morphs the pattern.
 *
 * No dependencies. Exposes window.Girih:
 *   Girih.visit()            per-visit seed {n, fa, reroll()} (?seed= pins it)
 *   Girih.params(seed)       {tiling, angle, delta, perm}
 *   Girih.polygon(...)       a regular polygon
 *   Girih.hankins(poly,a,d)  the rays for one polygon (with .ex/.ey ends)
 *   Girih.build(...)         polygons + segments for a W×H area
 *   Girih.mount(canvas,opt)  a live canvas: bloom, cursor glow, click ripple,
 *                            scroll/angle morph, accent recolour, tile mode
 *   Girih.fa(n)              Persian digits
 */
(function (root) {
  'use strict';

  var DEG = Math.PI / 180;
  var FA = '۰۱۲۳۴۵۶۷۸۹';

  function fa(n) {
    return String(n).replace(/[0-9]/g, function (d) { return FA[+d]; });
  }

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- per-visit seed ---------- */
  var KEY = 'r5:visit-seed';
  function readSeed() {
    var q = new URLSearchParams(location.search).get('seed');
    if (q && /^\d+$/.test(q)) return parseInt(q, 10) % 10000;
    var s = null;
    try { s = sessionStorage.getItem(KEY); } catch (e) { /* file:// or private mode */ }
    if (s && /^\d+$/.test(s)) return parseInt(s, 10);
    var n = 1 + Math.floor(Math.random() * 9999);
    try { sessionStorage.setItem(KEY, String(n)); } catch (e) { /* ignore */ }
    return n;
  }
  var visitSeed = null;
  function visit() {
    if (visitSeed == null) visitSeed = readSeed();
    return {
      n: visitSeed,
      fa: fa(visitSeed),
      reroll: function () {
        var n = 1 + Math.floor(Math.random() * 9999);
        try { sessionStorage.setItem(KEY, String(n)); } catch (e) { /* ignore */ }
        var u = new URL(location.href);
        if (u.searchParams.has('seed')) { u.searchParams.set('seed', String(n)); location.href = u.toString(); return; }
        visitSeed = n;
        root.dispatchEvent(new CustomEvent('girih:seed', { detail: { n: n } }));
      }
    };
  }

  var TILINGS = ['4.8.8', '4.6.12', '6.6.6', '4.4', '4.8.8', '4.6.12'];
  var ANGLES = { '4.8.8': [58, 70], '4.6.12': [56, 68], '6.6.6': [52, 66], '4.4': [54, 68] };

  function params(seed) {
    var r = rng(seed * 7919 + 17);
    var tiling = TILINGS[Math.floor(r() * TILINGS.length)];
    var lim = ANGLES[tiling];
    var angle = lim[0] + r() * (lim[1] - lim[0]);
    var delta = r() < 0.45 ? 0 : 0.08 + r() * 0.22;
    var perm = [0, 1, 2, 3];
    for (var i = 3; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
    return { tiling: tiling, angle: Math.round(angle * 10) / 10, delta: Math.round(delta * 100) / 100, perm: perm };
  }

  /* ---------- geometry ---------- */
  function polygon(cx, cy, n, side, startDeg, role) {
    var R = side / (2 * Math.sin(Math.PI / n));
    var pts = [];
    for (var k = 0; k < n; k++) {
      var a = (startDeg + k * 360 / n) * DEG;
      pts.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]);
    }
    return { n: n, role: role || 0, c: [cx, cy], pts: pts, R: R };
  }

  function tiling(name, W, H, s) {
    var out = [], i, j, nx, ny;
    if (name === '4.8.8') {
      var a = s * (1 + Math.SQRT2);
      nx = Math.ceil(W / a) + 1; ny = Math.ceil(H / a) + 1;
      for (i = -1; i <= nx; i++) for (j = -1; j <= ny; j++) {
        out.push(polygon(i * a, j * a, 8, s, 22.5, 0));
        out.push(polygon(i * a + a / 2, j * a + a / 2, 4, s, 0, 1));
      }
    } else if (name === '6.6.6') {
      var dx = 1.5 * s, dy = Math.sqrt(3) * s;
      nx = Math.ceil(W / dx) + 1; ny = Math.ceil(H / dy) + 1;
      for (i = -1; i <= nx; i++) for (j = -1; j <= ny; j++) {
        out.push(polygon(i * dx, j * dy + ((i & 1) ? dy / 2 : 0), 6, s, 0, (i + j) & 1 ? 0 : 2));
      }
    } else if (name === '4.6.12') {
      var r12 = s / (2 * Math.tan(Math.PI / 12));
      var d = 2 * r12 + s, h = d * Math.sqrt(3) / 2, k3 = d / Math.sqrt(3);
      nx = Math.ceil(W / d) + 1; ny = Math.ceil(H / h) + 1;
      for (j = -1; j <= ny; j++) {
        var off = (j & 1) ? d / 2 : 0;
        for (i = -1; i <= nx; i++) {
          var px = i * d + off, py = j * h;
          out.push(polygon(px, py, 12, s, 15, 0));
          [0, 60, 120].forEach(function (t) {
            out.push(polygon(px + d / 2 * Math.cos(t * DEG), py + d / 2 * Math.sin(t * DEG), 4, s, t + 45, 1));
          });
          [30, 90].forEach(function (t) {
            out.push(polygon(px + k3 * Math.cos(t * DEG), py + k3 * Math.sin(t * DEG), 6, s, t + 30, 2));
          });
        }
      }
    } else { /* 4.4 */
      nx = Math.ceil(W / s) + 1; ny = Math.ceil(H / s) + 1;
      for (i = -1; i <= nx; i++) for (j = -1; j <= ny; j++) {
        out.push(polygon(i * s + s / 2, j * s + s / 2, 4, s, 45, (i + j) & 1 ? 1 : 0));
      }
    }
    return out;
  }

  function hankins(poly, angleDeg, delta) {
    var P = poly.pts, n = P.length, th = angleDeg * DEG, hs = [];
    var cx = poly.c[0], cy = poly.c[1];
    var c = Math.cos(th), s = Math.sin(th);
    for (var i = 0; i < n; i++) {
      var a = P[i], b = P[(i + 1) % n];
      var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      var ex = b[0] - a[0], ey = b[1] - a[1], L = Math.hypot(ex, ey);
      ex /= L; ey /= L;
      var nx = -ey, ny = ex;
      if ((cx - mx) * nx + (cy - my) * ny < 0) { nx = -nx; ny = -ny; }
      var dl = (delta || 0) * L / 2;
      // ray leaning back toward vertex a (starts nudged toward b), and the mirror one
      hs.push({ x: mx + ex * dl, y: my + ey * dl, dx: -ex * c + nx * s, dy: -ey * c + ny * s, edge: i, side: 0 });
      hs.push({ x: mx - ex * dl, y: my - ey * dl, dx: ex * c + nx * s, dy: ey * c + ny * s, edge: i, side: 1 });
    }
    var lim = poly.R * 2.2;
    for (var p = 0; p < hs.length; p++) {
      var h = hs[p], best = Infinity, bx = h.x, by = h.y;
      for (var q = 0; q < hs.length; q++) {
        var g = hs[q];
        if (g.edge === h.edge) continue;
        var den = h.dx * g.dy - h.dy * g.dx;
        if (Math.abs(den) < 1e-9) continue;
        var qx = g.x - h.x, qy = g.y - h.y;
        var t = (qx * g.dy - qy * g.dx) / den;
        var u = (qx * h.dy - qy * h.dx) / den;
        if (t > 1e-6 && u > 1e-6 && t < lim && u < lim) {
          var sum = t + u;
          if (sum < best) { best = sum; bx = h.x + h.dx * t; by = h.y + h.dy * t; }
        }
      }
      h.ex = bx; h.ey = by;
    }
    return hs;
  }

  /* the "star" inside a polygon: midpoint → ray end → next midpoint … */
  function starOf(hs) {
    var pts = [], n = hs.length / 2;
    for (var i = 0; i < n; i++) {
      var h1 = hs[i * 2 + 1];
      pts.push([h1.x, h1.y], [h1.ex, h1.ey]);
    }
    return pts;
  }

  function build(name, W, H, s, angle, delta) {
    var polys = tiling(name, W, H, s);
    var keep = [], segs = [], mids = [];
    var pad = s * 3;
    for (var i = 0; i < polys.length; i++) {
      var p = polys[i];
      if (p.c[0] < -pad || p.c[1] < -pad || p.c[0] > W + pad || p.c[1] > H + pad) continue;
      p.hs = hankins(p, angle, delta);
      p.star = starOf(p.hs);
      keep.push(p);
      for (var k = 0; k < p.hs.length; k++) {
        var h = p.hs[k];
        segs.push(h.x, h.y, h.ex, h.ey);
        mids.push((h.x + h.ex) / 2, (h.y + h.ey) / 2);
      }
    }
    return { polys: keep, segs: new Float32Array(segs), mids: new Float32Array(mids) };
  }

  function path(ctx, pts) {
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }

  function segPath(ctx, segs) {
    ctx.beginPath();
    for (var i = 0; i < segs.length; i += 4) { ctx.moveTo(segs[i], segs[i + 1]); ctx.lineTo(segs[i + 2], segs[i + 3]); }
  }

  /* ---------- colours (CSS custom properties on the canvas) ---------- */
  function cssVar(el, name, fallback) {
    var v = getComputedStyle(el).getPropertyValue(name).trim();
    return v || fallback;
  }
  function readColors(el) {
    return {
      ground: cssVar(el, '--g-ground', 'transparent'),
      line: cssVar(el, '--g-line', 'rgba(216,169,59,.38)'),
      glow: cssVar(el, '--g-glow', '#f4c95d'),
      strap: cssVar(el, '--g-strap', '#f5ecd7'),
      edge: cssVar(el, '--g-strap-edge', '#10162e'),
      tiles: [
        cssVar(el, '--tile-1', '#1d3fa6'),
        cssVar(el, '--tile-2', '#1fa8a0'),
        cssVar(el, '--tile-3', '#f2a516'),
        cssVar(el, '--tile-4', '#c8243a')
      ]
    };
  }

  /* paint polygons in "tile" (Kashi glaze) or "line" (Girih glow) style */
  function paint(ctx, geo, W, H, col, style) {
    ctx.clearRect(0, 0, W, H);
    if (col.ground && col.ground !== 'transparent') { ctx.fillStyle = col.ground; ctx.fillRect(0, 0, W, H); }
    var perm = style.perm || [0, 1, 2, 3];
    if (style.mode === 'tile') {
      for (var i = 0; i < geo.polys.length; i++) {
        var p = geo.polys[i];
        ctx.beginPath(); path(ctx, p.pts);
        ctx.fillStyle = col.tiles[perm[p.role % 4]];
        ctx.fill();
        ctx.beginPath(); path(ctx, p.star);
        ctx.fillStyle = col.tiles[perm[(p.role + 2) % 4]];
        ctx.fill();
      }
      var sw = style.strap || 3.2;
      segPath(ctx, geo.segs);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = col.edge; ctx.lineWidth = sw + 2.4; ctx.stroke();
      ctx.strokeStyle = col.strap; ctx.lineWidth = sw; ctx.stroke();
    } else {
      segPath(ctx, geo.segs);
      ctx.lineCap = 'round';
      ctx.strokeStyle = style.accent || col.line;
      ctx.globalAlpha = style.accent ? 0.55 : 1;
      ctx.lineWidth = style.width || 1.15;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  /* ---------- live canvas ---------- */
  function mount(canvas, o) {
    var opt = Object.assign({
      mode: 'line', scale: 44, interactive: true, bloom: true, glowRadius: 190,
      scrollMorph: 0, strap: 3.2, width: 1.15, track: null
    }, o || {});
    var seed = opt.seed != null ? opt.seed : visit().n;
    var prm = params(seed);
    var name = opt.tiling || prm.tiling;
    var baseAngle = opt.angle != null ? opt.angle : prm.angle;
    var angle = baseAngle;
    var delta = opt.delta != null ? opt.delta : prm.delta;
    var ctx = canvas.getContext('2d');
    var reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var W = 0, H = 0, dpr = 1, geo = null, col = null;
    var layer = document.createElement('canvas'), lctx = layer.getContext('2d');
    var prev = document.createElement('canvas'), pctx = prev.getContext('2d'), fadeT0 = 0;
    var mouse = { x: -1e5, y: -1e5, on: false };
    var ripples = [];
    var bloomT0 = opt.bloom && !reduce ? -1 : 0;
    var accent = null, raf = 0, visible = true, needLayer = true;

    function resize() {
      var r = canvas.getBoundingClientRect();
      var w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
      dpr = Math.min(root.devicePixelRatio || 1, 2);
      if (w === W && h === H && canvas.width === Math.round(w * dpr)) return;
      W = w; H = h;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      rebuild();
    }
    function rebuild() {
      geo = build(name, W, H, opt.scale, angle, delta);
      needLayer = true;
      kick();
    }
    function paintLayer() {
      col = readColors(canvas);
      [layer, prev].forEach(function (c) {
        if (c.width !== canvas.width || c.height !== canvas.height) { c.width = canvas.width; c.height = canvas.height; }
      });
      lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paint(lctx, geo, W, H, col, { mode: opt.mode, perm: prm.perm, strap: opt.strap, width: opt.width, accent: accent });
      needLayer = false;
    }

    function frame(now) {
      raf = 0;
      if (!geo) return;
      if (needLayer) paintLayer();
      if (bloomT0 === -1) bloomT0 = now;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      var busy = false;
      var bloomR = Infinity;
      if (bloomT0 > 0) {
        var bt = (now - bloomT0) / 1600;
        if (bt < 1) {
          var e = 1 - Math.pow(1 - bt, 3);
          bloomR = e * Math.hypot(W, H) * 0.62;
          busy = true;
        } else bloomT0 = 0;
      }
      if (bloomR < Infinity) {
        ctx.save();
        ctx.beginPath(); ctx.arc(W / 2 * dpr, H / 2 * dpr, bloomR * dpr, 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(layer, 0, 0);
        ctx.restore();
      } else {
        ctx.drawImage(layer, 0, 0);
      }
      if (fadeT0) {
        var ft = (now - fadeT0) / 420;
        if (ft < 1) { ctx.globalAlpha = 1 - ft; ctx.drawImage(prev, 0, 0); ctx.globalAlpha = 1; busy = true; } else fadeT0 = 0;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // glow: bloom front, cursor, ripples
      var segs = geo.segs, mids = geo.mids, R = opt.glowRadius;
      var buckets = [[], [], [], []];
      var glowC = accent || col.glow;
      var live = ripples.filter(function (r) { return now - r.t0 < 1500; });
      ripples = live;
      if (live.length) busy = true;
      var front = bloomR < Infinity;
      if (mouse.on || live.length || front) {
        for (var i = 0, m = 0; i < segs.length; i += 4, m += 2) {
          var x = mids[m], y = mids[m + 1], a = 0, d;
          if (mouse.on) {
            d = Math.hypot(x - mouse.x, y - mouse.y);
            if (d < R) a = Math.pow(1 - d / R, 1.6);
          }
          for (var k = 0; k < live.length; k++) {
            var rp = live[k], age = (now - rp.t0) / 1500, rr = age * Math.max(W, H) * 0.9;
            d = Math.abs(Math.hypot(x - rp.x, y - rp.y) - rr);
            if (d < 34) a = Math.max(a, (1 - d / 34) * (1 - age));
          }
          if (front) {
            d = Math.abs(Math.hypot(x - W / 2, y - H / 2) - bloomR);
            if (d < 40) a = Math.max(a, 1 - d / 40);
          }
          if (a > 0.04) buckets[Math.min(3, Math.floor(a * 4))].push(i);
        }
      }
      ctx.lineCap = 'round';
      ctx.strokeStyle = glowC;
      var prevOp = ctx.globalCompositeOperation;
      if (opt.mode === 'line') ctx.globalCompositeOperation = 'lighter';
      for (var b = 0; b < 4; b++) {
        if (!buckets[b].length) continue;
        ctx.globalAlpha = (b + 1) / 4;
        ctx.lineWidth = opt.mode === 'tile' ? opt.strap * 0.9 : 1.6 + b * 0.5;
        ctx.beginPath();
        for (var q = 0; q < buckets[b].length; q++) {
          var s = buckets[b][q];
          ctx.moveTo(segs[s], segs[s + 1]); ctx.lineTo(segs[s + 2], segs[s + 3]);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = prevOp;
      if (busy && visible) kick();
    }
    function kick() { if (!raf) raf = root.requestAnimationFrame(frame); }

    function local(ev) {
      var r = canvas.getBoundingClientRect();
      return { x: ev.clientX - r.left, y: ev.clientY - r.top, inside: ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom };
    }
    var target = opt.track || canvas;
    function onMove(ev) {
      if (ev.pointerType === 'touch') return;
      var p = local(ev);
      mouse.x = p.x; mouse.y = p.y; mouse.on = p.inside;
      kick();
    }
    function onLeave() { mouse.on = false; kick(); }
    function onDown(ev) {
      var p = local(ev);
      if (!p.inside || reduce) return;
      ripple(p.x, p.y);
    }
    function ripple(x, y) {
      ripples.push({ x: x, y: y, t0: performance.now() });
      kick();
    }
    if (opt.interactive) {
      target.addEventListener('pointermove', onMove, { passive: true });
      target.addEventListener('pointerleave', onLeave, { passive: true });
      target.addEventListener('pointerdown', onDown, { passive: true });
    }

    var ro = root.ResizeObserver ? new ResizeObserver(function () { resize(); }) : null;
    if (ro) ro.observe(canvas); else root.addEventListener('resize', resize);
    var io = root.IntersectionObserver ? new IntersectionObserver(function (es) {
      visible = es[es.length - 1].isIntersecting; if (visible) kick();
    }) : null;
    if (io) io.observe(canvas);

    function onScroll() {
      if (!opt.scrollMorph) return;
      var max = Math.max(1, document.documentElement.scrollHeight - root.innerHeight);
      setAngle(baseAngle + (root.scrollY / max) * opt.scrollMorph);
    }
    if (opt.scrollMorph && !reduce) root.addEventListener('scroll', onScroll, { passive: true });

    var pending = null;
    function setAngle(a) {
      if (Math.abs(a - angle) < 0.15) return;
      pending = a;
      root.requestAnimationFrame(function () {
        if (pending == null) return;
        angle = pending; pending = null;
        if (W) rebuild();
      });
    }
    function setAccent(c) {
      if (c === accent) return;
      if (geo && !needLayer) { pctx.setTransform(1, 0, 0, 1, 0, 0); pctx.clearRect(0, 0, prev.width, prev.height); pctx.drawImage(layer, 0, 0); fadeT0 = performance.now(); }
      accent = c || null;
      needLayer = true;
      kick();
    }
    function reseed(n) {
      prm = params(n);
      if (!opt.tiling) name = prm.tiling;
      if (opt.angle == null) { baseAngle = prm.angle; angle = baseAngle; }
      if (opt.delta == null) delta = prm.delta;
      bloomT0 = reduce ? 0 : -1;
      if (W) rebuild();
    }
    function onSeed(e) { if (opt.seed == null) reseed(e.detail.n); }
    root.addEventListener('girih:seed', onSeed);
    function onTheme() { needLayer = true; kick(); }
    root.addEventListener('r5:theme', onTheme);

    resize();
    return {
      get angle() { return angle; },
      get params() { return { tiling: name, angle: angle, delta: delta, seed: seed }; },
      setAngle: setAngle,
      accent: setAccent,
      ripple: ripple,
      repaint: onTheme,
      reseed: reseed,
      destroy: function () {
        if (ro) ro.disconnect(); if (io) io.disconnect();
        root.removeEventListener('girih:seed', onSeed);
        root.removeEventListener('r5:theme', onTheme);
        root.removeEventListener('scroll', onScroll);
        target.removeEventListener('pointermove', onMove);
        target.removeEventListener('pointerleave', onLeave);
        target.removeEventListener('pointerdown', onDown);
      }
    };
  }

  root.Girih = {
    fa: fa, rng: rng, visit: visit, params: params, polygon: polygon, tiling: tiling,
    hankins: hankins, starOf: starOf, build: build, paint: paint, readColors: readColors,
    path: path, segPath: segPath, mount: mount
  };
})(window);
