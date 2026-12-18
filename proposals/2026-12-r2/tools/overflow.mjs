// report pages whose content is wider than the viewport (horizontal overflow)
import { chromium } from 'playwright';
import { readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../mockups');
const b = await chromium.launch();
for (const w of [390, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 800 } });
  for (const d of readdirSync(root).filter(d => /^\d-/.test(d))) for (const f of ['index', 'project', 'writing']) {
    const file = path.join(root, d, f + '.html'); if (!existsSync(file)) continue;
    await p.goto('file://' + file, { waitUntil: 'networkidle' });
    const r = await p.evaluate(() => { const W = document.documentElement.clientWidth; const bad = [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > W + 1).slice(0, 3).map(e => e.tagName + '.' + e.className); return { sw: document.documentElement.scrollWidth, W, bad }; });
    if (r.sw > r.W) console.log(w, d, f, r.sw, r.bad.join(' | '));
  }
  await p.close();
}
await b.close();
