// Record ~10 s screen recordings of each concept's interactions with Playwright, then
// convert them to MP4 (H.264) and GIF with ffmpeg.
// Usage: cd proposals/2026-12-r3/tools && npm i --no-save playwright ffmpeg-static && npx playwright install chromium && node record.mjs [name ...]
import { chromium } from 'playwright';
import { mkdirSync, renameSync, rmSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import ffmpeg from 'ffmpeg-static';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const url = (c, p, q = '') => 'file://' + path.join(root, c, p + '.html') + q;
const wait = (pg, ms) => pg.waitForTimeout(ms);
async function glide(pg, pts, steps = 12, pause = 0) { for (const [x, y] of pts) { await pg.mouse.move(x, y, { steps }); if (pause) await wait(pg, pause); } }
async function smooth(pg, y, ms = 900) {
  await pg.evaluate(([y, ms]) => new Promise(r => { const y0 = scrollY, t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / ms); scrollTo(0, y0 + (y - y0) * (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2)); k < 1 ? requestAnimationFrame(f) : r(); })(t0); }), [y, ms]);
}
async function hoverEl(pg, sel, dx = 0.5, dy = 0.5) { const b = await pg.locator(sel).first().boundingBox(); await pg.mouse.move(b.x + b.width * dx, b.y + b.height * dy, { steps: 10 }); }

