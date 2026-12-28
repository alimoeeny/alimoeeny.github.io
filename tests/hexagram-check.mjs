// hexagram-check.mjs — proves no seed can draw a six-pointed star (hexagram).
//
// A hexagram is the {6/2} star: a six-pointed star whose inner/outer radius
// ratio is 1/sqrt(3) ~= 0.577 (two overlapping triangles — the Star of David
// figure). Hexagonal Hankin cells close into it near a 60-degree contact
// angle. Round 8's 6.6.6 tiling is all hexagons; its 4.6.12 tiling also has
// hexagonal cells, and at the round-8 angles (56-68 deg) some seeds land
// within 0.003 of the exact hexagram ratio (e.g. seed 78: 60.2 deg, delta 0).
// Both tilings are therefore excluded (#120 A5, #127). The shipped tilings,
// 4.8.8 and 4.4, contain only octagons and squares: no hexagonal cell exists,
// so no six-pointed star can appear in any seed.
//
// This script checks that geometrically:
//   1. every seed 1..9999 picks a tiling in {4.8.8, 4.4}
//   2. for 20 spread seeds, the built geometry contains no hexagon at all
//   node tests/hexagram-check.mjs
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

const code = readFileSync(join(process.cwd(), 'site', 'js', 'pattern.js'), 'utf8');
const sandbox = { document: { createElement: () => ({ getContext: () => null }) }, URLSearchParams, location: { search: '' }, performance, console };
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(code, sandbox);
const P = sandbox.Pattern;

const ALLOWED = new Set(['4.8.8', '4.4']);
let bad = 0;
for (let seed = 1; seed <= 9999; seed++) {
  const t = P.params(seed).tiling;
  if (!ALLOWED.has(t)) { console.log('FAIL seed', seed, 'tiling', t); bad++; }
}
console.log(bad === 0 ? 'PASS  all 9999 seeds use only 4.8.8 / 4.4 (no hexagonal cells)' : `FAIL  ${bad} seeds use an excluded tiling`);

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
let hex = 0;
for (const seed of SEEDS) {
  const prm = P.params(seed);
  const geo = P.build(prm.tiling, 480, 360, 46, prm.angle, prm.delta);
  for (const p of geo.polys) if (p.n === 6) hex++;
}
console.log(hex === 0 ? 'PASS  20 seeds built: zero hexagonal cells, so zero six-pointed stars' : `FAIL  ${hex} hexagonal cells found`);
process.exit(bad === 0 && hex === 0 ? 0 : 1);
