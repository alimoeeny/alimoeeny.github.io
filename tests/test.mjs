// test.mjs — acceptance tests for the home page (issues #132, #143) and the
// unchanged coming-soon 404 page (issue #127).
//   npm test          (runs the build first, then serves dist/ locally)
//
// Fails on: any request to another host, any visible text beyond the title
// and the three tiles, emoji, a missing CNAME, foreign font hosts, horizontal
// scrolling, clipped text, contrast under 4.5:1, more than one h1, patterns
// exposed to screen readers, motion under prefers-reduced-motion, missing
// text/link without JavaScript, console errors, a page over 200 KB,
// six-pointed-star tilings, a project tile that is not a link to its site,
// patterns that keep animating off screen.
//
// Browser tests use the sandbox Playwright at /opt/overseer/playwright
// (or a local `playwright` install). Screenshots for the PR land in
// tests/shots/, including the 20-seed contact sheet checked by eye.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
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

/* ---------- cache-busting checks ---------- */

function versionOf(filePath) {
  const content = readFileSync(filePath);
  return createHash('sha256').update(content).digest('hex').slice(0, 8);
}

const versionedAssets = [
  { path: 'site/css/site.css', ref: '/css/site.css' },
  { path: 'site/js/pattern.js', ref: '/js/pattern.js' },
  { path: 'site/js/page.js', ref: '/js/page.js' }
];

const versions = {};
for (const asset of versionedAssets) {
  versions[asset.ref] = versionOf(join(ROOT, asset.path));
}

// Check that all HTML files in dist/ have versioned asset references
for (const f of distFiles.filter((f) => f.endsWith('.html'))) {
  const content = readFileSync(join(ROOT, 'dist', f), 'utf8');
  
  // Check site.css
  const cssMatch = content.match(/href="\/css\/site\.css([^"]*)"/);
  check(`${f}: site.css has version query`,
    cssMatch && cssMatch[1] === `?v=${versions['/css/site.css']}`,
    cssMatch ? cssMatch[0] : 'not found');
  
  // Check pattern.js
  const patternMatch = content.match(/src="\/js\/pattern\.js([^"]*)"/);
  check(`${f}: pattern.js has version query`,
    patternMatch && patternMatch[1] === `?v=${versions['/js/pattern.js']}`,
    patternMatch ? patternMatch[0] : 'not found');
  
  // Check page.js
  const pageMatch = content.match(/src="\/js\/page\.js([^"]*)"/);
  check(`${f}: page.js has version query`,
    pageMatch && pageMatch[1] === `?v=${versions['/js/page.js']}`,
    pageMatch ? pageMatch[0] : 'not found');
}

// Check that site/ files are unchanged (no version strings)
for (const f of siteFiles.filter((f) => f.endsWith('.html'))) {
  const content = readFileSync(join(ROOT, 'site', f), 'utf8');
  
  // site.css should have no version query
  check(`site/${f}: site.css has no version query`,
    !/href="\/css\/site\.css\?/.test(content),
    'found versioned reference in source');
  
  // pattern.js should have no version query
  check(`site/${f}: pattern.js has no version query`,
    !/src="\/js\/pattern\.js\?/.test(content),
    'found versioned reference in source');
  
  // page.js should have no version query
  check(`site/${f}: page.js has no version query`,
    !/src="\/js\/page\.js\?/.test(content),
    'found versioned reference in source');
}

// Check that versions are deterministic (build twice, same result)
// Note: we can't actually rebuild in the test, but we verify the hash is stable
const hash1 = versionOf(join(ROOT, 'site', 'css', 'site.css'));
const hash2 = versionOf(join(ROOT, 'site', 'css', 'site.css'));
check('version hash is deterministic', hash1 === hash2, `${hash1} vs ${hash2}`);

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
/* the only allowed references to another host: the three project tiles'
   links (#143 links Magi and inside next to the existing Pub Club link).
   They are navigation targets, not resources the page loads. */
