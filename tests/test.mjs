// test.mjs — acceptance tests for the coming-soon page (issue #127).
//   npm test          (runs the build first, then serves dist/ locally)
//
// Fails on: any request to another host, any visible text beyond the two
// lines, emoji, a missing CNAME, foreign font hosts, horizontal scrolling,
// clipped text, contrast under 4.5:1, more than one h1, patterns exposed to
// screen readers, motion under prefers-reduced-motion, missing text without
// JavaScript, console errors, a page over 200 KB, six-pointed-star tilings.
//
// Browser tests use the sandbox Playwright at /opt/overseer/playwright
// (or a local `playwright` install). Screenshots for the PR land in
// tests/shots/, including the 20-seed contact sheet checked by eye.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createRequire } from 'node:module';
import { startServer } from './serve.mjs';

const ROOT = process.cwd();
const SHOTS = join(ROOT, 'tests', 'shots');
mkdirSync(SHOTS, { recursive: true });

let failures = 0;
function check(name, ok, detail = '') {
  console.log((ok ? 'PASS' : 'FAIL') + '  ' + name + (detail ? '  — ' + detail : ''));
  if (!ok) failures++;
}

/* ---------- build ---------- */
execFileSync(process.execPath, [join(ROOT, 'tests', 'build.mjs')], { stdio: 'inherit' });

function walk(dir, base = dir) {
  let out = [];
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) out = out.concat(walk(p, base));
    else out.push(relative(base, p));
  }
  return out.sort();
}

/* ---------- static checks ---------- */
const siteFiles = walk(join(ROOT, 'site'));
const distFiles = walk(join(ROOT, 'dist'));
check('dist holds only site/ + CNAME',
  JSON.stringify(distFiles) === JSON.stringify([...siteFiles, 'CNAME'].sort()),
  distFiles.join(', '));
check('CNAME present and unchanged',
  readFileSync(join(ROOT, 'dist', 'CNAME')).equals(readFileSync(join(ROOT, 'public', 'CNAME'))));
check('index.html and 404.html are the same page',
  readFileSync(join(ROOT, 'site', 'index.html')).equals(readFileSync(join(ROOT, 'site', '404.html'))));

const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{2190}-\u{21FF}]/u;
const TEXT_EXT = /\.(html|css|js|md|txt)$/;
let emojiHits = [];
for (const f of siteFiles.filter((f) => TEXT_EXT.test(f))) {
  const t = readFileSync(join(ROOT, 'site', f), 'utf8');
  if (EMOJI.test(t)) emojiHits.push(f);
}
check('no emoji in any shipped text file', emojiHits.length === 0, emojiHits.join(', '));

function stripComments(code, kind) {
  if (kind === 'html') return code.replace(/<!--[\s\S]*?-->/g, '');
  return code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}
let foreign = [], forbidden = [], badPaths = [];
const FORBIDDEN = [/\barch\b/i, /pointed/i, /\bGod\b/, /Prophet/, /mobarak/i, /Amiri/, /Vazirmatn/, /6\.6\.6/, /star-cursor/i, /nowruz/i, /girih\b/i, /kashi/i];
for (const f of siteFiles.filter((f) => /\.(html|css|js)$/.test(f))) {
  const raw = readFileSync(join(ROOT, 'site', f), 'utf8');
  const code = stripComments(raw, f.endsWith('.html') ? 'html' : 'js');
  if (/https?:\/\//.test(code) || /(?:src|href)\s*=\s*["']\/\//.test(code) || /url\(\s*['"]?\/\//.test(code)) foreign.push(f);
  for (const re of FORBIDDEN) if (re.test(code)) forbidden.push(f + ':' + re);
  if (f.endsWith('.html')) {
    for (const m of raw.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/g)) {
      if (!m[1].startsWith('/')) badPaths.push(f + ':' + m[1]);
    }
  }
}
check('no reference to any other host in shipped code', foreign.length === 0, foreign.join(', '));
check('no religious-read / review-mode leftovers (#120)', forbidden.length === 0, forbidden.join(', '));
check('all asset paths are root-relative (nested old addresses work)', badPaths.length === 0, badPaths.join(', '));

