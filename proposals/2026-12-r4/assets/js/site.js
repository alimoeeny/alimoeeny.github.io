/* Round 4 shared behaviour: per-visit girih (frames, bands, footer loom), Nowruz mode and countdown,
   Persian date and Tehran time, sound (off by default), calm reveals. Plain script, works from file://. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  const q = new URLSearchParams(location.search);
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  const fa = Girih.fa;
  const R4 = window.R4 = { $, $$, store, fa, get reduce() { return mq.matches; } };

  // ------------------------------------------------------------ seed: one pattern per visit (kept for the whole session)
  function pickSeed() {
    if (q.get('seed')) return +q.get('seed') || 1005;
    let s = null; try { s = sessionStorage.getItem('r4-seed'); } catch (e) {}
    return s ? +s : 1000 + Math.floor(Math.random() * 9000);
  }
  function design(seed) {
    const r = Girih.rng(seed);
    const tilings = ['4.8.8', '4.6.12', '3.12.12', '6.6.6'];
    return { seed, tiling: tilings[Math.floor(r() * tilings.length)], theta: 0.98 + r() * 0.3 };
  }
  R4.setSeed = function (seed) {
    R4.seed = seed; R4.design = design(seed);
    try { sessionStorage.setItem('r4-seed', seed); } catch (e) {}
    $$('[data-seed-no]').forEach(el => { el.textContent = fa(seed); });
    $$('[data-seed-meta]').forEach(el => { el.textContent = R4.design.tiling + ' · θ ' + Math.round(R4.design.theta * 180 / Math.PI) + '°'; });
    drawAll();
  };
  const SIDE = { '4.8.8': 1, '4.6.12': .55, '3.12.12': .6, '6.6.6': 1.05 };

  // ------------------------------------------------------------ arch frames (fixed tiling per project, angle from the seed)
  function drawFrame(el, dTheta) {
    const host = $('.frame', el); if (!host) return;
    const tiling = el.dataset.frame || R4.design.tiling;
    const s = (+el.dataset.side || 22) * (SIDE[tiling] || 1);
    host.innerHTML = Girih.panel({ tiling, side: s, theta: R4.design.theta + (dTheta || 0), w: 480, h: 640, line: 'rgba(246,241,231,.62)', width: 1.4, bg: 'none' });
  }
  // the one hover effect an arch gets: its girih slowly "breathes" (the contact angle opens by ~10°)
  function breathe(el, to) {
    if (R4.reduce) return;
    const from = el._dt || 0, t0 = performance.now(), dur = 1100;
    cancelAnimationFrame(el._raf);
    (function step(t) {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el._dt = from + (to - from) * e; drawFrame(el, el._dt);
      if (k < 1) el._raf = requestAnimationFrame(step);
    })(t0);
  }
  $$('[data-frame]').forEach(el => {
    const hot = el.closest('a, [tabindex]') || el;
    hot.addEventListener('pointerenter', () => breathe(el, .17));
    hot.addEventListener('pointerleave', () => breathe(el, 0));
    hot.addEventListener('focus', () => breathe(el, .17));
    hot.addEventListener('blur', () => breathe(el, 0));
  });

  // ------------------------------------------------------------ bands and the footer loom
  function drawBand(el) {
    const strip = $('.strip', el); if (!strip) return;
    const w = Math.max(320, Math.round(strip.clientWidth || 1200)), h = Math.round(strip.clientHeight || 34);
    const d = R4.design;
    strip.innerHTML = Girih.panel({ tiling: d.tiling, side: 9 * (SIDE[d.tiling] || 1) * (h / 34), theta: d.theta, w, h, line: 'currentColor', width: 1, bg: 'none' });
  }
  let loomTheta = null;
  function drawLoom(theta) {
    const el = $('.loom'); if (!el) return;
    const w = Math.max(320, el.clientWidth), h = el.clientHeight || 120, d = R4.design;
    el.innerHTML = Girih.panel({ tiling: d.tiling, side: 20 * (SIDE[d.tiling] || 1) * (h / 120), theta: theta == null ? d.theta : theta, w, h, line: 'currentColor', width: 1.2, bg: 'none' });
  }
  function drawAll() { $$('[data-frame]').forEach(el => drawFrame(el, el._dt)); $$('.band').forEach(drawBand); drawLoom(loomTheta); }

  const loom = $('.loom');
  if (loom) {
    let raf = 0;
    loom.addEventListener('pointermove', e => {
      if (R4.reduce) return;
      const b = loom.getBoundingClientRect(), k = (e.clientX - b.left) / b.width;
      loomTheta = 0.62 + k * 0.85;                   // ~35° to ~84°: the whole family of stars
      cancelAnimationFrame(raf); raf = requestAnimationFrame(() => drawLoom(loomTheta));
    });
    loom.addEventListener('pointerleave', () => { loomTheta = null; drawLoom(); });
  }
  $$('[data-reseed]').forEach(b => b.addEventListener('click', () => { R4.setSeed(1000 + Math.floor(Math.random() * 9000)); R4.sound.tink(); }));
  let rw = innerWidth;
  addEventListener('resize', () => { if (Math.abs(innerWidth - rw) < 40) return; rw = innerWidth; $$('.band').forEach(drawBand); drawLoom(loomTheta); });

  // ------------------------------------------------------------ sound: off by default, only ever on an explicit click
  let ctx = null, soundOn = store.get('r4-sound') === '1';
  function ac() { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) ctx = new C(); } return ctx; }
  function tone(f, t, dur, gain, type) {
    const a = ac(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0, a.currentTime + t);
    g.gain.linearRampToValueAtTime(gain, a.currentTime + t + .006);
    g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + t + dur);
    o.connect(g).connect(a.destination); o.start(a.currentTime + t); o.stop(a.currentTime + t + dur + .05);
  }
  R4.sound = {
    get on() { return soundOn; },
    tink() { if (!soundOn) return; tone(2093, 0, .5, .05); tone(3136, 0, .3, .02); },            // a glazed tile, tapped
    knock() { if (!soundOn) return; [0, .17].forEach(t => { tone(110, t, .16, .22, 'triangle'); tone(72, t, .2, .18); }); }, // wood
    chime() { if (!soundOn) return; [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * .12, 1.2, .04)); }      // spring
  };
  function syncSound() { $$('[data-sound]').forEach(b => { b.setAttribute('aria-pressed', soundOn); const l = $('.state', b); if (l) l.textContent = soundOn ? 'on' : 'off'; }); }
  $$('[data-sound]').forEach(b => b.addEventListener('click', () => { soundOn = !soundOn; store.set('r4-sound', soundOn ? '1' : '0'); syncSound(); R4.sound.tink(); }));
  syncSound();

  // ------------------------------------------------------------ Nowruz: countdown chip, mode, sabzeh
  const nz = Girih.nextNowruz();
  const days = Math.floor((nz.at - new Date()) / 864e5);   // same as the countdown's day count
  $$('[data-nz-days]').forEach(el => { el.textContent = fa(days); });
  $$('[data-nz-year]').forEach(el => { el.textContent = fa(nz.year); });
  $$('[data-nz-local]').forEach(el => {
    try { el.textContent = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(nz.at); } catch (e) { el.textContent = nz.at.toString(); }
  });
  $$('.sabzeh').forEach(s => {
    const r = Girih.rng(s.dataset.seed ? +s.dataset.seed : 7); let b = '';
    for (let i = 0; i < 64; i++) {
      const x = 1 + i * 1.55 + r(), h = 12 + r() * 24, bend = (r() - .5) * 9;
      b += `<path style="--d:${Math.round(r() * 700)}" d="M${x.toFixed(1)} 40 Q${(x + bend / 2).toFixed(1)} ${(40 - h / 2).toFixed(1)} ${(x + bend).toFixed(1)} ${(40 - h).toFixed(1)}"/>`;
    }
    s.innerHTML = `<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">${b}</svg>`;
  });
  const live = document.createElement('p'); live.className = 'sr'; live.setAttribute('aria-live', 'polite'); document.body.appendChild(live);
  function setNowruz(on, user) {
    document.body.classList.toggle('nowruz', on);
    $$('.nz-chip').forEach(b => b.setAttribute('aria-pressed', on));
    if (user) { store.set('r4-nowruz', on ? '1' : '0'); live.textContent = on ? 'Nowruz mode on. Spring palette.' : 'Nowruz mode off.'; if (on) R4.sound.chime(); }
    document.dispatchEvent(new CustomEvent('nowruz', { detail: on }));
  }
  R4.setNowruz = setNowruz;
  const saved = store.get('r4-nowruz');
  // On by itself during the thirteen days of the Nowruz holidays (until Sizdah Bedar), unless switched off.
  const holiday = nz.sincePrev >= 0 && nz.sincePrev < 13;
  setNowruz(q.has('nowruz') ? q.get('nowruz') !== '0' : saved ? saved === '1' : holiday, false);
  $$('.nz-chip').forEach(b => b.addEventListener('click', () => setNowruz(!document.body.classList.contains('nowruz'), true)));

  // the live countdown to Sal-e Tahvil (the exact equinox moment), wherever an element asks for it
  const cd = $('[data-countdown]');
  if (cd) {
    const parts = { d: $('[data-cd=d]', cd), h: $('[data-cd=h]', cd), m: $('[data-cd=m]', cd), s: $('[data-cd=s]', cd) };
    const tick = () => {
      let t = Math.max(0, nz.at - new Date()) / 1000;
      const d = Math.floor(t / 86400); t -= d * 86400;
      const h = Math.floor(t / 3600); t -= h * 3600;
      const m = Math.floor(t / 60), s = Math.floor(t - m * 60);
      const pad = n => fa(String(n).padStart(2, '0'));
      parts.d.textContent = fa(d); parts.h.textContent = pad(h); parts.m.textContent = pad(m); parts.s.textContent = pad(s);
    };
    tick(); setInterval(tick, 1000);
  }

  // ------------------------------------------------------------ Persian date and the time in Tehran
  $$('[data-fadate]').forEach(el => { el.textContent = Girih.persianDate(new Date(), { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }); });
  const teh = $$('[data-tehran]');
  if (teh.length) {
    const f = () => { let s; try { s = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tehran', hour: '2-digit', minute: '2-digit' }).format(new Date()); } catch (e) { s = ''; } teh.forEach(el => { el.textContent = s; }); };
    f(); setInterval(f, 30000);
  }

  // ------------------------------------------------------------ header hairline once you scroll, calm reveals, print
  const bar = $('.bar');
  if (bar) { const on = () => bar.classList.toggle('scrolled', scrollY > 8); on(); addEventListener('scroll', on, { passive: true }); }
  const rv = $$('.rv');
  if ('IntersectionObserver' in window && !R4.reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(el => io.observe(el));
  } else rv.forEach(el => el.classList.add('in'));
  $$('[data-print]').forEach(b => b.addEventListener('click', () => print()));
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  R4.setSeed(pickSeed());
})();