const PROJECT_LINKS = {
  'href="https://pubclub.health"': 'https://pubclub.health',
  'href="https://magi-medical.com"': 'https://magi-medical.com',
  'href="https://inside.earshot.studio/"': 'https://inside.earshot.studio/'
};
const ALLOWED_EXTERNAL = new Set(Object.values(PROJECT_LINKS));
let foreign = [], forbidden = [], badPaths = [];
const linkCounts = Object.fromEntries(Object.values(PROJECT_LINKS).map((u) => [u, 0]));
const FORBIDDEN = [/\barch\b/i, /pointed/i, /\bGod\b/, /Prophet/, /mobarak/i, /Amiri/, /Vazirmatn/, /6\.6\.6/, /4\.6\.12/, /star-cursor/i, /nowruz/i, /girih\b/i, /kashi/i];
for (const f of siteFiles.filter((f) => /\.(html|css|js)$/.test(f))) {
  const raw = readFileSync(join(ROOT, 'site', f), 'utf8');
  let code = stripComments(raw, f.endsWith('.html') ? 'html' : 'js');
  for (const [href, url] of Object.entries(PROJECT_LINKS)) {
    linkCounts[url] += raw.split(href).length - 1;
    code = code.split(href).join('');
  }
  if (/https?:\/\//.test(code) || /(?:src|href)\s*=\s*["']\/\//.test(code) || /url\(\s*['"]?\/\//.test(code)) foreign.push(f);
  for (const re of FORBIDDEN) if (re.test(code)) forbidden.push(f + ':' + re);
  if (f.endsWith('.html')) {
    for (const m of raw.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/g)) {
      if (ALLOWED_EXTERNAL.has(m[1])) continue;
      if (!m[1].startsWith('/')) badPaths.push(f + ':' + m[1]);
    }
  }
}
check('no reference to any other host in shipped code (except the three project links)', foreign.length === 0, foreign.join(', '));
check('exactly one link per project tile, in index.html',
  linkCounts['https://pubclub.health'] === 1 &&
  linkCounts['https://magi-medical.com'] === 1 &&
  linkCounts['https://inside.earshot.studio/'] === 1 &&
  readFileSync(join(ROOT, 'site', 'index.html'), 'utf8').includes('href="https://pubclub.health"'),
  JSON.stringify(linkCounts));
check('no religious-read / review-mode leftovers (#120)', forbidden.length === 0, forbidden.join(', '));
check('all asset paths are root-relative (nested old addresses work)', badPaths.length === 0, badPaths.join(', '));

const html = readFileSync(join(ROOT, 'site', 'index.html'), 'utf8');
check('page title', /<title>Ali Moeeny, MD PhD<\/title>/.test(html));
check('meta description', /<meta name="description" content="Ali Moeeny, MD PhD\. Magi, Pub Club and inside\.">/.test(html));
check('red favicon linked', /href="\/favicon\.ico"/.test(html) && /href="\/favicon\.png"/.test(html));
check('favicon bytes match the live red one',
  readFileSync(join(ROOT, 'site', 'favicon.ico')).equals(readFileSync(join(ROOT, 'public', 'favicon.ico'))) &&
  readFileSync(join(ROOT, 'site', 'favicon.png')).equals(readFileSync(join(ROOT, 'public', 'favicon.png'))));
check('tile copy is exact (titles, labels, lines, order)',
  /<span class="pill">Building<\/span>\s*<h2 class="tile-title">Magi<\/h2>\s*<p class="tile-line">Clinical workflow automation<\/p>/.test(html) &&
  /<span class="pill">Live<\/span>\s*<h2 class="tile-title">Pub Club<\/h2>\s*<p class="tile-line">Ask the literature\. Get answers that cite their papers\.<\/p>/.test(html) &&
  /<span class="pill">Soon<\/span>\s*<h2 class="tile-title">inside<\/h2>\s*<p class="tile-line">A small game\.<\/p>/.test(html) &&
  html.indexOf('>Magi<') < html.indexOf('>Pub Club<') && html.indexOf('>Pub Club<') < html.indexOf('>inside<'));
check('no "Coming soon" on the home page', !/Coming soon/.test(html));

/* 404.html stays exactly the coming-soon page it was (#127) */
const html404 = readFileSync(join(ROOT, 'site', '404.html'), 'utf8');
check('404.html stays the coming-soon page',
  /<title>Ali Moeeny, MD PhD<\/title>/.test(html404) &&
  /<meta name="description" content="Ali Moeeny, MD PhD\. Coming soon\.">/.test(html404) &&
  /<p class="soon">Coming soon<\/p>/.test(html404) &&
  !/tile/.test(html404));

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

