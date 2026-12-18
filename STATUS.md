State: ready-for-review

## Goal
Issue #76, website round 3: three bold concepts that fuse a modern personal site with touches of Persian visual culture. Current work (Magi, Pub Club, an *inside* teaser) goes on the first screen. Each concept is an interactive prototype (landing, one project page, writing index) under `proposals/2026-12-r3/`. Also FUNCTIONALITY.md and TECH.md, plus screenshots (1440/390) and ~10 s Playwright recordings. No tech decision, no migration.

## Done
- `assets/js/girih.js`: a shared, dependency-free generator for Islamic star patterns (Hankin's method), used by all three concepts.
- **1-girih** (Girih Engine): a live canvas girih, seeded per visit (`?seed=`), with cursor glow, click ripple, scroll morph and per-project recolouring. Magi page with fax → data scrollytelling. Writing index with the 51-post archive drawn as one girih, plus filters and search. Vanilla JS only.
- **2-kashi** (Kashi Arcade): an arcade of arches for current work, a shut door for *inside*, and Nowruz mode (sabzeh, haft-sin, countdown). Pub Club page with typed questions, a citation → source wall, and Flip sort. Writing as arch posters with a Flip room filter. GSAP.
- **3-shamseh** (Shamseh): a three.js gold and enamel medallion (tilt, tone, scroll unfold), an EN/FA toggle (RTL, Persian numerals). Magi folio page (sarlowh, diagonal margin note, before/after drag). Writing index with an essay reader (page turns, progress rosette, deep links, RTL-aware keys).
- README.md (concepts and rationale, facts to confirm), FUNCTIONALITY.md (20 ideas: purpose, effort, fit), TECH.md (what each concept needs).
- Fonts and libraries vendored, so everything works offline from `file://`. Screenshots are in `*/shots/` and recordings (MP4 + GIF) in `*/rec/`. Tools: `tools/shoot.mjs`, `tools/record.mjs`, `tools/fetch-fonts.mjs`.
- Nothing under `.github/`, `CNAME` or the deploy config was touched.

## Next
- Ali reviews and picks a direction, or a mix. Confirm the facts listed in README.md (Magi URL and name, Pub Club quoting, *inside* naming, Persian copy).

## Blockers
None. Notes: no public Magi Medical site was found (magimedical.com redirects to a parked page), so Magi links point to happypathology.com. Headless Chromium renders canvas and WebGL in software, so a few recordings are sped up (≤1.7×) to stay near 10 s.

## How to test
Open `proposals/2026-12-r3/1-girih/index.html`, `2-kashi/index.html` or `3-shamseh/index.html` straight from disk in a browser (no server or network needed), then follow the nav to the project and writing pages. Try: concept 1, move, click, scroll and ↻ on the hero; concept 2, hover the arches, knock on *inside*, toggle Nowruz mode, open the Pub Club page and sort the sources; concept 3, toggle EN/فا, scroll to unfold, open an essay in Writing and use ← →.
Re-shoot: `cd proposals/2026-12-r3/tools && npm i --no-save playwright ffmpeg-static && npx playwright install chromium && node shoot.mjs && node record.mjs`.
