/*
 * archive-pattern.js — the whole writing archive drawn as one girih (Girih leads).
 * One hexagonal cell per post, spiralling out from the first post (2015) at the
 * centre to the newest at the rim. Picks are glazed in tile colour by room
 * (Kashi); the rest are gold line-work; empty cells are posts not yet written.
 *
 *   ArchivePattern.mount(canvas, { posts, onHover(post, x, y), onClick(post) })
 *     -> { setFilter(room|null), highlight(slug|null), cells }
 */
(function (root) {
  'use strict';
  var G = root.Girih;
  var DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
  var ROOM_TILE = { mind: 0, world: 1, life: 3 };

  function spiral(rings) {
    var out = [[0, 0, 0]];
    for (var k = 1; k <= rings; k++) {
      var q = DIRS[4][0] * k, r = DIRS[4][1] * k;
      for (var i = 0; i < 6; i++) {
        for (var j = 0; j < k; j++) {
          out.push([q, r, k]);
          q += DIRS[i][0]; r += DIRS[i][1];
        }
      }
    }
    return out;
  }

  function mount(canvas, o) {
    var posts = (o && o.posts) || root.ARCHIVE || [];
    var ctx = canvas.getContext('2d');
    var reduce = root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var need = 0, cap = 1;
    while (cap < posts.length) { need++; cap += 6 * need; }
    var rings = need + 1; // one frame ring of unwritten cells
    var coords = spiral(rings);
    var prm = G.params(G.visit().n);
    var angle = Math.max(56, Math.min(66, prm.angle));
    var W = 0, H = 0, dpr = 1, s = 10, cells = [], hover = -1, filter = null, mark = null;
    var t0 = reduce ? 0 : -1, raf = 0;

    function layout() {
      var r = canvas.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      dpr = Math.min(root.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      s = Math.min(W / (2 * (1.5 * rings + 1.05)), H / (2 * (Math.sqrt(3) * (rings + 0.5) + 0.1)));
      var cx = W / 2, cy = H / 2;
      cells = coords.map(function (c, i) {
        var x = cx + s * 1.5 * c[0], y = cy + s * Math.sqrt(3) * (c[1] + c[0] / 2);
        var poly = G.polygon(x, y, 6, s, 0, 0);
        poly.hs = G.hankins(poly, angle, 0);
        poly.star = G.starOf(poly.hs);
        return { i: i, ring: c[2], x: x, y: y, poly: poly, post: posts[i] || null };
      });
      draw(performance.now());
    }

    function lines(p) {
      ctx.beginPath();
      for (var k = 0; k < p.hs.length; k++) { var h = p.hs[k]; ctx.moveTo(h.x, h.y); ctx.lineTo(h.ex, h.ey); }
    }

    function draw(now) {
      raf = 0;
      if (!cells.length) return;
      if (t0 === -1) t0 = now;
      var col = G.readColors(canvas);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      var shown = t0 ? (now - t0) / 22 : Infinity; // cells revealed so far
      var busy = shown < cells.length + 10;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (var i = 0; i < cells.length; i++) {
        var c = cells[i], p = c.poly, post = c.post;
        var a = Math.max(0, Math.min(1, shown - i));
        if (a <= 0) continue;
        var dim = filter && (!post || post.r !== filter) ? 0.18 : 1;
        ctx.globalAlpha = a * dim;
        if (post && post.p) {
          ctx.beginPath(); G.path(ctx, p.pts); ctx.fillStyle = col.tiles[ROOM_TILE[post.r] || 0]; ctx.fill();
          ctx.beginPath(); G.path(ctx, p.star); ctx.fillStyle = col.tiles[2]; ctx.fill();
          lines(p); ctx.strokeStyle = col.edge; ctx.lineWidth = Math.max(2, s * 0.13) + 2; ctx.stroke();
          ctx.strokeStyle = col.strap; ctx.lineWidth = Math.max(2, s * 0.13); ctx.stroke();
        } else if (post) {
          ctx.beginPath(); G.path(ctx, p.star); ctx.fillStyle = 'rgba(216,169,59,.10)'; ctx.fill();
          lines(p); ctx.strokeStyle = col.glow; ctx.globalAlpha = a * dim * 0.75; ctx.lineWidth = 1.4; ctx.stroke();
        } else {
          lines(p); ctx.strokeStyle = col.line; ctx.globalAlpha = a * (filter ? 0.4 : 0.9); ctx.lineWidth = 1; ctx.stroke();
        }
        if (i === hover || (mark && post && post.s === mark)) {
          ctx.globalAlpha = 1;
          ctx.beginPath(); G.path(ctx, p.pts);
          ctx.strokeStyle = col.glow; ctx.lineWidth = 3; ctx.shadowColor = col.glow; ctx.shadowBlur = 14; ctx.stroke();
          ctx.shadowBlur = 0;
        }
      }
      ctx.globalAlpha = 1;
      if (busy) raf = requestAnimationFrame(draw);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(draw); }

    function at(ev) {
      var r = canvas.getBoundingClientRect();
      var x = ev.clientX - r.left, y = ev.clientY - r.top, best = -1, bd = Infinity;
      for (var i = 0; i < cells.length; i++) {
        var d = Math.hypot(cells[i].x - x, cells[i].y - y);
        if (d < bd) { bd = d; best = i; }
      }
      return { i: bd < s * 0.92 ? best : -1, x: x, y: y };
    }
    canvas.addEventListener('pointermove', function (ev) {
      var h = at(ev);
      var idx = h.i >= 0 && cells[h.i].post ? h.i : -1;
      canvas.style.cursor = idx >= 0 ? 'pointer' : '';
      if (idx !== hover) { hover = idx; kick(); }
      if (o && o.onHover) o.onHover(idx >= 0 ? cells[idx].post : null, h.x, h.y, idx >= 0 ? cells[idx] : null);
    });
    canvas.addEventListener('pointerleave', function () {
      hover = -1; kick();
      if (o && o.onHover) o.onHover(null);
    });
    canvas.addEventListener('click', function (ev) {
      var h = at(ev);
      if (h.i >= 0 && cells[h.i].post && o && o.onClick) o.onClick(cells[h.i].post, cells[h.i]);
    });

    if (root.ResizeObserver) new ResizeObserver(layout).observe(canvas);
    else root.addEventListener('resize', layout);
    root.addEventListener('r5:theme', kick);
    layout();

    return {
      cells: function () { return cells; },
      setFilter: function (room) { filter = room || null; kick(); },
      highlight: function (slug) { mark = slug || null; kick(); }
    };
  }

  root.ArchivePattern = { mount: mount, spiral: spiral };
})(window);
