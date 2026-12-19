/* writing.js — archive pattern + room filter + arch posters + year list, all linked. */
(function () {
  'use strict';
  var G = window.Girih;
  var posts = window.ARCHIVE || [];
  var ESSAY = '2017-11-12-what-did-they-say-or-who-said-what-they-said';
  var ROOM = { mind: 'Mind', life: 'Life', world: 'World' };

  function $(s) { return document.querySelector(s); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function href(p) { return p.s === ESSAY ? 'essay.html' : '#' + p.s; }

  $('[data-archive-count]').textContent = posts.length;
  if (posts.length) $('[data-archive-span]').textContent = posts[0].d.slice(0, 4) + '–' + posts[posts.length - 1].d.slice(0, 4);

  /* posters for the picks */
  var postersEl = $('[data-posters]');
  var cards = [];
  posts.filter(function (p) { return p.p; }).forEach(function (p) {
    var li = el('li');
    var a = el('a', 'poster-card' + (p.s === ESSAY ? ' readable' : ''));
    a.href = href(p);
    a.id = 'pick-' + p.s;
    a.setAttribute('data-room', p.r);
    a.setAttribute('data-review-id', 'pick-' + p.s.slice(11, 40));
    a.innerHTML = '<span class="arch-shape"><span class="af"><span class="ab"><span class="ai"><span class="pc-year"></span></span></span></span></span><span class="pc-body"><span class="pc-title"></span><span class="pc-x"></span><span class="pc-go"></span></span>';
    a.querySelector('.pc-year').textContent = p.d.slice(0, 4);
    a.querySelector('.pc-title').textContent = p.t;
    a.querySelector('.pc-x').textContent = p.x || '';
    a.querySelector('.pc-go').textContent = p.s === ESSAY ? 'Read the draft →' : ROOM[p.r] + ' · draft pending';
    a.addEventListener('pointerenter', function () { pattern && pattern.highlight(p.s); });
    a.addEventListener('pointerleave', function () { pattern && pattern.highlight(null); });
    if (p.s !== ESSAY) a.addEventListener('click', function (e) { e.preventDefault(); flash(p.s); });
    li.appendChild(a); postersEl.appendChild(li);
    cards.push(a);
  });

  /* year list */
  var yearsEl = $('[data-years]');
  var rows = {};
  var byYear = {};
  posts.forEach(function (p) { (byYear[p.d.slice(0, 4)] = byYear[p.d.slice(0, 4)] || []).push(p); });
  Object.keys(byYear).sort().forEach(function (y) {
    var box = el('div', 'year');
    var h = el('h3', null, y);
    var fy = el('small');
    fy.setAttribute('lang', 'fa');
    var persianYear = (R5.persianDate(new Date(y + '-07-01T12:00:00'), { year: 'numeric' }) || '').replace(/\s*ه\.ش\.?/, '');
    fy.textContent = persianYear;
    h.appendChild(fy);
    box.appendChild(h);
    var ul = el('ul');
    byYear[y].forEach(function (p) {
      var li = el('li');
      li.id = p.s;
      if (/[\u0600-\u06FF]/.test(p.t)) li.setAttribute('dir', 'rtl');
      var t = el('time', null, p.d.slice(5).replace('-', '/'));
      t.setAttribute('datetime', p.d);
      li.appendChild(t);
      var a = el(p.s === ESSAY ? 'a' : 'span', null, p.t);
      if (p.s === ESSAY) a.href = 'essay.html';
      li.appendChild(a);
      if (p.p) { var pk = el('span', 'pk', '✦'); pk.title = 'Pick'; li.appendChild(pk); }
      li.setAttribute('data-room', p.r);
      ul.appendChild(li);
      rows[p.s] = li;
    });
    box.appendChild(ul);
    yearsEl.appendChild(box);
  });

  function flash(slug) {
    var row = rows[slug];
    if (!row) return;
    row.scrollIntoView({ behavior: R5.reduce ? 'auto' : 'smooth', block: 'center' });
    row.classList.add('hot');
    setTimeout(function () { row.classList.remove('hot'); }, 2200);
  }

  /* the pattern */
  var canvas = $('[data-archive="full"]');
  var tip = el('div', 'archive-tip');
  tip.setAttribute('aria-hidden', 'true');
  canvas.parentNode.appendChild(tip);
  var pattern = ArchivePattern.mount(canvas, {
    posts: posts,
    onHover: function (p, x, y) {
      if (!p) { tip.classList.remove('on'); return; }
      tip.innerHTML = '<small></small><b></b>';
      tip.querySelector('small').textContent = p.d + ' · ' + ROOM[p.r] + (p.p ? ' · pick' : '') + ' · ' + p.w + ' words';
      tip.querySelector('b').textContent = p.t;
      tip.style.left = Math.max(0, Math.min(x + 16, canvas.clientWidth - 230)) + 'px';
      tip.style.top = Math.min(y + 16, canvas.clientHeight - 60) + 'px';
      tip.classList.add('on');
    },
    onClick: function (p) {
      if (p.s === ESSAY) location.href = 'essay.html';
      else if (p.p) { var c = document.getElementById('pick-' + p.s); if (c) c.scrollIntoView({ behavior: R5.reduce ? 'auto' : 'smooth', block: 'center' }); }
      else flash(p.s);
    }
  });

  /* rooms filter everything at once */
  document.querySelectorAll('[data-room]').forEach(function (b) {
    if (b.tagName !== 'BUTTON') return;
    b.addEventListener('click', function () {
      var room = b.getAttribute('data-room');
      document.querySelectorAll('button[data-room]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      pattern.setFilter(room);
      cards.forEach(function (c) { c.classList.toggle('dim', !!room && c.getAttribute('data-room') !== room); });
      Object.keys(rows).forEach(function (k) { rows[k].classList.toggle('dim', !!room && rows[k].getAttribute('data-room') !== room); });
    });
  });

  if (location.hash && rows[location.hash.slice(1)]) setTimeout(function () { flash(location.hash.slice(1)); }, 400);
  void G;
})();