const html = readFileSync(join(ROOT, 'site', 'index.html'), 'utf8');
check('page title', /<title>Ali Moeeny, MD PhD<\/title>/.test(html));
check('meta description', /<meta name="description" content="Ali Moeeny, MD PhD\. Coming soon\.">/.test(html));
check('red favicon linked', /href="\/favicon\.ico"/.test(html) && /href="\/favicon\.png"/.test(html));
check('favicon bytes match the live red one',
  readFileSync(join(ROOT, 'site', 'favicon.ico')).equals(readFileSync(join(ROOT, 'public', 'favicon.ico'))) &&
  readFileSync(join(ROOT, 'site', 'favicon.png')).equals(readFileSync(join(ROOT, 'public', 'favicon.png'))));

/* ---------- browser checks ---------- */
let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('/opt/overseer/playwright/node_modules/playwright'));
} catch {
  ({ chromium } = await import('playwright'));
}
const EXE = '/opt/overseer/playwright/browsers/chromium-1260/chrome-linux64/chrome';
const PORT = 4173;
const BASE = `http://127.0.0.1:${PORT}`;
const server = await startServer(PORT);
const browser = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox'] });

const EXPECTED_TEXT = 'Ali Moeeny, MD PhD\nComing soon';
const norm = (s) => s.replace(/\s+/g, ' ').trim();

function watch(page, log) {
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.protocol !== 'data:' && u.host !== `127.0.0.1:${PORT}`) log.foreign.push(r.url());
  });
  page.on('console', (m) => { if (m.type() === 'error') log.console.push(m.text()); });
  page.on('pageerror', (e) => log.console.push(String(e)));
  page.on('requestfailed', (r) => log.failed.push(r.url()));
  page.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(BASE) && !log.allow404) log.http.push(r.status() + ' ' + r.url()); });
}
const newLog = (allow404 = false) => ({ foreign: [], console: [], failed: [], http: [], allow404 });

async function openPage(opts = {}, url = BASE + '/?seed=1406') {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, ...opts });
  const page = await ctx.newPage();
  const log = newLog(opts.allow404);
  watch(page, log);
  const resp = await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  return { ctx, page, log, resp };
}

/* widths: no sideways scroll, nothing cut off, exact text, one h1, hidden patterns */
for (const [width, height] of [[390, 844], [768, 1024], [1440, 900], [1920, 1080]]) {
  const { ctx, page, log } = await openPage({ viewport: { width, height } });
  await page.waitForTimeout(1900); // let the bloom finish
  const m = await page.evaluate(() => {
    const r = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, bottom: b.bottom, right: b.right }; };
    return {
      text: document.body.innerText,
      h1s: document.querySelectorAll('h1').length,
      hidden: [...document.querySelectorAll('canvas')].every((c) => c.getAttribute('aria-hidden') === 'true'),
      scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth,
      scrollH: document.documentElement.scrollHeight, innerH: window.innerHeight,
      h1: r('h1'), soon: r('.soon'), band: r('.band'),
      fonts: {
        lalezar: document.fonts.check('16px Lalezar'),
        bricolage: document.fonts.check('16px "Bricolage Grotesque"')
      },
      bytes: performance.getEntriesByType('resource').reduce((a, e) => a + (e.transferSize || 0), 0) +
        (performance.getEntriesByType('navigation')[0]?.transferSize || 0)
    };
  });
  check(`${width}px: only the two lines are visible`, norm(m.text) === norm(EXPECTED_TEXT), JSON.stringify(m.text));
  check(`${width}px: no emoji in visible text`, !EMOJI.test(m.text));
  check(`${width}px: exactly one h1`, m.h1s === 1);
  check(`${width}px: patterns hidden from screen readers`, m.hidden);
  check(`${width}px: no sideways scrolling`, m.scrollW <= m.innerW, `${m.scrollW} > ${m.innerW}`);
  check(`${width}px: nothing cut off`, m.h1.x >= 0 && m.h1.y >= 0 && m.soon.right <= m.innerW + 1 && m.soon.bottom <= m.band.y + 1 && m.band.bottom <= m.innerH + 1 && m.scrollH <= m.innerH + 1,
    JSON.stringify({ h1: m.h1, soon: m.soon, band: m.band, innerH: m.innerH }));
  check(`${width}px: real fonts loaded`, m.fonts.lalezar && m.fonts.bricolage, JSON.stringify(m.fonts));
  check(`${width}px: page + fonts under 200 KB`, m.bytes < 200 * 1024, Math.round(m.bytes / 1024) + ' KB');
  check(`${width}px: no request to another host`, log.foreign.length === 0, log.foreign.join(', '));
  check(`${width}px: no console errors`, log.console.length === 0, log.console.join(' | '));
  check(`${width}px: no failed requests`, log.failed.length === 0 && log.http.length === 0, [...log.failed, ...log.http].join(', '));
  await ctx.close();
}

