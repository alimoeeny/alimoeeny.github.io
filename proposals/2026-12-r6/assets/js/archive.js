/* archive.js · round 6 (#15, kept)
   Every post since 2015 drawn as one girih: one eight-point star per post,
   oldest at the top left. The picks are glazed in Firoozeh. Hover a star to
   see the post (its row in the list lights too); click to open it. The
   pattern bends under the pointer like the other girih surfaces.

   Archive.mount(canvas, { posts, cols, list, tip, filter })
*/
(function () {
  'use strict';
  var DEG = Math.PI / 180;
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function fmtDate(iso) {
    var d = new Date(iso + 'T12:00:00');
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function href(p) { return 'essay.html?p=' + encodeURIComponent(p.slug) + '&d=' + p.date; }

  function mount(canvas, opt) {
    var posts = (opt.posts || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    var cols = opt.cols || 13;
    var rows = Math.ceil(posts.length / cols);
    canvas.style.aspectRatio = cols + ' / ' + rows;
    var ctx = canvas.getContext('2d');
    var W, H, P, dpr, cells = [], squares = [], hot = -1, raf = 0;
    var ptr = { x: -1e4, y: -1e4 }, filter = opt.filter || null;
    var tip = opt.tip, list = opt.list;

    function build() {
      var r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height; P = W / cols;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      var a = P / (1 + Math.SQRT2), R8 = a / (2 * Math.sin(Math.PI / 8)), R4 = a / Math.SQRT2;
      cells = []; squares = [];
      for (var i = 0; i < posts.length; i++) {
        var cx = (i % cols + .5) * P, cy = (Math.floor(i / cols) + .5) * P;
        cells.push({ c: [cx, cy], n: 8, v: poly(cx, cy, R8, 8, 22.5 * DEG), post: posts[i], i: i });
      }
      for (var x = 0; x <= cols; x++) for (var y = 0; y <= rows; y++) {
        squares.push({ c: [x * P, y * P], n: 4, v: poly(x * P, y * P, R4, 4, 0) });
      }
    }
    function poly(cx, cy, R, n, a0) {
      var v = [];
      for (var k = 0; k < n; k++) { var t = a0 + k * 2 * Math.PI / n; v.push([cx + R * Math.cos(t), cy + R * Math.sin(t)]); }
      return v;
    }
    function starPath(pts) {
      var p = new Path2D(); p.moveTo(pts[0][0], pts[0][1]);
      for (var j = 1; j < pts.length; j++) p.lineTo(pts[j][0], pts[j][1]);
      p.closePath(); return p;
    }
    function theta(c) {
      var d2 = Math.pow(c[0] - ptr.x, 2) + Math.pow(c[1] - ptr.y, 2);
      return (67.5 + 14 * Math.exp(-d2 / Math.pow(P * 1.6, 2))) * DEG;
    }

    function draw() {
      raf = 0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#0a1430'; ctx.fillRect(0, 0, W, H);
      var band = Math.max(3, P * .09), core = Math.max(1, band - 2.4);
      ctx.lineJoin = 'round';
      // squares (the ground between posts)
      var sq = new Path2D();
      squares.forEach(function (s) { sq.addPath(starPath(Girih.hankin(s, theta(s.c)))); });
      ctx.fillStyle = '#101f47'; ctx.fill(sq);
      ctx.strokeStyle = 'rgba(217,196,139,.55)'; ctx.lineWidth = band; ctx.stroke(sq);
      ctx.strokeStyle = '#0a1430'; ctx.lineWidth = core; ctx.stroke(sq);
      // one star per post
      cells.forEach(function (c, i) {
        var path = starPath(Girih.hankin(c, theta(c.c)));
        var on = !filter || filter(c.post);
        var fill = c.post.pick ? '#35c2c1' : '#1d3a86';
        if (i === hot) fill = '#d9c48b';
        ctx.globalAlpha = on ? 1 : .22;
        ctx.fillStyle = fill; ctx.fill(path);
        ctx.strokeStyle = c.post.pick || i === hot ? '#d9c48b' : 'rgba(217,196,139,.75)';
        ctx.lineWidth = band; ctx.stroke(path);
        ctx.strokeStyle = '#0a1430'; ctx.lineWidth = core; ctx.stroke(path);
        ctx.globalAlpha = 1;
      });
    }
    function schedule() { if (!raf) raf = requestAnimationFrame(draw); }

    function hit(x, y) {
      var col = Math.floor(x / P), row = Math.floor(y / P), i = row * cols + col;
      if (col < 0 || col >= cols || i < 0 || i >= cells.length) return -1;
      var c = cells[i].c;
      return Math.hypot(x - c[0], y - c[1]) < P * .48 ? i : -1;
    }
    function setHot(i, fromList) {
      if (i === hot) return;
      hot = i; schedule();
      if (list) {
        list.querySelectorAll('a.hot').forEach(function (a) { a.classList.remove('hot'); });
        if (i >= 0) {
          var a = list.querySelector('a[data-key="' + key(cells[i].post) + '"]');
          if (a) { a.classList.add('hot'); if (!fromList && opt.scrollList) a.scrollIntoView({ block: 'nearest' }); }
        }
      }
      if (tip) {
        if (i < 0) { tip.classList.remove('on'); return; }
        var p = cells[i].post;
        tip.innerHTML = '<small></small><span></span>';
        tip.firstChild.textContent = fmtDate(p.date) + (p.pick ? ' \u00b7 pick' : '');
        tip.lastChild.textContent = p.title;
        var c = cells[i].c, left = Math.min(Math.max(0, c[0] - 100), W - 240);
        tip.style.left = left + 'px';
        tip.style.top = (c[1] + P * .55) + 'px';
        tip.classList.add('on');
      }
    }

    canvas.addEventListener('pointermove', function (e) {
      var r = canvas.getBoundingClientRect();
      ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
      if (reduced) { ptr.x = -1e4; ptr.y = -1e4; }
      setHot(hit(e.clientX - r.left, e.clientY - r.top)); schedule();
    });
    canvas.addEventListener('pointerleave', function () { ptr.x = ptr.y = -1e4; setHot(-1); schedule(); });
    canvas.addEventListener('click', function (e) {
      if (document.documentElement.classList.contains('review-pick')) return;
      var r = canvas.getBoundingClientRect(), i = hit(e.clientX - r.left, e.clientY - r.top);
      if (i >= 0) location.href = href(cells[i].post);
    });
    if (list) {
      list.addEventListener('pointerover', function (e) {
        var a = e.target.closest('a[data-key]'); if (!a) return;
        var i = cells.findIndex(function (c) { return key(c.post) === a.getAttribute('data-key'); });
        setHot(i, true);
      });
      list.addEventListener('pointerleave', function () { setHot(-1, true); });
    }

    new ResizeObserver(function () { build(); schedule(); }).observe(canvas);
    build(); schedule();
    return {
      setFilter: function (f) { filter = f; schedule(); },
      posts: posts
    };
  }

  function key(p) { return p.date + '/' + p.slug; }

  function renderList(ul, posts, limit) {
    ul.innerHTML = '';
    posts.slice(0, limit || posts.length).forEach(function (p) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = href(p); a.setAttribute('data-key', key(p));
      var t = document.createElement('time'); t.dateTime = p.date; t.textContent = fmtDate(p.date);
      var s = document.createElement('span'); s.className = 't'; s.textContent = p.title;
      var k = document.createElement('span'); k.className = 'pick'; k.textContent = p.pick ? 'Pick' : '';
      a.append(t, s, k); li.appendChild(a); ul.appendChild(li);
    });
  }

  window.Archive = { mount: mount, renderList: renderList, href: href, key: key, fmtDate: fmtDate };
})();
