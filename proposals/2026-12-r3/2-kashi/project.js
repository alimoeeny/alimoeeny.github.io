/* Concept 2 project page (Pub Club): typed questions, citation -> source wall, Flip sort. */
(function () {
  'use strict';
  const { $, $$, reduce } = K;

  // ---- typed questions (all from the public pubclub.health page)
  const QS = ['latest blood pressure management guidelines', 'Is folic acid good for you', 'Is it better to rinse or not rinse after you brush your teeth?', 'What treatment options are available for primary visual snow syndrome?'];
  const typed = $('#typed');
  if (reduce) typed.textContent = QS[0];
  else (async function loop() {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    for (let i = 0; ; i = (i + 1) % QS.length) {
      for (let k = 1; k <= QS[i].length; k++) { typed.textContent = QS[i].slice(0, k); await wait(38 + Math.random() * 40); }
      await wait(1600);
      for (let k = QS[i].length; k >= 0; k -= 2) { typed.textContent = QS[i].slice(0, k); await wait(14); }
      await wait(250);
    }
  })();

  // ---- the wall of 18 sources, coloured by study design (counts from the public page)
  const DESIGNS = [
    ['Systematic review', 1, 'var(--cobalt)'], ['Randomised trial', 6, 'var(--turq)'], ['Clinical trial, randomisation not stated', 2, '#7cc8c4'],
    ['Guideline', 1, 'var(--pome)'], ['Review', 4, 'var(--saffron)'], ['Case report', 1, 'var(--leaf)'], ['No design given', 3, '#bdb3a0']
  ];
  const tiles = [];
  DESIGNS.forEach(([name, n, c], d) => { for (let i = 0; i < n; i++) tiles.push({ d, name, c }); });
  // shuffle deterministically so the wall starts "as found"
  const rnd = Girih.rng(18);
  const order = tiles.map((t, i) => [rnd(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const wall = $('#wall');
  const TL = ['4.8.8', '4.6.12', '6.6.6', '4.8.8', '3.12.12', '4.8.8', '6.6.6'];
  wall.innerHTML = order.map((i, k) => {
    const t = tiles[i];
    return `<div class="src" data-d="${t.d}" data-i="${i}" style="--c:${t.c}" title="${t.name}">${Girih.medallion({ tiling: TL[t.d], side: TL[t.d] === '4.8.8' ? 16 : TL[t.d] === '6.6.6' ? 18 : 9, theta: 1.15, radius: 40, line: '#15120f', width: 2, ring: false, bg: 'transparent' })}<span>${k + 1}</span></div>`;
  }).join('');
  $('#legend').innerHTML = DESIGNS.map(([n, c, col]) => `<li><i style="background:${col}"></i>${n} <b>${c}</b></li>`).join('');

  // citations 1..5 point at (illustrative) tiles
  const CITE = { 1: [1, 2], 2: [7], 3: [8, 0], 4: [12], 5: [14, 15] };
  $$('.cite').forEach(b => {
    const on = () => { $$('.src').forEach(s => s.classList.toggle('lit', CITE[b.dataset.c].includes(+s.dataset.i))); wall.classList.add('focus'); b.classList.add('on'); };
    const off = () => { $$('.src').forEach(s => s.classList.remove('lit')); wall.classList.remove('focus'); b.classList.remove('on'); };
    b.addEventListener('pointerenter', on); b.addEventListener('pointerleave', off); b.addEventListener('focus', on); b.addEventListener('blur', off);
  });

  // ---- sort by design with GSAP Flip
  const btn = $('#sortBtn'); let sorted = false;
  btn.addEventListener('click', () => {
    const els = $$('.src', wall);
    const state = window.Flip && !reduce ? Flip.getState(els) : null;
    sorted = !sorted;
    const by = sorted ? (a, b) => (+a.dataset.d - +b.dataset.d) || (+a.dataset.i - +b.dataset.i) : (a, b) => order.indexOf(+a.dataset.i) - order.indexOf(+b.dataset.i);
    els.sort(by).forEach(e => wall.appendChild(e));
    btn.textContent = sorted ? 'Shuffle back' : 'Sort by study design';
    if (state) Flip.from(state, { duration: .9, ease: 'power3.inOut', stagger: .02, absolute: true });
  });

  if (!window.gsap || reduce) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.from('.pc-arch', { clipPath: 'inset(100% 0 0 0)', duration: 1.3, ease: 'expo.out' });
  gsap.from('.pc-arch .frame svg', { rotate: 30, scale: 1.8, duration: 2, ease: 'expo.out' });
  gsap.from('.pc-arch-in > *', { y: 30, opacity: 0, stagger: .08, duration: .8, delay: .4, ease: 'power3.out' });
  gsap.from('.how-tiles li', { y: 80, rotate: (i) => [-4, 2, -2][i], opacity: 0, stagger: .12, duration: .9, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.how-tiles', start: 'top 85%' } });
  gsap.from('.src', { scale: 0, rotate: 90, duration: .6, ease: 'back.out(2)', stagger: { each: .04, from: 'random' }, scrollTrigger: { trigger: '#wall', start: 'top 85%' } });
  gsap.from('.says .big', { xPercent: -10, opacity: 0, duration: 1, scrollTrigger: { trigger: '.says', start: 'top 80%' } });
  gsap.from('.then-card', { y: 50, opacity: 0, stagger: .1, duration: .7, scrollTrigger: { trigger: '.then-grid', start: 'top 85%' } });
})();