/* contrast over the pattern, worst case: cursor glow parked on the text */
{
  const { ctx, page } = await openPage();
  await page.waitForTimeout(1900);
  const boxes = await page.evaluate(() => {
    const r = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
    const col = (s) => getComputedStyle(document.querySelector(s)).color;
    return { h1: r('h1'), soon: r('.soon'), h1Color: col('h1'), soonColor: col('.soon') };
  });
  const lum = (r, g, b) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const parse = (c) => c.match(/\d+/g).slice(0, 3).map(Number);
  for (const [name, box, color] of [['h1', boxes.h1, boxes.h1Color], ['soon', boxes.soon, boxes.soonColor]]) {
    await page.mouse.move(box.x + box.w / 2, box.y + box.h / 2);
    await page.waitForTimeout(300);
    await page.evaluate(() => { document.querySelector('main').style.visibility = 'hidden'; });
    const shot = (await page.screenshot()).toString('base64');
    const worst = await page.evaluate(async ({ shot, box }) => {
      const blob = await (await fetch('data:image/png;base64,' + shot)).blob();
      const bmp = await createImageBitmap(blob);
      const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height;
      const cx = c.getContext('2d'); cx.drawImage(bmp, 0, 0);
      const d = cx.getImageData(Math.floor(box.x), Math.floor(box.y), Math.ceil(box.w), Math.ceil(box.h)).data;
      const lum = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      let best = [0, 0, 0], bl = -1;
      for (let i = 0; i < d.length; i += 4) {
        const L = lum(d[i], d[i + 1], d[i + 2]);
        if (L > bl) { bl = L; best = [d[i], d[i + 1], d[i + 2]]; }
      }
      return best;
    }, { shot, box });
    await page.evaluate(() => { document.querySelector('main').style.visibility = ''; });
    const L1 = lum(...parse(color)), L2 = lum(...worst);
    const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    check(`contrast >= 4.5:1 for ${name} over pattern + cursor glow`, ratio >= 4.5,
      ratio.toFixed(2) + ':1 (text ' + color + ', worst bg rgb(' + worst.join(',') + '))');
  }
  await ctx.close();
}

/* reduced motion: the pattern stands still */
{
  const { ctx, page, log } = await openPage({ reducedMotion: 'reduce' });
  await page.waitForTimeout(600);
  const before = await page.evaluate(() => [document.getElementById('field').toDataURL(), document.getElementById('band').toDataURL()]);
  await page.mouse.move(300, 300);
  await page.mouse.move(900, 500);
  await page.mouse.down(); await page.mouse.up();
  await page.waitForTimeout(600);
  const after = await page.evaluate(() => [document.getElementById('field').toDataURL(), document.getElementById('band').toDataURL()]);
  check('reduced motion: pattern stands still (no bloom, glow or ripple)', before[0] === after[0] && before[1] === after[1]);
  check('reduced motion: text still there', norm(await page.evaluate(() => document.body.innerText)) === norm(EXPECTED_TEXT));
  check('reduced motion: no console errors', log.console.length === 0, log.console.join(' | '));
  await ctx.close();
}

/* without JavaScript: text on a plain blue ground */
{
  const { ctx, page, log } = await openPage({ javaScriptEnabled: false });
  const m = await page.evaluate(() => ({
    text: document.body.innerText,
    bg: getComputedStyle(document.body).backgroundColor,
    h1Visible: document.querySelector('h1').getBoundingClientRect().height > 0
  }));
  check('no JS: both lines still show', norm(m.text) === norm(EXPECTED_TEXT) && m.h1Visible);
  check('no JS: plain blue ground', m.bg === 'rgb(18, 27, 77)', m.bg);
  check('no JS: no failed requests', log.failed.length === 0, log.failed.join(', '));
  await ctx.close();
}

