// Screenshot every mockup page at 1440 and 390 wide (full page).
// Usage: cd proposals/2026-12-r2/tools && npm i --no-save playwright && npx playwright install chromium && node shoot.mjs [direction...]
import { chromium } from 'playwright';
import { readdirSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../mockups');
const only = process.argv.slice(2);
const dirs = readdirSync(root).filter(d => /^\d-/.test(d) && (!only.length || only.some(o => d.startsWith(o))));
const pages = ['index', 'project', 'writing'];
const sizes = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };

const browser = await chromium.launch();
for (const d of dirs) {
  mkdirSync(path.join(root, d, 'shots'), { recursive: true });
  for (const [name, viewport] of Object.entries(sizes)) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    for (const p of pages) {
      if (!existsSync(path.join(root, d, p + '.html'))) continue;
      await page.goto('file://' + path.join(root, d, p + '.html'), { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(root, d, 'shots', `${p}-${name}.jpg`), fullPage: true, type: 'jpeg', quality: 72 });
      console.log(d, p, name);
    }
    await ctx.close();
  }
}
await browser.close();
