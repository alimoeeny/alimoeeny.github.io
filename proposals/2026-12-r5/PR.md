<!-- Full description for PR #94. The worker sandbox could create the draft PR but was not allowed to edit its body, so it lives here. Paste it over the PR body. -->
Closes #92

Round 5 is **one confident concept at full strength: Kashi Arcade's surface driven by the Girih Engine** (both from #77). It doesn't start from #80's toned-down styling. It keeps #80's **review mode** and its fixes ("grew up in Iran", Magi links on happypathology.com). Everything is in `proposals/2026-12-r5/` and runs from disk with no build step. Nothing changed under `.github/`, `CNAME` or the deploy config. There is no migration and no tech decision.

**To try it:** open `proposals/2026-12-r5/index.html`. Add `?review` to any page for review mode, `?nowruz=1` for Nowruz mode and `?seed=1406` to pin the pattern.
**Read:** [CHANGES.md](https://github.com/alimoeeny/alimoeeny.github.io/blob/worker/92-website-round-5-full-strength-kashi-giri/proposals/2026-12-r5/CHANGES.md) (who leads where, drafts, facts to confirm) · [README.md](https://github.com/alimoeeny/alimoeeny.github.io/blob/worker/92-website-round-5-full-strength-kashi-giri/proposals/2026-12-r5/README.md) (pages, switches, review mode, tools)

> ⚠️ **No page screenshots or recordings yet.** This sandbox has no browser, Node, ffmpeg or network, so I couldn't render pages or run Playwright. The scripts that produce them are committed: `tools/shoot.mjs` writes 7 pages × desktop/mobile × first screen/full page, plus Nowruz, the Magi story and review mode. `tools/record.mjs` writes landing, Magi, writing, Pub Club, review and mobile clips. `tools/test-review.mjs` checks review mode on all 7 pages. Running those three is the next step; I'll add the images here once they exist. The images below are real output of the pattern engine (a pure-Python port of `girih.js`), not page screenshots.

## The mix: Kashi is the surface, Girih is the motor

Kashi provides everything you *look at*: pointed arches, haft-rangi tile on whole bands, Lalezar poster type, 3px ink edges and hard offset shadows, and Nowruz mode. Girih provides everything that *moves*: the live per-visit pattern, the cursor glow, click ripples, scroll morphs and the № ↻ reroll. The Girih engine also **draws the Kashi tiles**: every glazed arch is `girih.js` in its new tile mode.

| Page | Leads | Highlights |
|---|---|---|
| Landing | **Kashi** | Arcade first screen: Magi, Pub Club and *inside*'s shut door (knock it). The pattern behind the arcade glows under the cursor, ripples on click, morphs on scroll and recolours to the arch you hover. Below it: a ticker, the archive in miniature, the headshot slot, and a Nowruz countdown + haft-sin |
| Magi | **Girih** | Fax → data scrollytelling: a scan line reads a synthetic fax, an order fills in with LOINC/ICD-10 codes and confidence, then it routes. The background **starts as a plain grid (3°) and becomes stars (67°)** as the fax becomes data |
| Pub Club | **Kashi** | Saffron poster, an arch "reading room" where questions type themselves and get cited answers, and a **wall of 18 source tiles** by study design (hover a citation to light its tile; FLIP sort by design/year/cited) |
| Writing | **Girih** | **The archive as one pattern**: 52 posts spiral out from the first post at the centre. Picks are glazed, other posts are gold, and empty cells are posts not yet written. Room filter, 15 arch posters, a list by year |
| Essay | mixed | *What did they say, or who said what they said* (draft): poster title, a tiled arch initial, Arabic + Persian set in Amiri/Vazirmatn, margin notes, and a 16-point star that draws itself as you read |
| About | **Kashi** | **Arch headshot slot** (pattern + silhouette + "New photo coming"). It switches to the photo when `assets/img/ali-2026.jpg` exists. Fact tiles, and bios at 25/60/150 words with Copy |
| 404 | **Girih** | A glazed field with **one tile missing**: click the gap to set it |

<img src="https://github.com/alimoeeny/alimoeeny.github.io/blob/worker/92-website-round-5-full-strength-kashi-giri/proposals/2026-12-r5/shots/engine-contact-sheet.png?raw=true" width="560"> <img src="https://github.com/alimoeeny/alimoeeny.github.io/blob/worker/92-website-round-5-full-strength-kashi-giri/proposals/2026-12-r5/shots/archive-pattern-geometry.png?raw=true" width="300">

*Left:* the engine's four tilings (4.8.8, 4.6.12, 6.6.6, 4.4) at contact angles 8°, 45° and 66°, in tile mode. Angle is the dial the Magi story turns. *Right:* the writing page's archive geometry for the real 52 posts, with the 15 picks glazed by room.

## Review mode
Same behaviour as #80, on every page. It turns on with `?review` and stays on across pages until Exit. Click to pin a comment (⌘/Ctrl+Enter, ↑ Parent); Browse mode or Alt-click uses the page normally. Comments re-anchor by text and flag elements that are missing, hidden at the current width, or changed. The panel offers edit, resolve and delete with undo, plus Export/Import. **Send** opens one pre-filled issue with labels `feedback,project:website`, and falls back to the clipboard if the link would be too long. The UI lives in a shadow root and adds no global CSS. Key elements carry stable `data-review-id`s. **Note:** the guard here blocks reading other branches, so I couldn't copy `review.js` from #80. I rebuilt it to #80's documented spec instead. Diff the two before merging both rounds.

## Content and drafts
- The content PRs (#85, #89, #82/#86/#90) aren't on `develop`, and I could only read their descriptions. About, bios, project copy and the essay are therefore drafted from repo facts and marked **Draft · final text from #85 / #89 / #82**.
- `assets/js/archive.js` is generated from `_posts/` by `tools/build-archive.py`. The three Astro starter placeholder posts are left out.
- Pub Club's questions and sources are **illustrative stand-ins** and are labelled as such. Magi's fax uses synthetic data.

## Checks run here
- `tools/check-pages.py`: all 7 pages pass (local links resolve, review.js is configured, ids and review anchors are unique).
- `tools/jscheck.py`: every JS file passes a lexer/bracket check. This is not a full parse; the real JS check is `test-review.mjs`.

## For Ali to confirm (full list in CHANGES.md)
MD/PhD and neuroscience wording · where you live · Pub Club status/URL and quoting its examples · Magi status line · *inside* door lines · the essay margin notes · the 404 folklore line · Sal-e Tahvil time · the 15 picks and their rooms · the Persian copy
