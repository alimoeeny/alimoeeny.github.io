// Short screen recordings of round 4 with Playwright, converted to MP4 (H.264) and GIF with ffmpeg.
// Output: ../rec/<scene>.mp4 and .gif
// Usage (from the repo root, which has a package.json):
//   npm i --no-save playwright ffmpeg-static && (cd node_modules/ffmpeg-static && node install.js)
//   npx playwright install chromium && node proposals/2026-12-r4/tools/record.mjs [scene ...]
import { chromium } from 'playwright';
import { mkdirSync, renameSync, rmSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import ffmpeg from 'ffmpeg-static';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'rec'); mkdirSync(out, { recursive: true });
const url = (p, q = '') => 'file://' + path.join(root, p + '.html') + '?seed=1005' + q;
const wait = (pg, ms) => pg.waitForTimeout(ms);
async function smooth(pg, y, ms = 900) {
  await pg.evaluate(([y, ms]) => new Promise(r => { const y0 = scrollY, t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / ms); scrollTo({ top: y0 + (y - y0) * (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2), behavior: 'instant' }); k < 1 ? requestAnimationFrame(f) : r(); })(t0); }), [y, ms]);
}
const yOf = (pg, sel, off = 0) => pg.evaluate(([s, o]) => document.querySelector(s).getBoundingClientRect().top + scrollY - o, [sel, off]);
async function hover(pg, sel, dx = .5, dy = .5, steps = 18) { const b = await pg.locator(sel).first().boundingBox(); await pg.mouse.move(b.x + b.width * dx, b.y + b.height * dy, { steps }); return b; }
async function click(pg, sel, dx = .5, dy = .5) { const b = await hover(pg, sel, dx, dy); await pg.mouse.down(); await pg.mouse.up(); return b; }
async function tap(pg, sel, dx = .5, dy = .5) { const b = await pg.locator(sel).first().boundingBox(); await pg.touchscreen.tap(b.x + b.width * dx, b.y + b.height * dy); }
const shadow = (pg, sel) => pg.evaluate(s => document.getElementById('review-root').shadowRoot.querySelector(s).click(), sel);

// headless video has no pointer, so draw one
const CURSOR = `addEventListener('DOMContentLoaded', () => {
  const c = document.createElement('div');
  c.style.cssText = 'position:fixed;left:0;top:0;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:rgba(23,19,15,.55);border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4);z-index:2147483647;pointer-events:none;transition:transform .12s;transform:translate(-50px,-50px)';
  document.documentElement.appendChild(c);
  let x = -50, y = -50;
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; c.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }, true);
  addEventListener('pointerdown', () => { c.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(.7)'; }, true);
  addEventListener('pointerup', () => { c.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }, true);
});`;

