/* Essay reader: renders any essay we have the text for (?id=…, default "agents"), with a tiled initial,
   both calendars, a margin note, reading progress, copy link and a larger-text toggle. */
(function () {
  'use strict';
  const { $, store } = R4;
  const S = window.SITE;
  const id = new URLSearchParams(location.search).get('id') || 'agents';
  const e = S.essays.find(x => x.id === id && S.texts[x.id]) || S.essays.find(x => x.id === 'agents');
  const sec = S.sections[e.s];
  const slug = s => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const live = () => { const c = S.slugs[e.d] || []; const w = slug(e.t); const b = c.find(x => x.toLowerCase() === w) || c.find(x => w.startsWith(x.toLowerCase().slice(0, 10))) || c[0]; return 'https://ali.moeeny.com/posts/' + (b ? b + '/' : ''); };
  const date = new Date(e.d + 'T12:00');

  // Margin notes: the only editorial addition to Ali's text, set apart from it.
  const NOTES = {
    agents: { at: 'The major obstacle here', mark: 'The major obstacle here, in my opinion is the input.', note: 'Nine years later this is the problem <a class="ul-on" href="magi.html">Magi</a> works on: lab orders still arrive as faxes.' },
    cruelty: { at: 'As someone who was born', note: 'Ali grew up in Iran. He now builds software for medicine in the US.' }
  };

  // ---- head
  document.title = e.t + ' · Ali Moeeny';
  $('#eTitle').textContent = e.t;
  const room = $('#eRoom'); room.href = 'writing.html?room=' + e.s; room.innerHTML = `${sec.en} <span lang="fa">${sec.fa}</span>`;
  const t = $('#eDate'); t.dateTime = e.d; t.textContent = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  try { $('#eFaDate').textContent = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { day: 'numeric', month: 'long', year: 'numeric' }).format(date); } catch (x) {}
  const paras = S.texts[e.id];
  const mins = Math.max(1, Math.round(paras.join(' ').split(/\s+/).length / 230));
  $('#eMin').textContent = mins + ' min read';
  $('#eOrig').href = live();

  // ---- body
  const n = NOTES[e.id] || {};
  const Q = S.texts.whatsaidQuotes || {};
  const html = paras.map((p, i) => {
    let s = p.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    s = s.replace('{ar}', `<span lang="ar" dir="rtl" class="rtl-q">${Q.ar}</span>`).replace('{fa}', `<span lang="fa" dir="rtl" class="rtl-q">${Q.fa}</span>`);
    if (n.mark && s.includes(n.mark)) s = s.replace(n.mark, '<mark>' + n.mark + '</mark>');
    if (i === 0) s = s.replace(/^(\W*)(\w)/, (m, pre, ch) => `${pre}<span class="initial" aria-hidden="true">${ch}</span><span class="sr">${ch}</span>`);
    const note = n.at && p.startsWith(n.at) ? `<aside class="side"><span class="side-k">Note</span>${n.note}</aside>` : '';
    return `<p${i === 0 ? ' class="first"' : ''}>${s}</p>${note}`;
  }).join('');
  $('#eBody').innerHTML = html;

  // the margin note sits level with the paragraph it belongs to (on wide screens; below it otherwise)
  const side = $('.side');
  const levelNote = () => { if (side && side.previousElementSibling) side.style.top = side.previousElementSibling.offsetTop + 'px'; };
  levelNote(); addEventListener('resize', levelNote); document.fonts && document.fonts.ready.then(levelNote);

  // ---- previous / next among the essays we can show here
  const local = S.essays.filter(x => x.id && S.texts[x.id]).sort((a, b) => a.d.localeCompare(b.d));
  const k = local.indexOf(e), prev = local[k - 1], next = local[k + 1];
  const url = x => x.id === 'agents' ? 'essay.html' : 'essay.html?id=' + x.id;
  $('#eNext').innerHTML =
    (prev ? `<a class="prev" href="${url(prev)}"><span class="kicker">← Earlier · ${prev.d.slice(0, 4)}</span><b>${prev.t}</b></a>` : '<span></span>') +
    (next ? `<a class="nxt" href="${url(next)}"><span class="kicker">Later · ${next.d.slice(0, 4)} →</span><b>${next.t}</b></a>` : '<a class="nxt" href="writing.html"><span class="kicker">All essays →</span><b>Back to the fifteen</b></a>');

  // ---- reading progress
  const bar = $('#progress'), art = $('#essay');
  const prog = () => {
    const r = art.getBoundingClientRect(), total = r.height - innerHeight * .6;
    bar.style.transform = `scaleX(${Math.max(0, Math.min(1, -r.top / Math.max(1, total)))})`;
  };
  addEventListener('scroll', prog, { passive: true }); addEventListener('resize', prog); prog();

  // ---- copy link, larger text
  const cl = $('#copyLink');
  cl.addEventListener('click', async () => {
    const href = location.protocol === 'file:' ? live() : location.href;
    let ok = false; try { await navigator.clipboard.writeText(href); ok = true; } catch (x) {}
    cl.firstElementChild.textContent = ok ? 'Copied ✓' : href;
    cl.classList.toggle('done', ok); R4.sound.tink();
    setTimeout(() => { cl.firstElementChild.textContent = 'Copy link'; cl.classList.remove('done'); }, 2200);
  });
  const sz = $('#sizeBtn');
  const setSize = big => { document.body.classList.toggle('big-text', big); sz.setAttribute('aria-pressed', big); store.set('r4-big', big ? '1' : '0'); };
  setSize(store.get('r4-big') === '1');
  sz.addEventListener('click', () => { setSize(!document.body.classList.contains('big-text')); prog(); levelNote(); });
})();