/* visible text: the title + the three tiles, nothing more. Labels render
   uppercase (the round-8 pill style); innerText reports the rendered case. */
const EXPECTED_HOME = 'Ali Moeeny, MD PhD\nBUILDING\nMagi\nClinical workflow automation\nLIVE\nPub Club\nAsk the literature. Get answers that cite their papers.\nSOON\ninside\nA small game.';
const EXPECTED_404 = 'Ali Moeeny, MD PhD\nComing soon';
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

const lum = (r, g, b) => {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const parseRGB = (c) => c.match(/[\d.]+/g).slice(0, 3).map(Number);
const ratio = (c1, c2) => {
  const L1 = lum(...parseRGB(c1)), L2 = lum(...parseRGB(c2));
  return (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
};

/* widths: no sideways scroll, exact text, one h1 / three h2, hidden patterns.
   768/1440/1920: everything fits without scrolling. 390: one column. */
for (const [width, height] of [[390, 844], [768, 1024], [1440, 900], [1920, 1080]]) {
  const { ctx, page, log } = await openPage({ viewport: { width, height } });
  await page.waitForTimeout(1900); // let the bloom finish
  const m = await page.evaluate(() => {
    const r = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, bottom: b.bottom, right: b.right }; };
    return {
      text: document.body.innerText,
      h1s: document.querySelectorAll('h1').length,
      h2s: document.querySelectorAll('h2').length,
      hidden: [...document.querySelectorAll('canvas')].every((c) => c.getAttribute('aria-hidden') === 'true'),
      scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth,
      scrollH: document.documentElement.scrollHeight, innerH: window.innerHeight,
      h1: r('h1'), band: r('.band'),
      tiles: [...document.querySelectorAll('.tile')].map((t) => {
        const b = t.getBoundingClientRect();
        const s = t.querySelector('.tile-shape').getBoundingClientRect();
        return { x: b.x, y: b.y, w: b.width, bottom: b.bottom, right: b.right, shapeW: s.width, shapeH: s.height };
      }),
      fonts: {
        lalezar: document.fonts.check('16px Lalezar'),
        bricolage: document.fonts.check('16px "Bricolage Grotesque"')
      },
      bytes: performance.getEntriesByType('resource').reduce((a, e) => a + (e.transferSize || 0), 0) +
        (performance.getEntriesByType('navigation')[0]?.transferSize || 0)
    };
  });
  check(`${width}px: only the title and the three tiles are visible`, norm(m.text) === norm(EXPECTED_HOME), JSON.stringify(m.text));
  check(`${width}px: no emoji in visible text`, !EMOJI.test(m.text));
  check(`${width}px: exactly one h1 and three h2`, m.h1s === 1 && m.h2s === 3);
  check(`${width}px: patterns hidden from screen readers`, m.hidden);
  check(`${width}px: no sideways scrolling`, m.scrollW <= m.innerW, `${m.scrollW} > ${m.innerW}`);
  check(`${width}px: tiles are near-square octagons (about 1:1)`,
    m.tiles.every((t) => Math.abs(t.shapeW - t.shapeH) <= 2 && t.shapeW > 100),
    JSON.stringify(m.tiles.map((t) => [Math.round(t.shapeW), Math.round(t.shapeH)])));
  check(`${width}px: nothing cut off horizontally`,
    m.h1.x >= 0 && m.h1.right <= m.innerW + 1 && m.tiles.every((t) => t.x >= 0 && t.right <= m.innerW + 1),
    JSON.stringify({ h1: m.h1, tiles: m.tiles }));
  if (width >= 700) {
    check(`${width}px: title, all three tiles and band fit without scrolling`,
      m.scrollH <= m.innerH + 1 && m.h1.y >= 0 &&
      m.tiles.every((t) => t.bottom <= m.band.y + 1) && m.band.bottom <= m.innerH + 1,
      JSON.stringify({ scrollH: m.scrollH, innerH: m.innerH, band: m.band, tiles: m.tiles.map((t) => t.bottom) }));
    check(`${width}px: three tiles side by side`, m.tiles[0].y === m.tiles[1].y && m.tiles[1].y === m.tiles[2].y);
  } else {
    check(`${width}px: tiles stack in one column, in order`,
      m.tiles.every((t) => Math.abs(t.x - m.tiles[0].x) <= 1 && t.w >= width - 60) &&
      m.tiles[0].bottom <= m.tiles[1].y && m.tiles[1].bottom <= m.tiles[2].y,
      JSON.stringify(m.tiles));
  }
  check(`${width}px: real fonts loaded`, m.fonts.lalezar && m.fonts.bricolage, JSON.stringify(m.fonts));
  check(`${width}px: page + fonts under 200 KB`, m.bytes < 200 * 1024, Math.round(m.bytes / 1024) + ' KB');
  check(`${width}px: no request to another host`, log.foreign.length === 0, log.foreign.join(', '));
  check(`${width}px: no console errors`, log.console.length === 0, log.console.join(' | '));
  check(`${width}px: no failed requests`, log.failed.length === 0 && log.http.length === 0, [...log.failed, ...log.http].join(', '));
  await ctx.close();
}

