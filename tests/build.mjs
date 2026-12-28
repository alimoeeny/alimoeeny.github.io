// build.mjs — empties dist/ and copies site/ into it, plus public/CNAME
// unchanged. No dependencies; works on Node 18. Run from the repo root
// (npm run build does that).
import { rmSync, mkdirSync, readdirSync, copyFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

function copyDir(src, dest) {
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src)) {
    const s = join(src, entry);
    const d = join(dest, entry);
    if (statSync(s).isDirectory()) copyDir(s, d);
    else copyFileSync(s, d);
  }
}

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
copyDir('site', 'dist');
copyFileSync('public/CNAME', 'dist/CNAME');
console.log('build: dist/ = site/ + public/CNAME');
