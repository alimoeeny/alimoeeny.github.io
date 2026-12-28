/* lost.js · round 6 — 404: a 5×5 khatam pattern with the centre tile missing. */
(function () {
  'use strict';
  var cv = document.querySelector('[data-lost]');
  if (!cv || !window.Girih) return;
  var ctx = cv.getContext('2d'), N = 5, missing = true, ptr = [-1e4, -1e4], dpr, W, P, cells, squares;
  var DEG = Math.PI / 180;
  function poly(cx, cy, R, n, a0) {
    var v = []; for (var k = 0; k < n; k++) { var t = a0 + k * 2 * Math.PI / n; v.push([cx + R * Math.cos(t), cy + R * Math.sin(t)]); } return v;
  }
  function build() {
    var r = cv.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; P = W / N; cv.width = W * dpr; cv.height = W * dpr;
    var a = P / (1 + Math.SQRT2), R8 = a / (2 * Math.sin(Math.PI / 8)), R4 = a / Math.SQRT2;
    cells = []; squares = [];
    for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) {
      var cx = (i + .5) * P, cy = (j + .5) * P;
      cells.push({ c: [cx, cy], n: 8, v: poly(cx, cy, R8, 8, 22.5 * DEG), gap: i === 2 && j === 2 });
    }
    for (var x = 0; x <= N; x++) for (var y = 0; y <= N; y++) squares.push({ c: [x * P, y * P], n: 4, v: poly(x * P, y * P, R4, 4, 0) });
    draw();
  }
  function path(pts) { var p = new Path2D(); p.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(function (q) { p.lineTo(q[0], q[1]); }); p.closePath(); return p; }
  function th(c) { var d = Math.hypot(c[0] - ptr[0], c[1] - ptr[1]); return (67.5 + 14 * Math.exp(-d * d / (P * P * 2))) * DEG; }
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0a1430'; ctx.fillRect(0, 0, W, W);
    var band = P * .08;
    squares.concat(cells).forEach(function (s) {
      if (s.gap && missing) {
        ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(217,196,139,.7)'; ctx.lineWidth = 1.2;
        ctx.stroke(path(s.v)); ctx.setLineDash([]); return;
      }
      var p = path(Girih.hankin(s, th(s.c)));
      ctx.fillStyle = s.n === 4 ? '#101f47' : (s.gap ? '#35c2c1' : '#1d3a86'); ctx.fill(p);
      ctx.strokeStyle = '#d9c48b'; ctx.lineWidth = band; ctx.stroke(p);
      ctx.strokeStyle = '#0a1430'; ctx.lineWidth = Math.max(1, band - 2.4); ctx.stroke(p);
    });
  }
  cv.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); ptr = [e.clientX - r.left, e.clientY - r.top]; draw(); });
  cv.addEventListener('pointerleave', function () { ptr = [-1e4, -1e4]; draw(); });
  cv.addEventListener('click', function (e) {
    if (document.documentElement.classList.contains('review-pick')) return;
    var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (missing && Math.hypot(x - 2.5 * P, y - 2.5 * P) < P * .6) {
      missing = false; draw();
      var m = document.querySelector('[data-lost-msg]');
      m.innerHTML = 'Set. The pattern is whole again. The page you wanted is still missing, though: try <a href="index.html">home</a> or the <a href="writing.html">writing</a>.';
    }
  });
  new ResizeObserver(build).observe(cv);
})();
