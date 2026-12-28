/* site.js · round 6 — shared behaviour for every page.
   - frieze + footer girih (Ali's #7, #17), pattern number and reseed
   - arches (#9) and the girih inside each arch (#10)
   - ticker (#13): live items filled from the real post list
   - Nowruz countdown (#16) and Nowruz mode
*/
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var POSTS = (window.R6_POSTS || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
  var css = getComputedStyle(document.documentElement);
  var C = function (n) { return css.getPropertyValue(n).trim(); };

  /* ---------- girih surfaces ---------- */
  function surfaces() {
    if (!window.Girih) return;
    var frieze = $('.frieze canvas');
    if (frieze) Girih.mount(frieze, { size: 22, band: 6, lineWidth: 1.2, line: C('--khaki'), fill8: 'rgba(29,58,134,.7)', fill4: 'rgba(16,31,71,1)', reach: 160, bend: 18 });

    var foot = $('canvas.foot-girih');
    if (foot) Girih.mount(foot, { size: 40, line: 'rgba(217,196,139,.55)', fill8: 'rgba(29,58,134,.35)', fill4: 'rgba(16,31,71,.6)', fill6: 'rgba(29,58,134,.3)', reach: 260, bend: 20, breathe: false });

    $$('canvas[data-girih]').forEach(function (cv) {
      var kind = cv.getAttribute('data-girih');
      var opts = { size: 30, line: C('--khaki'), band: 5 };
      if (kind === 'hero') opts = { size: 46, band: 8, lineWidth: 1.4, line: 'rgba(217,196,139,.75)', fill8: 'rgba(29,58,134,.6)', fill4: 'rgba(16,31,71,.95)', reach: 280, bend: 20 };
      if (kind === 'arch') opts = { size: 18, band: 4, lineWidth: 1, line: C('--khaki'), fill8: 'rgba(42,85,194,.55)', fill4: 'rgba(16,31,71,1)', fill6: 'rgba(42,85,194,.45)', reach: 120, bend: 22 };
      if (kind === 'arch-khaki') opts = { size: 18, band: 4, lineWidth: 1, bg: '#1d3a86', line: C('--khaki'), fill8: 'rgba(217,196,139,.35)', fill4: 'rgba(10,20,48,.9)', fill6: 'rgba(217,196,139,.3)', reach: 120, bend: 22 };
      if (kind === 'quiet') opts = { size: 40, line: 'rgba(217,196,139,.35)', fill8: 'rgba(29,58,134,.35)', fill4: 'rgba(16,31,71,.5)', fill6: 'rgba(29,58,134,.3)', reach: 240, bend: 16 };
      if (cv.getAttribute('data-tiling')) opts.tiling = cv.getAttribute('data-tiling');
      Girih.mount(cv, opts);
    });

    function showSeed() {
      $$('[data-seed]').forEach(function (el) { el.textContent = String(Girih.seed).padStart(4, '0'); });
    }
    showSeed();
    document.addEventListener('girih:seed', showSeed);
    $$('[data-reseed]').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); Girih.reseed(); }); });
  }

  /* ---------- ticker (#13) ---------- */
  function ticker() {
    var track = $('.ticker-track');
    if (!track) return;
    var latest = POSTS[0];
    $$('[data-live="latest"]', track).forEach(function (el) {
      if (!latest) return;
      el.innerHTML = '<b>Latest essay</b> <a href="essay.html"></a>';
      el.querySelector('a').textContent = latest.title;
    });
    $$('[data-live="count"]', track).forEach(function (el) {
      if (!POSTS.length) return;
      var years = POSTS[POSTS.length - 1].date.slice(0, 4);
      el.innerHTML = '<b>Archive</b> ' + POSTS.length + ' posts since ' + years;
    });
    $$('[data-live="nowruz"]', track).forEach(function (el) {
      var n = nextNowruz(new Date());
      var days = Math.ceil((n.date - Date.now()) / 864e5);
      el.innerHTML = '<b>Nowruz</b> ' + (days <= 0 ? 'Happy Nowruz' : days + ' days to spring');
    });
    // duplicate once for a seamless loop; the copy is hidden from AT
    var items = $$(':scope > span', track);
    items.forEach(function (it) {
      var c = it.cloneNode(true); c.setAttribute('aria-hidden', 'true');
      $$('a', c).forEach(function (a) { a.tabIndex = -1; });
      track.appendChild(c);
    });
  }

  /* ---------- Nowruz (#16) ----------
     March equinox (Sal-e Tahvil) in UTC. Minutes from published equinox
     tables; the seconds are to confirm against the Iranian announcement. */
  var TAHVIL = [
    ['2027-03-20T20:24:36Z', 1406],
    ['2028-03-20T02:16:51Z', 1407],
    ['2029-03-20T08:01:25Z', 1408],
    ['2030-03-20T13:51:30Z', 1409]
  ];
  function nextNowruz(now) {
    var q = new URLSearchParams(location.search).get('now');      // ?now=2027-03-21 to test
    if (q && !isNaN(Date.parse(q))) now = new Date(q);
    for (var i = 0; i < TAHVIL.length; i++) {
      var d = new Date(TAHVIL[i][0]);
      if (d.getTime() + 13 * 864e5 > now.getTime()) return { date: d, year: TAHVIL[i][1], now: now };
    }
    return { date: new Date(TAHVIL[TAHVIL.length - 1][0]), year: TAHVIL[TAHVIL.length - 1][1], now: now };
  }

  function nowruz() {
    var n = nextNowruz(new Date());
    var params = new URLSearchParams(location.search);
    var inside = n.now >= n.date && n.now - n.date < 13 * 864e5;
    if (params.get('nowruz') === '1' || (inside && params.get('nowruz') !== '0')) {
      document.documentElement.classList.add('nowruz-mode');
    }
    var box = $('[data-countdown]');
    if (!box) return;
    var when = $('[data-nowruz-when]');
    if (when) {
      var fmt = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', timeZoneName: 'short' });
      when.textContent = 'Sal-e Tahvil for the year ' + n.year + ' arrives ' + fmt.format(n.date) + ', in your time zone.';
    }
    var cells = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
    var offset = n.now.getTime() - Date.now();
    function tick() {
      var ms = Math.max(0, n.date - (Date.now() + offset));
      var s = Math.floor(ms / 1000);
      cells.d.textContent = Math.floor(s / 86400);
      cells.h.textContent = String(Math.floor(s / 3600) % 24).padStart(2, '0');
      cells.m.textContent = String(Math.floor(s / 60) % 60).padStart(2, '0');
      cells.s.textContent = String(s % 60).padStart(2, '0');
      if (ms === 0) { var h = $('[data-nowruz-done]'); if (h) h.hidden = false; }
    }
    tick(); setInterval(tick, 1000);
    var sab = $('.sabzeh');
    if (sab && !sab.children.length) {
      for (var i = 0; i < 40; i++) {
        var b = document.createElement('i');
        b.style.height = (12 + Math.random() * 14) + 'px';
        b.style.animationDelay = (Math.random() * .8) + 's';
        sab.appendChild(b);
      }
    }
  }

  /* ---------- arches (#9) ---------- */
  function arches() {
    if (window.Arch) Arch.init();
  }

  /* ---------- current nav item ---------- */
  function nav() {
    var page = document.body.getAttribute('data-section');
    $$('.nav a').forEach(function (a) {
      if (a.getAttribute('data-section') === page) a.setAttribute('aria-current', 'page');
    });
  }

  function boot() { nav(); arches(); surfaces(); ticker(); nowruz(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  window.R6 = { nextNowruz: nextNowruz, posts: POSTS };
})();
