// Short recordings for the PR (WebM from Playwright; MP4 + GIF if ffmpeg is on PATH).
//
//   node proposals/2026-12-r8/tools/record.mjs          # → proposals/2026-12-r8/rec/
import { chromium } from 'playwright';
import { mkdirSync, renameSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'rec');
mkdirSync(OUT, { recursive: true });
const url = (p, q = '') => pathToFileURL(join(ROOT, p + '.html')).href + '?seed=1406&nowruz=0' + q;
const browser = await chromium.launch();
const wait = (pg, ms) => pg.waitForTimeout(ms);

async function take(name, viewport, script, mobile = false) {
  const ctx = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, recordVideo: { dir: OUT, size: viewport } });
  const pg = await ctx.newPage();
  await script(pg);
  const video = pg.video();
  await ctx.close();
  const src = await video.path();
  const dst = join(OUT, name + '.webm');
  renameSync(src, dst);
  try {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', dst, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(OUT, name + '.mp4')]);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', dst, '-vf', 'fps=12,scale=' + (mobile ? 280 : 720) + ':-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer', join(OUT, name + '.gif')]);
  } catch (e) { console.warn('ffmpeg not available; kept', dst); }
}

const D = { width: 1280, height: 800 };
await take('r5-landing', D, async (pg) => {
  await pg.goto(url('index')); await wait(pg, 1800);
  for (const [x, y] of [[300, 300], [700, 420], [1000, 360], [600, 600]]) { await pg.mouse.move(x, y, { steps: 18 }); await wait(pg, 120); }
  await pg.mouse.click(520, 520); await wait(pg, 700);
  for (const a of ['arch-magi', 'arch-pubclub', 'arch-inside']) { await pg.locator(`[data-review-id="${a}"]`).hover(); await wait(pg, 900); }
  await pg.locator('.door-btn').click(); await wait(pg, 900);
  await pg.mouse.wheel(0, 900); await wait(pg, 1200);
  await pg.mouse.wheel(0, 1400); await wait(pg, 1200);
  await pg.locator('[data-nowruz-toggle]').first().click(); await wait(pg, 1800);
  await pg.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' })); await wait(pg, 1500);
});
await take('r5-magi', D, async (pg) => {
  await pg.goto(url('magi')); await wait(pg, 1200);
  for (let i = 0; i < 26; i++) { await pg.mouse.wheel(0, 170); await wait(pg, 150); }
  await wait(pg, 800);
});
await take('r5-writing', D, async (pg) => {
  await pg.goto(url('writing')); await wait(pg, 2200);
  const box = await pg.locator('[data-archive="full"]').boundingBox();
  for (let i = 0; i < 10; i++) { await pg.mouse.move(box.x + box.width * (0.3 + 0.05 * i), box.y + box.height * (0.35 + 0.03 * i), { steps: 6 }); await wait(pg, 220); }
  for (const r of ['mind', 'life', 'world', '']) { await pg.locator(`button[data-room="${r}"]`).click(); await wait(pg, 800); }
  await pg.mouse.wheel(0, 900); await wait(pg, 1200);
});
await take('r5-pubclub', D, async (pg) => {
  await pg.goto(url('pubclub')); await wait(pg, 6000);
  await pg.locator('.cite').first().hover(); await wait(pg, 900);
  await pg.locator('#wall').scrollIntoViewIfNeeded(); await wait(pg, 600);
  for (const s of ['year', 'cited', 'design']) { await pg.locator(`[data-sort="${s}"]`).click(); await wait(pg, 1100); }
});
await take('r5-review', D, async (pg) => {
  await pg.goto(url('index', '&review')); await wait(pg, 1200);
  await pg.evaluate(() => window.ReviewMode.clear());
  await pg.locator('[data-review-id="hero-title"]').hover(); await wait(pg, 500);
  await pg.locator('[data-review-id="hero-title"]').click(); await wait(pg, 300);
  await pg.keyboard.type('Bigger. And a Persian version underneath?', { delay: 35 });
  await pg.keyboard.press('Control+Enter'); await wait(pg, 600);
  await pg.locator('[data-review-id="arch-pubclub"] .arch-plate').hover(); await wait(pg, 400);
  await pg.locator('[data-review-id="arch-pubclub"] .arch-plate').click(); await wait(pg, 300);
  await pg.keyboard.type('Say what Pub Club is in five words.', { delay: 35 });
  await pg.keyboard.press('Control+Enter'); await wait(pg, 600);
  await pg.locator('review-ui').locator('button.count').click(); await wait(pg, 1800);
  // show the pre-filled issue instead of leaving for github.com
  const md = await pg.evaluate(() => window.ReviewMode.markdown());
  await pg.setContent('<pre style="font:14px/1.45 ui-monospace,monospace;padding:28px;white-space:pre-wrap">' + md.replace(/</g, '&lt;') + '</pre>');
  await wait(pg, 2200);
});
await take('r5-mobile', { width: 390, height: 844 }, async (pg) => {
  await pg.goto(url('index')); await wait(pg, 1800);
  await pg.locator('.arcade').evaluate((el) => el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' })); await wait(pg, 1300);
  for (let i = 0; i < 8; i++) { await pg.mouse.wheel(0, 380); await wait(pg, 300); }
  await pg.goto(url('magi')); await wait(pg, 900);
  for (let i = 0; i < 18; i++) { await pg.mouse.wheel(0, 260); await wait(pg, 170); }
}, true);
await browser.close();
console.log(readdirSync(OUT).join('\n'));
