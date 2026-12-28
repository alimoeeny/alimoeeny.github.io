// Screenshots for the PR: every page at 1440×900 and 390×844, first screen + full page,
// plus Nowruz mode and review mode. Pattern pinned with ?seed= so shots are comparable.
//
//   npm i -D playwright && npx playwright install chromium
//   node proposals/2026-12-r8/tools/shoot.mjs            # → proposals/2026-12-r8/shots/
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'shots');
mkdirSync(OUT, { recursive: true });
const SEED = process.env.SEED || '1406';
const PAGES = ['index', 'magi', 'pubclub', 'writing', 'essay', 'about', '404'];
const SIZES = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };
const url = (p, q = '') => pathToFileURL(join(ROOT, p + '.html')).href + '?seed=' + SEED + '&nowruz=0' + q;

const browser = await chromium.launch();
for (const [name, viewport] of Object.entries(SIZES)) {
  const mobile = name === 'mobile';
  // first screen: real motion, after the bloom settles
  const live = await browser.newContext({ viewport, deviceScaleFactor: 2, isMobile: mobile, hasTouch: mobile });
  // full page: reduced motion = every section in its end state, the Magi story unpinned
  const still = await browser.newContext({ viewport, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce' });
  for (const p of PAGES) {
    const a = await live.newPage();
    await a.goto(url(p));
    await a.waitForTimeout(2600);
    if (!mobile) await a.mouse.move(viewport.width * 0.62, viewport.height * 0.45, { steps: 8 });
    await a.waitForTimeout(300);
    await a.screenshot({ path: join(OUT, `${p}-${name}-first.jpg`), quality: 82 });
    await a.close();
    const b = await still.newPage();
    await b.goto(url(p));
    await b.waitForTimeout(1500);
    await b.screenshot({ path: join(OUT, `${p}-${name}.jpg`), quality: 78, fullPage: true });
    await b.close();
  }
  // Nowruz
  const n = await live.newPage();
  await n.goto(url('index', '').replace('nowruz=0', 'nowruz=1'));
  await n.waitForTimeout(2600);
  await n.screenshot({ path: join(OUT, `index-${name}-nowruz.jpg`), quality: 82 });
  await n.locator('.nowruz-band').scrollIntoViewIfNeeded();
  await n.waitForTimeout(900);
  await n.screenshot({ path: join(OUT, `index-${name}-nowruz-countdown.jpg`), quality: 82 });
  await n.close();
  // Magi story mid-way (desktop and mobile), with motion
  const m = await live.newPage();
  await m.goto(url('magi'));
  const story = await m.locator('.story').boundingBox();
  for (const [k, f] of [['read', 0.38], ['data', 0.7], ['routed', 0.95]]) {
    await m.evaluate(([y]) => window.scrollTo(0, y), [story.y + (story.height - viewport.height) * f]);
    await m.waitForTimeout(900);
    await m.screenshot({ path: join(OUT, `magi-${name}-story-${k}.jpg`), quality: 82 });
  }
  await m.close();
  // Review mode: one pinned comment, panel open
  const r = await live.newPage();
  await r.goto(url('index', '&review'));
  await r.waitForTimeout(1500);
  await r.evaluate(() => window.ReviewMode.clear());
  const title = r.locator('[data-review-id="hero-title"]');
  await title.hover();
  await r.waitForTimeout(200);
  await r.screenshot({ path: join(OUT, `review-${name}-hover.jpg`), quality: 82 });
  await title.click();
  await r.waitForTimeout(150);
  await r.keyboard.type('Make this even bigger, and try it in Persian too.');
  await r.screenshot({ path: join(OUT, `review-${name}-composer.jpg`), quality: 82 });
  await r.keyboard.press('Control+Enter');
  await r.locator('review-ui').locator('button.count').click();
  await r.waitForTimeout(300);
  await r.screenshot({ path: join(OUT, `review-${name}-panel.jpg`), quality: 82 });
  await r.evaluate(() => window.ReviewMode.clear());
  await r.close();
  await live.close(); await still.close();
}
await browser.close();
console.log('shots →', OUT);
