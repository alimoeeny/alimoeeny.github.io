/* Pub Club page: the question types itself once (then you choose), citations find their papers,
   and the wall of sources sorts by study design (a hand-rolled FLIP, no library). */
(function () {
  'use strict';
  const { $, $$ } = R4;

  // ---- the question box: types once on arrival, then only when you pick an example
  const typed = $('#typed'), chips = $$('.chips button');
  let job = 0;
  function type(text) {
    const me = ++job;
    if (R4.reduce) { typed.textContent = text; return; }
    let k = 0; typed.textContent = '';
    (function step() {
      if (me !== job) return;
      typed.textContent = text.slice(0, ++k);
      if (k < text.length) setTimeout(step, 28 + Math.random() * 34);
    })();
  }
  chips.forEach(b => b.addEventListener('click', () => {
    chips.forEach(c => c.setAttribute('aria-pressed', c === b));
    type(b.textContent); R4.sound.tink();
  }));
  setTimeout(() => type(chips[0] ? chips[0].textContent : typed.textContent), 700);

  // ---- the wall of 18 sources, coloured by study design (counts from the public page)
  const DESIGNS = [
    ['Systematic review', 1, 'var(--cobalt)'], ['Randomised trial', 6, 'var(--turq)'], ['Clinical trial, randomisation not stated', 2, '#8fcfcb'],
    ['Guideline', 1, 'var(--pome)'], ['Review', 4, 'var(--saffron)'], ['Case report', 1, 'var(--leaf)'], ['No design given', 3, '#cdc3ae']
  ];
  const tiles = [];
  DESIGNS.forEach(([name, n, c], d) => { for (let i = 0; i < n; i++) tiles.push({ d, name, c }); });
  const rnd = Girih.rng(18);
  const order = tiles.map((t, i) => [rnd(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const wall = $('#wall');
  const TL = ['4.8.8', '4.6.12', '6.6.6', '4.8.8', '3.12.12', '4.8.8', '6.6.6'];
  wall.innerHTML = order.map((i, k) => {
    const t = tiles[i];
    return `<div class="src" data-d="${t.d}" data-i="${i}" style="--c:${t.c}" title="${t.name}">${Girih.medallion({ tiling: TL[t.d], side: TL[t.d] === '4.8.8' ? 16 : TL[t.d] === '6.6.6' ? 18 : 9, theta: 1.15, radius: 40, line: '#17130f', width: 1.4, ring: false, bg: 'transparent' })}<span>${k + 1}</span></div>`;
  }).join('');
  $('#legend').innerHTML = DESIGNS.map(([n, c, col]) => `<li><i style="background:${col}"></i>${n} <b>${c}</b></li>`).join('');

  // citations point at (illustrative) tiles
  const CITE = { 1: [1, 2], 2: [7], 3: [8, 0], 4: [12], 5: [14, 15] };
  $$('.cite').forEach(b => {
    const on = () => { $$('.src', wall).forEach(s => s.classList.toggle('lit', CITE[b.dataset.c].includes(+s.dataset.i))); wall.classList.add('focus'); b.classList.add('on'); };
    const off = () => { $$('.src', wall).forEach(s => s.classList.remove('lit')); wall.classList.remove('focus'); b.classList.remove('on'); };
    b.addEventListener('pointerenter', on); b.addEventListener('pointerleave', off);
    b.addEventListener('focus', on); b.addEventListener('blur', off);
    b.addEventListener('click', () => { on(); R4.sound.tink(); });
  });

  // ---- sort by design: First, Last, Invert, Play
  const btn = $('#sortBtn'); let sorted = false;
  btn.addEventListener('click', () => {
    const els = $$('.src', wall);
    const first = new Map(els.map(e => [e, e.getBoundingClientRect()]));
    sorted = !sorted;
    const by = sorted ? (a, b) => (+a.dataset.d - +b.dataset.d) || (+a.dataset.i - +b.dataset.i) : (a, b) => order.indexOf(+a.dataset.i) - order.indexOf(+b.dataset.i);
    els.sort(by).forEach(e => wall.appendChild(e));
    btn.textContent = sorted ? 'Back to as found' : 'Sort by study design';
    btn.setAttribute('aria-pressed', sorted);
    R4.sound.tink();
    if (R4.reduce) return;
    els.forEach((e, k) => {
      const a = first.get(e), b = e.getBoundingClientRect();
      const dx = a.left - b.left, dy = a.top - b.top;
      if (!dx && !dy) return;
      e.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.2,.7,.2,1)', delay: k * 12, fill: 'backwards' });
    });
  });
})();