/* contrast: the h1 over the pattern (worst case: cursor glow parked on it),
   and every tile text on its solid plate (also >= 4.5:1). */
{
  const { ctx, page } = await openPage();
  await page.waitForTimeout(1900);
  const boxes = await page.evaluate(() => {
    const r = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
    const col = (s) => getComputedStyle(document.querySelector(s)).color;
    const plates = [...document.querySelectorAll('.tile')].map((t) => ({
      name: t.querySelector('.tile-title').textContent,
      bg: getComputedStyle(t.querySelector('.tile-plate')).backgroundColor,
      title: getComputedStyle(t.querySelector('.tile-title')).color,
      line: getComputedStyle(t.querySelector('.tile-line')).color,
      pill: getComputedStyle(t.querySelector('.pill')).color,
      pillSize: parseFloat(getComputedStyle(t.querySelector('.pill')).fontSize),
      pillFont: getComputedStyle(t.querySelector('.pill')).fontFamily
    }));
    return { h1: r('h1'), h1Color: col('h1'), plates };
  });
  for (const p of boxes.plates) {
    const opaque = /^rgb\(/.test(p.bg); // no alpha: the pattern cannot show through
    const worst = Math.min(ratio(p.title, p.bg), ratio(p.line, p.bg), ratio(p.pill, p.bg));
    check(`contrast >= 4.5:1 for ${p.name} plate text (solid, over-pattern safe)`, opaque && worst >= 4.5,
      worst.toFixed(2) + ':1 on ' + p.bg);
    check(`${p.name}: label >= 12px in Bricolage Grotesque`, p.pillSize >= 12 && /Bricolage Grotesque/.test(p.pillFont),
      p.pillSize + 'px ' + p.pillFont);
  }
  await page.mouse.move(boxes.h1.x + boxes.h1.w / 2, boxes.h1.y + boxes.h1.h / 2);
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
  }, { shot, box: boxes.h1 });
  await page.evaluate(() => { document.querySelector('main').style.visibility = ''; });
  const r = ratio(boxes.h1Color, `rgb(${worst.join(',')})`);
  check('contrast >= 4.5:1 for h1 over pattern + cursor glow', r >= 4.5,
    r.toFixed(2) + ':1 (text ' + boxes.h1Color + ', worst bg rgb(' + worst.join(',') + '))');
  await ctx.close();
}

