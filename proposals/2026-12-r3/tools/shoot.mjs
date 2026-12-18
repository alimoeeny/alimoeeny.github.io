// Screenshots of every concept page at 1440 and 390 wide: the first screen (viewport) and the full page.
// Usage: cd proposals/2026-12-r3/tools && npm i --no-save playwright && npx playwright install chromium && node shoot.mjs [concept-prefix ...] [--page=index]
import { chromium } from 'playwright';
import { readdirSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const only = args.filter(a => !a.startsWith('--'));
const pageArg = (args.find(a => a.startsWith('--page=')) || '').slice(7);
const dirs = readdirSync(root).filter(d => /^\d-/.test(d) && (!only.length || only.some(o => d.startsWith(o))));
const pages = pageArg ? [pageArg] : ['index', 'project', 'writing'];
const sizes = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const d of dirs) {
  mkdirSync(path.join(root, d, 'shots'), { recursive: true });
  for (const [name, viewport] of Object.entries(sizes)) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce', isMobile: name === 'mobile', hasTouch: name === 'mobile' });
    const page = await ctx.newPage();
    page.on('pageerror', e => console.log('  !', d, e.message));
    page.on('console', m => m.type() === 'error' && console.log('  !', d, m.text()));
    for (const p of pages) {
      if (!existsSync(path.join(root, d, p + '.html'))) continue;
      await page.goto('file://' + path.join(root, d, p + '.html') + '?seed=1005', { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(900);
      const base = path.join(root, d, 'shots', `${p}-${name}`);
      await page.screenshot({ path: base + '-first.jpg', type: 'jpeg', quality: 78 });
      // scroll through so scroll-triggered content is revealed, then go back up for the full-page shot
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); } scrollTo(0, 0); document.documentElement.classList.add('fullshot'); window.__fullshot = true; dispatchEvent(new Event('scroll')); });
      await page.waitForTimeout(1500);
      await page.screenshot({ path: base + '.jpg', fullPage: true, type: 'jpeg', quality: 72 });
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      console.log(d, p, name, over > 0 ? `OVERFLOW ${over}px` : 'ok');
    }
    await ctx.close();
  }
}
await browser.close();
