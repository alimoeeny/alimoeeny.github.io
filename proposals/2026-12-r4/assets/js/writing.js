/* Writing index: the archive as a strip of stars, room filter, the list. */
(function () {
  'use strict';
  const { $, $$, fa } = R4;
  const S = window.SITE;
  const slug = s => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  // live URL of an old post on ali.moeeny.com, from the Jekyll file names
  R4.postURL = function (d, t) {
    const c = S.slugs[d] || []; if (!c.length) return 'https://ali.moeeny.com/posts/';
    const want = slug(t);
    const best = c.find(x => x.toLowerCase() === want) || c.find(x => want.startsWith(x.toLowerCase().slice(0, 10))) || c[0];
    return 'https://ali.moeeny.com/posts/' + best + '/';
  };
  R4.essayURL = e => (e.id && S.texts[e.id]) ? (e.id === 'agents' ? 'essay.html' : 'essay.html?id=' + e.id) : R4.postURL(e.d, e.t);
  const isLocal = e => !!(e.id && S.texts[e.id]);
  const pyear = d => { try { return new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric' }).format(new Date(d + 'T12:00')); } catch (x) { return ''; } };
  const gdate = d => new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const words = e => (S.texts[e.id] || []).join(' ').split(/\s+/).length;
  const mins = e => isLocal(e) ? Math.max(1, Math.round(words(e) / 230)) : e.m;

  // ---- the archive strip: one eight-pointed star per post, the fifteen picks glazed in their room's colour
  const STAR = 'M12 1.5l2.4 5.8 5.8-2.4-2.4 5.8 5.8 2.4-5.8 2.4 2.4 5.8-5.8-2.4-2.4 5.8-2.4-5.8-5.8 2.4 2.4-5.8-5.8-2.4 5.8-2.4-2.4-5.8 5.8 2.4z';
  const pickOf = ([d, t]) => S.essays.find(e => e.d === d && slug(e.t).slice(0, 14) === slug(t).slice(0, 14));
  const arc = $('#arc'), tip = $('#arcTip');
  arc.innerHTML = S.archive.map(a => {
    const p = pickOf(a), href = p ? '#e-' + slug(p.t) : R4.postURL(a[0], a[1]);
    return `<a role="listitem" class="star ${p ? 'pick r-' + p.s : ''}" href="${href}" data-t="${a[1].replace(/"/g, '&quot;')}" data-d="${a[0]}" aria-label="${a[1].replace(/"/g, '&quot;')}, ${a[0].slice(0, 4)}${p ? ' (in the list below)' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR}"/></svg></a>`;
  }).join('');
  $('#arcCount').textContent = S.archive.length;
  $$('.star', arc).forEach(s => {
    const show = () => { tip.textContent = s.dataset.d.slice(0, 4) + ' · ' + s.dataset.t; };
    s.addEventListener('pointerenter', show); s.addEventListener('focus', show);
    s.addEventListener('click', e => {
      if (!s.classList.contains('pick')) return;
      e.preventDefault();
      const li = document.querySelector(s.getAttribute('href'));
      if (!li) return;
      if (li.hidden) setRoom('all');
      li.scrollIntoView({ behavior: R4.reduce ? 'auto' : 'smooth', block: 'center' });
      li.classList.remove('flash'); void li.offsetWidth; li.classList.add('flash');
      R4.sound.tink();
    });
  });
  arc.addEventListener('pointerleave', () => { tip.textContent = 'Hover a star'; });

  // ---- the list, newest first
  const list = $('#list');
  const all = S.essays.slice().sort((a, b) => b.d.localeCompare(a.d));
  list.innerHTML = all.map(e => {
    const local = isLocal(e), href = R4.essayURL(e), sec = S.sections[e.s];
    const q = e.id === 'whatsaid' ? `<i lang="fa" class="fa-text">${S.texts.whatsaidQuotes.fa}</i>` : `<i>${e.q}</i>`;
    return `<li id="e-${slug(e.t)}" data-s="${e.s}"><a href="${href}"${local ? '' : ' rel="noopener"'}>
      <span class="when"><b>${gdate(e.d)}</b> ${e.d.slice(0, 4)}<span lang="fa" class="fa-text">${pyear(e.d)}</span></span>
      <span class="what"><b>${e.t}${local ? '' : ' <span class="ext" title="On the current site">↗</span>'}</b>${q}</span>
      <span class="meta"><span class="room r-${e.s}">${sec.en}</span><span>${mins(e)} min</span></span>
    </a></li>`;
  }).join('');

  // ---- rooms
  const blurb = $('#blurb');
  function setRoom(s, user) {
    $$('#rooms button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === s));
    $$('li', list).forEach(li => { li.hidden = s !== 'all' && li.dataset.s !== s; });
    const n = $$('li:not([hidden])', list).length;
    blurb.textContent = s === 'all' ? 'All three rooms, newest first.' : `${S.sections[s].blurb} ${n} essays.`;
    $$('.star.pick', arc).forEach(st => st.classList.toggle('dim', s !== 'all' && !st.classList.contains('r-' + s)));
    if (user) { const u = new URL(location.href); if (s === 'all') u.searchParams.delete('room'); else u.searchParams.set('room', s); history.replaceState(null, '', u); R4.sound.tink(); }
  }
  $$('#rooms button').forEach(b => b.addEventListener('click', () => setRoom(b.dataset.s, true)));
  const r0 = new URLSearchParams(location.search).get('room');
  setRoom(S.sections[r0] ? r0 : 'all');
})();
