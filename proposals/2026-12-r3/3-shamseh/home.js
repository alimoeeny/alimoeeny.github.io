/* Concept 3 landing: the 3D shamseh, cartouche hovers, scroll unfold, manuscript list. */
(function () {
  'use strict';
  const { $, $$, reduce } = Z, S = window.SITE;
  const medal = new Shamseh($('#medal'));

  $$('.cart').forEach(c => {
    const on = () => medal.setTone(c.dataset.tone), off = () => medal.setTone(null);
    c.addEventListener('pointerenter', on); c.addEventListener('pointerleave', off);
    c.addEventListener('focus', on); c.addEventListener('blur', off);
  });
  const hero = $('#hero');
  const onScroll = () => { const p = Math.min(1, Math.max(0, scrollY / (hero.offsetHeight * 0.7))); medal.setUnfold(p); hero.style.setProperty('--p', p.toFixed(3)); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // manuscript list: six essays with rosette numerals
  const picks = ['agents', 'cruelty', 'whatsaid', 'copper', 'delete', 'tracks'];
  $('#manu').innerHTML = picks.map((id, i) => {
    const e = S.essays.find(x => x.id === id);
    return `<li><a href="writing.html#read-${id}"><span class="rose sm" data-num="${i + 1}">${i + 1}</span>
      <span class="mt"><b>${e.t}</b><em>${e.q}</em></span><span class="md" data-num="${e.d.slice(0, 4)}">${e.d.slice(0, 4)}</span></a></li>`;
  }).join('');
  Z.setLang(Z.lang(), false); // re-apply numerals to the new nodes

  // reveal-on-scroll for illuminated frames
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('lit'); io.unobserve(e.target); } }), { threshold: .3 });
  $$('.illum, .manu li, .folio li').forEach(el => io.observe(el));
  if (reduce) $$('.illum, .manu li, .folio li').forEach(el => el.classList.add('lit'));
  addEventListener('scroll', () => { if (window.__fullshot) $$('.illum, .manu li, .folio li').forEach(el => el.classList.add('lit')); }, { passive: true });
})();
