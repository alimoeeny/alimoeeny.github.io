/*
 * site.js — shared chrome for every round-5 page.
 *  - per-visit № + ↻ (Girih)        - header frieze + footer pattern (Girih)
 *  - Nowruz mode + countdown (Kashi) - Persian date, Tehran time
 *  - star cursor (Girih)             - reveal on scroll
 */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var G = window.Girih;

  /* ---------- Sal-e Tahvil (the March equinox), UTC ---------- */
  // 1405: 2026-03-20 14:46 UTC. 1406: 2027-03-20 20:24 UTC. 1407: 2028-03-20 02:17 UTC.
  // To the minute from published equinox tables — confirm the exact second before launch.
  var TAHVIL = [
    { y: 1405, t: Date.UTC(2026, 2, 20, 14, 46, 0) },
    { y: 1406, t: Date.UTC(2027, 2, 20, 20, 24, 0) },
    { y: 1407, t: Date.UTC(2028, 2, 20, 2, 17, 0) }
  ];
  var DAY = 864e5;
  function nextTahvil(now) {
    for (var i = 0; i < TAHVIL.length; i++) if (TAHVIL[i].t > now) return TAHVIL[i];
    return null;
  }
  function inNowruz(now) {
    return TAHVIL.some(function (x) { return now >= x.t && now < x.t + 13 * DAY; });
  }
  window.R5 = window.R5 || {};
  R5.nextTahvil = nextTahvil;
  R5.reduce = reduce;

  /* ---------- Nowruz mode ---------- */
  var NKEY = 'r5:nowruz';
  function nowruzWanted() {
    var q = new URLSearchParams(location.search).get('nowruz');
    if (q === '1' || q === 'on') return true;
    if (q === '0' || q === 'off') return false;
    var s = null;
    try { s = localStorage.getItem(NKEY); } catch (e) { /* ignore */ }
    if (s === '1') return true;
    if (s === '0') return false;
    return inNowruz(Date.now());
  }
  function setNowruz(on, save) {
    doc.classList.toggle('nowruz', on);
    if (save) { try { localStorage.setItem(NKEY, on ? '1' : '0'); } catch (e) { /* ignore */ } }
    document.querySelectorAll('[data-nowruz-toggle]').forEach(function (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    if (on) blossoms();
    window.dispatchEvent(new CustomEvent('r5:theme', { detail: { nowruz: on } }));
  }
  R5.setNowruz = setNowruz;

  function blossoms() {
    if (reduce || document.querySelector('.blossoms')) return;
    var box = document.createElement('div');
    box.className = 'blossoms'; box.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 18; i++) {
      var p = document.createElement('i');
      p.style.left = (Math.random() * 100) + 'vw';
      p.style.animationDuration = (9 + Math.random() * 9) + 's';
      p.style.animationDelay = (-Math.random() * 14) + 's';
      p.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
      p.style.transform = 'scale(' + (0.6 + Math.random() * 0.8) + ')';
      box.appendChild(p);
    }
    document.body.appendChild(box);
  }

  /* ---------- countdown ---------- */
  function parts(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    return { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
  }
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function tickCountdowns() {
    var now = Date.now(), nt = nextTahvil(now);
    document.querySelectorAll('[data-nowruz-label]').forEach(function (el) {
      if (inNowruz(now)) { el.textContent = 'Nowruz mobarak'; return; }
      if (!nt) { el.textContent = 'Nowruz'; return; }
      var p = parts(nt.t - now);
      el.textContent = 'Nowruz ' + (p.d > 0 ? 'in ' + p.d + 'd' : 'in ' + p.h + 'h ' + pad(p.m) + 'm');
    });
    document.querySelectorAll('[data-countdown]').forEach(function (el) {
      if (!nt) return;
      var p = parts(nt.t - now);
      var map = { d: p.d, h: pad(p.h), m: pad(p.m), s: pad(p.s) };
      Object.keys(map).forEach(function (k) {
        var t = el.querySelector('[data-cd="' + k + '"]');
        if (t) t.textContent = map[k];
      });
      var y = el.querySelector('[data-cd="year"]');
      if (y) y.textContent = nt.y;
      var when = el.querySelector('[data-cd="local"]');
      if (when && !when.textContent) {
        when.textContent = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(nt.t));
      }
    });
  }

  /* ---------- dates & clocks ---------- */
  function persianDate(d, opts) {
    try {
      // Persian calendar, Latin script and digits (r7, #12)
      return new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', opts || { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
    } catch (e) { return ''; }
  }
  R5.persianDate = persianDate;
  function tickClocks() {
    var now = new Date();
    document.querySelectorAll('[data-today-fa]').forEach(function (el) { el.textContent = persianDate(now); });
    document.querySelectorAll('[data-tehran-time]').forEach(function (el) {
      try { el.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tehran' }).format(now); } catch (e) { /* ignore */ }
    });
    document.querySelectorAll('[data-date-fa]').forEach(function (el) {
      if (el.textContent) return;
      var d = new Date(el.getAttribute('data-date-fa') + 'T12:00:00');
      el.textContent = persianDate(d);
    });
  }

  /* ---------- visit № ---------- */
  function showVisit() {
    var v = G.visit();
    document.querySelectorAll('[data-visit-n]').forEach(function (el) { el.textContent = v.n; el.setAttribute('title', 'Pattern № ' + v.n + ' (add ?seed=' + v.n + ' to keep it)'); });
  }

  /* ---------- star cursor ---------- */
  function starCursor() {
    if (reduce || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var el = document.createElement('div');
    el.className = 'star-cursor'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<svg viewBox="-50 -50 100 100"><path d="M0-46 13-31 32-32 31-13 46 0 31 13 32 32 13 31 0 46-13 31-32 32-31 13-46 0-31-13-32-32-13-31Z" fill="none" stroke="currentColor" stroke-width="5"/><circle r="5" fill="currentColor"/></svg>';
    document.body.appendChild(el);
    var x = -100, y = -100, tx = -100, ty = -100, rot = 0, raf = 0;
    function loop() {
      raf = 0;
      var dx = tx - x, dy = ty - y;
      x += dx * 0.28; y += dy * 0.28; rot += Math.hypot(dx, dy) * 0.4;
      el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + rot + 'deg)';
      if (Math.abs(dx) + Math.abs(dy) > 0.4) raf = requestAnimationFrame(loop);
    }
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY;
      var over = e.target.closest && e.target.closest('[data-star-cursor]');
      el.classList.toggle('on', !!over);
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    document.addEventListener('pointerleave', function () { el.classList.remove('on'); });
  }

  /* ---------- reveal ---------- */
  function reveal() {
    var els = document.querySelectorAll('[data-reveal]');
    if (!('IntersectionObserver' in window) || reduce) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- chrome patterns ---------- */
  function chrome() {
    var fr = document.querySelector('canvas[data-girih="frieze"]');
    if (fr) G.mount(fr, { mode: 'line', scale: 9, glowRadius: 120, bloom: false, width: 1, track: document.querySelector('.frieze') });
    var ft = document.querySelector('canvas[data-girih="footer"]');
    if (ft) {
      var foot = ft.closest('.foot');
      var ctl = G.mount(ft, { mode: 'line', scale: 38, bloom: false, track: foot });
      var base = ctl.angle;
      // the footer pattern turns as you move across it
      foot.addEventListener('pointermove', function (e) {
        if (reduce) return;
        var r = foot.getBoundingClientRect();
        ctl.setAngle(Math.max(4, Math.min(78, base - 22 + 44 * (e.clientX - r.left) / r.width)));
      }, { passive: true });
    }
  }

  /* sticky header height, for sticky stages below it */
  function topHeight() {
    var top = document.querySelector('.top');
    if (top) doc.style.setProperty('--top-h', top.offsetHeight + 'px');
  }

  function init() {
    topHeight();
    window.addEventListener('resize', topHeight);
    showVisit();
    setNowruz(nowruzWanted(), false);
    document.querySelectorAll('[data-nowruz-toggle]').forEach(function (b) {
      b.addEventListener('click', function () { setNowruz(!doc.classList.contains('nowruz'), true); });
    });
    document.querySelectorAll('[data-reroll]').forEach(function (b) {
      b.addEventListener('click', function () { G.visit().reroll(); showVisit(); });
    });
    tickCountdowns(); tickClocks();
    setInterval(tickCountdowns, 1000);
    setInterval(tickClocks, 30000);
    chrome();
    starCursor();
    reveal();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
