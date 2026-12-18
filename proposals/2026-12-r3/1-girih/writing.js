/* Concept 1 writing index: the archive as a girih, filters, search. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const fa = Girih.fa, S = window.SITE;
  const norm = t => t.toLowerCase().replace(/[’'?,.]/g, '').replace(/\s+/g, ' ').trim();
  const picked = new Map(S.essays.map(e => [norm(e.t).slice(0, 28), e]));
  const findPick = t => picked.get(norm(t).slice(0, 28));

  // ---------- the archive as a pattern
  const host = $('#archive'), tip = $('#tip');
  function drawArchive() {
    const w = host.clientWidth || 1200;
    const cols = w > 900 ? 17 : w > 560 ? 9 : 6;
    const rows = Math.ceil(S.archive.length / cols);
    const L = 20, s = L * (1 + Math.SQRT2);
    let defs = '', stars = '', squares = '';
    const theta = 68 * Math.PI / 180;
    S.archive.forEach(([d, t], k) => {
      const i = Math.floor(k / rows), j = k % rows; // column-major: time flows left to right
      const p = Girih.regular(i * s, j * s, 8, L, 0, 'oct');
      const pick = findPick(t), isFa = /[\u0600-\u06FF]/.test(t);
      const cls = pick ? 'lit' : isFa ? 'fa' : '';
      stars += `<g class="st ${cls}" data-k="${k}" ${pick ? `data-id="${pick.id || ''}" data-t="${encodeURIComponent(pick.t)}"` : ''} tabindex="${pick ? 0 : -1}">
        <path class="oc" d="${Girih.pathD(p.verts)}"/><path class="sh" d="${Girih.pathD(Girih.hankin(p, theta))}"/></g>`;
    });
    for (let i = 0; i < cols - 1; i++) for (let j = 0; j < rows - 1; j++) {
      const q = Girih.regular((i + .5) * s, (j + .5) * s, 4, L, Math.PI / 4, 'sq');
      squares += `<path d="${Girih.pathD(Girih.hankin(q, theta))}"/>`;
    }
    const pad = s * .6;
    host.innerHTML = `<svg viewBox="${-pad} ${-pad} ${(cols - 1) * s + 2 * pad} ${(rows - 1) * s + 2 * pad}">
      <g class="sqs">${squares}</g>${stars}</svg>`;
    $$('.st', host).forEach(g => {
      const k = +g.dataset.k, [d, t] = S.archive[k];
      const show = () => { tip.innerHTML = `<b lang="fa">${fa(k + 1)}</b> ${t} <i>${d}</i>`; g.classList.add('hov'); };
      g.addEventListener('pointerenter', show); g.addEventListener('focus', show);
      g.addEventListener('pointerleave', () => g.classList.remove('hov'));
      g.addEventListener('click', () => { const id = 'e-' + Girih.hash(S.archive[k][1]); const row = document.getElementById(id) || (g.dataset.t && $(`[data-title="${g.dataset.t}"]`)); if (row) { row.scrollIntoView({ behavior: 'smooth', block: 'center' }); row.classList.add('flash'); setTimeout(() => row.classList.remove('flash'), 1600); } });
    });
  }
  drawArchive(); addEventListener('resize', () => { clearTimeout(drawArchive.t); drawArchive.t = setTimeout(drawArchive, 150); });

  // ---------- list
  const list = $('#list');
  list.innerHTML = S.essays.map((e, i) => `
    <li data-s="${e.s}" data-title="${encodeURIComponent(e.t)}" ${e.id ? `id="${e.id}"` : ''}><a href="#${e.id || ''}">
      <span class="star">${essayStar(e.t, SEC_COLOR[e.s])}</span>
      <span class="no" lang="fa">${fa(String(i + 1).padStart(2, '0'))}</span>
      <span class="t"><b>${e.t}</b><em>${e.q}</em></span>
      <span class="meta">${S.sections[e.s].en} <i lang="fa">${S.sections[e.s].fa}</i><br>${e.d.slice(0, 4)} · ${e.m} min</span>
    </a></li>`).join('');
  $('#latestStar').innerHTML = essayStar(S.latest.t, '#2bc4b4', 44);

  let section = 'all', query = '';
  function apply() {
    let n = 0;
    $$('li', list).forEach(li => {
      const e = S.essays.find(x => encodeURIComponent(x.t) === li.dataset.title);
      const ok = (section === 'all' || e.s === section) && (!query || norm(e.t + ' ' + e.q).includes(query));
      li.classList.toggle('out', !ok); if (ok) n++;
    });
    $('#empty').hidden = n > 0;
    $$('.st', host).forEach(g => {
      const t = g.dataset.t && decodeURIComponent(g.dataset.t), e = t && S.essays.find(x => x.t === t);
      g.classList.toggle('dim', !!e && !((section === 'all' || e.s === section) && (!query || norm(e.t + ' ' + e.q).includes(query))));
    });
  }
  $$('#chips button').forEach(b => b.addEventListener('click', () => { $$('#chips button').forEach(x => x.classList.toggle('on', x === b)); section = b.dataset.s; apply(); }));
  $('#q').addEventListener('input', e => { query = norm(e.target.value); apply(); });
})();
