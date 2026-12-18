State: ready-for-review

## Goal
Issue #74: 3–4 bold visual directions (rationale + static HTML/CSS mockups of home, one project page, curated writing index; screenshots at 1440 and 390) and a fresh-start TECH.md. Everything under `proposals/2026-12-r2/`. No migration.

## Done
- `proposals/2026-12-r2/README.md`: shared content model, the 15 curated essays, a one-paragraph rationale for each of the 4 directions, facts to confirm.
- Mockups (home / project / writing) in `mockups/1-editorial`, `2-lab-notebook`, `3-terminal`, `4-gallery`. Full-page screenshots at 1440 and 390 in each `shots/`.
- `TECH.md`: plain HTML + build script vs Eleventy 3 vs Hugo. Recommends the plain build script with Eleventy as the fallback. Covers the 51-post migration specifics, Node 24 LTS and the live-site findings.
- Draft PR #75 opened with all 24 screenshots embedded.
- Tools: `tools/shoot.mjs` (screenshots), `tools/overflow.mjs` (no horizontal overflow at 390/1440; currently clean).

## Next
- Ali reviews the directions in draft PR #75 and picks one direction and one tech option. Migration starts only after that.

## Blockers
None.

## How to test
Open `proposals/2026-12-r2/mockups/*/index.html` in a browser (links go between the 3 pages). Re-shoot: `cd proposals/2026-12-r2/tools && npm i --no-save playwright && npx playwright install chromium && node shoot.mjs && node overflow.mjs`.
