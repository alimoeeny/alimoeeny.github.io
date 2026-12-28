// Review-mode checks, run against every round-5 page from disk.
//
//   node proposals/2026-12-r5/tools/test-review.mjs
import { chromium } from 'playwright';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PAGES = ['index', 'magi', 'pubclub', 'writing', 'essay', 'about', '404'];
const url = (p, q = '') => pathToFileURL(join(ROOT, p + '.html')).href + '?seed=7' + q;
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => { if (cond) { pass++; console.log('  ✓', name); } else { fail++; console.log('  ✗', name, extra); } };

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, permissions: ['clipboard-read', 'clipboard-write'] });
const errors = [];

for (const p of PAGES) {
  console.log(p + '.html');
  const pg = await ctx.newPage();
  pg.on('pageerror', (e) => errors.push(p + ': ' + e.message));
  // off: identical layout, only the button
  await pg.goto(url(p));
  await pg.evaluate(() => { localStorage.removeItem('review:on'); });
  await pg.reload();
  await pg.waitForTimeout(400);
  const h1 = await pg.evaluate(() => document.documentElement.scrollHeight);
  ok('off: round button only', await pg.locator('review-ui').locator('.fab').count() === 1 && await pg.locator('review-ui').locator('.bar').count() === 0);
  // on via ?review
  await pg.goto(url(p, '&review'));
  await pg.waitForTimeout(500);
  await pg.evaluate(() => window.ReviewMode.clear());
  const h2 = await pg.evaluate(() => document.documentElement.scrollHeight);
  ok('on: page height unchanged by the UI', Math.abs(h1 - h2) < 2, h1 + ' vs ' + h2);
  ok('on: toolbar visible', await pg.locator('review-ui').locator('.bar').isVisible());
  const target = pg.locator('[data-review-id]').nth(2);
  await target.scrollIntoViewIfNeeded();
  await target.hover({ force: true });
  ok('hover outlines the element', await pg.locator('review-ui').locator('.box:not(.sel)').isVisible());
  const before = pg.url();
  await target.click({ force: true });
  await pg.waitForTimeout(150);
  ok('click does not navigate', pg.url() === before);
  ok('click opens the composer', await pg.locator('review-ui').locator('.composer').isVisible());
  await pg.keyboard.type('test comment on ' + p);
  await pg.keyboard.press('Control+Enter');
  const cs = await pg.evaluate(() => window.ReviewMode.comments);
  const mine = cs.filter((c) => c.body === 'test comment on ' + p)[0];
  ok('saved with page, selector and text', !!mine && mine.page.endsWith(p + '.html') && !!mine.selector);
  ok('selector resolves to one element', !!mine && await pg.evaluate((s) => document.querySelectorAll(s).length === 1, mine.selector));
  await pg.reload();
  await pg.waitForTimeout(900);
  ok('pin survives reload', await pg.locator('review-ui').locator('.pin').count() >= 1);
  const issue = await pg.evaluate(() => window.ReviewMode.issueUrl());
  ok('issue URL has repo + feedback label', issue.startsWith('https://github.com/alimoeeny/alimoeeny.github.io/issues/new?') && decodeURIComponent(issue).includes('labels=feedback,project:website'));
  ok('issue body quotes the comment', decodeURIComponent(issue).includes('test comment on ' + p));
  await pg.close();
}

// cross-page: everything goes in one issue; resolved comments stay out; Exit turns it off
const pg = await ctx.newPage();
await pg.goto(url('index', '&review'));
await pg.waitForTimeout(500);
const all = await pg.evaluate(() => window.ReviewMode.comments.length);
ok('comments from every page are kept together', all >= PAGES.length, String(all));
await pg.locator('review-ui').locator('button.count').click();
await pg.locator('review-ui').locator('.item').first().getByText('Resolve').click();
const md = await pg.evaluate(() => window.ReviewMode.markdown());
ok('resolved comments are left out of the issue', (md.match(/- \[ \] \*\*#/g) || []).length === all - 1);
await pg.locator('review-ui').getByText('Exit').click();
ok('Exit turns review mode off', await pg.locator('review-ui').locator('.fab').count() === 1 && !pg.url().includes('review'));
await pg.reload();
ok('stays off after reload', await pg.locator('review-ui').locator('.bar').count() === 0);
await pg.evaluate(() => window.ReviewMode.clear());

ok('no page errors', errors.length === 0, errors.join('\n'));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
