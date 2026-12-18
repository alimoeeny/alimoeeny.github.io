// Quick dev snapshot: node snap.mjs page.html[?query] width [full] [out.png]
import { chromium } from 'playwright';
import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [pg, w = '1440', full, out = '/tmp/snap.png'] = process.argv.slice(2);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: +w, height: +w < 600 ? 844 : 900 }, isMobile: +w < 600, hasTouch: +w < 600, reducedMotion: 'reduce' });
const p = await ctx.newPage();
p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log('CONSOLE', m.text()));
await p.goto('file://' + path.join(root, pg.split('?')[0]) + (pg.includes('?') ? '?' + pg.split('?')[1] : ''));
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600);
if (full === 'full') await p.evaluate(() => document.querySelectorAll('.rv').forEach(e => e.classList.add('in')));
await p.screenshot({ path: out, fullPage: full === 'full' });
console.log('overflow', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
await b.close();
