/* home.js — landing: live field, arcade tiles, the shut door, archive teaser. */
(function () {
  'use strict';
  var G = window.Girih, reduce = window.R5 && R5.reduce;
  var hero = document.querySelector('.hero');
  var field = G.mount(document.querySelector('.hero-girih'), {
    mode: 'line', scale: 46, glowRadius: 220, scrollMorph: 26, track: hero
  });

  /* arcade: each arch is a glazed tile from the same engine, seeded off the visit */
  var visitN = G.visit().n;
  document.querySelectorAll('.arch').forEach(function (arch, i) {
    var cv = arch.querySelector('.ai canvas');
    var ctl = null;
    if (cv) {
      ctl = G.mount(cv, {
        mode: 'tile', seed: visitN + (i + 1) * 101, tiling: arch.getAttribute('data-tiling') || null,
        scale: 21, strap: 2.6, glowRadius: 110, bloom: true
      });
    }
    var base = ctl ? ctl.angle : 0, anim = 0;
    function sweep(to) {
      if (!ctl || reduce) return;
      cancelAnimationFrame(anim);
      var from = ctl.angle, t0 = performance.now();
      (function step(now) {
        var t = Math.min(1, (now - t0) / 650), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        ctl.setAngle(from + (to - from) * e);
        if (t < 1) anim = requestAnimationFrame(step);
      })(t0);
    }
    function on() { field.accent(arch.getAttribute('data-accent')); sweep(base + 16); }
    function off() { field.accent(null); sweep(base); }
    arch.addEventListener('pointerenter', on);
    arch.addEventListener('pointerleave', off);
    arch.addEventListener('focusin', on);
    arch.addEventListener('focusout', off);
  });

  /* inside: knock on the shut door */
  var inside = document.querySelector('.arch-inside');
  if (inside) {
    var lines = [
      'A small game. The door is shut for now.',
      'Knock knock. Nobody yet.',
      'Still building the rooms behind it.',
      'Come back at Nowruz?'
    ];
    var n = 0;
    inside.querySelector('.door-btn').addEventListener('click', function () {
      inside.classList.remove('knocked');
      void inside.offsetWidth;
      inside.classList.add('knocked');
      n = (n + 1) % lines.length;
      inside.querySelector('[data-door-line]').textContent = lines[n];
      field.ripple(window.innerWidth * 0.8, hero.getBoundingClientRect().height * 0.55);
    });
  }

  /* archive teaser */
  var posts = window.ARCHIVE || [];
  var picks = posts.filter(function (p) { return p.p; });
  var count = document.querySelector('[data-archive-count]');
  if (count) count.textContent = posts.length;
  var list = document.querySelector('[data-archive-picks]');
  var featured = ['2017-11-12-what-did-they-say-or-who-said-what-they-said', '2016-03-09-cruelty-of-time-vs-cruelty-of-space', '2017-11-11-slightly-diverging-life-tracks'];
  if (list) {
    featured.forEach(function (slug) {
      var p = posts.filter(function (x) { return x.s === slug; })[0];
      if (!p) return;
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = slug === featured[0] ? 'essay.html' : 'writing.html#' + slug;
      a.innerHTML = '<small>' + p.d.slice(0, 4) + '</small><b></b>';
      a.querySelector('b').textContent = p.t;
      a.addEventListener('pointerenter', function () { mini && mini.highlight(slug); });
      a.addEventListener('pointerleave', function () { mini && mini.highlight(null); });
      li.appendChild(a); list.appendChild(li);
    });
  }
  var mc = document.querySelector('[data-archive="mini"]');
  var tip = null, mini = null;
  if (mc && window.ArchivePattern) {
    tip = document.createElement('div');
    tip.className = 'archive-tip'; tip.setAttribute('aria-hidden', 'true');
    mc.parentNode.appendChild(tip);
    mini = ArchivePattern.mount(mc, {
      posts: posts,
      onHover: function (p, x, y) {
        if (!p) { tip.classList.remove('on'); return; }
        tip.innerHTML = '<small></small><b></b>';
        tip.querySelector('small').textContent = p.d + (p.p ? ' · pick' : '');
        tip.querySelector('b').textContent = p.t;
        tip.style.left = Math.min(x + 14, mc.clientWidth - 200) + 'px';
        tip.style.top = (y + 14) + 'px';
        tip.classList.add('on');
      },
      onClick: function (p) {
        location.href = p.s === featured[0] ? 'essay.html' : 'writing.html#' + p.s;
      }
    });
  }

  var pg = document.querySelector('.portrait-girih');
  if (pg) G.mount(pg, { mode: 'tile', seed: visitN + 404, tiling: '4.6.12', scale: 12, strap: 1.8, glowRadius: 90 });

  var yfa = document.querySelector('[data-cd-year-fa]');
  if (yfa && R5.nextTahvil) { var nt = R5.nextTahvil(Date.now()); if (nt) yfa.textContent = nt.y; }

  /* ticker (#13): live items read from the post list and the Nowruz clock */
  var newest = posts.slice().sort(function (a, b) { return a.d < b.d ? 1 : -1; })[0];
  document.querySelectorAll('.ticker [data-live]').forEach(function (el) {
    var k = el.getAttribute('data-live');
    if (k === 'latest' && newest) el.textContent = 'Latest essay: ' + newest.t;
    if (k === 'count' && posts.length) el.textContent = posts.length + ' posts since ' + posts[0].d.slice(0, 4);
    if (k === 'nowruz' && R5.nextTahvil) {
      var t = R5.nextTahvil(Date.now());
      if (t) { var days = Math.ceil((t.t - Date.now()) / 864e5); el.textContent = days <= 1 ? 'Nowruz tomorrow' : days + ' days to Nowruz'; }
    }
  });
})();