const D = { width: 1280, height: 800 }, M = { width: 390, height: 844 };
const scenes = {
  'r4-landing': { vp: D, run: async pg => {
    await pg.goto(url('index', '&nowruz=0&review=0')); await wait(pg, 2000);
    await hover(pg, '.t-magi .arch', .5, .55, 30); await wait(pg, 1300);
    await hover(pg, '.t-pub .arch', .5, .55, 24); await wait(pg, 1300);
    await hover(pg, '.t-inside .arch', .5, .55, 24); await wait(pg, 900);
    await pg.mouse.down(); await pg.mouse.up(); await wait(pg, 1100); await pg.mouse.down(); await pg.mouse.up(); await wait(pg, 1200);
    await smooth(pg, await yOf(pg, '.band', 360), 1200); await wait(pg, 400);
    await click(pg, '.seed'); await wait(pg, 1400);
    await smooth(pg, await yOf(pg, '#writing', 90), 1400); await wait(pg, 500);
    await hover(pg, '.picks li:nth-child(1) a', .4); await wait(pg, 700);
    await hover(pg, '.picks li:nth-child(3) a', .4); await wait(pg, 800);
    await smooth(pg, 0, 1400); await wait(pg, 300);
    await click(pg, '.nz-chip'); await wait(pg, 2200);
    await smooth(pg, await yOf(pg, '.nzp', 120), 1200); await wait(pg, 2600);
    await smooth(pg, 0, 900); await click(pg, '.nz-chip'); await wait(pg, 1200);
    await pg.evaluate(() => localStorage.removeItem('r4-nowruz'));
  } },
  'r4-magi': { vp: D, run: async pg => {
    await pg.goto(url('magi', '&review=0')); await wait(pg, 1500);
    await hover(pg, '.p-hero-arch', .5, .6, 30); await wait(pg, 1600);
    await smooth(pg, await yOf(pg, '.ritual', 160), 1300); await wait(pg, 1800);
    await smooth(pg, await yOf(pg, '#demo', 70), 1300); await wait(pg, 500);
    for (const k of ['patient', 'tests', 'dx']) { await hover(pg, `.fax [data-k="${k}"]`, .3); await wait(pg, 700); }
    await hover(pg, '.record [data-k="specimen"]', .3); await wait(pg, 700);
    await click(pg, '#run'); await wait(pg, 3000);
    await click(pg, '[data-view=data]'); await wait(pg, 900); await click(pg, '[data-view=fax]'); await wait(pg, 900); await click(pg, '[data-view=both]'); await wait(pg, 700);
    await smooth(pg, await yOf(pg, '.quote', 160), 1300); await wait(pg, 1600);
  } },
  'r4-review': { vp: D, run: async pg => {
    await pg.goto(url('index', '&review=0')); await wait(pg, 300);
    await pg.evaluate(() => { localStorage.removeItem('review.js:v1:alimoeeny/alimoeeny.github.io'); sessionStorage.clear(); });
    await pg.goto(url('index', '&review=0')); await wait(pg, 1400);
    await hover(pg, 'body', .9, .9, 10);
    const fab = await pg.evaluate(() => { const b = document.getElementById('review-root').shadowRoot.querySelector('.fab').getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; });
    await pg.mouse.move(fab[0], fab[1], { steps: 20 }); await wait(pg, 700); await pg.mouse.down(); await pg.mouse.up(); await wait(pg, 900);
    for (const s of ['.name .en', '.tag i', '.t-magi .sub', '.t-magi h2']) { await hover(pg, s, .3, .5, 14); await wait(pg, 500); }
    await pg.mouse.down(); await pg.mouse.up(); await wait(pg, 500);
    await pg.keyboard.type('Love it. Could the state pill be a bit quieter?', { delay: 28 }); await wait(pg, 300);
    await pg.keyboard.press('Control+Enter'); await wait(pg, 800);
    await hover(pg, '.name .fa', .4, .5, 20); await wait(pg, 400); await pg.mouse.down(); await pg.mouse.up(); await wait(pg, 400);
    await pg.keyboard.type('Persian name: a touch smaller?', { delay: 28 }); await pg.keyboard.press('Control+Enter'); await wait(pg, 700);
    await smooth(pg, await yOf(pg, '.poster', 110), 1100); await wait(pg, 300);
    await hover(pg, '.poster .pq', .5, .5, 20); await wait(pg, 400); await pg.mouse.down(); await pg.mouse.up(); await wait(pg, 400);
    await pg.keyboard.type('This poster is the best thing on the page.', { delay: 26 }); await pg.keyboard.press('Control+Enter'); await wait(pg, 700);
    await smooth(pg, 0, 900); await wait(pg, 300);
    await pg.goto(url('index', '&review')); await wait(pg, 1500);              // markers survive a reload
    if (!(await pg.evaluate(() => document.getElementById('review-root').shadowRoot.querySelector('.panel.open')))) await shadow(pg, '.bar [data-a=panel]');
    await wait(pg, 1200);
    await pg.evaluate(() => { const r = document.getElementById('review-root').shadowRoot; r.querySelectorAll('.it')[2].querySelector('[data-c=locate]').click(); }); await wait(pg, 1800);
    await pg.evaluate(() => { const r = document.getElementById('review-root').shadowRoot; r.querySelectorAll('.it')[1].querySelector('[data-c=toggle]').click(); }); await wait(pg, 1000);
    // send: show what GitHub receives (the pre-filled new-issue URL, decoded) instead of leaving the page
    await pg.evaluate(() => { window.open = u => { window.__issue = u; return null; }; });
    await shadow(pg, '[data-a=send]'); await wait(pg, 900);
    await pg.evaluate(() => {
      const u = new URL(window.__issue), d = document.createElement('div');
      d.style.cssText = 'position:fixed;inset:40px 420px 70px 40px;z-index:2147483646;background:#fff;border:1px solid #d0d7de;border-radius:10px;box-shadow:0 20px 60px rgba(0,0,0,.25);font:14px/1.5 system-ui;color:#1f2328;overflow:hidden;display:flex;flex-direction:column';
      const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
      d.innerHTML = '<div style="padding:10px 16px;background:#f6f8fa;border-bottom:1px solid #d0d7de;font:12px ui-monospace,monospace;color:#59636e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(u.origin + u.pathname) + '?title=…&amp;labels=' + esc(u.searchParams.get('labels')) + '&amp;body=…</div>' +
        '<div style="padding:16px 20px 8px"><div style="font-size:12px;color:#59636e">New issue · pre-filled by review.js</div><div style="font-size:20px;font-weight:600;margin-top:4px">' + esc(u.searchParams.get('title')) + '</div>' +
        u.searchParams.get('labels').split(',').map(l => '<span style="display:inline-block;margin:8px 6px 0 0;padding:0 8px;border-radius:99px;font-size:12px;font-weight:600;background:#ddf4ff;color:#0969da">' + esc(l) + '</span>').join('') + '</div>' +
        '<pre style="margin:8px 20px 20px;padding:14px;flex:1;overflow:hidden;background:#f6f8fa;border-radius:6px;font:12px/1.5 ui-monospace,monospace;white-space:pre-wrap">' + esc(u.searchParams.get('body')) + '</pre>';
      document.documentElement.appendChild(d);
    });
    await wait(pg, 4200);
    await pg.evaluate(() => { localStorage.removeItem('review.js:v1:alimoeeny/alimoeeny.github.io'); sessionStorage.clear(); });
  } },
  'r4-mobile': { vp: M, mobile: true, run: async pg => {
    await pg.goto(url('index', '&review=0&nowruz=0')); await wait(pg, 2000);
    await tap(pg, '.t-inside .arch', .5, .6); await wait(pg, 1300);
    await smooth(pg, 700, 1200); await wait(pg, 500); await smooth(pg, 1700, 1300); await wait(pg, 500); await smooth(pg, 0, 1200); await wait(pg, 300);
    await tap(pg, '.t-magi .arch', .5, .6); await wait(pg, 1600);
    await smooth(pg, await yOf(pg, '#demo', 60), 1500); await wait(pg, 700);
    await tap(pg, '#run'); await wait(pg, 2600);
    await tap(pg, '[data-view=fax]'); await wait(pg, 1200);
    await smooth(pg, await yOf(pg, '.quote', 80), 1300); await wait(pg, 1400);
  } }
};

