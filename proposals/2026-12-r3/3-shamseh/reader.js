/* Concept 3 writing index + essay reader. */
(function () {
  'use strict';
  const { $, $$, reduce } = Z, S = window.SITE, fa = Girih.fa;
  const readable = S.essays.filter(e => e.id && S.texts[e.id]);
  const isFa = () => Z.lang() === 'fa';
  const num = n => isFa() ? fa(n) : String(n);

  // ---------- chapters
  const order = ['brains', 'ideas', 'living'];
  function renderChapters() {
    let k = 0;
    $('#chapters').innerHTML = order.map((s, ci) => {
      const sec = S.sections[s];
      const items = S.essays.filter(e => e.s === s).map(e => {
        k++; const can = e.id && S.texts[e.id];
        return `<li class="${can ? 'can' : ''}"><a href="${can ? '#read-' + e.id : '#'}" ${can ? `data-read="${e.id}"` : ''}>
          <span class="rose sm" data-num="${k}">${num(k)}</span>
          <span class="mt"><b>${e.t}</b><em>${e.q}</em></span>
          <span class="md">${num(e.d.slice(0, 4))} · ${num(e.m)} ${isFa() ? 'دقیقه' : 'min'}${can ? ' <i class="star" title="Opens in the reader">✦</i>' : ''}</span></a></li>`;
      }).join('');
      return `<section class="chapter illum"><header class="ch-h"><span class="ch-n">${isFa() ? 'فصل ' + fa(ci + 1) : 'Chapter ' + (ci + 1)}</span>
        <h2>${isFa() ? sec.fa : sec.en}</h2><span class="ch-fa" lang="fa">${isFa() ? sec.en : sec.fa}</span><p>${sec.blurb}</p></header><ol class="manu">${items}</ol></section>`;
    }).join('');
    $$('#chapters .illum').forEach(el => { if (!el.querySelector('.cn')) ['tl', 'tr', 'bl', 'br'].forEach(c => { const s = document.createElement('span'); s.className = 'cn ' + c; s.innerHTML = $('.w-latest .cn').innerHTML; el.appendChild(s); }); });
    $$('#chapters .manu li').forEach(li => li.classList.add('lit'));
    $$('[data-read]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); open(a.dataset.read, 0); }));
  }
  renderChapters();
  document.addEventListener('langchange', () => { renderChapters(); if (cur) fill(cur); });

  // ---------- reader
  const R = $('#reader'), page = $('#rPage'), scroller = $('#rScroll'), prog = $('#rProg');
  const C = 2 * Math.PI * 18; prog.style.strokeDasharray = C; prog.style.strokeDashoffset = C;
  let cur = null, lastFocus = null;

  function fill(id) {
    const e = S.essays.find(x => x.id === id), i = readable.indexOf(e);
    $('#rKicker').textContent = (isFa() ? S.sections[e.s].fa : S.sections[e.s].en) + ' · ' + (isFa() ? Girih.persianDate(new Date(e.d), { year: 'numeric', month: 'long', day: 'numeric' }) : new Date(e.d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }));
    $('#rTitle').textContent = e.t;
    const q = S.texts.whatsaidQuotes;
    $('#rBody').innerHTML = S.texts[id].map((p, k) => `<p${k === 0 ? ' class="first"' : ''}>${p
      .replace('{ar}', `<span class="rtl ar" lang="ar" dir="rtl">«${q.ar}»</span>`)
      .replace('{fa}', `<span class="rtl fa" lang="fa" dir="rtl">«${q.fa}»</span>`)}</p>`).join('');
    $('#rNote').textContent = isFa() ? 'متن اصلی به انگلیسی است. ترجمه‌ی فارسی: به‌زودی.' : 'From ali.moeeny.com, ' + e.d.slice(0, 4) + '. Lightly cleaned (spacing, two typos).';
    $('#rFolio').textContent = (isFa() ? 'برگ ' : 'Folio ') + num(i + 1) + ' / ' + num(readable.length);
    $('#rPrev').disabled = i === 0; $('#rNext').disabled = i === readable.length - 1;
  }

  function open(id, dir) {
    const first = R.hidden;
    if (first) { lastFocus = document.activeElement; R.hidden = false; document.body.classList.add('reading'); }
    const swap = () => { cur = id; fill(id); scroller.scrollTop = 0; onScroll(); history.replaceState(null, '', '#read-' + id); };
    if (!first && !reduce && dir) {
      const sign = (isFa() ? -dir : dir);
      page.animate([{ transform: 'perspective(1600px) rotateY(0)', opacity: 1 }, { transform: `perspective(1600px) rotateY(${-sign * 80}deg)`, opacity: 0 }], { duration: 320, easing: 'ease-in' }).onfinish = () => {
        swap();
        page.animate([{ transform: `perspective(1600px) rotateY(${sign * 80}deg)`, opacity: 0 }, { transform: 'perspective(1600px) rotateY(0)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
      };
    } else {
      swap();
      if (first && !reduce) page.animate([{ transform: 'translateY(40px) scale(.97)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
    page.focus({ preventScroll: true });
  }
  function close() { R.hidden = true; document.body.classList.remove('reading'); cur = null; history.replaceState(null, '', location.pathname + location.search); if (lastFocus) lastFocus.focus(); }
  function step(d) { if (!cur) return; const i = readable.findIndex(e => e.id === cur) + d; if (i >= 0 && i < readable.length) open(readable[i].id, d); }
  function onScroll() { const max = scroller.scrollHeight - scroller.clientHeight; const p = max > 0 ? scroller.scrollTop / max : 1; prog.style.strokeDashoffset = C * (1 - p); }

  scroller.addEventListener('scroll', onScroll, { passive: true });
  $$('[data-close]', R).forEach(b => b.addEventListener('click', close));
  $('#rPrev').addEventListener('click', () => step(-1));
  $('#rNext').addEventListener('click', () => step(1));
  addEventListener('keydown', e => {
    if (R.hidden) return;
    if (e.key === 'Escape') close();
    // in Persian (RTL) the next page is to the left
    if (e.key === 'ArrowRight') step(isFa() ? -1 : 1);
    if (e.key === 'ArrowLeft') step(isFa() ? 1 : -1);
  });
  const m = /^#read-(\w+)/.exec(location.hash); if (m && S.texts[m[1]]) open(m[1], 0);
})();
