/* Concept 2 shared: tile frames, Nowruz mode, Persian date, tile bands. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const fa = Girih.fa;
  window.K = { $, $$, reduce: matchMedia('(prefers-reduced-motion: reduce)').matches };

  const PAL = {
    cobalt: '#1f3fae', turq: '#12a5a0', saffron: '#f2a81a', pome: '#c8253f', ink: '#15120f', glaze: '#f7f2e8', leaf: '#3c8d4e'
  };
  K.PAL = PAL;

  // tile frames behind each arch: a panel of girih, tiled in glaze + colour
  $$('[data-tiling]').forEach(el => {
    const f = $('.frame', el); if (!f) return;
    const c = el.classList.contains('magi') ? PAL.turq : el.classList.contains('pub') ? PAL.saffron : PAL.pome;
    f.innerHTML = Girih.panel({ tiling: el.dataset.tiling, side: el.dataset.tiling === '4.8.8' ? 22 : el.dataset.tiling === '6.6.6' ? 22 : 12, theta: 1.12, w: 480, h: 640,
      line: PAL.glaze, width: 2.4, bg: PAL.cobalt, fills: { oct: c, dod: c, hex: el.dataset.tiling === '6.6.6' ? c : PAL.glaze, sq: PAL.glaze, tri: PAL.glaze } });
  });

  // a row of square tiles (used for the marquee and the footer)
  K.tiles = function (n, size) {
    const kinds = [
      { tiling: '4.8.8', side: 30, bg: PAL.cobalt, fills: { oct: PAL.turq, sq: PAL.glaze }, line: PAL.glaze },
      { tiling: '4.6.12', side: 15, bg: PAL.glaze, fills: { dod: PAL.saffron, hex: PAL.cobalt, sq: PAL.turq }, line: PAL.ink },
      { tiling: '6.6.6', side: 28, bg: PAL.turq, fills: { hex: PAL.glaze }, line: PAL.cobalt },
      { tiling: '4.8.8', side: 30, bg: PAL.pome, fills: { oct: PAL.glaze, sq: PAL.saffron }, line: PAL.ink },
      { tiling: '3.12.12', side: 16, bg: PAL.saffron, fills: { dod: PAL.glaze, tri: PAL.pome }, line: PAL.cobalt }
    ];
    let out = '';
    for (let i = 0; i < n; i++) {
      const k = kinds[i % kinds.length];
      out += '<span class="tile-sq">' + Girih.panel(Object.assign({ w: size, h: size, theta: 1.15, width: 2.2 }, k)) + '</span>';
    }
    return out;
  };
  const track = $('#track'); if (track) track.innerHTML = K.tiles(24, 140) + K.tiles(24, 140);
  const ft = $('#footTiles'); if (ft) ft.innerHTML = K.tiles(14, 120);

  // Persian date
  const fd = $('#faDate'); if (fd) fd.textContent = Girih.persianDate(new Date(), { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  // Nowruz mode: spring palette, sabzeh (sprouts) grow at the foot of each arch, the haft-sin row appears
  const btn = $('#nowruzBtn');
  const HS = [['سبزه', 'Sabzeh', 'sprouts: rebirth'], ['سمنو', 'Samanu', 'wheat pudding: strength'], ['سنجد', 'Senjed', 'oleaster: love'], ['سیر', 'Sir', 'garlic: health'], ['سیب', 'Sib', 'apple: beauty'], ['سماق', 'Somāq', 'sumac: sunrise'], ['سرکه', 'Serkeh', 'vinegar: patience']];
  const hs = $('#hs');
  if (hs) hs.innerHTML = HS.map(([f, e, m], i) => `<li style="--i:${i}"><b lang="fa">${f}</b><span>${e}</span><i>${m}</i></li>`).join('');
  const nd = $('#nzDays'); if (nd) nd.textContent = fa(Girih.daysToNowruz());
  $$('.sabzeh').forEach(s => { let b = ''; for (let i = 0; i < 46; i++) { const x = 2 + i * 2.1 + Math.random(), h = 14 + Math.random() * 22, bend = (Math.random() - .5) * 8; b += `<path d="M${x} 40 Q${x + bend / 2} ${40 - h / 2} ${x + bend} ${40 - h}" />`; } s.innerHTML = `<svg viewBox="0 0 100 40" preserveAspectRatio="none">${b}</svg>`; });

  function setNowruz(on, animate) {
    document.body.classList.toggle('nowruz', on);
    if (btn) btn.setAttribute('aria-pressed', on);
    try { localStorage.setItem('k-nowruz', on ? '1' : '0'); } catch (e) {}
    if (!window.gsap || K.reduce || !animate) return;
    if (on) {
      gsap.fromTo('.sabzeh path', { scaleY: 0 }, { scaleY: 1, transformOrigin: '50% 100%', duration: 1.4, ease: 'elastic.out(1,.5)', stagger: { each: .008, from: 'random' } });
      gsap.fromTo('.hs li', { y: 30, opacity: 0, rotate: -6 }, { y: 0, opacity: 1, rotate: 0, duration: .6, ease: 'back.out(2)', stagger: .07 });
    }
  }
  const q = new URLSearchParams(location.search);
  let saved = null; try { saved = localStorage.getItem('k-nowruz'); } catch (e) {}
  setNowruz(q.has('nowruz') ? q.get('nowruz') !== '0' : saved === '1', false);
  if (btn) btn.addEventListener('click', () => setNowruz(!document.body.classList.contains('nowruz'), true));
})();
