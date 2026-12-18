/* review.js · round 6 — element-level review mode (kept from rounds 4–5).

   Turn on with ?review or the round button at the bottom right; it stays on
   across pages until Exit. Hover outlines elements; click pins a numbered
   comment (Alt-click or Browse mode uses the page normally). Comments live in
   localStorage, list in a side panel (locate, edit, resolve, delete + undo),
   export/import as JSON, and "Send to GitHub" opens issues/new pre-filled in
   the same format as #110. No token, no network calls.

   <script src="assets/js/review.js" data-repo="owner/repo"
           data-labels="feedback,project:website" data-title="…"></script>
*/
(function () {
  'use strict';
  if (window.__r6review) return; window.__r6review = true;

  var script = document.currentScript || document.querySelector('script[src*="review.js"]');
  var CFG = {
    repo: (script && script.getAttribute('data-repo')) || 'alimoeeny/alimoeeny.github.io',
    labels: (script && script.getAttribute('data-labels')) || 'feedback,project:website',
    title: (script && script.getAttribute('data-title')) || 'Website round 6 feedback',
    button: (script && script.getAttribute('data-button')) || 'on',
    ignore: ((script && script.getAttribute('data-ignore-params')) || 'review,seed').split(',')
  };
  var KEY = 'r6-review-comments', ON = 'r6-review-on', MAX_URL = 7000;
  var STATE_CLASSES = /^(on|hot|lit|drawn|current|active|is-|has-|review-)/;

  /* ---------- storage ---------- */
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function save(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} }
  var comments = load();
  function nextN() { return comments.reduce(function (m, c) { return Math.max(m, c.n); }, 0) + 1; }

  function pageId() {
    var parts = location.pathname.split('/').filter(Boolean);
    var file = parts.pop() || 'index.html';
    var dir = parts.pop() || '';
    return (dir ? dir + '/' : '') + file;
  }
  function pageUrl() {
    var u = new URL(location.href);
    CFG.ignore.forEach(function (p) { u.searchParams.delete(p.trim()); });
    u.hash = '';
    return u.toString();
  }

  /* ---------- selectors ---------- */
  function esc(s) { return window.CSS && CSS.escape ? CSS.escape(s) : s.replace(/[^\w-]/g, '\\$&'); }
  function anchorOf(el) {
    if (el.id) return '#' + esc(el.id);
    var r = el.getAttribute && el.getAttribute('data-review-id');
    if (r) return '[data-review-id="' + r + '"]';
    return null;
  }
  function stepOf(el) {
    var tag = el.tagName.toLowerCase();
    var cls = Array.prototype.filter.call(el.classList || [], function (c) { return !STATE_CLASSES.test(c); }).slice(0, 2);
    var i = 1, s = el;
    while ((s = s.previousElementSibling)) if (s.tagName === el.tagName) i++;
    return tag + (cls.length ? '.' + cls.map(esc).join('.') : '') + ':nth-of-type(' + i + ')';
  }
  function selectorFor(el) {
    var a = anchorOf(el);
    if (a) return a;
    var steps = [], cur = el;
    while (cur && cur !== document.documentElement) {
      a = anchorOf(cur);
      if (a) { steps.unshift(a); break; }
      if (cur === document.body) { steps.unshift('body'); break; }
      steps.unshift(stepOf(cur));
      cur = cur.parentElement;
    }
    return steps.join(' > ');
  }
  function describe(el) {
    var tag = el.tagName.toLowerCase();
    var r = el.getAttribute('data-review-id');
    var cls = Array.prototype.filter.call(el.classList, function (c) { return !STATE_CLASSES.test(c); });
    if (r) return tag + ' \u00b7 ' + r;
    return cls.length ? tag + '.' + cls.join('.') : tag;
  }
  var BLOCK = /^(P|LI|H[1-6]|DT|DD|BLOCKQUOTE|FIGCAPTION|TD|TH|DIV|SECTION|ARTICLE)$/;
  function textOf(el) {
    var t = '';
    (function walk(n) {
      if (n.nodeType === 3) t += n.nodeValue;
      else if (n.nodeType === 1 && !/^(SCRIPT|STYLE|SVG|CANVAS)$/.test(n.tagName)) {
        if (BLOCK.test(n.tagName) && t && !/\s$/.test(t)) t += ' ';
        for (var c = n.firstChild; c; c = c.nextSibling) walk(c);
      }
    })(el);
    t = t.replace(/\s+/g, ' ').trim();
    return t.length > 160 ? t.slice(0, 157) + '\u2026' : t;
  }
  function resolve(c) {
    var el = null;
    try { el = document.querySelector(c.selector); } catch (e) {}
    if (el && (!c.text || textOf(el).slice(0, 40) === c.text.slice(0, 40))) return { el: el, moved: false };
    if (c.text) {
      var tag = (c.tag || '').split(/[ .\u00b7]/)[0] || '*';
      var cands = document.querySelectorAll(tag);
      for (var i = 0; i < cands.length; i++) if (textOf(cands[i]) === c.text) return { el: cands[i], moved: true };
    }
    return el ? { el: el, moved: true } : null;
  }

  /* ---------- shadow UI ---------- */
  var host = document.createElement('r6-review');
  host.style.cssText = 'all:initial;position:fixed;inset:0;pointer-events:none;z-index:2147483000';
  var root = host.attachShadow({ mode: 'open' });
  root.innerHTML = '<style>' +
    ':host{all:initial}*{box-sizing:border-box;font:14px/1.45 system-ui,-apple-system,"Segoe UI",Arial,sans-serif}' +
    '.fab{position:fixed;right:18px;bottom:18px;width:48px;height:48px;border-radius:50%;border:2px solid #d9c48b;background:#0a1430;color:#d9c48b;font-weight:800;font-size:13px;cursor:pointer;pointer-events:auto;box-shadow:0 6px 20px rgba(0,0,0,.35)}' +
    '.fab.on{background:#d9c48b;color:#0a1430}.fab .n{position:absolute;top:-4px;right:-4px;background:#35c2c1;color:#0a1430;border-radius:9px;padding:0 5px;font-size:11px;font-weight:800}' +
    '.hl{position:fixed;border:2px solid #35c2c1;background:rgba(53,194,193,.1);pointer-events:none;display:none;border-radius:2px}' +
    '.hl b{position:absolute;left:-2px;top:-22px;background:#35c2c1;color:#0a1430;font:700 11px/1 ui-monospace,Menlo,monospace;padding:4px 6px;white-space:nowrap;max-width:60vw;overflow:hidden;text-overflow:ellipsis}' +
    '.pin{position:fixed;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;background:#d9c48b;color:#0a1430;font-weight:800;font-size:12px;display:grid;place-items:center;pointer-events:auto;cursor:pointer;border:2px solid #0a1430}' +
    '.pin.res{background:#7d8aa8}.pin.moved{outline:2px dashed #c4434a}' +
    '.box{position:fixed;width:320px;max-width:calc(100vw - 24px);background:#f4ecd6;color:#101b3a;border-radius:4px;padding:12px;pointer-events:auto;box-shadow:0 12px 40px rgba(0,0,0,.45)}' +
    '.box .sel{font:600 11px/1.3 ui-monospace,Menlo,monospace;color:#6b5320;word-break:break-all;margin-bottom:6px}' +
    '.box .txt{font-size:12px;color:#3c4766;margin-bottom:8px;max-height:3.6em;overflow:hidden}' +
    'textarea{width:100%;min-height:84px;border:1px solid #b8a676;border-radius:3px;padding:8px;background:#fff;color:#101b3a;resize:vertical}' +
    '.row{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}' +
    'button.b{border:1px solid #101b3a;background:transparent;color:#101b3a;border-radius:3px;padding:6px 9px;cursor:pointer;font-weight:600;font-size:13px}' +
    'button.b.p{background:#101b3a;color:#f4ecd6}' +
    '.panel{position:fixed;top:0;right:0;bottom:0;width:360px;max-width:100vw;background:#0a1430;color:#f1ead8;border-left:1px solid rgba(217,196,139,.4);pointer-events:auto;display:flex;flex-direction:column;transform:translateX(100%);transition:transform .2s}' +
    '.panel.open{transform:none}.panel header{padding:14px;border-bottom:1px solid rgba(217,196,139,.3)}.panel h2{margin:0 0 8px;font-size:16px;font-weight:800;color:#35c2c1}' +
    '.panel .list{flex:1;overflow:auto;padding:8px 14px}.panel .pg{margin:14px 0 6px;font:700 12px/1 ui-monospace,Menlo,monospace;color:#d9c48b}' +
    '.item{border:1px solid rgba(217,196,139,.3);padding:8px;margin:6px 0;border-radius:3px}.item.res{opacity:.65}.item .c{margin:2px 0 6px}.item small{color:#c9d1e4;display:block;word-break:break-all}' +
    '.item .flag{color:#ff9aa0;font-weight:700}' +
    '.panel button.b{border-color:#d9c48b;color:#d9c48b}.panel button.b.p{background:#d9c48b;color:#0a1430}' +
    '.panel footer{padding:12px 14px;border-top:1px solid rgba(217,196,139,.3)}' +
    '.toast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);background:#f4ecd6;color:#101b3a;padding:10px 14px;border-radius:4px;pointer-events:auto;display:none;gap:10px;align-items:center;box-shadow:0 8px 24px rgba(0,0,0,.4)}' +
    '.md{width:100%;min-height:160px;font:12px/1.4 ui-monospace,Menlo,monospace}' +
    '.mode{display:inline-block;font-weight:700;color:#0a1430;background:#35c2c1;border-radius:3px;padding:2px 6px;font-size:12px}' +
    '@media print{:host{display:none}}' +
    '</style>' +
    '<div class="hl"><b></b></div><div class="pins"></div>' +
    '<button class="fab" type="button" title="Review mode" aria-label="Review mode">R</button>' +
    '<aside class="panel" aria-label="Review comments"><header><h2>Review \u00b7 <span class="mode">Pick</span></h2>' +
    '<div class="row"><button class="b p" data-act="send">Send to GitHub</button><button class="b" data-act="copy">Copy as Markdown</button></div>' +
    '<div class="row"><button class="b" data-act="mode">Browse</button><button class="b" data-act="export">Export</button><button class="b" data-act="import">Import</button><button class="b" data-act="exit">Exit</button></div>' +
    '</header><div class="list"></div><footer><small>Click an element to comment. Alt-click or Browse uses the page. \u2318/Ctrl+Enter saves.</small></footer></aside>' +
    '<div class="toast"></div>';
  var $ = function (s) { return root.querySelector(s); };
  var hl = $('.hl'), pins = $('.pins'), fab = $('.fab'), panel = $('.panel'), list = $('.list'), toast = $('.toast');
  if (CFG.button === 'off') fab.style.display = 'none';

  var on = false, browse = false, box = null, raf = 0;

  function setOn(v) {
    on = v;
    try { localStorage.setItem(ON, v ? '1' : '0'); } catch (e) {}
    document.documentElement.classList.toggle('review-on', v);
    document.documentElement.classList.toggle('review-pick', v && !browse);
    fab.classList.toggle('on', v);
    panel.classList.toggle('open', v);
    if (!v) { hl.style.display = 'none'; closeBox(); }
    renderPins(); renderList();
  }
  function setBrowse(v) {
    browse = v;
    $('.mode').textContent = v ? 'Browse' : 'Pick';
    root.querySelector('[data-act="mode"]').textContent = v ? 'Pick' : 'Browse';
    document.documentElement.classList.toggle('review-pick', on && !v);
    hl.style.display = 'none';
  }

  function isOurs(e) { return e.composedPath && e.composedPath().indexOf(host) !== -1; }
  function pickable(t) { return t && t.nodeType === 1 && t !== document.documentElement && t !== document.body; }

  document.addEventListener('pointermove', function (e) {
    if (!on || browse || box || e.altKey || isOurs(e)) { if (!box) hl.style.display = 'none'; return; }
    var t = e.target; if (!pickable(t)) return;
    var r = t.getBoundingClientRect();
    hl.style.display = 'block';
    hl.style.left = r.left + 'px'; hl.style.top = r.top + 'px'; hl.style.width = r.width + 'px'; hl.style.height = r.height + 'px';
    hl.firstChild.textContent = describe(t);
  }, true);

  function swallow(e) {
    if (!on || browse || e.altKey || isOurs(e)) return false;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    return true;
  }
  ['mousedown', 'mouseup', 'pointerdown', 'pointerup', 'submit'].forEach(function (type) {
    document.addEventListener(type, function (e) { if (on && !browse && !e.altKey && !isOurs(e)) { e.preventDefault(); e.stopPropagation(); } }, true);
  });
  document.addEventListener('click', function (e) {
    if (!swallow(e)) return;
    if (box) { closeBox(); return; }
    var t = e.target; if (!pickable(t)) return;
    openBox(t, null, e.clientX, e.clientY);
  }, true);

  /* ---------- comment box ---------- */
  function openBox(el, existing, x, y) {
    closeBox();
    var target = el;
    box = document.createElement('div'); box.className = 'box';
    box.innerHTML = '<div class="sel"></div><div class="txt"></div><textarea placeholder="Comment\u2026"></textarea>' +
      '<div class="row"><button class="b p" data-k="save">Save</button><button class="b" data-k="parent">\u2191 Parent</button><button class="b" data-k="cancel">Cancel</button></div>';
    root.appendChild(box);
    var ta = box.querySelector('textarea');
    function paint() {
      box.querySelector('.sel').textContent = selectorFor(target);
      box.querySelector('.txt').textContent = textOf(target) ? '\u201c' + textOf(target) + '\u201d' : '(' + describe(target) + ')';
      var r = target.getBoundingClientRect();
      hl.style.display = 'block';
      hl.style.left = r.left + 'px'; hl.style.top = r.top + 'px'; hl.style.width = r.width + 'px'; hl.style.height = r.height + 'px';
      hl.firstChild.textContent = describe(target);
    }
    paint();
    if (existing) ta.value = existing.comment;
    var bx = Math.min(Math.max(12, (x || 20) + 12), innerWidth - 332), by = Math.min(Math.max(12, (y || 20) + 12), innerHeight - 230);
    box.style.left = bx + 'px'; box.style.top = by + 'px';
    setTimeout(function () { ta.focus(); }, 0);
    function commit() {
      var v = ta.value.trim(); if (!v) { closeBox(); return; }
      if (existing) { existing.comment = v; existing.selector = selectorFor(target); existing.text = textOf(target); existing.tag = describe(target); }
      else comments.push({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), n: nextN(),
        page: pageId(), url: pageUrl(), selector: selectorFor(target), tag: describe(target), text: textOf(target),
        viewport: innerWidth + '\u00d7' + innerHeight, comment: v, status: 'open', created: new Date().toISOString()
      });
      save(comments); closeBox(); renderPins(); renderList();
    }
    box.addEventListener('click', function (e) {
      var k = e.target.getAttribute('data-k');
      if (k === 'save') commit();
      if (k === 'cancel') closeBox();
      if (k === 'parent' && target.parentElement && target.parentElement !== document.body) { target = target.parentElement; paint(); }
    });
    ta.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) commit();
      if (e.key === 'Escape') closeBox();
    });
  }
  function closeBox() { if (box) { box.remove(); box = null; } hl.style.display = 'none'; }

  /* ---------- pins ---------- */
  function renderPins() {
    pins.innerHTML = '';
    if (!on) return;
    comments.filter(function (c) { return c.page === pageId(); }).forEach(function (c) {
      var p = document.createElement('div');
      p.className = 'pin' + (c.status === 'resolved' ? ' res' : '');
      p.textContent = c.n; p.title = c.comment; p.dataset.id = c.id;
      p.addEventListener('click', function (e) { e.stopPropagation(); var r = resolve(c); if (r) openBox(r.el, c, e.clientX, e.clientY); });
      pins.appendChild(p);
    });
    place();
  }
  function place() {
    raf = 0;
    Array.prototype.forEach.call(pins.children, function (p) {
      var c = comments.find(function (x) { return x.id === p.dataset.id; });
      var r = c && resolve(c);
      if (!r || !r.el.getClientRects().length) { p.style.display = 'none'; return; }
      var b = r.el.getBoundingClientRect();
      p.style.display = 'grid'; p.classList.toggle('moved', r.moved);
      p.style.left = Math.max(12, b.left) + 'px'; p.style.top = Math.max(12, b.top) + 'px';
    });
  }
  function schedule() { if (on && !raf) raf = requestAnimationFrame(place); }
  addEventListener('scroll', schedule, true); addEventListener('resize', schedule);

  /* ---------- panel ---------- */
  function renderList() {
    list.innerHTML = '';
    if (!comments.length) { list.innerHTML = '<p>No comments yet.</p>'; return; }
    var pages = {};
    comments.forEach(function (c) { (pages[c.page] = pages[c.page] || []).push(c); });
    Object.keys(pages).forEach(function (pg) {
      var h = document.createElement('div'); h.className = 'pg'; h.textContent = pg; list.appendChild(h);
      pages[pg].forEach(function (c) {
        var here = c.page === pageId(), r = here ? resolve(c) : null;
        var it = document.createElement('div'); it.className = 'item' + (c.status === 'resolved' ? ' res' : '');
        var flag = here ? (!r ? 'not found on this page' : (!r.el.getClientRects().length ? 'hidden at this width' : (r.moved ? 'element changed' : ''))) : '';
        it.innerHTML = '<b>#' + c.n + '</b> <span class="flag"></span><div class="c"></div><small></small>' +
          '<div class="row"><button class="b" data-a="loc">Locate</button><button class="b" data-a="edit">Edit</button>' +
          '<button class="b" data-a="res"></button><button class="b" data-a="del">Delete</button></div>';
        it.querySelector('.flag').textContent = flag;
        it.querySelector('.c').textContent = c.comment;
        it.querySelector('small').textContent = c.selector;
        it.querySelector('[data-a="res"]').textContent = c.status === 'resolved' ? 'Reopen' : 'Resolve';
        it.addEventListener('click', function (e) {
          var a = e.target.getAttribute('data-a'); if (!a) return;
          if (a === 'loc') {
            if (!here) { location.href = c.url + (c.url.indexOf('?') < 0 ? '?' : '&') + 'review'; return; }
            if (r) { r.el.scrollIntoView({ block: 'center', behavior: 'smooth' }); flash(r.el); }
          }
          if (a === 'edit') { if (here && r) { var b = r.el.getBoundingClientRect(); openBox(r.el, c, b.left, b.top); } else location.href = c.url; }
          if (a === 'res') { c.status = c.status === 'resolved' ? 'open' : 'resolved'; save(comments); renderList(); renderPins(); }
          if (a === 'del') {
            var idx = comments.indexOf(c); comments.splice(idx, 1); save(comments); renderList(); renderPins();
            say('Deleted #' + c.n + '.', 'Undo', function () { comments.splice(idx, 0, c); save(comments); renderList(); renderPins(); });
          }
        });
        list.appendChild(it);
      });
    });
  }
  function flash(el) {
    var r = el.getBoundingClientRect();
    hl.style.display = 'block'; hl.style.left = r.left + 'px'; hl.style.top = r.top + 'px'; hl.style.width = r.width + 'px'; hl.style.height = r.height + 'px';
    setTimeout(function () { hl.style.display = 'none'; }, 1400);
  }
  function say(msg, label, fn) {
    toast.innerHTML = ''; toast.style.display = 'flex';
    var s = document.createElement('span'); s.textContent = msg; toast.appendChild(s);
    if (label) { var b = document.createElement('button'); b.className = 'b'; b.textContent = label; b.onclick = function () { fn(); toast.style.display = 'none'; }; toast.appendChild(b); }
    clearTimeout(say.t); say.t = setTimeout(function () { toast.style.display = 'none'; }, 6000);
  }

  /* ---------- Markdown + GitHub ---------- */
  function markdown() {
    var open = comments.filter(function (c) { return c.status !== 'resolved'; });
    var pages = {};
    open.forEach(function (c) { (pages[c.page] = pages[c.page] || []).push(c); });
    var out = '## ' + CFG.title + '\n\n' + open.length + ' comment' + (open.length === 1 ? '' : 's') + ' from review mode, ' + new Date().toISOString().slice(0, 10) + '.\n';
    Object.keys(pages).forEach(function (pg) {
      out += '\n### `' + pg + '`\n\n';
      pages[pg].forEach(function (c) {
        out += '- [ ] **#' + c.n + '** ' + c.comment.replace(/\n+/g, ' ') + '\n';
        out += '  - Element: `' + c.selector + '` (' + c.tag + ')\n';
        if (c.text) out += '  - Text: \u201c' + c.text + '\u201d\n';
        out += '  - Viewport: ' + c.viewport + ' \u00b7 [open](' + c.url + ')\n';
      });
    });
    return out;
  }
  function issueUrl(body) {
    var n = comments.filter(function (c) { return c.status !== 'resolved'; }).length;
    return 'https://github.com/' + CFG.repo + '/issues/new?title=' + encodeURIComponent(CFG.title + ' (' + n + ' comment' + (n === 1 ? '' : 's') + ')') +
      '&labels=' + encodeURIComponent(CFG.labels) + '&body=' + encodeURIComponent(body);
  }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    return legacyCopy(text);
  }
  function legacyCopy(text) {
    var t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); } catch (e) {} t.remove(); return Promise.resolve();
  }
  function showMd(md) {
    say('Markdown copied.');
    var ta = document.createElement('textarea'); ta.className = 'md'; ta.value = md; ta.readOnly = true;
    list.prepend(ta); ta.select();
  }

  root.addEventListener('click', function (e) {
    var a = e.target.getAttribute && e.target.getAttribute('data-act'); if (!a) return;
    if (a === 'send') {
      var md = markdown(), url = issueUrl(md);
      if (url.length > MAX_URL) {
        copy(md).then(function () { showMd(md); });
        url = issueUrl('Paste the review Markdown from the clipboard here (it was too long for a link).');
      }
      window.open(url, '_blank', 'noopener');
    }
    if (a === 'copy') { var m = markdown(); copy(m).then(function () { showMd(m); }); }
    if (a === 'mode') setBrowse(!browse);
    if (a === 'exit') setOn(false);
    if (a === 'export') {
      var blob = new Blob([JSON.stringify(comments, null, 2)], { type: 'application/json' });
      var l = document.createElement('a'); l.href = URL.createObjectURL(blob); l.download = 'review-' + new Date().toISOString().slice(0, 10) + '.json'; l.click();
    }
    if (a === 'import') {
      var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json';
      inp.onchange = function () {
        var f = inp.files[0]; if (!f) return;
        f.text().then(function (t) {
          try {
            var add = JSON.parse(t), ids = comments.map(function (c) { return c.id; });
            add.forEach(function (c) { if (ids.indexOf(c.id) < 0) { c.n = nextN(); comments.push(c); } });
            save(comments); renderList(); renderPins(); say('Imported ' + add.length + '.');
          } catch (err) { say('Not a review export.'); }
        });
      };
      inp.click();
    }
  });
  fab.addEventListener('click', function () { setOn(!on); });
  addEventListener('storage', function (e) { if (e.key === KEY) { comments = load(); renderList(); renderPins(); } });

  function start() {
    document.documentElement.appendChild(host);
    var q = new URLSearchParams(location.search);
    var wanted = q.has('review') ? q.get('review') !== '0' : (function () { try { return localStorage.getItem(ON) === '1'; } catch (e) { return false; } })();
    setOn(wanted);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  window.R6Review = { markdown: markdown, selectorFor: selectorFor, textOf: textOf, issueUrl: issueUrl };
})();
