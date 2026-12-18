/* Concept 1 page wiring: seed, hero field, card hovers, bands, medallions, lists. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const fa = Girih.fa;

  const bar = $('.bar');
  const solid = () => bar && bar.classList.toggle('solid', bar.hasAttribute('data-solid') || scrollY > (document.body.classList.contains('home') ? innerHeight * 0.6 : 40));
  addEventListener('scroll', solid, { passive: true }); solid();

  // ---- seed: ?seed=1234 to share one; otherwise a fresh one per visit
  const qs = new URLSearchParams(location.search);
  let seed = +qs.get('seed') || (Math.floor(Math.random() * 9000) + 1000);

  function labelSeed(spec) {
    $$('#seedNo, #seedNo2').forEach(el => el && (el.textContent = fa(spec.seed)));
    const m = $('#seedMeta');
    if (m) m.textContent = spec.fold + '-fold · ' + spec.tiling + ' · θ ' + Math.round(spec.theta * 180 / Math.PI) + '°';
  }

  // ---- hero
  const canvas = $('#field');
  let field = null;
  if (canvas) {
    field = new GirihField(canvas, { seed, host: $('#hero') });
    labelSeed(field.spec);
    $('#seed').addEventListener('click', () => {
      seed = Math.floor(Math.random() * 9000) + 1000;
      field.reseed(seed); labelSeed(field.spec);
      history.replaceState(null, '', '?seed=' + seed);
    });
    $$('.now .card').forEach(card => {
      const on = () => { field.setAccent(card.dataset.accent); field.setTheta(+card.dataset.theta); field.setDim(card.dataset.dim ? 0.6 : 0); document.body.dataset.focus = card.classList[1]; };
      const off = () => { field.setAccent('#2bc4b4'); field.setTheta(null); field.setDim(0); delete document.body.dataset.focus; };
      card.addEventListener('pointerenter', on); card.addEventListener('pointerleave', off);
      card.addEventListener('focus', on); card.addEventListener('blur', off);
    });
  }

  // ---- divider bands: small, slow, non-interactive fields
  const b1 = $('#band1'), b2 = $('#band2');
  if (b1) new GirihField(b1, { seed: seed + 1, tiling: '4.6.12', side: 13, theta: 1.05, interactive: true, host: b1, scrollMorph: false, strap: 1.4, halo: 4, glow: 90, bg: '#f4a81d', line: '#0a1446', dark: '#f4a81d', accent: '#d6334f', fills: { dod: '#f7bb47', hex: '#f4a81d', sq: '#e89a10' } });
  if (b2) new GirihField(b2, { seed: seed + 2, tiling: '4.8.8', side: 16, theta: 1.2, interactive: true, host: b2, scrollMorph: false, strap: 1.4, halo: 4, glow: 90, bg: '#2bc4b4', line: '#0a1446', dark: '#2bc4b4', accent: '#f4efe4', fills: { oct: '#45d0c1', sq: '#1fae9f' } });

  // ---- medallions in cards
  $$('.med').forEach(el => {
    el.innerHTML = Girih.medallion({ tiling: el.dataset.tiling, side: el.dataset.tiling === '4.8.8' ? 26 : 15, theta: +el.dataset.theta * Math.PI / 180, radius: 60, line: el.dataset.line, width: 2.2, fills: {}, bg: 'rgba(5,10,36,.6)' });
  });
  const jali = $('.jali');
  if (jali) jali.innerHTML = Girih.medallion({ tiling: '6.6.6', side: 12, theta: 1.25, radius: 120, line: '#d6334f', width: 1.6, ring: false });

  // ---- per-essay medallion, seeded from the title
  window.SEC_COLOR = { brains: '#13267a', ideas: '#d6334f', living: '#138f83' };
  const TL = ['4.8.8', '4.6.12', '3.12.12', '6.6.6'];
  window.essayStar = function (title, color, r) {
    const rnd = Girih.rng(Girih.hash(title));
    const tiling = TL[Math.floor(rnd() * TL.length)];
    return Girih.medallion({ tiling, side: tiling === '4.8.8' ? 16 + rnd() * 8 : tiling === '6.6.6' ? 18 + rnd() * 6 : 9 + rnd() * 4, theta: (50 + rnd() * 28) * Math.PI / 180, radius: r || 44, line: color || '#0a1446', width: 1.6, bg: 'transparent' });
  };

  const list = $('#essays');
  if (list && window.SITE) {
    const picks = ['agents', 'cruelty', 'copper', 'delete', 'whatsaid', 'duality'];
    const es = picks.map(id => SITE.essays.find(e => e.id === id));
    list.innerHTML = es.map((e, i) => `
      <li><a href="writing.html#${e.id}">
        <span class="star">${essayStar(e.t, SEC_COLOR[e.s])}</span>
        <span class="no" lang="fa">${fa(String(i + 1).padStart(2, '0'))}</span>
        <span class="t"><b>${e.t}</b><em>${e.q}</em></span>
        <span class="meta">${SITE.sections[e.s].en} · ${e.d.slice(0, 4)}</span>
      </a></li>`).join('');
  }

  // ---- almanac: live Persian date + Nowruz countdown
  const fd = $('#faDate'); if (fd) fd.textContent = Girih.persianDate(new Date());
  const nz = $('#nowruz'); if (nz) nz.textContent = fa(Girih.daysToNowruz()) + ' روز مانده';
})();