/* 404 at a nested old address */
{
  const { ctx, page, log, resp } = await openPage({ allow404: true }, BASE + '/posts/2016/03/09/cruelty-of-time-vs-cruelty-of-space/');
  await page.waitForTimeout(1900);
  const m = await page.evaluate(() => ({
    text: document.body.innerText,
    fonts: document.fonts.check('16px Lalezar') && document.fonts.check('16px "Bricolage Grotesque"'),
    scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth
  }));
  check('nested 404: status 404 with the same page', resp.status() === 404 && norm(m.text) === norm(EXPECTED_TEXT));
  check('nested 404: fonts load from root-relative paths', m.fonts);
  check('nested 404: no failed asset requests', log.failed.length === 0 && log.http.length === 0, [...log.failed, ...log.http].join(', '));
  check('nested 404: no sideways scroll', m.scrollW <= m.innerW);
  await page.mouse.move(1040, 270); await page.waitForTimeout(300);
  await page.screenshot({ path: join(SHOTS, '404-nested-1440.png') });
  await ctx.close();
}

/* 20 seeds: no 6.6.6, and a contact sheet to check by eye for hexagrams */
const seedInfo = [];
{
  const { ctx, page } = await openPage();
  const shots = [];
  for (let seed = 1; seed <= 20; seed++) {
    const prm = await page.evaluate((s) => window.Pattern.params(s), seed);
    seedInfo.push({ seed, ...prm });
    await page.setViewportSize({ width: 480, height: 360 });
    await page.goto(BASE + '/?seed=' + seed, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1900);
    shots.push({ seed, tiling: prm.tiling, url: await page.evaluate(() => document.getElementById('field').toDataURL()) });
  }
  check('20 seeds: only hexagon-free tilings (4.8.8 / 4.4)', seedInfo.every((s) => s.tiling === '4.8.8' || s.tiling === '4.4'),
    seedInfo.map((s) => s.seed + ':' + s.tiling).join(' '));
  await page.setViewportSize({ width: 5 * 480, height: 4 * 400 });
  await page.goto('about:blank');
  await page.setContent('<body style="margin:0;background:#121b4d"><canvas id="sheet" width="2400" height="1600"></canvas></body>');
  await page.evaluate(async (shots) => {
    const c = document.getElementById('sheet'), cx = c.getContext('2d');
    cx.fillStyle = '#121b4d'; cx.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < shots.length; i++) {
      const blob = await (await fetch(shots[i].url)).blob();
      const bmp = await createImageBitmap(blob);
      const x = (i % 5) * 480, y = Math.floor(i / 5) * 400;
      cx.drawImage(bmp, x, y);
      cx.fillStyle = '#f5ecd7'; cx.font = '20px sans-serif';
      cx.fillText('seed ' + shots[i].seed + '  (' + shots[i].tiling + ')', x + 10, y + 385);
    }
  }, shots);
  await page.locator('#sheet').screenshot({ path: join(SHOTS, 'seeds-20-contact.png') });
  await ctx.close();
}
writeFileSync(join(SHOTS, 'seeds-20.json'), JSON.stringify(seedInfo, null, 2));

/* geometric proof: no seed can close into a six-pointed star */
try {
  execFileSync(process.execPath, [join(ROOT, 'tests', 'hexagram-check.mjs')], { stdio: 'inherit' });
  check('hexagram check: no six-pointed stars in any seed', true);
} catch {
  check('hexagram check: no six-pointed stars in any seed', false);
}

/* PR screenshots: real fonts, 1440 + 390, three different seeds, nested 404 above */
{
  const picked = [];
  const a = seedInfo.find((s) => s.tiling === '4.8.8');
  const b = seedInfo.find((s) => s.tiling === '4.4');
  const c = seedInfo.find((s) => s.tiling === '4.8.8' && s.seed !== a.seed && Math.abs(s.angle - a.angle) > 3);
  for (const s of [a, b, c]) if (s && !picked.includes(s.seed)) picked.push(s.seed);
  const { ctx, page } = await openPage();
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    await page.setViewportSize({ width, height });
    for (const seed of picked) {
      await page.goto(BASE + '/?seed=' + seed, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(2000);
      await page.mouse.move(width * 0.72, height * 0.3);
      await page.waitForTimeout(350);
      await page.screenshot({ path: join(SHOTS, `home-${width}-seed${seed}.png`) });
    }
  }
  console.log('shots: ' + picked.map((s) => 'seed ' + s).join(', ') + ' at 1440 and 390, plus nested 404 and the 20-seed contact sheet');
  await ctx.close();
}

await browser.close();
server.close();
console.log(failures === 0 ? '\nALL TESTS PASSED' : `\n${failures} TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