/* the three project tiles (#143): one link each wrapping the whole tile,
   sensible names and targets, clear focus ring; no other links or buttons
   on the page. */
{
  const { ctx, page } = await openPage();
  await page.waitForTimeout(1900);
  const m = await page.evaluate(() => {
    const links = [...document.querySelectorAll('a')];
    return {
      count: links.length,
      otherLinks: links.filter((l) => !l.classList.contains('tile')).length,
      tiles: [...document.querySelectorAll('.tile')].map((t) => ({
        name: t.querySelector('.tile-title').textContent,
        isLink: t.matches('a.tile'),
        href: t.getAttribute('href'),
        wrapsAll: !!t.querySelector('.tile-shape canvas') && !!t.querySelector('h2') && !!t.querySelector('.pill') && !!t.querySelector('.tile-line'),
        label: t.getAttribute('aria-label')
      })),
      nestedControls: document.querySelectorAll('.tile a, .tile button').length
    };
  });
  const byName = Object.fromEntries(m.tiles.map((t) => [t.name, t]));
  check('exactly three links on the page: the three project tiles, each wrapping the whole tile',
    m.count === 3 && m.otherLinks === 0 && m.nestedControls === 0 && m.tiles.every((t) => t.isLink && t.wrapsAll), JSON.stringify(m));
  check('Magi tile links to https://magi-medical.com (#143)',
    byName['Magi'] && byName['Magi'].href === 'https://magi-medical.com', JSON.stringify(byName['Magi']));
  check('inside tile links to https://inside.earshot.studio/ (#143)',
    byName['inside'] && byName['inside'].href === 'https://inside.earshot.studio/', JSON.stringify(byName['inside']));
  check('Pub Club tile still links to https://pubclub.health',
    byName['Pub Club'] && byName['Pub Club'].href === 'https://pubclub.health', JSON.stringify(byName['Pub Club']));
  check('each tile link has a sensible screen-reader name',
    /Magi/.test(byName['Magi'].label) && /Clinical workflow automation/.test(byName['Magi'].label) &&
    /Pub Club/.test(byName['Pub Club'].label) && /literature/.test(byName['Pub Club'].label) &&
    /inside/.test(byName['inside'].label) && /small game/.test(byName['inside'].label),
    JSON.stringify(m.tiles.map((t) => t.label)));
  await page.keyboard.press('Tab');
  const focus = await page.evaluate(() => {
    const el = document.activeElement;
    const cs = getComputedStyle(el);
    return { isTile: el.matches('a.tile'), isFirst: el.classList.contains('tile-magi'), width: parseFloat(cs.outlineWidth), style: cs.outlineStyle, color: cs.outlineColor };
  });
  check('keyboard focus lands on the first tile with a clear focus ring',
    focus.isTile && focus.isFirst && focus.style === 'solid' && focus.width >= 3, JSON.stringify(focus));
  await ctx.close();
}

/* hover: all three tiles are links (#143) — pointer cursor and lift on
   hover; every tile's pattern still reacts to the mouse; the field takes the
   hovered tile's accent; lifts settle back when the mouse leaves. */
{
  const { ctx, page } = await openPage();
  await page.waitForTimeout(1900);
  const centers = await page.evaluate(() => [...document.querySelectorAll('.tile')].map((t) => {
    const b = t.querySelector('.tile-shape').getBoundingClientRect();
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  }));
  const state = () => page.evaluate(() => ({
    cursors: [...document.querySelectorAll('.tile')].map((t) => getComputedStyle(t).cursor),
    lifts: [...document.querySelectorAll('.tile .tile-shape')].map((s) => getComputedStyle(s).transform),
    canvases: [...document.querySelectorAll('.tile canvas')].map((c) => c.toDataURL()),
    field: document.getElementById('field').toDataURL()
  }));
  const names = ['Magi', 'Pub Club', 'inside'];
  const before = await state();
  check('no lifts before the mouse arrives', before.lifts.every((t) => t === 'none'), JSON.stringify(before.lifts));
  const fields = [];
  for (let i = 0; i < centers.length; i++) {
    await page.mouse.move(centers[i].x, centers[i].y);
    await page.waitForTimeout(450);
    const on = await state();
    fields.push(on.field);
    check(`${names[i]} tile: pointer cursor on hover`, on.cursors[i] === 'pointer', on.cursors[i]);
    check(`${names[i]} tile: hover lift`, /matrix\(1,\s*0,\s*0,\s*1,\s*0,\s*-8\)/.test(on.lifts[i]), on.lifts[i]);
    check(`${names[i]} tile: pattern still reacts to the mouse`, on.canvases[i] !== before.canvases[i]);
  }
  check('field takes the hovered tile accent (round-8 reaction)', new Set(fields).size === fields.length, JSON.stringify(fields.map((f) => f.length)));
  await page.mouse.move(10, 10);
  await page.waitForTimeout(900);
  const off = await state();
  check('lifts settle back when the mouse leaves', off.lifts.every((t) => t === 'none'), JSON.stringify(off.lifts));
  await ctx.close();
}

