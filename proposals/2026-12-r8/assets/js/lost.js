/* lost.js — 404: a glazed field with one tile missing. Click the gap to set it. */
(function () {
  'use strict';
  var G = window.Girih, reduce = window.R5 && R5.reduce;
  var main = document.querySelector('.lost');
  var cv = document.querySelector('.lost-girih');
  var ctx = cv.getContext('2d');
  var prm = G.params(G.visit().n);
  var W = 0, H = 0, dpr = 1, geo = null, hole = null, rest = null, set = false, setT = 0, hover = false, raf = 0;

  function inside(pt, poly) {
    var x = pt[0], y = pt[1], c = false, P = poly.pts;
    for (var i = 0, j = P.length - 1; i < P.length; j = i++) {
      if (((P[i][1] > y) !== (P[j][1] > y)) && (x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0])) c = !c;
    }
    return c;
  }
  function segsOf(polys) {
    var s = [];
    polys.forEach(function (p) { p.hs.forEach(function (h) { s.push(h.x, h.y, h.ex, h.ey); }); });
    return new Float32Array(s);
  }
  function layout() {
    var r = cv.getBoundingClientRect();
    W = Math.round(r.width); H = Math.round(r.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var scale = W < 700 ? 30 : 44;
    geo = G.build(prm.tiling, W, H, scale, prm.angle, prm.delta);
    var target = W < 700 ? [W * 0.5, H * 0.26] : [W * 0.7, H * 0.4];
    var best = null, bd = Infinity;
    geo.polys.forEach(function (p) {
      if (p.role !== 0) return;
      var d = Math.hypot(p.c[0] - target[0], p.c[1] - target[1]);
      if (d < bd) { bd = d; best = p; }
    });
    hole = best;
    rest = { polys: geo.polys.filter(function (p) { return p !== hole; }) };
    rest.segs = segsOf(rest.polys);
    draw(performance.now());
  }
  function draw(now) {
    raf = 0;
    var col = G.readColors(cv);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    G.paint(ctx, rest, W, H, col, { mode: 'tile', perm: prm.perm, strap: 3.2 });
    var busy = false;
    if (!set) {
      // the gap: ink, a dashed outline that breathes
      ctx.beginPath(); G.path(ctx, hole.pts); ctx.fillStyle = col.edge; ctx.fill();
      ctx.save();
      ctx.setLineDash([7, 7]); ctx.lineDashOffset = reduce ? 0 : -now / 60;
      ctx.strokeStyle = col.glow; ctx.lineWidth = hover ? 4 : 2.5;
      ctx.globalAlpha = reduce ? 1 : 0.55 + 0.45 * Math.sin(now / 420);
      ctx.beginPath(); G.path(ctx, hole.pts); ctx.stroke();
      ctx.restore();
      busy = !reduce;
    } else {
      var t = reduce ? 1 : Math.min(1, (now - setT) / 700);
      var e = 1 - Math.pow(1 - t, 3), sc = 1.6 - 0.6 * e;
      ctx.save();
      ctx.translate(hole.c[0], hole.c[1]); ctx.scale(sc, sc); ctx.rotate((1 - e) * 0.8); ctx.translate(-hole.c[0], -hole.c[1]);
      ctx.globalAlpha = e;
      G.paint(ctx, { polys: [hole], segs: segsOf([hole]) }, 0, 0, { ground: 'transparent', tiles: col.tiles, strap: col.strap, edge: col.edge, line: col.line, glow: col.glow }, { mode: 'tile', perm: prm.perm, strap: 3.2 });
      ctx.restore();
      // a ring of light spreads from the set tile
      if (!reduce) {
        var rt = (now - setT) / 1800;
        if (rt < 1) {
          var rr = rt * Math.hypot(W, H);
          ctx.save();
          ctx.strokeStyle = col.glow; ctx.lineCap = 'round'; ctx.lineWidth = 3; ctx.globalAlpha = 1 - rt;
          ctx.beginPath();
          for (var i = 0; i < rest.segs.length; i += 4) {
            var mx = (rest.segs[i] + rest.segs[i + 2]) / 2, my = (rest.segs[i + 1] + rest.segs[i + 3]) / 2;
            if (Math.abs(Math.hypot(mx - hole.c[0], my - hole.c[1]) - rr) < 40) { ctx.moveTo(rest.segs[i], rest.segs[i + 1]); ctx.lineTo(rest.segs[i + 2], rest.segs[i + 3]); }
          }
          ctx.stroke(); ctx.restore();
          busy = true;
        }
      }
      if (t < 1) busy = true;
    }
    if (busy) raf = requestAnimationFrame(draw);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(draw); }
  function local(ev) { var r = cv.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; }
  cv.addEventListener('pointermove', function (ev) {
    var h = !set && hole && inside(local(ev), hole);
    if (h !== hover) { hover = h; cv.style.cursor = h ? 'pointer' : 'default'; kick(); }
  });
  cv.addEventListener('click', function (ev) {
    if (set || !hole || !inside(local(ev), hole)) return;
    set = true; setT = performance.now(); hover = false; cv.style.cursor = 'default';
    main.classList.add('set');
    document.querySelector('[data-lost-title]').textContent = 'Set. The pattern is whole.';
    document.querySelector('[data-lost-text]').textContent = 'The page is still missing, though. Try the arcade.';
    kick();
  });
  window.addEventListener('r5:theme', kick);
  window.addEventListener('girih:seed', function (e) { prm = G.params(e.detail.n); set = false; main.classList.remove('set'); layout(); });
  if (window.ResizeObserver) new ResizeObserver(layout).observe(cv); else window.addEventListener('resize', layout);
  layout();
})();
