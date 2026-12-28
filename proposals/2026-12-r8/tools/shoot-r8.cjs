// Before/after screenshots for issue #118 (round 8). For each element Ali's #116
// feedback changed, capture round 7 (before) and round 8 (after) at ~1700px desktop
// and 390px mobile, clipped to the element. Pattern pinned with ?seed=1406.
//
//   node proposals/2026-12-r8/tools/shoot-r8.cjs   # → proposals/2026-12-r8/shots/r8/
//
// Playwright + Chromium live in the sandbox at /opt/overseer/playwright (no local
// node_modules). Web fonts load from Google Fonts online; offline they fall back,
// but every structural change (frames, emoji, header unit, placeholders) is visible.
const { chromium } = require('/opt/overseer/playwright/node_modules/playwright');
const { mkdirSync } = require('node:fs');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');

const R8 = join(__dirname, '..');
const R7 = join(R8, '..', '2026-12-r7');
const OUT = join(R8, 'shots', 'r8');
mkdirSync(OUT, { recursive: true });
const EXE = '/opt/overseer/playwright/browsers/chromium-1260/chrome-linux64/chrome';
const SEED = '1406';
const SIZES = { desktop: { width: 1700, height: 1000 }, mobile: { width: 390, height: 844 } };
const fileUrl = (dir, p, q = '') => pathToFileURL(join(dir, p + '.html')).href + '?seed=' + SEED + '&nowruz=0' + q;

// elements actually changed in round 8 → before (r7) + after (r8)
const CHANGED = [
  { name: 'header', page: 'index', sel: '.top' },                       // #18 #19 #20 chip
  { name: 'brand', page: 'index', sel: '.brand' },                      // #18
  { name: 'nav', page: 'index', sel: '.nav' },                          // #19
  { name: 'nowruz-chip', page: 'index', sel: '.nowruz-chip' },          // #20
  { name: 'hero-title', page: 'index', sel: '[data-review-id="hero-title"]' }, // #11
  { name: 'slogan', page: 'index', sel: '.now .band-head h2' },         // #14
  { name: 'ticker', page: 'index', sel: '.ticker' },                    // #13
  { name: 'haft-sin', page: 'index', sel: '.haft-sin', q: '&nowruz=1' } // #20
];
// already fixed in r7 → r8 only, to confirm
const CONFIRM = [
  { name: 'footer', page: 'index', sel: '.foot' },                      // #17
  { name: 'magi-story', page: 'magi', sel: '.story' },                  // #8
  { name: 'magi-hero', page: 'magi', sel: '.magi-arch' }                // #5/#10
];
const SHAPES = ['octagon', 'rounded', 'medallion', 'stepped', 'pointed'];

(async () => {
const browser = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox'] });

async function shot(dir, item, size, suffix, extraQ = '') {
  const mobile = size === 'mobile';
  const ctx = await browser.newContext({ viewport: SIZES[size], deviceScaleFactor: 2, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const tag = `${item.name}-${size}-${suffix}`;
  try {
    await page.goto(fileUrl(dir, item.page, (item.q || '') + extraQ));
    await page.waitForTimeout(1600);
    const loc = page.locator(item.sel).first();
    await loc.screenshot({ path: join(OUT, tag + '.png'), timeout: 8000 });
    console.log('ok', tag);
  } catch (e) {
    console.log('FAIL', tag, String(e.message).split('\n')[0]);
  }
  await ctx.close();
}

for (const item of CHANGED) {
  for (const size of Object.keys(SIZES)) {
    await shot(R7, item, size, 'before');
    await shot(R8, item, size, 'after');
  }
}
for (const item of CONFIRM) {
  for (const size of Object.keys(SIZES)) await shot(R8, item, size, 'after');
}
// arcade in every shape (after = r8), pointed before = r7
for (const size of Object.keys(SIZES)) {
  await shot(R7, { name: 'arcade', page: 'index', sel: '[data-review-id="arcade"]' }, size, 'before-pointed');
  for (const s of SHAPES) {
    await shot(R8, { name: 'arcade', page: 'index', sel: '[data-review-id="arcade"]' }, size, 'after-' + s, '&shape=' + s);
  }
}
// full-page context + the shape comparison sheet
async function full(dir, page, name, size, q = '') {
  const ctx = await browser.newContext({ viewport: SIZES[size], deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto(fileUrl(dir, page, q));
  await p.waitForTimeout(1800);
  await p.screenshot({ path: join(OUT, name), fullPage: true });
  await ctx.close();
}
await full(R7, 'index', 'full-index-desktop-before.png', 'desktop');
await full(R8, 'index', 'full-index-desktop-after-octagon.png', 'desktop');
await full(R8, 'arches', 'full-arches-desktop-after.png', 'desktop');

await browser.close();
console.log('shots →', OUT);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
