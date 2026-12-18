// Screenshots of every round-4 page at 1440 and 390 wide: the first screen and the full page,
// plus Nowruz mode and review mode. Output: ../shots/*.jpg
// Usage (from the repo root, which has a package.json):
//   npm i --no-save playwright && npx playwright install chromium
//   node proposals/2026-12-r4/tools/shoot.mjs
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'shots'); mkdirSync(out, { recursive: true });
const url = (p, q = '') => 'file://' + path.join(root, p + '.html') + '?seed=1005' + q;
const pages = ['index', 'magi', 'pubclub', 'writing', 'essay', '404'];
const sizes = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };

const browser = await chromium.launch();
for (const [name, viewport] of Object.entries(sizes)) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: name === 'mobile' ? 2 : 1, reducedMotion: 'reduce', isMobile: name === 'mobile', hasTouch: name === 'mobile' });
  const page = await ctx.newPage();
  page.on('pageerror', e => console.log('  ! pageerror', e.message));
  const settle = async () => { await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(700); };
  const shot = async (file, full) => page.screenshot({ path: path.join(out, file), fullPage: !!full, type: 'jpeg', quality: name === 'mobile' ? 72 : 80 });
  for (const p of pages) {
    await page.goto(url(p, '&review=0')); await settle();
    await shot(`${p}-${name}-first.jpg`);
    await page.evaluate(() => document.querySelectorAll('.rv').forEach(e => e.classList.add('in')));
    await shot(`${p}-${name}.jpg`, true);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    console.log(p, name, over > 0 ? `OVERFLOW ${over}px` : 'ok');
  }
  // Nowruz mode: the landing's first screen and the countdown
  await page.goto(url('index', '&nowruz=1&review=0')); await settle();
  await shot(`index-${name}-nowruz.jpg`);
  await page.locator('.nzp').scrollIntoViewIfNeeded(); await page.evaluate(() => scrollBy(0, -80)); await page.waitForTimeout(300);
  await shot(`index-${name}-nowruz-countdown.jpg`);
  await page.evaluate(() => { try { localStorage.removeItem('r4-nowruz'); } catch (e) {} });
  // the essay with Persian and Arabic inline
  await page.goto(url('essay', '&id=whatsaid&review=0')); await settle();
  await shot(`essay-whatsaid-${name}-first.jpg`);

  // review mode, with two comments pinned and the panel open
  await page.goto(url('index', '&review')); await settle();
  await page.evaluate(() => { try { localStorage.removeItem('review.js:v1:alimoeeny/alimoeeny.github.io'); } catch (e) {} });
  await page.reload(); await settle();
  const pin = async (sel, dx, dy, text) => {
    const b = await page.locator(sel).first().boundingBox();
    if (name === 'mobile') await page.touchscreen.tap(b.x + dx, b.y + dy); else await page.mouse.click(b.x + dx, b.y + dy);
    await page.waitForTimeout(200); await page.keyboard.type(text); await page.keyboard.press('Control+Enter'); await page.waitForTimeout(200);
  };
  await pin('.t-magi h2', 30, 20, 'Love this. Could the state pill be quieter?');
  await pin('.name .fa', 60, 30, 'Persian name: a touch smaller?');
  if (name === 'desktop') {
    await page.evaluate(() => { const r = document.getElementById('review-root').shadowRoot; r.querySelector('.bar [data-a=panel]').click(); });
    const t = await page.locator('.tag i').boundingBox();
    await page.mouse.move(t.x + 40, t.y + 10); await page.mouse.click(t.x + 40, t.y + 10); await page.waitForTimeout(200);
    await page.keyboard.type('Maybe “doctor” instead of “physician”?');
    await shot(`review-${name}.jpg`);
    await page.keyboard.press('Escape');
    const s = await page.locator('.t-pub .line').boundingBox();
    await page.mouse.move(s.x + 30, s.y + 10); await page.waitForTimeout(250);
    await shot(`review-${name}-hover.jpg`);
  } else {
    await page.evaluate(() => { const r = document.getElementById('review-root').shadowRoot; r.querySelector('.bar [data-a=panel]').click(); });
    await page.waitForTimeout(400);
    await shot(`review-${name}.jpg`);
  }
  await page.evaluate(() => { try { localStorage.removeItem('review.js:v1:alimoeeny/alimoeeny.github.io'); sessionStorage.clear(); } catch (e) {} });
  await ctx.close();
}
await browser.close();