const only = process.argv.slice(2);
const browser = await chromium.launch();
for (const [name, sc] of Object.entries(scenes)) {
  if (only.length && !only.includes(name)) continue;
  const tmp = path.join(out, '_tmp'); rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp);
  const ctx = await browser.newContext({ viewport: sc.vp, deviceScaleFactor: 1, isMobile: !!sc.mobile, hasTouch: !!sc.mobile, recordVideo: { dir: tmp, size: sc.vp } });
  if (!sc.mobile) await ctx.addInitScript(CURSOR);
  const pg = await ctx.newPage();
  pg.on('pageerror', e => console.log('  !', name, e.message));
  await sc.run(pg);
  await ctx.close();
  const webm = path.join(tmp, readdirSync(tmp).find(f => f.endsWith('.webm')));
  const mp4 = path.join(out, name + '.mp4'), gif = path.join(out, name + '.gif');
  // trim the blank first frames, then encode
  execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-ss', '0.4', '-i', webm, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '27', '-preset', 'slow', '-movflags', '+faststart', mp4]);
  const w = sc.mobile ? 280 : 640;
  execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-ss', '0.4', '-i', webm, '-vf', `fps=8,scale=${w}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=80:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle`, gif]);
  rmSync(tmp, { recursive: true, force: true });
  console.log(name, (statSync(mp4).size / 1e6).toFixed(1) + ' MB mp4,', (statSync(gif).size / 1e6).toFixed(1) + ' MB gif');
}
await browser.close();
