/* Concept 1 project page: strike-through words and the fax -> data scrollytelling. Vanilla JS. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  // strike "Read. Type. Check. Repeat." one by one when it comes into view
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.5 });
  $$('#rtcr, .quote, .slide').forEach(el => io.observe(el));

  // the scrollytelling: progress 0..1 across the tall section drives 4 steps and the pattern behind
  const sec = $('#scrolly'), steps = $$('#steps li'), fax = $('#fax'), rec = $('#record'), state = $('#recState');
  const keys = ['patient', 'dob', 'mrn', 'provider', 'tests', 'dx', 'specimen'];
  const sf = new GirihField($('#sfield'), { seed: 7, tiling: '4.8.8', side: 30, theta: 0.04, interactive: false, scrollMorph: false, intro: false,
    bg: '#f4efe4', line: '#13267a', dark: '#f4efe4', strap: 1.2, halo: 3, alpha: .22, fills: {} });

  function update() {
    if (window.__fullshot) $$('#rtcr, .quote, .slide').forEach(el => el.classList.add('in'));
    const r = sec.getBoundingClientRect(), total = r.height - innerHeight;
    const p = window.__fullshot ? 0.99 : Math.min(1, Math.max(0, -r.top / total));
    const step = Math.min(3, Math.floor(p * 4.0001));
    steps.forEach((li, i) => li.classList.toggle('on', i <= step));
    sec.dataset.step = step;
    // fields light up one by one through steps 1-2
    const k = Math.max(0, Math.min(1, (p - 0.2) / 0.5));
    const n = Math.round(k * keys.length);
    keys.forEach((key, i) => {
      $$('[data-k="' + key + '"]', fax).forEach(f => f.classList.toggle('hit', i < n));
      $$('[data-k="' + key + '"]', rec).forEach(f => f.classList.toggle('fill', i < n && p > 0.45));
    });
    fax.style.setProperty('--tilt', (-4 + Math.min(1, p / 0.7) * 4).toFixed(2) + 'deg');
    state.textContent = ['waiting for fax…', 'reading…', 'structured ✓', 'sent ✓'][step];
    // tiling (paper) -> stars (data)
    sf.setTheta(4 + Math.min(1, p / 0.8) * 64);
  }
  addEventListener('scroll', update, { passive: true }); addEventListener('resize', update); update();

  // hover a field on either side to see its twin
  $$('[data-k]').forEach(el => {
    el.addEventListener('pointerenter', () => $$('[data-k="' + el.dataset.k + '"]').forEach(t => t.classList.add('pair')));
    el.addEventListener('pointerleave', () => $$('[data-k="' + el.dataset.k + '"]').forEach(t => t.classList.remove('pair')));
  });
})();