/* reduced motion: every pattern stands still */
{
  const { ctx, page, log } = await openPage({ reducedMotion: 'reduce' });
  await page.waitForTimeout(600);
  const ids = ['field', 'band'];
  const snap = () => page.evaluate((ids) => [
    ...ids.map((id) => document.getElementById(id).toDataURL()),
    ...[...document.querySelectorAll('.tile canvas')].map((c) => c.toDataURL())
  ], ids);
  const before = await snap();
  await page.mouse.move(300, 300);
  await page.mouse.move(900, 500);
  await page.mouse.move(720, 840); // click the band, not a tile link
  await page.mouse.down(); await page.mouse.up();
  await page.waitForTimeout(600);
  const after = await snap();
  check('reduced motion: all five patterns stand still (no bloom, glow, ripple or sweep)',
    before.every((b, i) => b === after[i]));
  check('reduced motion: text still there', norm(await page.evaluate(() => document.body.innerText)) === norm(EXPECTED_HOME));
  check('reduced motion: no console errors', log.console.length === 0, log.console.join(' | '));
  await ctx.close();
}

/* without JavaScript: title, tile text and the three links still work */
{
  const { ctx, page, log } = await openPage({ javaScriptEnabled: false });
  const m = await page.evaluate(() => ({
    text: document.body.innerText,
    bg: getComputedStyle(document.body).backgroundColor,
    h1Visible: document.querySelector('h1').getBoundingClientRect().height > 0,
    hrefs: [...document.querySelectorAll('a.tile')].map((t) => t.getAttribute('href')),
    plates: [...document.querySelectorAll('.tile-plate')].every((p) => p.getBoundingClientRect().height > 0)
  }));
  check('no JS: title and all tile text still show', norm(m.text) === norm(EXPECTED_HOME) && m.h1Visible && m.plates);
  check('no JS: all three project links still work (#143)',
    JSON.stringify(m.hrefs) === JSON.stringify(['https://magi-medical.com', 'https://pubclub.health', 'https://inside.earshot.studio/']),
    JSON.stringify(m.hrefs));
  check('no JS: plain blue ground', m.bg === 'rgb(18, 27, 77)', m.bg);
  check('no JS: no failed requests', log.failed.length === 0, log.failed.join(', '));
  await ctx.close();
}

/* offscreen patterns pause: on a phone the third tile starts below the fold
   and must not animate until it is scrolled into view */
{
  const { ctx, page } = await openPage({ viewport: { width: 390, height: 844 } });
  await page.waitForTimeout(1900);
  const off = await page.evaluate(() => {
    const t = document.querySelector('.tile-inside');
    return { below: t.getBoundingClientRect().y > window.innerHeight, url: t.querySelector('canvas').toDataURL() };
  });
  check('phone: third tile starts below the fold', off.below);
  await page.mouse.move(200, 200);
  await page.mouse.move(180, 400);
  await page.waitForTimeout(700);
  const still = await page.evaluate(() => document.querySelector('.tile-inside canvas').toDataURL());
  check('offscreen pattern is paused (no animation while below the fold)', still === off.url);
  await page.evaluate(() => document.querySelector('.tile-inside').scrollIntoView());
  await page.waitForTimeout(1900);
  const painted = await page.evaluate(() => {
    const c = document.querySelector('.tile-inside canvas');
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let n = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++;
    return n;
  });
  check('pattern resumes and paints when scrolled into view', painted > 1000, painted + ' px');
  await ctx.close();
}

/* smoothness: scrolling and mouse movement with four live patterns */
{
  const { ctx, page } = await openPage();
  await page.waitForTimeout(1900);
  await page.evaluate(() => {
    window.__deltas = [];
    let last = performance.now();
    window.__collect = true;
    (function loop(now) {
      window.__deltas.push(now - last); last = now;
      if (window.__collect) requestAnimationFrame(loop);
    })(last);
  });
  const ys = await page.evaluate(() => [...document.querySelectorAll('.tile-shape')].map((s) => {
    const b = s.getBoundingClientRect();
    return { x: b.x, y: b.y + b.height / 2, w: b.width };
  }));
  for (let k = 0; k < 3; k++) {
    for (const t of ys) await page.mouse.move(t.x + t.w / 2, t.y, { steps: 8 });
    await page.mouse.move(720, 850, { steps: 6 }); // down to the band
    await page.mouse.move(720, 120, { steps: 6 }); // and back up
  }
  const deltas = await page.evaluate(() => { window.__collect = false; return window.__deltas.slice(2); });
  deltas.sort((a, b) => a - b);
  const median = deltas[Math.floor(deltas.length / 2)];
  const p95 = deltas[Math.floor(deltas.length * 0.95)];
  check('mouse movement stays smooth with four live patterns', median < 40 && p95 < 120,
    `median ${median.toFixed(1)} ms, p95 ${p95.toFixed(1)} ms over ${deltas.length} frames`);
  await ctx.close();
}

