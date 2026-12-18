/*!
 * review.js: element-level review comments for any web page. No dependencies, no build, no token.
 *
 *   <script src="review.js" defer
 *           data-repo="owner/name"                 GitHub repo the issue goes to
 *           data-labels="feedback,project:website" labels for the issue
 *           data-title="Website review"            issue title prefix
 *           data-ignore-params="seed,nowruz"       query params that don't make a different page
 *           data-button="on|off"></script>         show the small floating button when review is off
 *
 * Turn it on with ?review (or the floating button). It stays on while you move between pages
 * (sessionStorage) until you press Exit or open a page with ?review=0.
 * In review mode, hovering outlines elements; clicking one pins a numbered marker and opens a comment box.
 * Each comment stores the page, a stable CSS selector, a text snapshot and where on the element you clicked,
 * and lives in localStorage. The side panel lists every comment (all pages): edit, resolve, delete, locate.
 * "Send to GitHub" opens a pre-filled new-issue page; if the URL would be too long it copies Markdown instead.
 *
 * When review is off, the only thing on the page is the button (inside a shadow root, position: fixed),
 * or nothing at all with data-button="off". No global CSS, no layout change, nothing in print.
 */
(function () {
  'use strict';
  if (window.__reviewJS) return;
  window.__reviewJS = true;

  // ------------------------------------------------------------------ config
  const me = document.currentScript || document.querySelector('script[src*="review.js"]');
  const ds = (me && me.dataset) || {};
  const CFG = {
    repo: ds.repo || 'alimoeeny/alimoeeny.github.io',
    labels: (ds.labels || 'feedback,project:website').split(',').map(s => s.trim()).filter(Boolean),
    title: ds.title || 'Website review',
    button: ds.button !== 'off',
    ignore: ['review', 'rv'].concat((ds.ignoreParams || '').split(',').map(s => s.trim()).filter(Boolean)),
    maxUrl: 7600            // GitHub rejects new-issue URLs somewhere past ~8 KB
  };
  const KEY = 'review.js:v1:' + CFG.repo;
  const ON_KEY = 'review.js:on';
  const q = new URLSearchParams(location.search);

  // ------------------------------------------------------------------ storage
  const ls = {
    read() { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && Array.isArray(d.comments)) return d; } catch (e) {} return { v: 1, next: 1, comments: [] }; },
    write(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch (e) { toast('Could not save: storage is full or blocked.'); return false; } }
  };
  let db = ls.read();
  const save = () => ls.write(db);
  const ss = {
    get() { try { return sessionStorage.getItem(ON_KEY) === '1'; } catch (e) { return false; } },
    set(v) { try { sessionStorage.setItem(ON_KEY, v ? '1' : '0'); } catch (e) {} }
  };

  // ------------------------------------------------------------------ page identity
  const IGNORE_PARAMS = CFG.ignore;
  function pageKey(loc) {
    loc = loc || location;
    let p = decodeURIComponent(loc.pathname);
    const i = p.indexOf('/proposals/');
    p = i >= 0 ? p.slice(i + 1) : p.replace(/^\/+/, '');
    if (!p || p.endsWith('/')) p += 'index.html';
    const sp = new URLSearchParams(loc.search); IGNORE_PARAMS.forEach(k => sp.delete(k));
    const s = sp.toString();
    return p + (s ? '?' + s : '');
  }
  const PAGE = pageKey();
  function cleanHref() { const u = new URL(location.href); IGNORE_PARAMS.forEach(k => u.searchParams.delete(k)); u.hash = ''; return u.href; }

  // ------------------------------------------------------------------ helpers
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const vp = () => innerWidth + '×' + innerHeight;
  const device = w => (w || innerWidth) <= 600 ? 'mobile' : (w || innerWidth) <= 1080 ? 'tablet' : 'desktop';
  const ago = t => { const s = (Date.now() - t) / 1000; if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' h ago'; return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  const INLINE = /^(a|abbr|b|bdi|bdo|cite|code|data|dfn|em|i|kbd|mark|q|s|samp|small|span|strong|sub|sup|time|u|var|wbr)$/i;
  function textOf(el) {
    if (!el) return '';
    if (el.localName === 'img') return el.alt ? '[image: ' + el.alt + ']' : '[image: ' + (el.getAttribute('src') || '').split('/').pop() + ']';
    if (el.localName === 'svg' || el.localName === 'canvas') return '[' + el.localName + (el.getAttribute('aria-label') ? ': ' + el.getAttribute('aria-label') : '') + ']';
    // textContent rather than innerText (immune to CSS such as text-transform), with a space wherever
    // the text crosses into another block, so "<h2>Writing</h2><a>All</a>" reads "Writing All"
    let t = '', last = null;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.parentElement && /^(script|style|template|noscript)$/i.test(n.parentElement.localName)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      let b = n.parentElement; while (b && b !== el && INLINE.test(b.localName)) b = b.parentElement;
      t += (last && b !== last ? ' ' : '') + n.data; last = b;
    }
    t = norm(t);
    return t || norm(el.getAttribute('aria-label') || el.getAttribute('title') || el.getAttribute('alt'));
  }
  const snap = el => { const t = textOf(el); return t.length > 160 ? t.slice(0, 157) + '…' : t; };

  // A selector that survives reloads: an id if there is one (or data-review-id), else a path of
  // tag + meaningful classes + :nth-of-type from the nearest id'd ancestor. State classes are skipped.
  const STATE = /^(in|on|off|is-.*|has-.*|active|open|opened|closed|hover|focus|lit|scrolled|rv|knocked|rattle|selected|current|show|hidden|visible|nowruz|js)$/;
  function sel(el) {
    if (el.dataset && el.dataset.reviewId) return '[data-review-id="' + CSS.escape(el.dataset.reviewId) + '"]';
    const parts = [];
    let n = el;
    while (n && n.nodeType === 1 && n !== document.documentElement) {
      if (n.id && !/^\d/.test(n.id) && document.querySelectorAll('#' + CSS.escape(n.id)).length === 1) { parts.unshift('#' + CSS.escape(n.id)); break; }
      if (n === document.body) { parts.unshift('body'); break; }
      let part = n.localName;
      const cls = Array.from(n.classList || []).filter(c => !STATE.test(c) && !/\d{3,}/.test(c)).slice(0, 2);
      if (cls.length) part += '.' + cls.map(c => CSS.escape(c)).join('.');
      const p = n.parentElement;
      if (p) {
        const same = Array.from(p.children).filter(c => c.localName === n.localName);
        if (same.length > 1) part += ':nth-of-type(' + (same.indexOf(n) + 1) + ')';
      }
      parts.unshift(part);
      n = p;
    }
    return parts.join(' > ');
  }
  function shortSel(s) { const p = s.split(' > '); return p.length > 3 ? '… > ' + p.slice(-3).join(' > ') : s; }

  // Find the element a comment is anchored to: selector first, then the text snapshot.
  function resolve(c) {
    let el = null;
    try { el = document.querySelector(c.selector); } catch (e) {}
    const same = x => { const t = snap(x); return !c.text || t === c.text || (c.text.length > 24 && t.slice(0, 24) === c.text.slice(0, 24)); };
    if (el && same(el)) return { el, how: 'ok' };
    if (c.text && c.text.length > 2) {
      const cands = Array.from(document.querySelectorAll(c.tag || '*')).filter(x => !isOurs(x) && snap(x) === c.text);
      if (cands.length) return { el: cands[0], how: 'moved' };
    }
    if (el) return { el, how: 'changed' };
    return { el: null, how: 'missing' };
  }
  const visible = r => r && r.width > 0 && r.height > 0;

  // ------------------------------------------------------------------ DOM: one host, one shadow root
  let host = null, root = null, on = false, pick = true, panelOpen = false, filter = 'open';
  let hoverEl = null, draft = null, editing = null, raf = 0;
  const isOurs = n => host && (n === host || host.contains(n));

  const CSS_TEXT = `
:host { all: initial; }
* { box-sizing: border-box; }
.r { --ink:#16181d; --mut:#6b7280; --line:#e5e7eb; --bg:#fff; --hl:#e0198b; --hl2:rgba(224,25,139,.08); --ok:#0f9d58;
  font: 13px/1.45 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: var(--ink); -webkit-font-smoothing: antialiased; }
button { font: inherit; color: inherit; cursor: pointer; }
.fab { position: fixed; right: 16px; bottom: 16px; z-index: 2147483646; height: 36px; min-width: 36px; padding: 0 10px; border-radius: 18px; border: 0;
  background: var(--ink); color: #fff; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 4px 16px rgba(0,0,0,.18); opacity: .55; transition: opacity .2s, transform .2s; }
.fab:hover, .fab:focus-visible { opacity: 1; transform: translateY(-1px); }
.fab svg { width: 16px; height: 16px; }
.fab .n { font-weight: 700; font-size: 12px; } .fab .n:empty { display: none; }
.fab .t { font-size: 12px; font-weight: 600; max-width: 0; overflow: hidden; white-space: nowrap; transition: max-width .3s; }
.fab:hover .t, .fab:focus-visible .t { max-width: 120px; }
.on .fab { display: none; }

.hl { position: fixed; z-index: 2147483640; pointer-events: none; border: 2px solid var(--hl); background: var(--hl2); border-radius: 3px; display: none; transition: all .08s ease-out; }
.hl b { position: absolute; left: -2px; top: -22px; background: var(--hl); color: #fff; font: 600 11px/20px ui-monospace, SFMono-Regular, Menlo, monospace; padding: 0 6px; border-radius: 3px 3px 3px 0; white-space: nowrap; max-width: 60vw; overflow: hidden; text-overflow: ellipsis; }
.hl.below b { top: auto; bottom: -22px; border-radius: 0 3px 3px 3px; }
.flash { position: fixed; z-index: 2147483640; pointer-events: none; border: 2px solid var(--hl); border-radius: 3px; animation: fl 1.4s ease-out forwards; }
@keyframes fl { 0% { box-shadow: 0 0 0 0 rgba(224,25,139,.5); } 70% { box-shadow: 0 0 0 14px rgba(224,25,139,0); } 100% { opacity: 0; } }

.mk { position: fixed; z-index: 2147483642; width: 26px; height: 26px; margin: -25px 0 0 -1px; /* the square corner points at the spot */ border-radius: 50% 50% 50% 4px; border: 2px solid #fff; background: var(--hl);
  color: #fff; font: 700 12px/22px system-ui, sans-serif; text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,.3); padding: 0; transition: transform .15s; }
.mk:hover, .mk.sel { transform: scale(1.18); }
.mk.res { background: #9ca3af; } .mk.draft { background: var(--ink); }
.mk.gone { display: none; }

.bar { position: fixed; left: 50%; bottom: 16px; transform: translateX(-50%); z-index: 2147483645; display: flex; align-items: center; gap: 4px; padding: 5px; background: var(--ink); color: #fff;
  border-radius: 12px; box-shadow: 0 8px 30px rgba(0,0,0,.25); white-space: nowrap; }
.r.po .bar { left: calc(50% - 190px); }
.bar .lbl { padding: 0 8px 0 10px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
.bar .lbl i { width: 8px; height: 8px; border-radius: 50%; background: var(--hl); box-shadow: 0 0 0 3px rgba(224,25,139,.3); }
.bar .hint { color: #9ca3af; padding: 0 8px; font-size: 12px; }
.bar button { background: transparent; border: 0; color: #fff; padding: 7px 10px; border-radius: 8px; display: inline-flex; gap: 6px; align-items: center; }
.bar button:hover { background: rgba(255,255,255,.1); }
.bar button[aria-pressed=true] { background: #fff; color: var(--ink); }
.bar .seg { display: inline-flex; background: rgba(255,255,255,.08); border-radius: 9px; padding: 2px; }
.bar .seg button { padding: 5px 10px; }
.bar .cnt { background: var(--hl); color: #fff; border-radius: 9px; padding: 0 6px; font-size: 11px; font-weight: 700; line-height: 17px; }

.panel { position: fixed; top: 0; right: 0; bottom: 0; width: 380px; max-width: 100vw; z-index: 2147483644; background: var(--bg); border-left: 1px solid var(--line);
  box-shadow: -12px 0 40px rgba(0,0,0,.08); display: flex; flex-direction: column; transform: translateX(105%); transition: transform .3s cubic-bezier(.2,.7,.2,1); }
.panel.open { transform: none; }
.ph { padding: 16px 16px 10px; border-bottom: 1px solid var(--line); }
.ph h2 { margin: 0 0 2px; font-size: 15px; display: flex; align-items: center; justify-content: space-between; }
.ph p { margin: 0; color: var(--mut); font-size: 12px; }
.x { background: none; border: 0; width: 28px; height: 28px; border-radius: 6px; font-size: 18px; line-height: 1; color: var(--mut); }
.x:hover { background: #f3f4f6; color: var(--ink); }
.tabs { display: flex; gap: 4px; margin-top: 12px; }
.tabs button { border: 1px solid var(--line); background: #fff; border-radius: 99px; padding: 3px 10px; font-size: 12px; }
.tabs button[aria-pressed=true] { background: var(--ink); color: #fff; border-color: var(--ink); }
.list { flex: 1; overflow: auto; padding: 6px 0 16px; }
.grp { padding: 14px 16px 4px; font: 600 11px ui-monospace, SFMono-Regular, Menlo, monospace; color: var(--mut); text-transform: uppercase; letter-spacing: .04em; display: flex; justify-content: space-between; gap: 8px; }
.grp a { color: var(--hl); text-decoration: none; text-transform: none; letter-spacing: 0; }
.it { margin: 6px 12px; padding: 10px 12px; border: 1px solid var(--line); border-radius: 10px; background: #fff; transition: border-color .2s, box-shadow .2s; }
.it:hover, .it.sel { border-color: #d1d5db; box-shadow: 0 2px 10px rgba(0,0,0,.05); }
.it.sel { border-color: var(--hl); }
.it.res { background: #fafafa; } .it.res .body { color: var(--mut); text-decoration: line-through; text-decoration-color: #d1d5db; }
.it .top { display: flex; gap: 8px; align-items: flex-start; }
.num { flex: none; width: 22px; height: 22px; border-radius: 50% 50% 50% 3px; background: var(--hl); color: #fff; font-weight: 700; font-size: 11px; display: grid; place-items: center; }
.res .num { background: #9ca3af; }
.quote { margin: 0; color: var(--mut); font-size: 12px; border-left: 2px solid var(--line); padding-left: 8px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.body { margin: 8px 0 0; white-space: pre-wrap; word-wrap: break-word; font-size: 13.5px; }
.meta { margin-top: 8px; display: flex; flex-wrap: wrap; gap: 4px 8px; align-items: center; color: var(--mut); font-size: 11px; }
.tag { border-radius: 4px; padding: 0 5px; background: #f3f4f6; font-size: 10.5px; font-weight: 600; }
.tag.warn { background: #fff4e5; color: #b45309; } .tag.bad { background: #fde8e8; color: #b91c1c; } .tag.sent { background: #e6f4ea; color: #137333; }
.acts { display: flex; gap: 2px; margin-top: 8px; margin-left: -6px; }
.acts button { background: none; border: 0; padding: 3px 6px; border-radius: 5px; font-size: 12px; color: var(--mut); }
.acts button:hover { background: #f3f4f6; color: var(--ink); }
.acts .del:hover { color: #b91c1c; background: #fde8e8; }
.empty { padding: 32px 24px; text-align: center; color: var(--mut); }
.empty b { display: block; color: var(--ink); font-size: 14px; margin-bottom: 4px; }
.pf { border-top: 1px solid var(--line); padding: 12px 16px 16px; display: grid; gap: 8px; }
.primary { background: var(--ink); color: #fff; border: 0; border-radius: 9px; padding: 10px 12px; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 8px; }
.primary:hover { background: #000; } .primary:disabled { opacity: .35; cursor: default; }
.primary svg { width: 16px; height: 16px; }
.row { display: flex; gap: 6px; }
.ghost { flex: 1; background: #fff; border: 1px solid var(--line); border-radius: 8px; padding: 7px 8px; font-size: 12px; }
.ghost:hover { border-color: #9ca3af; }
.small { color: var(--mut); font-size: 11px; margin: 0; text-align: center; }

.pop { position: fixed; z-index: 2147483647; width: 320px; background: #fff; border-radius: 12px; border: 1px solid var(--line); box-shadow: 0 16px 50px rgba(0,0,0,.22); padding: 12px; }
.pop .quote { -webkit-line-clamp: 3; }
.pop .sel { margin: 6px 0 0; font: 11px ui-monospace, SFMono-Regular, Menlo, monospace; color: var(--mut); word-break: break-all; display: flex; gap: 6px; align-items: center; justify-content: space-between; }
.pop .sel button { flex: none; background: #f3f4f6; border: 0; border-radius: 5px; padding: 2px 6px; font: 600 11px system-ui, sans-serif; color: var(--ink); }
.pop textarea { width: 100%; min-height: 92px; margin-top: 10px; resize: vertical; border: 1px solid var(--line); border-radius: 8px; padding: 8px 10px; font: 14px/1.4 system-ui, sans-serif; color: var(--ink); outline: none; }
.pop textarea:focus { border-color: var(--hl); box-shadow: 0 0 0 3px rgba(224,25,139,.12); }
.pop .btns { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; }
.pop .btns span { color: var(--mut); font-size: 11px; }
.pop .btns div { display: flex; gap: 6px; }
.pop .btns button { border-radius: 7px; padding: 6px 12px; border: 1px solid var(--line); background: #fff; }
.pop .btns button.go { background: var(--hl); border-color: var(--hl); color: #fff; font-weight: 600; }
.pop .btns button.go:disabled { opacity: .4; }

.modal { position: fixed; inset: 0; z-index: 2147483647; background: rgba(15,17,21,.4); display: grid; place-items: center; padding: 16px; }
.modal > div { width: min(640px, 100%); max-height: 86vh; display: flex; flex-direction: column; background: #fff; border-radius: 14px; padding: 18px; box-shadow: 0 30px 80px rgba(0,0,0,.3); }
.modal h3 { margin: 0 0 6px; font-size: 16px; } .modal p { margin: 0 0 10px; color: var(--mut); }
.modal textarea { flex: 1; min-height: 260px; width: 100%; font: 12px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace; border: 1px solid var(--line); border-radius: 8px; padding: 10px; color: var(--ink); }
.modal .row { margin-top: 10px; justify-content: flex-end; } .modal .row .ghost, .modal .row .primary { flex: none; padding: 8px 14px; }

.toast { position: fixed; left: 50%; bottom: 72px; transform: translateX(-50%) translateY(10px); z-index: 2147483647; background: var(--ink); color: #fff; padding: 9px 14px; border-radius: 9px;
  font-size: 13px; box-shadow: 0 8px 30px rgba(0,0,0,.25); opacity: 0; transition: opacity .25s, transform .25s; pointer-events: none; max-width: calc(100vw - 32px); }
.toast.show { opacity: 1; transform: translateX(-50%); pointer-events: auto; }
.toast button { background: none; border: 0; color: #f9a8d4; font-weight: 700; margin-left: 10px; padding: 0; }

@media (max-width: 640px) {
  .bar, .r.po .bar { left: 8px; right: 8px; transform: none; bottom: 8px; justify-content: space-between; }
  .bar .hint, .bar .lbl span { display: none; }
  .panel { width: 100vw; top: auto; height: 72vh; border-left: 0; border-top: 1px solid var(--line); border-radius: 14px 14px 0 0; transform: translateY(105%); }
  .pop { left: 8px !important; right: 8px; width: auto; top: auto !important; bottom: 64px; }
}
@media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
@media print { .r { display: none !important; } }
`;

  const ICON = {
    bubble: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.8-.8L3 21l1.9-5A8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5z"/></svg>',
    gh: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0a8 8 0 0 0-2.5 15.6c.4 0 .5-.2.5-.4v-1.5c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.3 1.9.9 2.4.7 0-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.5 7.5 0 0 1 4 0c1.5-1 2.2-.8 2.2-.8.4 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.1 0 3.1-1.9 3.7-3.6 3.9.3.3.6.8.6 1.5v2.2c0 .2.1.5.6.4A8 8 0 0 0 8 0z"/></svg>'
  };

  function mount() {
    if (host) return;
    host = document.createElement('div');
    host.id = 'review-root';
    host.setAttribute('data-review-ui', '');
    host.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;z-index:2147483647;';
    // appended to <html>, not <body>, so it never shifts :last-child or body-level layout
    document.documentElement.appendChild(host);
    root = host.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>' + CSS_TEXT + '</style><div class="r" part="review"></div>';
    addEventListener('beforeprint', () => { host.style.display = 'none'; });
    addEventListener('afterprint', () => { host.style.display = ''; });
  }
  const R = () => root.querySelector('.r');

  // ------------------------------------------------------------------ render
  const mine = () => db.comments.filter(c => c.page === PAGE);
  const openCount = () => db.comments.filter(c => c.status === 'open').length;

  function render() {
    if (!host) mount();
    const r = R();
    r.classList.toggle('on', on);
    r.classList.toggle('po', on && panelOpen);
    const oc = openCount();
    let h = '';
    if (!on) {
      if (CFG.button) h += `<button class="fab" data-a="on" title="Review mode: comment on any element of this page" aria-label="Turn on review mode">${ICON.bubble}<span class="t">Review</span><span class="n">${oc || ''}</span></button>`;
      r.innerHTML = h;
      return;
    }
    h += `<div class="hl" aria-hidden="true"><b></b></div>`;
    h += `<div class="bar" role="toolbar" aria-label="Review mode">
      <span class="lbl"><i></i><span>Review</span></span>
      <span class="seg" role="group" aria-label="Mode"><button data-a="pick" aria-pressed="${pick}" title="Click elements to comment (C)">Comment</button><button data-a="browse" aria-pressed="${!pick}" title="Use the page normally (B). Or hold Alt while clicking.">Browse</button></span>
      <span class="hint">${pick ? 'Click any element · Alt-click to follow links' : 'Browsing · comments stay pinned'}</span>
      <button data-a="panel" aria-pressed="${panelOpen}" title="All comments (L)">Comments <span class="cnt">${oc}</span></button>
      <button data-a="off" title="Exit review mode (the comments stay saved)">Exit</button>
    </div>`;
    h += `<aside class="panel ${panelOpen ? 'open' : ''}" aria-label="Review comments">${panelHTML()}</aside>`;
    h += `<div class="marks"></div>`;
    r.innerHTML = h;
    renderMarks();
    if (draft || editing) renderPop();
  }

  function panelHTML() {
    const all = db.comments;
    const pass = c => filter === 'all' || c.status === filter;
    const pages = {};
    all.filter(pass).forEach(c => { (pages[c.page] = pages[c.page] || []).push(c); });
    const order = Object.keys(pages).sort((a, b) => (a === PAGE ? -1 : b === PAGE ? 1 : a.localeCompare(b)));
    const nOpen = all.filter(c => c.status === 'open').length, nRes = all.length - nOpen;
    let h = `<div class="ph"><h2>Comments <button class="x" data-a="panel" aria-label="Close panel">×</button></h2>
      <p>${nOpen} open on ${new Set(all.filter(c => c.status === 'open').map(c => c.page)).size} page(s). Saved in this browser.</p>
      <div class="tabs" role="group" aria-label="Filter"><button data-f="open" aria-pressed="${filter === 'open'}">Open ${nOpen}</button><button data-f="resolved" aria-pressed="${filter === 'resolved'}">Resolved ${nRes}</button><button data-f="all" aria-pressed="${filter === 'all'}">All ${all.length}</button></div></div><div class="list">`;
    if (!order.length) {
      h += `<div class="empty"><b>${filter === 'resolved' ? 'Nothing resolved yet.' : 'No comments yet.'}</b>${filter === 'resolved' ? '' : 'Click any element on the page to pin a comment to it.'}</div>`;
    }
    order.forEach(p => {
      const here = p === PAGE;
      h += `<div class="grp"><span>${here ? 'This page · ' : ''}${esc(p)}</span>${here ? '' : `<a href="${esc(pages[p][0].href)}" data-open="${esc(pages[p][0].id)}">Open →</a>`}</div>`;
      pages[p].sort((a, b) => a.n - b.n).forEach(c => { h += itemHTML(c, here); });
    });
    h += `</div><div class="pf">
      <button class="primary" data-a="send" ${nOpen ? '' : 'disabled'}>${ICON.gh} Send ${nOpen} open comment${nOpen === 1 ? '' : 's'} to GitHub</button>
      <div class="row"><button class="ghost" data-a="md">Copy as Markdown</button><button class="ghost" data-a="export">Export</button><button class="ghost" data-a="import">Import</button>${nRes ? '<button class="ghost" data-a="clear">Clear resolved</button>' : ''}</div>
      <p class="small">Opens a pre-filled issue in ${esc(CFG.repo)} (labels: ${esc(CFG.labels.join(', '))}). No token needed.</p></div>`;
    return h;
  }

  function itemHTML(c, here) {
    const st = here ? resolve(c) : null;
    const where = st ? (st.how === 'missing' ? '<span class="tag bad">element not found</span>' : st.how === 'moved' ? '<span class="tag warn">re-anchored by text</span>' : st.how === 'changed' ? '<span class="tag warn">text changed</span>' : (!visible(st.el.getBoundingClientRect()) ? '<span class="tag">hidden at this width</span>' : '')) : '';
    const sel = (draft && draft.id === c.id) || (editing && editing.id === c.id) || (focusId === c.id);
    return `<div class="it ${c.status === 'resolved' ? 'res' : ''} ${sel ? 'sel' : ''}" data-id="${esc(c.id)}">
      <div class="top"><span class="num">${c.n}</span><p class="quote" title="${esc(c.selector)}">${esc(c.text || '(no text)') }</p></div>
      <p class="body">${esc(c.body)}</p>
      <div class="meta"><span>${esc(device(c.w))} ${esc(c.viewport)}</span><span>·</span><span title="${esc(new Date(c.updated || c.created).toLocaleString())}">${ago(c.updated || c.created)}</span>${where}${c.sent ? '<span class="tag sent">sent</span>' : ''}</div>
      <div class="acts">${here ? '<button data-c="locate">Locate</button>' : `<button data-c="go">Open page</button>`}<button data-c="edit">Edit</button><button data-c="toggle">${c.status === 'open' ? 'Resolve' : 'Reopen'}</button><button data-c="del" class="del">Delete</button></div>
    </div>`;
  }
  let focusId = null;

  // ------------------------------------------------------------------ markers (kept glued to their elements)
  function renderMarks() {
    const box = root && root.querySelector('.marks'); if (!box) return;
    let h = '';
    mine().forEach(c => { h += `<button class="mk ${c.status === 'resolved' ? 'res' : ''}" data-mk="${esc(c.id)}" aria-label="Comment ${c.n}: ${esc(c.body.slice(0, 60))}" title="${esc(c.body.slice(0, 140))}">${c.n}</button>`; });
    if (draft && !db.comments.some(c => c.id === draft.id)) h += `<button class="mk draft" data-mk="draft" aria-label="New comment">${db.next}</button>`;
    box.innerHTML = h;
    place();
  }
  const cache = new Map();
  function anchorOf(c) {
    let hit = cache.get(c.id);
    if (!hit || !hit.el || !hit.el.isConnected) { hit = c._el ? { el: c._el, how: 'ok' } : resolve(c); cache.set(c.id, hit); }
    return hit.el;
  }
  function place() {
    if (!on || !root) return;
    const box = root.querySelector('.marks'); if (!box) return;
    box.querySelectorAll('.mk').forEach(m => {
      const c = m.dataset.mk === 'draft' ? draft : db.comments.find(x => x.id === m.dataset.mk);
      const el = c && anchorOf(c);
      const r = el && el.getBoundingClientRect();
      if (!visible(r)) { m.classList.add('gone'); return; }
      m.classList.remove('gone');
      const x = r.left + r.width * clamp(c.fx == null ? 0 : c.fx, 0, 1), y = r.top + r.height * clamp(c.fy == null ? 0 : c.fy, 0, 1);
      m.style.left = clamp(x, 2, innerWidth - 28) + 'px';
      m.style.top = clamp(y, 27, innerHeight - 2) + 'px';
      m.classList.toggle('sel', !!((editing && editing.id === c.id) || focusId === c.id));
    });
    if (draft || editing) positionPop();
  }
  function loop() { place(); raf = requestAnimationFrame(loop); }

  // ------------------------------------------------------------------ highlight
  function highlight(el) {
    const hl = root && root.querySelector('.hl'); if (!hl) return;
    if (!el) { hl.style.display = 'none'; return; }
    const r = el.getBoundingClientRect();
    hl.style.display = 'block';
    hl.style.left = r.left - 2 + 'px'; hl.style.top = r.top - 2 + 'px'; hl.style.width = r.width + 4 + 'px'; hl.style.height = r.height + 4 + 'px';
    hl.classList.toggle('below', r.top < 26);
    const cls = Array.from(el.classList).filter(c => !STATE.test(c)).slice(0, 2).map(c => '.' + c).join('');
    hl.querySelector('b').textContent = el.localName + (el.id ? '#' + el.id : cls) + '  ' + Math.round(r.width) + '×' + Math.round(r.height);
  }
  function flash(el) {
    if (!el) return;
    const r = el.getBoundingClientRect(), f = document.createElement('div');
    f.className = 'flash'; Object.assign(f.style, { left: r.left - 3 + 'px', top: r.top - 3 + 'px', width: r.width + 6 + 'px', height: r.height + 6 + 'px' });
    R().appendChild(f); setTimeout(() => f.remove(), 1500);
  }
  // pick the element worth commenting on: skip our UI, the root elements, and huge wrappers
  function targetFrom(e) {
    const path = e.composedPath ? e.composedPath() : [e.target];
    if (path.some(n => n === host)) return null;
    let el = path.find(n => n.nodeType === 1);
    if (!el || el === document.documentElement || el === document.body) return null;
    if (el.closest && el.closest('svg') && el.localName !== 'svg') el = el.closest('svg');   // comment on the drawing, not a path in it
    return el;
  }

  // ------------------------------------------------------------------ the comment box
  function startDraft(el, e) {
    const r = el.getBoundingClientRect();
    const fx = e && r.width ? clamp((e.clientX - r.left) / r.width, 0, 1) : 0, fy = e && r.height ? clamp((e.clientY - r.top) / r.height, 0, 1) : 0;
    editing = null;
    draft = { id: uid(), _el: el, page: PAGE, href: cleanHref(), selector: sel(el), tag: el.localName, text: snap(el), fx, fy, body: '', status: 'open', viewport: vp(), w: innerWidth };
    cache.delete(draft.id);
    highlight(null); renderMarks(); renderPop();
  }
  function renderPop() {
    let pop = root.querySelector('.pop');
    const c = draft || editing; if (!c) { if (pop) pop.remove(); return; }
    if (!pop) { pop = document.createElement('div'); pop.className = 'pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Comment'); R().appendChild(pop); }
    const isNew = !!draft;
    pop.innerHTML = `<p class="quote">${esc(c.text || '(no text)')}</p>
      <div class="sel"><span title="${esc(c.selector)}">${esc(shortSel(c.selector))}</span>${isNew ? '<button data-p="parent" title="Anchor to the enclosing element instead">↑ Parent</button>' : ''}</div>
      <textarea placeholder="What should change here?" aria-label="Comment">${esc(c.body)}</textarea>
      <div class="btns"><span>⌘/Ctrl + Enter to save</span><div><button data-p="cancel">Cancel</button><button class="go" data-p="save" ${c.body ? '' : 'disabled'}>${isNew ? 'Comment' : 'Save'}</button></div></div>`;
    positionPop();
    const ta = pop.querySelector('textarea');
    ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
    ta.addEventListener('input', () => { pop.querySelector('.go').disabled = !ta.value.trim(); });
    ta.addEventListener('keydown', ev => {
      if (ev.key === 'Enter' && (ev.metaKey || ev.ctrlKey)) { ev.preventDefault(); commit(ta.value); }
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); cancelPop(); }
    });
  }
  function positionPop() {
    const pop = root.querySelector('.pop'), c = draft || editing; if (!pop || !c) return;
    if (innerWidth <= 640) return; // bottom sheet on phones
    const el = anchorOf(c), r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 3, width: 0, height: 0 };
    const ax = r.left + r.width * (c.fx || 0), ay = r.top + r.height * (c.fy || 0);
    const w = 320, h = pop.offsetHeight || 220, right = panelOpen ? 380 : 0;
    let x = ax + 18, y = ay - 10;
    if (x + w > innerWidth - right - 12) x = ax - w - 18;
    x = clamp(x, 12, innerWidth - right - w - 12);
    y = clamp(y, 12, innerHeight - h - 70);
    pop.style.left = x + 'px'; pop.style.top = y + 'px';
  }
  function cancelPop() { draft = null; editing = null; const p = root.querySelector('.pop'); if (p) p.remove(); renderMarks(); refreshPanel(); }
  function commit(text) {
    text = String(text || '').trim(); if (!text) return;
    if (draft) {
      const c = Object.assign({}, draft); delete c._el;
      c.body = text; c.n = db.next++; c.created = c.updated = Date.now();
      db.comments.push(c); cache.set(c.id, { el: draft._el, how: 'ok' });
      draft = null; save();
      toast(`Comment ${c.n} saved.`);
    } else if (editing) {
      const c = db.comments.find(x => x.id === editing.id);
      if (c) { c.body = text; c.updated = Date.now(); save(); }
      editing = null;
    }
    const p = root.querySelector('.pop'); if (p) p.remove();
    render();
  }

  // ------------------------------------------------------------------ Markdown and the GitHub issue
  function md(list, opts) {
    opts = opts || {};
    const pages = [...new Set(list.map(c => c.page))];
    const when = new Date().toISOString().slice(0, 10);
    let s = `Feedback from review mode: **${list.length} comment${list.length === 1 ? '' : 's'}** on ${pages.length} page${pages.length === 1 ? '' : 's'}.\n\n`;
    pages.forEach(p => {
      s += `## \`${p}\`\n\n`;
      list.filter(c => c.page === p).sort((a, b) => a.n - b.n).forEach(c => {
        s += `### ${c.n}. ${firstLine(c.body)}\n\n`;
        s += `- **Page:** \`${p}\` (seen at ${device(c.w)}, ${c.viewport})\n`;
        s += `- **Element:** \`${c.selector.replace(/`/g, "'")}\`\n`;
        s += `- **Element text:**\n\n  > ${(c.text || '(no text)').replace(/\n/g, ' ')}\n\n`;
        s += c.body.split('\n').map(l => l).join('\n') + '\n\n';
      });
    });
    s += `---\n_Sent ${when} with review.js${opts.from ? ' from ' + opts.from : ''}. Comment numbers match the pins on the page._\n`;
    return s;
  }
  const firstLine = t => { const l = norm(String(t).split('\n')[0]); return l.length > 72 ? l.slice(0, 69) + '…' : l; };
  function issueURL(title, body) {
    const u = new URL(`https://github.com/${CFG.repo}/issues/new`);
    u.searchParams.set('title', title);
    if (CFG.labels.length) u.searchParams.set('labels', CFG.labels.join(','));
    u.searchParams.set('body', body);
    return u.toString();
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch (e) {
      const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      root.appendChild(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e2) {} t.remove(); return ok;
    }
  }
  async function send() {
    const list = db.comments.filter(c => c.status === 'open');
    if (!list.length) return;
    const pages = [...new Set(list.map(c => c.page))];
    const title = `${CFG.title}: ${list.length} comment${list.length === 1 ? '' : 's'} on ${pages.length === 1 ? pages[0] : pages.length + ' pages'}`;
    const body = md(list, { from: location.protocol === 'file:' ? 'a local copy' : location.host });
    let url = issueURL(title, body);
    if (url.length <= CFG.maxUrl) {
      window.open(url, '_blank', 'noopener');
      markSent(list);
      toast('Opened a pre-filled issue on GitHub. Check it and press Submit.');
      return;
    }
    // too long for a URL: copy the Markdown, open the issue with a short body, and show the text as a fallback
    const ok = await copy(body);
    url = issueURL(title, `${list.length} review comments. The full list was too long for a link and ${ok ? 'is on your clipboard: paste it here (Ctrl/⌘+V), replacing this line.' : 'could not be copied automatically; copy it from the review panel.'}`);
    showModal('Too long for a link', ok ? 'The Markdown is on your clipboard. The issue page is opening: paste it into the description.' : 'Copy this Markdown, then paste it into the issue that just opened.', body, url);
    window.open(url, '_blank', 'noopener');
    markSent(list);
  }
  function markSent(list) { const t = Date.now(); list.forEach(c => { c.sent = t; }); save(); refreshPanel(); }
  function showModal(title, text, body, url) {
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<div role="dialog" aria-label="${esc(title)}"><h3>${esc(title)}</h3><p>${esc(text)}</p><textarea readonly>${esc(body)}</textarea>
      <div class="row">${url ? `<a class="ghost" style="text-decoration:none;color:inherit;text-align:center" href="${esc(url)}" target="_blank" rel="noopener">Open the issue page again</a>` : ''}<button class="ghost" data-m="copy">Copy</button><button class="primary" data-m="close">Done</button></div></div>`;
    R().appendChild(m);
    const ta = m.querySelector('textarea'); ta.focus(); ta.select();
    m.addEventListener('click', async ev => {
      const b = ev.target.closest('[data-m]');
      if (ev.target === m || (b && b.dataset.m === 'close')) m.remove();
      if (b && b.dataset.m === 'copy') { const ok = await copy(body); b.textContent = ok ? 'Copied' : 'Select and copy'; }
    });
    m.addEventListener('keydown', ev => { if (ev.key === 'Escape') m.remove(); });
  }

  // ------------------------------------------------------------------ toast
  let toastT = 0;
  function toast(msg, action) {
    if (!root) return;
    let t = root.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); R().appendChild(t); }
    t.innerHTML = esc(msg) + (action ? `<button>${esc(action.label)}</button>` : '');
    if (action) t.querySelector('button').onclick = () => { action.fn(); t.classList.remove('show'); };
    requestAnimationFrame(() => t.classList.add('show'));
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), action ? 6000 : 2600);
  }

  // ------------------------------------------------------------------ panel helpers
  function refreshPanel() {
    if (!on || !root) return;
    const p = root.querySelector('.panel'); if (p) { const st = p.querySelector('.list') && p.querySelector('.list').scrollTop; p.innerHTML = panelHTML(); const l = p.querySelector('.list'); if (l && st) l.scrollTop = st; }
    const cnt = root.querySelector('.bar .cnt'); if (cnt) cnt.textContent = openCount();
  }
  function setPanel(v) { panelOpen = v; R().classList.toggle('po', v); const p = root.querySelector('.panel'); if (p) p.classList.toggle('open', v); const b = root.querySelector('.bar [data-a=panel]'); if (b) b.setAttribute('aria-pressed', v); positionPop(); }
  function locate(c) {
    const el = anchorOf(c);
    if (!el || !visible(el.getBoundingClientRect())) { toast(el ? 'That element is hidden at this width or in this mode.' : 'That element is no longer on the page.'); return; }
    focusId = c.id;
    el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => flash(el), 350);
    refreshPanel();
  }

  // ------------------------------------------------------------------ events
  function onUIClick(ev) {
    const t = ev.target.closest('[data-a],[data-f],[data-c],[data-p],[data-mk],[data-open]');
    if (!t) { const it = ev.target.closest('.it'); const c = it && db.comments.find(x => x.id === it.dataset.id); if (c && c.page === PAGE) locate(c); return; }
    const d = t.dataset;
    if (d.a === 'on') return setOn(true);
    if (d.a === 'off') return setOn(false);
    if (d.a === 'pick' || d.a === 'browse') { pick = d.a === 'pick'; highlight(null); return render(); }
    if (d.a === 'panel') return setPanel(!panelOpen);
    if (d.a === 'send') return send();
    if (d.a === 'md') { const list = db.comments.filter(c => filter === 'all' || c.status === filter); const body = md(list.length ? list : db.comments); copy(body).then(ok => ok ? toast('Markdown copied.') : showModal('Copy as Markdown', 'Select all and copy.', body)); return; }
    if (d.a === 'export') return showModal('Export comments', 'Keep this JSON, or paste it into Import on another browser or device.', JSON.stringify(db, null, 2));
    if (d.a === 'import') return importJSON();
    if (d.a === 'clear') { const keep = db.comments.filter(c => c.status !== 'resolved'), gone = db.comments.length - keep.length, prev = db.comments; db.comments = keep; save(); render(); toast(`Cleared ${gone} resolved.`, { label: 'Undo', fn: () => { db.comments = prev; save(); render(); } }); return; }
    if (d.f) { filter = d.f; return refreshPanel(); }
    if (d.open) { ev.preventDefault(); const c = db.comments.find(x => x.id === d.open); if (c) go(c); return; }
    if (d.mk) { if (d.mk === 'draft') return; const c = db.comments.find(x => x.id === d.mk); if (c) { draft = null; editing = c; focusId = c.id; renderPop(); refreshPanel(); place(); } return; }
    if (d.p === 'cancel') return cancelPop();
    if (d.p === 'save') return commit(root.querySelector('.pop textarea').value);
    if (d.p === 'parent' && draft) {
      const p = draft._el.parentElement;
      if (p && p !== document.body && p !== document.documentElement) { const body = root.querySelector('.pop textarea').value; startDraft(p); draft.body = body; draft.fx = 0; draft.fy = 0; renderPop(); flash(p); }
      return;
    }
    if (d.c) {
      const id = t.closest('.it').dataset.id, c = db.comments.find(x => x.id === id); if (!c) return;
      if (d.c === 'locate') return locate(c);
      if (d.c === 'go') return go(c);
      if (d.c === 'edit') { if (c.page !== PAGE) return go(c); draft = null; editing = c; locate(c); renderPop(); return; }
      if (d.c === 'toggle') { c.status = c.status === 'open' ? 'resolved' : 'open'; c.updated = Date.now(); save(); render(); return; }
      if (d.c === 'del') {
        const i = db.comments.indexOf(c); db.comments.splice(i, 1); cache.delete(c.id); save(); render();
        toast(`Comment ${c.n} deleted.`, { label: 'Undo', fn: () => { db.comments.splice(i, 0, c); save(); render(); } });
      }
    }
  }
  function go(c) { const u = new URL(c.href, location.href); u.searchParams.set('review', ''); u.searchParams.set('rv', c.id); location.href = u.toString().replace('review=&', 'review&').replace(/review=$/, 'review'); }
  function importJSON() {
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<div role="dialog" aria-label="Import"><h3>Import comments</h3><p>Paste JSON from Export. Comments are merged; nothing is overwritten.</p><textarea></textarea><div class="row"><button class="ghost" data-m="close">Cancel</button><button class="primary" data-m="go">Import</button></div></div>`;
    R().appendChild(m); m.querySelector('textarea').focus();
    m.addEventListener('click', ev => {
      const b = ev.target.closest('[data-m]'); if (!b && ev.target !== m) return;
      if (!b || b.dataset.m === 'close') return m.remove();
      try {
        const d = JSON.parse(m.querySelector('textarea').value), have = new Set(db.comments.map(c => c.id)); let n = 0;
        (d.comments || []).forEach(c => { if (c && c.id && c.selector && !have.has(c.id)) { c.n = db.next++; db.comments.push(c); n++; } });
        save(); m.remove(); render(); toast(`Imported ${n} comment${n === 1 ? '' : 's'}.`);
      } catch (e) { b.textContent = 'Not valid JSON'; }
    });
  }

  // page interaction is intercepted only in review mode and only while "Comment" is selected
  function inPick(ev) { return on && pick && !ev.altKey && !draft && !editing; }
  function onMove(ev) {
    if (!inPick(ev) || ev.pointerType === 'touch') return;
    const el = targetFrom(ev);
    if (el !== hoverEl) { hoverEl = el; highlight(el); }
  }
  function swallow(ev) {
    if (!on || !pick || ev.altKey) return;
    if (targetFrom(ev) === null && ev.composedPath().includes(host)) return;
    if (draft || editing) { if (!ev.composedPath().includes(host)) { ev.preventDefault(); ev.stopPropagation(); } return; }
    ev.preventDefault(); ev.stopPropagation();
  }
  function onClick(ev) {
    if (!on) return;
    if (ev.composedPath().includes(host)) return;
    if (!pick || ev.altKey) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    if (draft || editing) { // a click outside an open box closes it (a typed draft is kept if non-empty)
      const ta = root.querySelector('.pop textarea');
      if (ta && ta.value.trim() && draft) { commit(ta.value); return; }
      cancelPop(); return;
    }
    const el = targetFrom(ev); if (!el) return;
    startDraft(el, ev);
  }
  function onKey(ev) {
    if (!on) return;
    const typing = ev.composedPath().some(n => n.localName === 'textarea' || n.localName === 'input' || n.isContentEditable);
    if (ev.key === 'Escape') {
      if (draft || editing) return cancelPop();
      if (root.querySelector('.modal')) return root.querySelector('.modal').remove();
      if (panelOpen) return setPanel(false);
      if (pick) { pick = false; highlight(null); return render(); }
      return;
    }
    if (typing || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (ev.key === 'c' || ev.key === 'C') { pick = true; render(); }
    else if (ev.key === 'b' || ev.key === 'B') { pick = false; highlight(null); render(); }
    else if (ev.key === 'l' || ev.key === 'L') setPanel(!panelOpen);
  }

  function setOn(v) {
    on = v; ss.set(v);
    if (v) {
      panelOpen = innerWidth > 1100 && db.comments.length > 0 ? true : panelOpen;
      pick = true;
      cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    } else {
      cancelAnimationFrame(raf); draft = null; editing = null; hoverEl = null; panelOpen = false;
    }
    cache.clear();
    render();
  }

  // ------------------------------------------------------------------ boot
  function boot() {
    const want = q.has('review') ? !/^(0|off|false)$/.test(q.get('review')) : ss.get();
    if (!want && !CFG.button) { if (q.get('review') === '0' || q.get('review') === 'off') ss.set(false); return; }
    mount();
    root.addEventListener('click', onUIClick);
    document.addEventListener('pointermove', onMove, true);
    ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'submit', 'auxclick', 'dblclick'].forEach(t => document.addEventListener(t, swallow, true));
    document.addEventListener('click', onClick, true);
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerleave', () => highlight(null));
    addEventListener('storage', e => { if (e.key === KEY) { db = ls.read(); cache.clear(); if (on) render(); else render(); } });
    addEventListener('resize', () => { if (on) { cache.clear(); refreshPanel(); } });
    if (q.get('review') === '0' || q.get('review') === 'off') ss.set(false);
    setOn(want);
    // arriving from the panel on another page: show that comment
    const focus = q.get('rv');
    if (on && focus) {
      const c = db.comments.find(x => x.id === focus);
      if (c) setTimeout(() => { setPanel(true); locate(c); }, 500);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  // a tiny API, for tests and for the curious
  window.review = {
    on: () => setOn(true), off: () => setOn(false),
    comments: () => JSON.parse(JSON.stringify(db.comments)),
    markdown: () => md(db.comments.filter(c => c.status === 'open')),
    selectorFor: sel, snapshot: snap, config: CFG
  };
})();
