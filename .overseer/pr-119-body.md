Closes #118. **Round 8 = round 7 exactly + only Ali's #116 feedback.**

Round 7 had restored round 5's richness; round 8 starts from round 7 itself and changes *only* what
Ali asked for in #116. Everything he praised is kept: the girih canvases + mouse reaction
(#2/#7/#10), the title font + Firoozeh turquoise (#3), the Isfahan khaki accent against the blues
(#4), the archive star-pattern posts (#15), the Nowruz countdown (#16) and the footer social links
(#17).

## How it was built (the r6-regression lesson)

1. **`331f4f3`** — a plain **byte-for-byte** copy of `proposals/2026-12-r7` → `proposals/2026-12-r8`,
   committed on its own, verified identical with `filecmp` before any edit.
2. **`f60a802`** — only Ali's #116 items, as targeted edits matched by `data-review-id`.
3. **`0b86d9e`** — before/after screenshots of every changed element.

`tools/diff-vs-r7.sh` shows the whole delta vs round 7.

## #116 item by item

| # | Item | Status |
|---|---|---|
| 1 | test comment | ignored — not a design item |
| 2 / 7 / 10 | girih canvas + mouse reaction | **kept** — hero, frieze, arcade tiles untouched |
| 3 | title font + Firoozeh turquoise | **kept** |
| 4 | Isfahan khaki accent vs blues | **kept** |
| 5 | header name + credentials | **already fixed in r7** (calligraphic name gone, "Ali Moeeny, MD, PhD"); unified into one unit per #18 |
| 6 | nav tab restyle | **already fixed in r7** (Lalezar tabs, no boxes, strapwork hover, cobalt active); kept |
| 8 | Magi story captions AA | **already fixed in r7**; re-verified: bone on solid ink, 18px, ≈14:1 active / ≈8:1 inactive |
| 9 / 21 | pointed arch reads religious | **changed** — geometric frame set + `?shape=` toggle (below) |
| 11 | hero title wrong | **changed** — marked placeholder, styling kept; 3 options below |
| 12 | Farsi line + all Nastaliq | **already fixed in r7**; re-verified none remain |
| 13 | ticker copy wrong | **changed** — marked placeholder; 3 options below |
| 14 | slogan wrong | **changed** — marked placeholder; 3 options below |
| 15 | archive star-pattern posts | **kept** |
| 16 | Nowruz countdown | **kept** |
| 17 | footer "Salaam" / social | **already fixed in r7** ("Ali Moeeny, MD, PhD", no Salaam); social links kept |
| 18 | name as one unit | **changed** — one span, same font/size/colour throughout; `.brand-cred` removed |
| 19 | star above active tab | **changed** — removed; strapwork hover/active kept |
| 20 | no emoji anywhere | **changed** — chip 🌱 → CSS leaf; 7 haft-sin emoji → CSS girih stars; every page scanned clean |

Monochrome typographic glyphs (✶ ❋ ✦ ↻ № → ✓ ☰ ⌘ ↑) are kept — they are type, not emoji.

## #21 / #9 — frame shapes (recommendation: **octagon**)

The pointed arch read as a mosque/mihrab doorway. Round 8 swaps it for **geometric frames from the
same girih vocabulary**, keeping the animated tile fill (#10) exactly. Pick via `?shape=…`, the
on-page toggle on the landing, or the comparison sheet at `arches.html` (dark + light grounds). The
choice persists per session. Each frame is a pixel-exact per-layer `clip-path`, so ink frame / bone
band / interior stay concentric at any size.

| Shape | What it is |
|---|---|
| **`octagon`** ✅ recommended | the regular octagon — the girih tile itself; reads as a glazed tile, not a doorway |
| `rounded` | squircle / rounded rectangle — a soft modern tile |
| `medallion` | circle — a toranj medallion, like a carpet centre |
| `stepped` | stepped/crenellated top — a ziggurat tile silhouette |
| `pointed` | the original arch, kept only for comparison |

**Why octagon:** it is literally the eight-point tile the whole engine draws, so frame and fill speak
the same language and there is no religious read. `medallion` is the runner-up for a softer feel.

Before (pointed) → after, desktop:

| before · pointed | after · octagon ✅ | after · rounded | after · medallion | after · stepped |
|---|---|---|---|---|
| <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/arcade-desktop-before-pointed.png" width="200"> | <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/arcade-desktop-after-octagon.png" width="200"> | <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/arcade-desktop-after-rounded.png" width="200"> | <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/arcade-desktop-after-medallion.png" width="200"> | <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/arcade-desktop-after-stepped.png" width="200"> |

Full comparison sheet: <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/full-arches-desktop-after.png" width="700">

## #11 / #14 / #13 — copy is Ali's to write (3 options each)

No bio invention, no new claims. Each wrong-copy spot is now a clearly marked placeholder in the page
(styling kept). Three short options for each, all grounded in the site's existing content — Ali picks:

**Hero title** (`[Hero title: Ali to write]`; the *emphasised* word gets the saffron underline):
1. "Tools for the *fine print*." — clinical labs + reading the literature.
2. "Software that *reads* with you." — Magi reads faxes, Pub Club reads papers.
3. "Medicine, minds *and* machines." — the r7 line, kept as a fallback.

**Slogan** (`[Slogan: Ali to write]`, the "Now" band):
1. "Less typing, more medicine." (the r7 draft)
2. "Paper in, answers out."
3. "Read the evidence. Skip the re-typing."

**Ticker** (`[Ticker copy: Ali to write]`, the marquee):
1. Products — "Magi — lab faxes in, structured orders out" · "Pub Club — answers from the literature, with citations" · "inside — soon"
2. Actions — "Now: turning faxes into data" · "Now: citations you can check" · "Soon: inside"
3. Minimal — "Magi · fax → structured order" · "Pub Club · question → cited answer" · "52 posts since 2015"

## Before / after — every changed element (desktop ~1700px)

| element | before (r7) | after (r8) |
|---|---|---|
| header (#18/#19/#20) | <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/header-desktop-before.png" width="360"> | <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/header-desktop-after.png" width="360"> |
| brand unit (#18) | <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/brand-desktop-before.png" width="260"> | <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/brand-desktop-after.png" width="260"> |
| nav, no star (#19) | <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/nav-desktop-before.png" width="260"> | <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/nav-desktop-after.png" width="260"> |
| Nowruz chip, no 🌱 (#20) | <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/nowruz-chip-desktop-before.png" width="180"> | <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/nowruz-chip-desktop-after.png" width="180"> |
| hero title (#11) | <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/hero-title-desktop-before.png" width="300"> | <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/hero-title-desktop-after.png" width="300"> |
| slogan (#14) | <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/slogan-desktop-before.png" width="320"> | <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/slogan-desktop-after.png" width="320"> |
| ticker (#13) | <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/ticker-desktop-before.png" width="360"> | <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/ticker-desktop-after.png" width="360"> |
| haft-sin, no emoji (#20) | <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/haft-sin-desktop-before.png" width="360"> | <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/haft-sin-desktop-after.png" width="360"> |

Already-fixed-in-r7, confirmed in r8 (footer #17, Magi captions #8, Magi hero #5/#10):

| footer (#17) | Magi story captions (#8) | Magi hero (#5/#10) |
|---|---|---|
| <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/footer-desktop-after.png" width="300"> | <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/magi-story-desktop-after.png" width="300"> | <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/magi-hero-desktop-after.png" width="220"> |

### Mobile (390px)

All mobile before/after pairs are committed in `shots/r8/` (`*-mobile-before.png` / `*-mobile-after.png`):
header · brand · nav · nowruz-chip · hero-title · slogan · ticker · haft-sin · arcade (all 5 shapes) ·
footer · magi-story. (The Magi hero arch is `display:none` on phones by r7 design, so there is no
mobile magi-hero shot.) Example — header before/after:

| before | after |
|---|---|
| <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/header-mobile-before.png" width="200"> | <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/header-mobile-after.png" width="200"> |

Full landing, before → after (octagon):

| before (r7) | after (r8) |
|---|---|
| <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/full-index-desktop-before.png" width="360"> | <img src="https://github.com/alimoeeny/alimoeeny.github.io/raw/worker/118-website-round-8-round-7-exactly-only-ali/proposals/2026-12-r8/shots/r8/full-index-desktop-after-octagon.png" width="360"> |

## Checks

- `tools/check-pages.py` — OK, all 8 pages (links, ids, review anchors).
- `tools/jscheck.py` — OK, all 13 JS files.
- `tools/test-review.mjs` — all per-page review checks pass on all 7 pages.
- `tools/verify-r8.cjs` — header one unit (30px ink), nav `::before` gone, placeholders present, Magi caption AA.
- Emoji scan over every r8 text file: **none**.

## Notes / sandbox limitations

- Screenshots were taken in the offline sandbox, so Google Fonts fall back to system faces; every
  structural change (frames, emoji, header unit, placeholders) is still visible, and before/after use
  identical conditions. Online, the design renders in Lalezar / Bricolage Grotesque as before.
- `test-review.mjs`'s final cross-page aggregation check and Exit-click step fail **identically in
  r7** (pre-existing `review.js`/test quirks, untouched by #116) — out of scope for this round.
- The 48 dependabot alerts on the default branch are pre-existing and out of scope.