const D = { width: 1280, height: 800 }, M = { width: 390, height: 844 };
const scenes = {
  // ---------- concept 1
  '1-girih-home': { c: '1-girih', vp: D, gif: true, run: async pg => {
    await pg.goto(url('1-girih', 'index', '?seed=1005')); await wait(pg, 2200);
    await glide(pg, [[300, 200], [700, 320], [1000, 220]], 30);
    await pg.mouse.click(820, 250); await wait(pg, 700);
    await hoverEl(pg, '.card.magi'); await wait(pg, 900);
    await hoverEl(pg, '.card.pub'); await wait(pg, 900);
    await hoverEl(pg, '.card.inside'); await wait(pg, 1100);
    await hoverEl(pg, '#seed'); await pg.mouse.down(); await pg.mouse.up(); await wait(pg, 1800);
    await smooth(pg, 1000, 900); await hoverEl(pg, '.also-card'); await wait(pg, 700);
    await smooth(pg, 1650, 700); await hoverEl(pg, '.essays li:nth-child(2) a', .4); await wait(pg, 900);
  } },
  '1-girih-project': { c: '1-girih', vp: D, run: async pg => {
    await pg.goto(url('1-girih', 'project', '?seed=1013')); await wait(pg, 1500);
    await smooth(pg, 700, 900); await wait(pg, 1500);
    for (let y = 1300; y <= 3200; y += 380) { await smooth(pg, y, 700); await wait(pg, 300); }
    await hoverEl(pg, '.record [data-k="tests"]'); await wait(pg, 900);
  } },
  '1-girih-writing': { c: '1-girih', vp: D, run: async pg => {
    await pg.goto(url('1-girih', 'writing')); await wait(pg, 1000);
    const svg = await pg.locator('#archive svg').boundingBox();
    for (let i = 0; i < 9; i++) { await pg.mouse.move(svg.x + svg.width * (0.05 + i * 0.11), svg.y + svg.height * (0.2 + (i % 3) * 0.3), { steps: 10 }); await wait(pg, 250); }
    await pg.locator('#chips button[data-s="living"]').click(); await wait(pg, 900);
    await pg.locator('#q').click(); await pg.keyboard.type('brain', { delay: 120 }); await wait(pg, 900);
    await pg.locator('#q').fill(''); await pg.locator('#chips button[data-s="all"]').click();
    await smooth(pg, 900, 900); await hoverEl(pg, '#list li:nth-child(3) a', .3); await wait(pg, 1000);
  } },
  '1-girih-mobile': { c: '1-girih', vp: M, mobile: true, gif: true, run: async pg => {
    await pg.goto(url('1-girih', 'index', '?seed=1002')); await wait(pg, 2200);
    await pg.mouse.click(200, 200); await wait(pg, 900);
    await pg.locator('#seed').tap(); await wait(pg, 1800);
    await smooth(pg, 900, 900); await wait(pg, 500); await smooth(pg, 1900, 1100); await wait(pg, 600); await smooth(pg, 2900, 1100); await wait(pg, 800);
  } },
  // ---------- concept 2
  '2-kashi-home': { c: '2-kashi', vp: D, gif: true, run: async pg => {
    await pg.goto(url('2-kashi', 'index', '?nowruz=0')); await wait(pg, 2300);
    await hoverEl(pg, '.arch-wrap.magi', .5, .6); await wait(pg, 1000);
    await hoverEl(pg, '.arch-wrap.pub', .5, .6); await wait(pg, 1000);
    await hoverEl(pg, '.arch-wrap.inside', .5, .6); await pg.mouse.down(); await pg.mouse.up(); await wait(pg, 1100);
    await hoverEl(pg, '#nowruzBtn'); await pg.mouse.down(); await pg.mouse.up(); await wait(pg, 1600);
    await smooth(pg, 500, 700); await wait(pg, 600);
    await pg.locator('#nowruzBtn').click(); await wait(pg, 300);
    await smooth(pg, 1200, 900); await hoverEl(pg, '.flip'); await wait(pg, 900);
    const top = await pg.evaluate(() => document.querySelector('#posters').offsetTop);
    for (let y = top; y <= top + 1300; y += 260) { await smooth(pg, y, 350); }
    await wait(pg, 400);
  } },
  '2-kashi-project': { c: '2-kashi', vp: D, run: async pg => {
    await pg.goto(url('2-kashi', 'project')); await wait(pg, 3200);
    await smooth(pg, 1180, 1000); await wait(pg, 900);
    for (const n of [1, 3, 5]) { await hoverEl(pg, `.cite[data-c="${n}"]`); await wait(pg, 700); }
    await hoverEl(pg, '#sortBtn'); await pg.mouse.down(); await pg.mouse.up(); await wait(pg, 1400);
    await pg.mouse.down(); await pg.mouse.up(); await wait(pg, 1200);
    await smooth(pg, 1900, 900); await wait(pg, 600);
  } },
  '2-kashi-writing': { c: '2-kashi', vp: D, run: async pg => {
    await pg.goto(url('2-kashi', 'writing')); await wait(pg, 1400);
    await smooth(pg, 520, 800); await wait(pg, 600);
    for (const s of ['brains', 'living', 'ideas', 'all']) { await pg.locator(`#rooms button[data-s="${s}"]`).click(); await wait(pg, 1200); }
    await smooth(pg, 1300, 1000); await hoverEl(pg, '.poster:nth-child(6)'); await wait(pg, 900);
  } },
  '2-kashi-mobile': { c: '2-kashi', vp: M, mobile: true, gif: true, run: async pg => {
    await pg.goto(url('2-kashi', 'index', '?nowruz=0')); await wait(pg, 2300);
    await pg.locator('#dots button:nth-child(2)').tap(); await wait(pg, 1100);
    await pg.locator('#dots button:nth-child(3)').tap(); await wait(pg, 900);
    await pg.locator('.arch-wrap.inside').tap(); await wait(pg, 900);
    await pg.locator('#nowruzBtn').tap(); await wait(pg, 1400);
    await smooth(pg, 700, 900); await wait(pg, 900); await smooth(pg, 1700, 1000); await wait(pg, 600);
  } },
  // ---------- concept 3
  '3-shamseh-home': { c: '3-shamseh', vp: D, gif: true, run: async pg => {
    await pg.goto(url('3-shamseh', 'index', '?lang=en')); await wait(pg, 2600);
    await glide(pg, [[1100, 200], [900, 600], [1200, 500], [800, 300]], 30);
    await hoverEl(pg, '.cart.magi'); await wait(pg, 1000);
    await hoverEl(pg, '.cart.pub'); await wait(pg, 1000);
    await hoverEl(pg, '.cart.inside'); await wait(pg, 1000);
    await pg.locator('.lang button[data-lang="fa"]').click(); await wait(pg, 1500);
    await pg.locator('.lang button[data-lang="en"]').click(); await wait(pg, 500);
    await smooth(pg, 600, 1400); await wait(pg, 800); await smooth(pg, 0, 900); await wait(pg, 400);
  } },
  '3-shamseh-project': { c: '3-shamseh', vp: D, run: async pg => {
    await pg.goto(url('3-shamseh', 'project', '?lang=en')); await wait(pg, 1200);
    await smooth(pg, 500, 900); await wait(pg, 1200);
    const top = await pg.evaluate(() => document.querySelector('#compare').getBoundingClientRect().top + scrollY - 140);
    await smooth(pg, top, 900); const b = await pg.locator('#compare').boundingBox();
    await pg.mouse.move(b.x + b.width * .44, b.y + b.height / 2); await pg.mouse.down();
    await pg.mouse.move(b.x + b.width * .9, b.y + b.height / 2, { steps: 30 }); await wait(pg, 500);
    await pg.mouse.move(b.x + b.width * .08, b.y + b.height / 2, { steps: 45 }); await wait(pg, 500);
    await pg.mouse.move(b.x + b.width * .5, b.y + b.height / 2, { steps: 25 }); await pg.mouse.up(); await wait(pg, 400);
    await pg.locator('.lang button[data-lang="fa"]').click(); await smooth(pg, 0, 900); await wait(pg, 1500);
    await pg.locator('.lang button[data-lang="en"]').click();
  } },
  '3-shamseh-writing': { c: '3-shamseh', vp: D, run: async pg => {
    await pg.goto(url('3-shamseh', 'writing', '?lang=en')); await wait(pg, 1000);
    await smooth(pg, 1650, 1000); await wait(pg, 300);
    await pg.locator('[data-read="whatsaid"]').click(); await wait(pg, 1200);
    await pg.locator('#rScroll').evaluate(el => el.scrollTo({ top: 600, behavior: 'smooth' })); await wait(pg, 1000);
    await pg.keyboard.press('ArrowRight'); await wait(pg, 1200);
    await pg.keyboard.press('ArrowLeft'); await wait(pg, 1000);
    await pg.keyboard.press('Escape'); await wait(pg, 300);
    await pg.locator('.lang button[data-lang="fa"]').click(); await wait(pg, 800);
    await pg.locator('[data-read="cruelty"]').click(); await wait(pg, 1200);
    await pg.keyboard.press('ArrowLeft'); await wait(pg, 1300);
    await pg.keyboard.press('Escape'); await pg.locator('.lang button[data-lang="en"]').click();
  } },
  '3-shamseh-mobile': { c: '3-shamseh', vp: M, mobile: true, gif: true, run: async pg => {
    await pg.goto(url('3-shamseh', 'index', '?lang=en')); await wait(pg, 2600);
    await pg.locator('.lang button[data-lang="fa"]').tap(); await wait(pg, 1500);
    await pg.locator('.lang button[data-lang="en"]').tap(); await wait(pg, 600);
    await smooth(pg, 1600, 1200); await wait(pg, 300);
    await pg.goto(url('3-shamseh', 'writing', '?lang=en#read-cruelty')); await wait(pg, 1600);
    await pg.locator('#rNext').tap(); await wait(pg, 1300);
  } },
};