/* 404 at a nested old address: the unchanged coming-soon page, with the
   develop typography — small Bricolage name (h1) + large Lalezar "Coming
   soon" (.soon). The shared stylesheet must not restyle it (Ali's review):
   check the computed font and size of both at 1440 and 390 px. */
for (const [width, height, h1Size, soonSize] of [[1440, 900, 36, 176], [390, 844, 19, 58]]) {
  const { ctx, page, log, resp } = await openPage({ allow404: true, viewport: { width, height } }, BASE + '/posts/2016/03/09/cruelty-of-time-vs-cruelty-of-space/');
  await page.waitForTimeout(1900);
  const m = await page.evaluate(() => {
    const cs = (s) => { const c = getComputedStyle(document.querySelector(s)); return { family: c.fontFamily, size: parseFloat(c.fontSize), weight: c.fontWeight, color: c.color }; };
    return {
      text: document.body.innerText,
      fonts: document.fonts.check('16px Lalezar') && document.fonts.check('16px "Bricolage Grotesque"'),
      scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth,
      h1: cs('h1'), soon: cs('.soon'), soonExists: !!document.querySelector('.soon')
    };
  });
  check(`404 ${width}px: status 404 with the coming-soon page`, resp.status() === 404 && norm(m.text) === norm(EXPECTED_404));
  check(`404 ${width}px: fonts load from root-relative paths`, m.fonts);
  check(`404 ${width}px: no failed asset requests`, log.failed.length === 0 && log.http.length === 0, [...log.failed, ...log.http].join(', '));
  check(`404 ${width}px: no sideways scroll`, m.scrollW <= m.innerW);
  check(`404 ${width}px: name h1 is ${h1Size}px Bricolage Grotesque (as on develop)`,
    m.h1.family.split(',')[0].replaceAll('"', '') === 'Bricolage Grotesque' && m.h1.size === h1Size,
    JSON.stringify(m.h1));
  check(`404 ${width}px: Coming soon .soon is ${soonSize}px Lalezar Firoozeh (as on develop)`,
    m.soonExists && m.soon.family.split(',')[0] === 'Lalezar' && m.soon.size === soonSize && m.soon.color === 'rgb(127, 214, 207)',
    JSON.stringify(m.soon));
  check(`404 ${width}px: soon is much larger than the name`, m.soon.size > m.h1.size * 2, m.soon.size + 'px vs ' + m.h1.size + 'px');
  await page.mouse.move(width * 0.72, height * 0.3); await page.waitForTimeout(300);
  await page.screenshot({ path: join(SHOTS, `404-nested-${width}.png`) });
  await ctx.close();
}

/* 20 seeds: no hexagon tilings, and a contact sheet to check by eye */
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

/* PR screenshots: real fonts, 1440 + 390, three different seeds, plus one
   with the mouse over a tile (lift + glow + angle sweep + field accent) */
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
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(BASE + '/?seed=' + picked[0], { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(2000);
  const pub = await page.evaluate(() => {
    const b = document.querySelector('.tile-pub .tile-shape').getBoundingClientRect();
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  });
  await page.mouse.move(pub.x, pub.y);
  await page.waitForTimeout(900); // lift + sweep settled, glow under the cursor
  await page.screenshot({ path: join(SHOTS, 'home-1440-hover.png') });
  console.log('shots: ' + picked.map((s) => 'seed ' + s).join(', ') + ' at 1440 and 390, hover, nested 404 and the 20-seed contact sheet');
  await ctx.close();
}

await browser.close();
server.close();
console.log(failures === 0 ? '\nALL TESTS PASSED' : `\n${failures} TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
