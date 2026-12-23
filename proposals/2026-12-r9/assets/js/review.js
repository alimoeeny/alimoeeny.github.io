/*
 * review.js — element-level review mode (round 4's design, carried into round 5).
 *
 * Turn on with ?review (or the round button, bottom right). It stays on across
 * pages until Exit. Hover outlines an element; click pins a numbered comment to
 * it (Alt-click, or Browse mode, uses the page normally). Comments live in
 * localStorage, re-anchor by text if their selector breaks, and go back to
 * GitHub as ONE pre-filled issue (labels from data-labels; no token).
 *
 * One standalone file, no dependencies, no global CSS: the UI lives in a shadow
 * root attached to <html>. Configure on the <script> tag:
 *   data-repo="owner/name"  data-labels="feedback,project:website"
 *   data-title="Website feedback"  data-ignore-params="review,seed"
 *   data-button="off" (hide the round button when review is off)
 */
(function () {
  'use strict';
  if (window.__r5Review) return;
  window.__r5Review = true;

  const script = document.currentScript || document.querySelector('script[src*="review.js"]');
  const attr = (n, d) => (script && script.getAttribute(n)) || d;
  const cfg = {
    repo: attr('data-repo', 'alimoeeny/alimoeeny.github.io'),
    labels: attr('data-labels', 'feedback'),
    title: attr('data-title', 'Website feedback'),
    ignore: attr('data-ignore-params', 'review').split(',').map((s) => s.trim()).filter(Boolean),
    button: attr('data-button', 'on'),
    maxUrl: parseInt(attr('data-max-url', '7400'), 10)
  };
  if (cfg.ignore.indexOf('review') < 0) cfg.ignore.push('review');
  cfg.ignore.push('review-focus');

  const KEY = 'review:v1:' + cfg.repo;
  const ON_KEY = 'review:on';
  const MODE_KEY = 'review:mode';

  /* ---------------- storage ---------------- */
  const store = {
    load() {
      try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
    },
    save(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { toast('Could not save (storage is full or blocked).'); } },
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  };
  let comments = store.load();

  /* ---------------- page identity ---------------- */
  function cleanUrl(href) {
    const u = new URL(href || location.href);
    cfg.ignore.forEach((p) => u.searchParams.delete(p));
    u.hash = '';
    return u.toString();
  }
  function pageKey(href) {
    const u = new URL(href || location.href);
    cfg.ignore.forEach((p) => u.searchParams.delete(p));
    let path = decodeURIComponent(u.pathname);
    const m = path.match(/proposals\/(.+)$/);
    if (m) path = m[1];
    else path = path.replace(/^\/+/, '') || 'index.html';
    if (/\/$/.test(path)) path += 'index.html';
    const q = u.searchParams.toString();
    return path + (q ? '?' + q : '');
  }
  const PAGE = pageKey();

  /* ---------------- selectors & text ---------------- */
  const esc = (s) => (window.CSS && CSS.escape ? CSS.escape(s) : String(s).replace(/[^\w-]/g, '\\$&'));
  const STATE = /^(is-|has-|js-|on$|in$|active|open|hover|focus|selected|current|knocked|show|nowruz)/;
  function unique(sel) { try { return document.querySelectorAll(sel).length === 1; } catch (e) { return false; } }
  function selectorFor(el) {
    if (el.id && unique('#' + esc(el.id))) return '#' + esc(el.id);
    const own = el.getAttribute && el.getAttribute('data-review-id');
    if (own && unique('[data-review-id="' + own + '"]')) return '[data-review-id="' + own + '"]';
    const parts = [];
    let cur = el;
    while (cur && cur.nodeType === 1 && cur !== document.documentElement) {
      if (cur !== el) {
        if (cur.id && unique('#' + esc(cur.id))) { parts.unshift('#' + esc(cur.id)); break; }
        const r = cur.getAttribute('data-review-id');
        if (r && unique('[data-review-id="' + r + '"]')) { parts.unshift('[data-review-id="' + r + '"]'); break; }
      }
      const tag = cur.tagName.toLowerCase();
      if (tag === 'body') { parts.unshift('body'); break; }
      const cls = Array.prototype.filter.call(cur.classList || [], (c) => !STATE.test(c)).slice(0, 2).map((c) => '.' + esc(c)).join('');
      let nth = 1, sib = cur;
      while ((sib = sib.previousElementSibling)) if (sib.tagName === cur.tagName) nth++;
      parts.unshift(tag + cls + ':nth-of-type(' + nth + ')');
      cur = cur.parentElement;
    }
    return parts.join(' > ');
  }
  function snap(el) {
    if (!el) return '';
    let t = '';
    const tag = el.tagName.toLowerCase();
    if (tag === 'img') t = el.getAttribute('alt') || el.getAttribute('src') || '';
    else if (tag === 'input' || tag === 'textarea') t = el.getAttribute('placeholder') || el.value || '';
    else t = el.innerText || el.textContent || '';
    t = t.replace(/\s+/g, ' ').trim();
    if (!t) t = el.getAttribute('aria-label') || el.getAttribute('title') || '';
    return t.length > 180 ? t.slice(0, 177) + '…' : t;
  }
  function label(el) {
    const tag = el.tagName.toLowerCase();
    const rid = el.getAttribute('data-review-id');
    if (rid) return tag + ' · ' + rid;
    const cls = Array.prototype.filter.call(el.classList || [], (c) => !STATE.test(c)).slice(0, 2).join('.');
    return tag + (cls ? '.' + cls : '');
  }
  function find(c) {
    let el = null;
    try { el = document.querySelector(c.selector); } catch (e) { el = null; }
    if (el && (!c.text || snap(el) === c.text)) return { el, flag: '' };
    if (c.text) {
      const pool = document.querySelectorAll(c.tag || '*');
      for (let i = 0; i < pool.length; i++) if (!inUI(pool[i]) && snap(pool[i]) === c.text) return { el: pool[i], flag: 'moved' };
      const head = c.text.slice(0, 50);
      if (head.length > 12) for (let i = 0; i < pool.length; i++) if (!inUI(pool[i]) && snap(pool[i]).indexOf(head) === 0) return { el: pool[i], flag: 'changed' };
    }
    if (el) return { el, flag: 'changed' };
    return { el: null, flag: 'missing' };
  }
  function isHidden(el) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return true;
    const cs = getComputedStyle(el);
    return cs.visibility === 'hidden' || cs.display === 'none';
  }

  /* ---------------- shadow UI ---------------- */
  const host = document.createElement('review-ui');
  host.setAttribute('data-review-ui', '');
  host.style.cssText = 'position:fixed!important;top:0!important;left:0!important;width:0!important;height:0!important;z-index:2147483000!important;';
  const root = host.attachShadow({ mode: 'open' });
  const inUI = (n) => n === host || (n && n.getRootNode && n.getRootNode() === root);
  root.innerHTML = `
<style>
:host { all: initial; }
@media print { :host { display: none !important; } }
* { box-sizing: border-box; font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }
button { font: 600 13px/1 inherit; cursor: pointer; border: 2px solid #0f1430; background: #f5ecd7; color: #0f1430; border-radius: 999px; padding: 8px 12px; }
button:hover { background: #f4c95d; }
button.primary { background: #c8243a; color: #fff; border-color: #0f1430; }
button.primary:hover { background: #a51c2f; }
button.flat { border-color: transparent; background: transparent; padding: 6px 8px; }
button.flat:hover { background: rgba(15,20,48,.08); }
button:focus-visible, textarea:focus-visible { outline: 3px solid #f2a516; outline-offset: 2px; }
.fab { position: fixed; right: 16px; bottom: 16px; width: 46px; height: 46px; padding: 0; display: grid; place-items: center; font-size: 20px; box-shadow: 3px 3px 0 #0f1430; }
.fab svg { width: 22px; height: 22px; }
.bar { position: fixed; right: 16px; bottom: 16px; display: flex; gap: 6px; align-items: center; padding: 6px; background: #0f1430; border-radius: 999px; box-shadow: 4px 4px 0 #f2a516; }
.bar .seg { display: flex; background: #f5ecd7; border-radius: 999px; padding: 2px; }
.bar .seg button { border: 0; padding: 7px 10px; }
.bar .seg button[aria-pressed="true"] { background: #0f1430; color: #f5ecd7; }
.bar .count { min-width: 44px; }
.box { position: fixed; pointer-events: none; border: 2px solid #c8243a; background: rgba(200,36,58,.07); border-radius: 3px; transition: all .06s linear; display: none; }
.box.sel { border-style: solid; border-color: #1d3fa6; background: rgba(29,63,166,.08); }
.box .tag { position: absolute; left: -2px; top: -22px; background: #c8243a; color: #fff; font: 600 11px/1 ui-monospace, monospace; padding: 4px 6px; border-radius: 3px 3px 0 0; white-space: nowrap; max-width: 60vw; overflow: hidden; text-overflow: ellipsis; }
.box.sel .tag { background: #1d3fa6; }
.pin { position: fixed; width: 26px; height: 26px; margin: -13px 0 0 -13px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); background: #c8243a; border: 2px solid #fff; box-shadow: 0 2px 6px rgba(0,0,0,.35); cursor: pointer; padding: 0; display: grid; place-items: center; }
.pin span { transform: rotate(45deg); color: #fff; font: 700 11px/1 ui-sans-serif, system-ui; }
.pin.flagged { background: #f2a516; }
.pin.flagged span { color: #0f1430; }
.pin:hover { background: #1d3fa6; }
.composer { position: fixed; width: min(360px, calc(100vw - 24px)); background: #fff; color: #0f1430; border: 2px solid #0f1430; border-radius: 10px; box-shadow: 6px 6px 0 #0f1430; padding: 12px; display: grid; gap: 8px; }
.composer .who { font: 600 11px/1.3 ui-monospace, monospace; color: #1d3fa6; word-break: break-all; }
.composer .quote { font-size: 12px; line-height: 1.4; color: #4a4f6a; border-left: 3px solid #f2a516; padding-left: 8px; max-height: 4.2em; overflow: hidden; }
.composer textarea { width: 100%; min-height: 86px; resize: vertical; border: 2px solid #0f1430; border-radius: 6px; padding: 8px; font: 14px/1.4 ui-sans-serif, system-ui; }
.composer .row { display: flex; gap: 6px; justify-content: space-between; align-items: center; flex-wrap: wrap; }
.composer .hint { font-size: 11px; color: #4a4f6a; }
.panel { position: fixed; top: 0; right: 0; bottom: 0; width: min(400px, 100vw); background: #f5ecd7; color: #0f1430; border-left: 3px solid #0f1430; display: flex; flex-direction: column; box-shadow: -8px 0 0 rgba(15,20,48,.12); }
.panel header { padding: 14px 14px 10px; border-bottom: 2px solid #0f1430; display: grid; gap: 8px; }
.panel h2 { margin: 0; font: 800 20px/1 ui-sans-serif, system-ui; display: flex; justify-content: space-between; align-items: center; }
.panel .sub { font-size: 12px; color: #4a4f6a; }
.panel .list { flex: 1; overflow: auto; padding: 10px 14px; }
.panel h3 { font: 700 11px/1 ui-monospace, monospace; letter-spacing: .06em; text-transform: uppercase; margin: 14px 0 8px; color: #1d3fa6; }
.item { background: #fff; border: 2px solid #0f1430; border-radius: 8px; padding: 10px; margin-bottom: 10px; display: grid; gap: 6px; }
.item.resolved { opacity: .55; }
.item .top { display: flex; justify-content: space-between; gap: 8px; font: 600 11px/1.3 ui-monospace, monospace; color: #4a4f6a; }
.item .n { background: #c8243a; color: #fff; border-radius: 999px; padding: 2px 7px; }
.item .body { font-size: 14px; line-height: 1.4; white-space: pre-wrap; }
.item .quote { font-size: 12px; color: #4a4f6a; border-left: 3px solid #f2a516; padding-left: 8px; }
.item .flag { font: 700 11px/1 ui-sans-serif, system-ui; background: #f2a516; border-radius: 4px; padding: 4px 6px; justify-self: start; }
.item .acts { display: flex; gap: 2px; flex-wrap: wrap; }
.item .acts button { font-size: 12px; }
.panel footer { border-top: 2px solid #0f1430; padding: 12px 14px; display: grid; gap: 8px; }
.panel footer .row { display: flex; gap: 6px; flex-wrap: wrap; }
.empty { font-size: 14px; color: #4a4f6a; padding: 20px 0; }
.toast { position: fixed; left: 50%; bottom: 76px; transform: translateX(-50%); background: #0f1430; color: #f5ecd7; padding: 10px 14px; border-radius: 8px; font-size: 14px; display: flex; gap: 10px; align-items: center; box-shadow: 3px 3px 0 #f2a516; max-width: calc(100vw - 24px); }
.toast button { border-color: #f5ecd7; }
.modal { position: fixed; inset: 0; background: rgba(15,20,48,.55); display: grid; place-items: center; padding: 16px; }
.modal .card { background: #fff; color: #0f1430; border: 2px solid #0f1430; border-radius: 10px; width: min(640px, 100%); max-height: 86vh; display: grid; grid-template-rows: auto 1fr auto; gap: 10px; padding: 14px; }
.modal textarea { width: 100%; min-height: 260px; font: 12px/1.4 ui-monospace, monospace; border: 2px solid #0f1430; border-radius: 6px; padding: 8px; }
.modal p { margin: 0; font-size: 14px; }
.flash { animation: flash 1.2s ease 2; }
@keyframes flash { 50% { background: rgba(242,165,22,.35); border-color: #f2a516; } }
@media (max-width: 600px) {
  .panel { top: auto; height: 72vh; width: 100vw; border-left: 0; border-top: 3px solid #0f1430; border-radius: 14px 14px 0 0; }
  .bar { right: 8px; left: 8px; bottom: 8px; justify-content: space-between; }
}
</style>
<div class="box" part="box"><span class="tag"></span></div>
<div class="box sel"><span class="tag"></span></div>
<div class="pins"></div>
<div class="chrome"></div>`;
  const hoverBox = root.querySelector('.box:not(.sel)');
  const selBox = root.querySelector('.box.sel');
  const pinsEl = root.querySelector('.pins');
  const chromeEl = root.querySelector('.chrome');

  function h(tag, props, kids) {
    const el = document.createElement(tag);
    if (props) Object.keys(props).forEach((k) => {
      if (k === 'on') Object.keys(props.on).forEach((ev) => el.addEventListener(ev, props.on[ev]));
      else if (k === 'text') el.textContent = props.text;
      else if (k === 'html') el.innerHTML = props.html;
      else if (k === 'class') el.className = props[k];
      else el.setAttribute(k, props[k]);
    });
    (kids || []).forEach((c) => c && el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
    return el;
  }

  /* ---------------- state ---------------- */
  const params = new URLSearchParams(location.search);
  let on = params.has('review') || store.get(ON_KEY) === '1';
  let mode = store.get(MODE_KEY) === 'browse' ? 'browse' : 'comment';
  let panelOpen = false;
  let composer = null; // {el, comment|null, node}
  let hoverEl = null;
  if (params.has('review')) store.set(ON_KEY, '1');

  function placeBox(box, el, text) {
    if (!el) { box.style.display = 'none'; return; }
    const r = el.getBoundingClientRect();
    box.style.display = 'block';
    box.style.left = (r.left - 2) + 'px'; box.style.top = (r.top - 2) + 'px';
    box.style.width = (r.width + 4) + 'px'; box.style.height = (r.height + 4) + 'px';
    box.querySelector('.tag').textContent = text || label(el);
  }

  /* ---------------- page interception ---------------- */
  const BLOCK = ['click', 'dblclick', 'auxclick', 'mousedown', 'mouseup', 'pointerdown', 'pointerup', 'submit', 'touchstart'];
  function capture(ev) {
    if (!on || mode !== 'comment' || ev.altKey) return;
    const t = ev.composedPath ? ev.composedPath()[0] : ev.target;
    if (inUI(t) || inUI(ev.target)) return;
    if (ev.type === 'touchstart') return; // let touch scroll; the click that follows is caught
    ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
    if (ev.type === 'click') {
      let el = t.nodeType === 1 ? t : t.parentElement;
      if (el === document.documentElement || el === document.body) return;
      openComposer(el, null);
    }
  }
  BLOCK.forEach((type) => window.addEventListener(type, capture, { capture: true, passive: false }));
  window.addEventListener('mousemove', (ev) => {
    if (!on || mode !== 'comment' || composer) { if (!composer) placeBox(hoverBox, null); return; }
    const t = ev.target;
    if (inUI(t) || t === document.documentElement || t === document.body) { hoverEl = null; placeBox(hoverBox, null); return; }
    hoverEl = t;
    placeBox(hoverBox, t);
  }, { capture: true, passive: true });
  document.addEventListener('keydown', (ev) => {
    if (!on) return;
    if (ev.key === 'Escape') { if (composer) closeComposer(); else if (panelOpen) { panelOpen = false; render(); } }
  });

  /* ---------------- composer ---------------- */
  function openComposer(el, existing) {
    closeComposer();
    const c = existing;
    let target = el;
    const ta = h('textarea', { placeholder: 'What should change here?', 'aria-label': 'Comment' });
    if (c) ta.value = c.body;
    const who = h('div', { class: 'who' });
    const quote = h('div', { class: 'quote' });
    function describe() {
      who.textContent = (c ? '#' + c.n + ' · ' : '') + (target ? selectorFor(target) : c.selector);
      const s = target ? snap(target) : c.text;
      quote.textContent = s ? '“' + s + '”' : '(no text)';
      quote.style.display = 'block';
      placeBox(selBox, target, target ? label(target) : '');
      placeBox(hoverBox, null);
    }
    const parentBtn = h('button', { class: 'flat', type: 'button', title: 'Widen to the parent element', on: { click: () => {
      if (target && target.parentElement && target.parentElement !== document.body && target.parentElement !== document.documentElement) { target = target.parentElement; if (composer) composer.el = target; describe(); position(); }
    } } }, ['↑ Parent']);
    if (c) parentBtn.style.visibility = 'hidden';
    const save = () => {
      const body = ta.value.trim();
      if (!body) { ta.focus(); return; }
      if (c) { c.body = body; c.updated = new Date().toISOString(); }
      else {
        const n = comments.reduce((m, x) => Math.max(m, x.n || 0), 0) + 1;
        const r = target.getBoundingClientRect();
        comments.push({
          id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
          n, page: PAGE, url: cleanUrl(), title: document.title,
          selector: selectorFor(target), tag: target.tagName.toLowerCase(), text: snap(target), label: label(target),
          body, status: 'open', vw: window.innerWidth, vh: window.innerHeight,
          y: Math.round(r.top + window.scrollY), created: new Date().toISOString(), updated: null
        });
      }
      store.save(comments);
      closeComposer(); render();
      toast(c ? 'Comment updated.' : 'Comment pinned. ' + openCount() + ' open.');
    };
    ta.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && (ev.metaKey || ev.ctrlKey)) { ev.preventDefault(); save(); } });
    const node = h('div', { class: 'composer', role: 'dialog', 'aria-label': 'Comment on element' }, [
      who, quote, ta,
      h('div', { class: 'row' }, [
        parentBtn,
        h('span', { class: 'hint', text: '⌘/Ctrl+Enter to save' }),
        h('span', {}, [
          h('button', { class: 'flat', type: 'button', on: { click: closeComposer } }, ['Cancel']),
          h('button', { class: 'primary', type: 'button', on: { click: save } }, [c ? 'Update' : 'Save'])
        ])
      ])
    ]);
    chromeEl.appendChild(node);
    composer = { el: target, comment: c, node };
    function position() {
      const r = target ? target.getBoundingClientRect() : { left: 20, bottom: 80, top: 60 };
      const w = node.offsetWidth, ht = node.offsetHeight;
      let x = Math.min(Math.max(12, r.left), window.innerWidth - w - 12);
      let y = r.bottom + 10;
      if (y + ht > window.innerHeight - 12) y = Math.max(12, r.top - ht - 10);
      if (y < 12) y = 12;
      node.style.left = x + 'px'; node.style.top = y + 'px';
    }
    composer.position = position;
    describe(); position();
    setTimeout(() => ta.focus(), 0);
  }
  function closeComposer() {
    if (composer) { composer.node.remove(); composer = null; }
    placeBox(selBox, null);
  }

  /* ---------------- pins ---------------- */
  let pinRaf = 0, pinSig = '';
  function placePins() {
    pinRaf = 0;
    if (!on) { pinsEl.textContent = ''; pinSig = ''; return; }
    const todo = [];
    comments.filter((c) => c.page === PAGE && c.status === 'open').forEach((c) => {
      const f = find(c);
      if (!f.el || isHidden(f.el)) return;
      const r = f.el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      const x = Math.round(Math.min(Math.max(r.right - 6, 16), window.innerWidth - 16));
      const y = Math.round(Math.min(Math.max(r.top + 6, 16), window.innerHeight - 16));
      todo.push({ c, f, x, y });
    });
    const sig = JSON.stringify(todo.map((t) => [t.c.id, t.c.n, t.c.body, t.x, t.y, t.f.flag]));
    if (sig !== pinSig) {
      pinSig = sig;
      pinsEl.textContent = '';
      todo.forEach(({ c, f, x, y }) => {
      const pin = h('button', { class: 'pin' + (f.flag ? ' flagged' : ''), type: 'button', title: '#' + c.n + ': ' + c.body, 'aria-label': 'Comment ' + c.n,
        on: { click: (ev) => { ev.stopPropagation(); openComposer(f.el, c); } } }, [h('span', { text: String(c.n) })]);
      pin.style.left = x + 'px'; pin.style.top = y + 'px';
      pinsEl.appendChild(pin);
      });
    }
    if (composer && composer.position) composer.position();
    if (composer && composer.el) placeBox(selBox, composer.el, label(composer.el));
  }
  const schedulePins = () => { if (!pinRaf) pinRaf = requestAnimationFrame(placePins); };
  window.addEventListener('scroll', schedulePins, { passive: true });
  window.addEventListener('resize', schedulePins, { passive: true });
  setInterval(() => { if (on) schedulePins(); }, 800);

  /* ---------------- markdown & GitHub ---------------- */
  const openCount = () => comments.filter((c) => c.status === 'open').length;
  function markdown(list) {
    const open = list.filter((c) => c.status === 'open');
    const pages = [];
    open.forEach((c) => { if (pages.indexOf(c.page) < 0) pages.push(c.page); });
    let md = '## ' + cfg.title + '\n\n';
    md += open.length + ' comment' + (open.length === 1 ? '' : 's') + ' from review mode, ' + new Date().toISOString().slice(0, 10) + '.\n';
    pages.forEach((p) => {
      md += '\n### `' + p + '`\n\n';
      open.filter((c) => c.page === p).sort((a, b) => (a.y || 0) - (b.y || 0)).forEach((c) => {
        md += '- [ ] **#' + c.n + '** ' + c.body.replace(/\n+/g, ' ') + '\n';
        md += '  - Element: `' + c.selector.replace(/`/g, "'") + '`' + (c.label ? ' (' + c.label + ')' : '') + '\n';
        if (c.text) md += '  - Text: “' + c.text.replace(/\n/g, ' ') + '”\n';
        md += '  - Viewport: ' + c.vw + '×' + c.vh + ' · [open](' + c.url + ')\n';
      });
    });
    return md;
  }
  function issueUrl(body) {
    return 'https://github.com/' + cfg.repo + '/issues/new?title=' + encodeURIComponent(cfg.title + ' (' + openCount() + ' comments)') +
      '&labels=' + encodeURIComponent(cfg.labels) + '&body=' + encodeURIComponent(body);
  }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(() => true, () => fallbackCopy(text));
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    const ta = h('textarea', {}); ta.value = text; ta.style.cssText = 'position:fixed;left:-9999px;top:0;';
    root.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }
  function send() {
    if (!openCount()) { toast('No open comments to send.'); return; }
    const md = markdown(comments);
    let url = issueUrl(md);
    if (url.length > cfg.maxUrl) {
      url = issueUrl('_The review was too long for a link. Paste the Markdown copied from review mode over this line._');
      copy(md).then((ok) => showText('Too long for a link', (ok ? 'Copied to your clipboard. ' : 'Copy this, then ') + 'paste it into the issue body that just opened.', md, url));
      window.open(url, '_blank', 'noopener');
      return;
    }
    const w = window.open(url, '_blank', 'noopener');
    toast('Opening a pre-filled GitHub issue…', 'Open link', () => { location.href = url; });
    return w;
  }
  function showText(title, msg, text, url) {
    const ta = h('textarea', { readonly: '' }); ta.value = text;
    const m = h('div', { class: 'modal', role: 'dialog', 'aria-label': title }, [
      h('div', { class: 'card' }, [
        h('p', {}, [h('strong', { text: title + '. ' }), msg]),
        ta,
        h('div', { class: 'row', style: 'display:flex;gap:6px;justify-content:flex-end' }, [
          url ? h('button', { type: 'button', on: { click: () => window.open(url, '_blank', 'noopener') } }, ['Open the issue again']) : null,
          h('button', { type: 'button', on: { click: () => copy(text).then(() => toast('Copied.')) } }, ['Copy']),
          h('button', { class: 'primary', type: 'button', on: { click: () => m.remove() } }, ['Done'])
        ])
      ])
    ]);
    m.addEventListener('click', (e) => { if (e.target === m) m.remove(); });
    chromeEl.appendChild(m);
    ta.focus(); ta.select();
  }

  /* ---------------- toast ---------------- */
  let toastEl = null, toastT = 0;
  function toast(msg, act, fn) {
    if (toastEl) toastEl.remove();
    clearTimeout(toastT);
    toastEl = h('div', { class: 'toast', role: 'status' }, [h('span', { text: msg }), act ? h('button', { type: 'button', on: { click: () => { fn(); toastEl && toastEl.remove(); } } }, [act]) : null]);
    chromeEl.appendChild(toastEl);
    toastT = setTimeout(() => { if (toastEl) toastEl.remove(); toastEl = null; }, act ? 7000 : 2600);
  }

  /* ---------------- locate ---------------- */
  function locate(c) {
    if (c.page !== PAGE) {
      const u = new URL(c.url);
      u.searchParams.set('review', '1');
      u.searchParams.set('review-focus', c.id);
      location.href = u.toString();
      return;
    }
    const f = find(c);
    if (!f.el) { toast('That element is gone from this page.'); return; }
    f.el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    setTimeout(() => {
      placeBox(selBox, f.el, '#' + c.n);
      selBox.classList.remove('flash'); void selBox.offsetWidth; selBox.classList.add('flash');
      setTimeout(() => { if (!composer) placeBox(selBox, null); selBox.classList.remove('flash'); }, 2600);
    }, 450);
  }

  /* ---------------- panel ---------------- */
  function item(c) {
    const here = c.page === PAGE;
    let flag = '';
    if (here && c.status === 'open') {
      const f = find(c);
      if (!f.el) flag = 'Element not found on this page';
      else if (isHidden(f.el)) flag = 'Hidden at this width';
      else if (f.flag === 'moved') flag = 'Moved (re-anchored by text)';
      else if (f.flag === 'changed') flag = 'Element text changed since';
    }
    return h('div', { class: 'item' + (c.status === 'resolved' ? ' resolved' : '') }, [
      h('div', { class: 'top' }, [h('span', { class: 'n', text: '#' + c.n }), h('span', { text: c.label || c.tag }), h('span', { text: c.vw + '×' + c.vh })]),
      h('div', { class: 'body', text: c.body }),
      c.text ? h('div', { class: 'quote', text: '“' + c.text + '”' }) : null,
      flag ? h('div', { class: 'flag', text: flag }) : null,
      h('div', { class: 'acts' }, [
        h('button', { class: 'flat', type: 'button', on: { click: () => locate(c) } }, [here ? 'Locate' : 'Go to page']),
        here ? h('button', { class: 'flat', type: 'button', on: { click: () => { const f = find(c); if (f.el) { panelOpen = window.innerWidth > 600; render(); openComposer(f.el, c); } else toast('Element not found; edit after locating.'); } } }, ['Edit']) : null,
        h('button', { class: 'flat', type: 'button', on: { click: () => { c.status = c.status === 'open' ? 'resolved' : 'open'; store.save(comments); render(); } } }, [c.status === 'open' ? 'Resolve' : 'Reopen']),
        h('button', { class: 'flat', type: 'button', on: { click: () => {
          const i = comments.indexOf(c); comments.splice(i, 1); store.save(comments); render();
          toast('Deleted #' + c.n + '.', 'Undo', () => { comments.splice(i, 0, c); store.save(comments); render(); });
        } } }, ['Delete'])
      ])
    ]);
  }
  function panel() {
    const pages = [PAGE];
    comments.forEach((c) => { if (pages.indexOf(c.page) < 0) pages.push(c.page); });
    const list = h('div', { class: 'list' });
    if (!comments.length) list.appendChild(h('p', { class: 'empty', text: 'No comments yet. Close this panel and click any element on the page to pin one.' }));
    pages.forEach((p) => {
      const cs = comments.filter((c) => c.page === p).sort((a, b) => (a.status === b.status ? (a.y || 0) - (b.y || 0) : a.status === 'open' ? -1 : 1));
      if (!cs.length) return;
      list.appendChild(h('h3', { text: (p === PAGE ? 'This page · ' : '') + p }));
      cs.forEach((c) => list.appendChild(item(c)));
    });
    const file = h('input', { type: 'file', accept: 'application/json,.json', style: 'display:none', on: { change: () => {
      const f = file.files[0]; if (!f) return;
      f.text().then((txt) => {
        let data; try { data = JSON.parse(txt); } catch (e) { toast('That file is not JSON.'); return; }
        const incoming = Array.isArray(data) ? data : data.comments || [];
        let added = 0;
        incoming.forEach((c) => { if (c && c.id && c.selector && !comments.some((x) => x.id === c.id)) { comments.push(c); added++; } });
        store.save(comments); render(); toast('Imported ' + added + ' comment' + (added === 1 ? '' : 's') + '.');
      });
    } } });
    return h('aside', { class: 'panel', 'aria-label': 'Review comments' }, [
      h('header', {}, [
        h('h2', {}, ['Review', h('button', { class: 'flat', type: 'button', 'aria-label': 'Close panel', on: { click: () => { panelOpen = false; render(); } } }, ['✕'])]),
        h('div', { class: 'sub', text: openCount() + ' open · ' + comments.length + ' total · saved in this browser. Click an element to comment; Alt-click or Browse mode to use the page.' })
      ]),
      list,
      h('footer', {}, [
        h('button', { class: 'primary', type: 'button', on: { click: send } }, ['Send to GitHub (' + openCount() + ')']),
        h('div', { class: 'row' }, [
          h('button', { type: 'button', on: { click: () => { const md = markdown(comments); copy(md).then((ok) => ok ? toast('Markdown copied.') : showText('Copy as Markdown', 'Select and copy:', md)); } } }, ['Copy as Markdown']),
          h('button', { type: 'button', on: { click: () => {
            const blob = new Blob([JSON.stringify({ repo: cfg.repo, exported: new Date().toISOString(), comments }, null, 2)], { type: 'application/json' });
            const a = h('a', { href: URL.createObjectURL(blob), download: 'review-' + new Date().toISOString().slice(0, 10) + '.json' });
            root.appendChild(a); a.click(); a.remove();
          } } }, ['Export']),
          h('button', { type: 'button', on: { click: () => file.click() } }, ['Import']),
          file
        ])
      ])
    ]);
  }

  /* ---------------- chrome ---------------- */
  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v12H8l-4 4z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M8 9h8M8 12h5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  function setOn(v) {
    on = v; store.set(ON_KEY, v ? '1' : null);
    if (!v) {
      closeComposer(); panelOpen = false; placeBox(hoverBox, null);
      const u = new URL(location.href);
      if (u.searchParams.has('review') || u.searchParams.has('review-focus')) {
        u.searchParams.delete('review'); u.searchParams.delete('review-focus');
        history.replaceState(null, '', u.toString());
      }
    }
    render();
  }
  function render() {
    [...chromeEl.children].forEach((n) => { if (!n.classList.contains('composer') && !n.classList.contains('modal') && !n.classList.contains('toast')) n.remove(); });
    if (!on) {
      pinsEl.textContent = ''; pinSig = '';
      if (cfg.button !== 'off') {
        chromeEl.appendChild(h('button', { class: 'fab', type: 'button', title: 'Review mode: comment on any element', 'aria-label': 'Turn on review mode', html: ICON, on: { click: () => setOn(true) } }));
      }
      return;
    }
    const seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Mode' }, [
      h('button', { type: 'button', 'aria-pressed': String(mode === 'comment'), on: { click: () => { mode = 'comment'; store.set(MODE_KEY, mode); render(); } } }, ['Comment']),
      h('button', { type: 'button', 'aria-pressed': String(mode === 'browse'), on: { click: () => { mode = 'browse'; store.set(MODE_KEY, mode); placeBox(hoverBox, null); render(); } } }, ['Browse'])
    ]);
    chromeEl.appendChild(h('div', { class: 'bar', role: 'toolbar', 'aria-label': 'Review mode' }, [
      seg,
      h('button', { class: 'count', type: 'button', title: 'Show all comments', on: { click: () => { panelOpen = !panelOpen; render(); } } }, ['☰ ' + openCount()]),
      h('button', { class: 'primary', type: 'button', title: 'Send all open comments as one GitHub issue', on: { click: send } }, ['Send']),
      h('button', { type: 'button', title: 'Exit review mode', on: { click: () => setOn(false) } }, ['Exit'])
    ]));
    if (panelOpen) chromeEl.appendChild(panel());
    schedulePins();
  }

  function mountUI() {
    document.documentElement.appendChild(host);
    render();
    const focus = params.get('review-focus');
    if (focus) {
      const c = comments.find((x) => x.id === focus);
      if (c) setTimeout(() => locate(c), 600);
    }
  }
  // expose a tiny API for tests and the recorder
  window.ReviewMode = {
    on: () => setOn(true), off: () => setOn(false), get comments() { return comments.slice(); },
    markdown: () => markdown(comments), issueUrl: () => issueUrl(markdown(comments)), selectorFor, snap, find, pageKey: () => PAGE,
    clear: () => { comments = []; store.save(comments); render(); }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountUI);
  else mountUI();
})();