const only = process.argv.slice(2);
const browser = await chromium.launch();
for (const [name, s] of Object.entries(scenes)) {
  if (only.length && !only.some(o => name.startsWith(o))) continue;
  const out = path.join(root, s.c, 'rec'); mkdirSync(out, { recursive: true });
  const tmp = path.join(out, '_tmp'); rmSync(tmp, { recursive: true, force: true });
  const ctx = await browser.newContext({ viewport: s.vp, deviceScaleFactor: 1, isMobile: !!s.mobile, hasTouch: !!s.mobile, recordVideo: { dir: tmp, size: s.vp } });
  // make sure no saved toggle state leaks between runs
  await ctx.addInitScript(() => { try { localStorage.clear(); } catch (e) {} });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => console.log('  !', name, e.message));
  const t0 = Date.now();
  await s.run(pg);
  await ctx.close();
  const webm = path.join(tmp, readdirSync(tmp)[0]);
  const mp4 = path.join(out, name + '.mp4');
  // headless Chromium renders slower than a real browser, so long takes are sped up to ~12 s
  let dur = 0;
  try { execFileSync(ffmpeg, ['-i', webm], { stdio: 'pipe' }); } catch (e) { const m = /Duration: (\d+):(\d+):([\d.]+)/.exec(String(e.stderr)); if (m) dur = +m[1] * 3600 + +m[2] * 60 + +m[3]; }
  const speed = dur > 13.5 ? (dur - 0.4) / 12 : 1;
  s.speed = speed;
  execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-ss', '0.4', '-i', webm, '-vf', `setpts=PTS/${speed.toFixed(3)}`, '-r', '30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '27', '-preset', 'slow', '-movflags', '+faststart', '-an', mp4]);
  if (s.gif) {
    const gif = path.join(out, name + '.gif'), w = s.mobile ? 240 : 560;
    execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', mp4, '-vf', `fps=8,scale=${w}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle`, gif]);
  }
  rmSync(tmp, { recursive: true, force: true });
  console.log(name, 'take ' + ((Date.now() - t0) / 1000).toFixed(1) + 's', 'speed ' + s.speed.toFixed(2) + 'x', (statSync(mp4).size / 1e6).toFixed(2) + 'MB', s.gif ? (statSync(path.join(out, name + '.gif')).size / 1e6).toFixed(2) + 'MB gif' : '');
}
await browser.close();
