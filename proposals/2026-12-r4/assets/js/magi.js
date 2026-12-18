/* Magi page: the ritual words, the fax/record view switch, linked field highlights, and "Read it". */
(function () {
  'use strict';
  const { $, $$ } = R4;

  // "Read. Type. Check. Repeat." lights up word by word, once
  const words = $('[data-words]');
  if (words) {
    if (!('IntersectionObserver' in window) || R4.reduce) words.classList.add('in');
    else { const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { words.classList.add('in'); io.disconnect(); } }, { rootMargin: '0px 0px -20% 0px' }); io.observe(words); }
  }

  // view switch: the fax, side by side, the record (on a phone: the fax or the record)
  const stage = $('#stage'), tabs = $$('[data-view]', $('.demo-ctl'));
  const phone = matchMedia('(max-width: 760px)');
  function view(v) {
    if (phone.matches && v === 'both') v = 'fax';
    stage.dataset.view = v;
    tabs.forEach(t => t.setAttribute('aria-selected', t.dataset.view === v));
  }
  tabs.forEach(t => t.addEventListener('click', () => { view(t.dataset.view); R4.sound.tink(); }));
  view(phone.matches ? 'fax' : 'both');
  phone.addEventListener('change', () => view(phone.matches ? 'fax' : 'both'));

  // linked highlight: a field on the fax and its line in the record light up together
  const pairs = k => $$('[data-k="' + k + '"]', stage);
  $$('[data-k]', stage).forEach(el => {
    el.addEventListener('pointerenter', () => pairs(el.dataset.k).forEach(x => x.classList.add('on')));
    el.addEventListener('pointerleave', () => pairs(el.dataset.k).forEach(x => x.classList.remove('on')));
  });

  // "Read it": the scan line passes over the fax and the record fills in, field by field
  const run = $('#run'), state = $('#recState');
  const rows = $$('.record dl > div', stage);
  run.addEventListener('click', () => {
    if (phone.matches) view('data');
    if (R4.reduce) { state.textContent = 'sent to LIS ✓'; return; }
    run.disabled = true; state.textContent = 'reading…';
    rows.forEach(r => r.classList.remove('got'));
    stage.classList.remove('reading'); void stage.offsetWidth; stage.classList.add('reading');
    rows.forEach((r, i) => setTimeout(() => { r.classList.add('got'); if (i === rows.length - 1) { state.textContent = 'sent to LIS ✓'; R4.sound.tink(); } }, 450 + i * 210));
    setTimeout(() => { stage.classList.remove('reading'); run.disabled = false; }, 450 + rows.length * 210 + 600);
  });
})();
