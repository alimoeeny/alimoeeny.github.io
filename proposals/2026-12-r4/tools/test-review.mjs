// Smoke test for review.js: pin, persist, re-anchor, panel actions, issue URL, Markdown fallback.
import { chromium } from 'playwright';
import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const url = p => 'file://' + path.join(root, p);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
const pg = await ctx.newPage();
const errs = []; pg.on('pageerror', e => errs.push(e.message));
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
await pg.goto(url('index.html?seed=1005'));
await pg.waitForTimeout(400);
ok(await pg.evaluate(() => !!document.getElementById('review-root')), 'off: host exists (button only)');
ok(await pg.evaluate(() => document.getElementById('review-root').shadowRoot.querySelectorAll('.fab').length === 1 && !document.getElementById('review-root').shadowRoot.querySelector('.bar')), 'off: only the floating button');
const before = await pg.evaluate(() => document.querySelector('main').getBoundingClientRect().height);
await pg.goto(url('index.html?seed=1005&review'));
await pg.waitForTimeout(400);
ok(await pg.evaluate(() => !!document.getElementById('review-root').shadowRoot.querySelector('.bar')), 'on via ?review');
// hover + click an element
const h = await pg.locator('.t-magi h2').boundingBox();
await pg.mouse.move(h.x + 20, h.y + 20);
await pg.waitForTimeout(100);
ok(await pg.evaluate(() => document.getElementById('review-root').shadowRoot.querySelector('.hl').style.display === 'block'), 'hover highlights');
await pg.mouse.click(h.x + 20, h.y + 20);
await pg.waitForTimeout(200);
ok(pg.url().includes('index.html'), 'click did not navigate');
await pg.keyboard.type('Magi feels a touch too loud here.');
await pg.keyboard.press('Control+Enter');
await pg.waitForTimeout(200);
let cs = await pg.evaluate(() => review.comments());
ok(cs.length === 1 && cs[0].text === 'Magi' && cs[0].page.endsWith('2026-12-r4/index.html'), 'comment saved with text + page: ' + JSON.stringify(cs[0] && { s: cs[0].selector, t: cs[0].text, p: cs[0].page }));
ok(await pg.evaluate(s => document.querySelector(s) === document.querySelector('.t-magi h2'), cs[0].selector), 'selector resolves to the element');
// second comment on the bio
await pg.locator('.bio').scrollIntoViewIfNeeded();
const bio = await pg.locator('.bio').boundingBox();
await pg.mouse.click(bio.x + 40, bio.y + 10); await pg.waitForTimeout(150);
await pg.keyboard.type('Say a bit more about the neuroscience years.\nMaybe one line.');
await pg.keyboard.press('Meta+Enter'); await pg.keyboard.press('Control+Enter'); await pg.waitForTimeout(150);
cs = await pg.evaluate(() => review.comments());
ok(cs.length === 2, 'second comment saved');
// reload: markers come back
await pg.reload(); await pg.waitForTimeout(500);
ok(await pg.evaluate(() => document.getElementById('review-root').shadowRoot.querySelectorAll('.mk').length === 2), 'markers survive reload (review stays on via session)');
ok(await pg.evaluate(() => document.getElementById('review-root').shadowRoot.querySelectorAll('.panel .it').length === 2), 'panel lists comments');
// resolve #2, edit #1
await pg.evaluate(() => { const r = document.getElementById('review-root').shadowRoot; r.querySelectorAll('.it')[1].querySelector('[data-c=toggle]').click(); });
ok((await pg.evaluate(() => review.comments()))[1].status === 'resolved', 'resolve');
await pg.evaluate(() => { const r = document.getElementById('review-root').shadowRoot; r.querySelector('.tabs [data-f=all]').click(); });
await pg.evaluate(() => { const r = document.getElementById('review-root').shadowRoot; r.querySelectorAll('.it')[0].querySelector('[data-c=edit]').click(); });
await pg.waitForTimeout(500);
await pg.keyboard.type(' Maybe 10% smaller.'); await pg.keyboard.press('Control+Enter'); await pg.waitForTimeout(100);
ok((await pg.evaluate(() => review.comments()))[0].body.endsWith('10% smaller.'), 'edit');
// send: capture window.open
await pg.evaluate(() => { window.__opened = []; window.open = (u) => { window.__opened.push(u); return null; }; });
await pg.evaluate(() => document.getElementById('review-root').shadowRoot.querySelector('[data-a=send]').click());
await pg.waitForTimeout(200);
const opened = await pg.evaluate(() => window.__opened[0]);
const u = new URL(opened);
ok(u.origin + u.pathname === 'https://github.com/alimoeeny/alimoeeny.github.io/issues/new', 'issue URL path');
ok(u.searchParams.get('labels') === 'feedback,project:website', 'labels');
ok(u.searchParams.get('body').includes('**Element:**') && u.searchParams.get('body').includes('> Magi') && !u.searchParams.get('body').includes('neuroscience years'), 'body has selector + quoted text, only open comments');
console.log('   title:', u.searchParams.get('title'));
// long fallback
await pg.evaluate(() => { const r = document.getElementById('review-root').shadowRoot; r.querySelectorAll('.it')[0].querySelector('[data-c=edit]').click(); });
await pg.waitForTimeout(300);
await pg.evaluate(() => { const ta = document.getElementById('review-root').shadowRoot.querySelector('.pop textarea'); ta.value = 'x '.repeat(5000); ta.dispatchEvent(new Event('input')); });
await pg.evaluate(() => document.getElementById('review-root').shadowRoot.querySelector('.pop .go').click());
await pg.evaluate(() => document.getElementById('review-root').shadowRoot.querySelector('[data-a=send]').click());
await pg.waitForTimeout(300);
const second = new URL(await pg.evaluate(() => window.__opened[1]));
ok(second.searchParams.get('body').includes('clipboard') && await pg.evaluate(() => !!document.getElementById('review-root').shadowRoot.querySelector('.modal')), 'too long: short body + Markdown modal');
const clip = await pg.evaluate(() => navigator.clipboard.readText().catch(() => ''));
ok(clip.startsWith('Feedback from review mode'), 'Markdown on clipboard');
// exit: no UI but the button, layout unchanged
await pg.keyboard.press('Escape');
await pg.evaluate(() => review.off());
const after = await pg.evaluate(() => document.querySelector('main').getBoundingClientRect().height);
ok(Math.abs(after - before) < 1, 'layout identical when off');
ok(await pg.evaluate(() => !document.getElementById('review-root').shadowRoot.querySelector('.mk')), 'no markers when off');
// block-aware text snapshot, immune to text-transform
await pg.goto(url('index.html?seed=1005'));
ok(await pg.evaluate(() => review.snapshot(document.querySelector('#writing .sec-head')) === '۳ Writing five of fifteen All fifteen →'), 'snapshot spaces blocks: ' + await pg.evaluate(() => review.snapshot(document.querySelector('#writing .sec-head'))));
ok(await pg.evaluate(() => review.snapshot(document.querySelector('.bio')).startsWith('Ali Moeeny, MD PhD. Physician')), 'snapshot keeps inline runs together');
// works on a page that is not ours
const { writeFileSync } = await import('node:fs');
writeFileSync('/tmp/plain-review-test.html', '<!doctype html><h1>Plain page</h1><p id="x">Hello <b>world</b></p><script src="' + path.join(root, 'review.js') + '"></' + 'script>');
await pg.goto('file:///tmp/plain-review-test.html'); await pg.waitForTimeout(200);
await pg.evaluate(() => review.on());
const bx = await pg.locator('#x b').boundingBox(); await pg.mouse.click(bx.x + 3, bx.y + 3); await pg.keyboard.type('generic'); await pg.keyboard.press('Control+Enter');
ok(await pg.evaluate(() => review.comments().some(c => c.selector === '#x > b')), 'works on any page: selector #x > b');
ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
await b.close();
