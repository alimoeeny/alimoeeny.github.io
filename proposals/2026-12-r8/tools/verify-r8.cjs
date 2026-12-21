const { chromium } = require('/opt/overseer/playwright/node_modules/playwright');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const R8 = join(__dirname, '..');
const EXE = '/opt/overseer/playwright/browsers/chromium-1260/chrome-linux64/chrome';
(async () => {
  const b = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox'] });
  const c = await b.newContext({ viewport: { width: 1700, height: 1000 }, reducedMotion: 'reduce' });
  const p = await c.newPage();
  await p.goto(pathToFileURL(join(R8, 'index.html')).href + '?seed=1406&nowruz=0');
  await p.waitForTimeout(1500);
  const r = await p.evaluate(() => {
    const brand = document.querySelector('.brand');
    const en = document.querySelector('.brand-en');
    const bs = getComputedStyle(brand), es = getComputedStyle(en);
    const act = document.querySelector('.nav a[aria-current="page"]');
    const before = getComputedStyle(act, '::before');
    const after = getComputedStyle(act, '::after');
    // magi caption contrast check happens on magi page; here just header/nav
    return {
      brandFont: bs.fontFamily, brandSize: bs.fontSize, brandColor: bs.color,
      enFont: es.fontFamily, enSize: es.fontSize, enColor: es.color,
      credExists: !!document.querySelector('.brand-cred'),
      navBeforeContent: before.content, navBeforeWidth: before.width,
      navAfterBorderTop: after.borderTopWidth + ' ' + after.borderTopColor,
      navAfterLeft: after.left, navAfterRight: after.right,
      shapeToggle: document.querySelectorAll('[data-shape-btn]').length,
      heroTitle: document.querySelector('[data-review-id="hero-title"]').textContent.trim(),
      slogan: document.querySelector('[data-review-id="slogan"]').textContent.trim(),
      tickerFirst: document.querySelector('.ticker-track span').textContent.trim()
    };
  });
  console.log(JSON.stringify(r, null, 1));
  // magi caption AA
  const m = await c.newPage();
  await m.goto(pathToFileURL(join(R8, 'magi.html')).href + '?seed=1406&nowruz=0');
  await m.waitForTimeout(1500);
  const cap = await m.evaluate(() => {
    const li = document.querySelector('.captions li');
    if (!li) return null;
    const cs = getComputedStyle(li);
    const panel = li.closest('.captions') || li;
    const ps = getComputedStyle(panel);
    return { color: cs.color, fontSize: cs.fontSize, panelBg: ps.backgroundColor, liBg: cs.backgroundColor };
  });
  console.log('MAGI CAPTION', JSON.stringify(cap));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
