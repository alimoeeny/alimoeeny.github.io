# Round 7: round 5 exactly, plus only Ali's #110 changes

Closes #113. Round 6 (#112) was rebuilt from descriptions and lost round 5's richness. Round 7 goes
back to round 5 itself:

1. **Commit 1** (`1dfb0d5`) is a plain copy of `proposals/2026-12-r5` → `proposals/2026-12-r7`, no edits.
2. **The next commit** applies only the items below, as small targeted edits. Everything else is
   byte-for-byte round 5: stylesheets, the girih engine (`girih.js` is untouched), animations,
   fonts (only the Nastaliq family is dropped from the Google Fonts URL), per-page CSS.

See exactly what changed: `tools/diff-vs-r5.sh` (summary) or `tools/diff-vs-r5.sh --full`, or
`git diff 1dfb0d5 HEAD -- proposals/2026-12-r7`.

**Diff vs round 5** (edits commit `9a6a0e5`): 24 files touched, +567 / −129 lines. New files: `arch.js`
(+184), `arches.html` (+117), `arches.css` (+20), `tools/diff-vs-r5.sh` (+18). This file +57 (round 5's
notes kept below). Edited: `r5.css` +42/−14 (header, nav, calli-slot, footer), `index.html` +30/−26,
`home.js` +13/−1, `magi.html` +13/−12, `pubclub.html` +12/−11, `essay.html` +11/−13, `about.html` +11/−9,
`writing.html` +10/−8, `404.html` +7/−7, `magi.css` +7/−5, `writing.js` −6, `site.js` +5/−4, `home.css`
+4/−3, `essay.css` +1/−4, `writing.css` +1/−2, and one line each in `about.css`, `lost.css`,
`pubclub.css`, `essay.js`. Most HTML lines are the shared header/footer (same 4–6 lines on each page).

## Each #110 item → what changed

| # | Ali said | Round 7 edit (where) |
|---|---|---|
| 5 | Add MD, PhD; remove the calligraphic name | Header is **"Ali Moeeny, MD, PhD"** on every page: the Lalezar wordmark, then "MD, PhD" in the kicker face (`.brand-cred`). The Nastaliq name (`.brand-fa`) is gone. (`*.html` header, `r5.css`) |
| 6 | Work / Writing / About tabs don't fit: font vs dark box, highlight doesn't work | Port of round 6's nav idea onto round 5's bone header: tabs stay in **Lalezar, the title face**; **no boxes or fills** (the ink square and hover box are gone, also on mobile). Hover draws a turquoise strapwork rule (two lines) out from the centre; the current page gets the full rule, a small eight-point star above it, and cobalt text. (`r5.css` nav block only) |
| 8 | magi.html captions hard to read | Captions now sit on a **solid ink panel** (bone edge + turquoise offset shadow, the `does-card` look) instead of floating over the pattern; **18px / 1.5** (was 16px / 1.4); inactive steps at **.72 opacity of bone on ink (~8:1)** instead of .32. Column 280 → 320px. Same low-contrast class fixed locally: the fax's "Illustrative" note (10px/.7 → 11px/.88) and the landing hero hint (11px/.6 → 12px/.82). Nothing else restyled. (`magi.css`, `home.css`) |
| 9 | Loves the arch; try other shapes | **`?arch=`** on any page (remembered for the visit) + **`arches.html`** (seven outlines, dark and light, "Use this shape"). `arch.js` is ported from round 6. **Default `pointed` = round 5's own CSS mask, untouched**: the script changes nothing unless another shape is chosen; then it swaps each layer's mask for a pixel-exact clip-path so frame, band and girih stay concentric. Round 6's draw-in outline was *not* ported, so the default look is unchanged. Link: landing footer → "Arch shapes". |
| 11 | Hero style good, content not right | Round 6's **option B**: "Medicine, minds *and* machines." + its sub-line. Round 5's hero styling, field and arcade are unchanged (the `em` keeps round 5's saffron + pomegranate underline). The `[Ali writes: short bio]` slot stays below the sub-line. |
| 12 | No Farsi mixed in; Nastaliq unacceptable | Removed: header Nastaliq name, hero Persian line, ticker "خوش آمدید", footer سلام, About-title Nastaliq name, 404 "۴۰۴", Persian years in the Writing year list, the essay's Persian date, colloquial-Persian line and Nastaliq poster overlay, all `lang="fa"` / `dir="rtl"` bits and `--f-nastaliq` / `.fa-gold`. The girih, tile and arch artwork is untouched. Quiet **`.calli-slot` frames** (double hairline, gold star corners; label on hover) where calligraphy from #102 can go: landing hero, under the Writing title, About title, 404 card. |
| 13 | Ticker content out of place | Round 6's mix, round 5's saffron poster ticker: Now · Magi, Now · Pub Club, latest essay (read from the post list), Soon · inside, post count, StringBean Radio, the Obsidian plugin, **days to Nowruz** (live). "Grew up in Iran" left the ticker; it stays on About. (`index.html`, `home.js`) |
| 14 | Style good, slogan not ideal | "Two products, one habit." → **"Less typing, more medicine."** with round 5's own **Draft** flag next to it. Other options: "Paper in, answers out." · "Read the evidence. Skip the re-typing." · "Built for the people who read the fine print." · "Two products, one aim: give clinicians their time back." |
| 17 | "Salaam" / سلام out of place; links good | Footer big line is now **"Ali Moeeny, MD, PhD"** (same poster size; credentials in the kicker face). Social links unchanged. |
| — | Persian numerals → Latin | Pattern №, Now cards (1, 2), Magi captions (1–4), Pub Club steps (1–3), Nowruz year, essay post count. The "Today" footer date is still the Persian calendar, but in Latin script and digits (`en-u-ca-persian-nu-latn`). The big decorative numerals moved from Vazirmatn to the round 5 tech face (Unbounded). |

**Untouched (loved: #2, #3, #4, #7, #10, #15, #16):** Magi hero pattern and its pointer reaction,
the title face and turquoise, the khaki/gold, the frieze, the Pub Club arch girih, the archive
pattern and post links, the Nowruz countdown. The only edits near them: Nowruz kicker/year digits
are Latin, and the haft-sin tiles show the transliterated name + English (`sabzeh` · sprouts)
instead of the Persian word.

**Kept as asked:** `[Ali writes]` slots for the bio and About text; "grew up in Iran" (About);
review mode on every page (feedback now titled "Website round 7 feedback").

## Judgement calls, for Ali to confirm

- **The 2017 essay quotes an Arabic saying**, and the original post has the Arabic and a colloquial
  Persian line. The Persian line is removed; the **Arabic original stays** (in Amiri, not Nastaliq)
  because it is the subject of the post. Say if it should go too.
- **One real post title is in Persian** ("Isfahan Tehran Shiraz", 2015). It stays as data in the
  archive (shown on hover / in the year list) without RTL styling. Say if you want it transliterated.
- `girih.js` still contains its unused `Girih.fa()` digit helper; left alone so the engine is
  byte-identical to round 5.
- `README.md` and `PR.md` are round 5's, unchanged; this file is the round 7 description.

## Not run

No browser or Node in the sandbox, so no screenshots or Playwright runs. Run here:
`tools/check-pages.py` (all 8 pages OK) and `tools/jscheck.py` (all JS OK).

---

# Round 5 notes (the base, unchanged below)

# Round 5: what changed, and who leads where

> **PR #94 description lives here** (the worker sandbox could open the PR but not edit its body).
> Closes #92. One concept at full strength: Kashi Arcade's surface driven by the Girih Engine.
> Everything is in `proposals/2026-12-r5/`, runs from disk, no build step; nothing under
> `.github/`, `CNAME` or deploy config; no migration, no tech decision.
> **Try it:** open `index.html`; add `?review` (review mode), `?nowruz=1` (Nowruz), `?seed=1406`
> (pin the pattern). **Not run:** no browser existed in the sandbox, so there are no page
> screenshots, recordings or Playwright results (see *What was and wasn't tested* below).

![Engine: four tilings at 8°, 45°, 66° in tile mode](shots/engine-contact-sheet.png)
![Writing page archive geometry: 52 posts, 15 picks glazed](shots/archive-pattern-geometry.png)

*Real output of the pattern engine's geometry (pure-Python port of `girih.js`), not page
screenshots. Left: contact angle is the dial the Magi story turns, from grid to stars. Right: the
writing page's archive, one cell per post spiralling from 2015 at the centre.*

Ali on round 4 (#80): **too toned down.** Round 5 goes back to round 3's two strongest concepts at
full strength: **2 · Kashi Arcade** and **1 · Girih Engine** from #77, mixed on purpose. Nothing has
been tamed in advance; use review mode to point at anything that is too much.

Kept from #80: **review mode** (`?review`, pins, panel, Send → one `feedback` issue), the
"**grew up in Iran**" fix, Magi links on happypathology.com, the 404 with a missing tile, Persian
dates, the Nowruz countdown chip and the print stylesheet.
Dropped from #80: the hairlines, the 88–144px calm spacing, "one hero moment per screen", and the
girih reduced to texture and dividers.

## The mix in one sentence

**Kashi is the surface, Girih is the motor.** Everything you *look at* (arches, tile colour, poster
type, hard ink edges and offset shadows) is Kashi. Everything that *moves* (the live pattern, the
cursor, scroll, the per-visit №) is Girih, and the Girih engine is what *draws* the Kashi tiles: every
glazed arch on the site is generated by `girih.js` in tile mode.

## Who leads where

| Page / element | Leads | Kashi brings | Girih brings |
|---|---|---|---|
| **Header** | Kashi | Lalezar wordmark + gold Nastaliq name, poster nav tabs, Nowruz chip | Visit № in Persian digits + ↻, the live frieze under the header (glows under the cursor) |
| **Landing: first screen** | **Kashi** | The arcade: one pointed arch per project (Magi, Pub Club, *inside*'s shut door), poster headline, coloured name plates, hard shadows | The arches' tile is generated per visit; the hero field behind it glows under the cursor, ripples on click, morphs on scroll and **recolours to the arch you hover** |
| Landing: ticker, Now, Also made | Kashi | Saffron marquee, poster tile cards, CSS tile swatches | — |
| Landing: writing teaser | **Girih** | Picks glazed in room colours | The archive-as-pattern in miniature, hover for titles |
| Landing: About strip | Kashi | Arch headshot slot on saffron | Pattern inside the empty arch |
| Landing: Nowruz band | **Kashi** | Countdown to Sal-e Tahvil, haft-sin, spring glaze, sabzeh at every arch, blossoms | Every canvas re-glazes in the spring palette |
| **Magi** | **Girih** | Arch hero, turquoise poster title, "the problem" in three tile cards | **Fax → data scrollytelling**: a pinned stage where a scan line reads a fax, fields light up, an order fills in with codes and confidence, then routes. The background tiling **starts as a plain grid (the fax's form lines, contact angle 3°) and becomes stars (67°) as the fax becomes data** |
| **Pub Club** | **Kashi** | Saffron poster hero, arch reading room, **wall of 18 source tiles** coloured by study design, sort with FLIP | Pattern glowing inside the reading-room arch, a girih star glazed on every tile |
| **Writing index** | **Girih** | Room chips (Mind / Life / World), the 15 picks as **arch posters** | **The archive as one pattern**: one cell per post, spiralling from the first post (2015) at the centre; picks glazed, other posts gold, empty cells = not written yet; hover, click, filter by room |
| **Essay** | Kashi (type) / Girih (reading) | Poster title, **tiled arch initial**, the saying in a framed ink panel, the 2017 wallpaper re-set as a poster | Head pattern, a **16-point star that draws itself as you read** |
| **About** | Kashi | **Arch headshot slot** (5:7), seven fact tiles, **`[Ali writes]` slots** for the About text and two bios (Copy turns on once written) | Pattern + silhouette inside the arch until the photo arrives |
| **404** | **Girih** | Poster card, hard pomegranate shadow | A full glazed field with **one tile missing**; click the gap to set it, light ripples out |
| **Footer** | Girih | Poster "Salaam" + Nastaliq سلام | Pattern that **turns as you move across it** |
| **Cursor** | Girih | — | A small eight-point star follows the pointer over pattern areas (desktop only) |

## Full strength, concretely

- 3px ink edges, 8px offset shadows, flat haft-rangi colour on whole bands (night lapis, saffron,
  turquoise, clay), poster type at 100–260px. Each page has several loud moments, on purpose.
- Live canvases on every page (hero field, arches, frieze, footer); the per-visit pattern
  (`?seed=` pins it, ↻ rerolls) is shared across pages within a visit, and the Magi arch on the
  landing and the Magi page use the same seed, so the door you walk through matches.
- `prefers-reduced-motion` is still respected (end states, no follower, story unpinned). That is
  accessibility, not taming.

## Since round 3 (#77)

- One site instead of three concepts; Shamseh (three.js) and GSAP are not used. The engine is the
  round-3 idea rebuilt as `assets/js/girih.js` (Hankin's method, ~19 KB unminified, no dependencies), with a
  new **tile mode** (glazed fills + strapwork) so it can draw Kashi tiles, not only lines.
- New pages: **About** (with the photo slot), **404**, and an **essay** page.
- Pub Club's wall and Magi's fax are rebuilt without libraries (FLIP by hand, scroll by hand).

## Content used, and drafts

The content PRs are open but their files are not on `develop`, and this sandbox could only read
their descriptions. So:

- **About + bios: Ali writes these himself** (new rule on #94). Every place where #85's bio or
  About copy would go is a designed, clearly marked slot: a dashed saffron box with the label and
  ghost lines at the expected length. Slots: `[Ali writes: short bio, ~40 words]` (landing hero,
  About bios), `[Ali writes: About teaser, ~15 words, set in poster type]` (landing About strip),
  `[Ali writes: About page]` (~250 words, About), `[Ali writes: long bio, ~150 words]` (About).
  To fill one, replace the `.ali-writes` block with plain `<p>` text; the layout is sized for it.
  Meta descriptions were reduced to neutral facts for the same reason.
- **Project copy** (#89): StringBean Radio and the Obsidian plugin use the existing site's
  descriptions, marked **Draft copy · from #89**.
- **Essay** (#82/#86/#90): *What did they say, or who said what they said* (2017), lightly edited
  from `_posts/` (typos and punctuation only, voice kept). Marked **Draft**. It is one of the
  picks and has Arabic and Persian, so it tests the type.
- **Archive**: `assets/js/archive.js` is generated from `_posts/` + `src/pages/posts/` by
  `tools/build-archive.py` (52 posts; the three Astro starter placeholder posts are left out). The
  15 picks and room assignments are a proposal; align them with #82's INDEX.md when it lands.
- **Pub Club** examples and sources are **illustrative stand-ins** (descriptive labels, not real
  citations), clearly marked on the page.
- **Magi's fax** is synthetic (Jane A. Doe, the documentation NPI 1234567893). LOINC and ICD-10
  codes are real codes for those tests.

## Headshot

The old photo is not used. The slot is a 5:7 pointed arch (About: 400px wide; landing: 260px) with
a generated pattern, a silhouette and a **"New photo coming"** label. Put the photo at
**`assets/img/ali-2026.jpg`** and it replaces the placeholder automatically (see
`assets/img/PHOTO.md` for crop guidance).

## Review mode

Same behaviour as #80 (see README). This sandbox could not fetch #80's branch, so `review.js` was
**rebuilt to #80's documented spec** rather than copied: `?review`, persistence across pages until
Exit, hover outline, click to pin, ↑ Parent, ⌘/Ctrl+Enter, Browse mode and Alt-click, stable
selectors (id → `data-review-id` → tag + classes + `:nth-of-type`), block-aware text snapshot,
re-anchoring by text, flags (missing / hidden at this width / moved / changed), edit,
resolve/reopen, delete with undo, Export/Import JSON, Copy as Markdown, and **Send → one
pre-filled `issues/new` with labels `feedback,project:website`**, falling back to clipboard when
the link would be too long. Shadow root on `<html>`, no global CSS, hidden in print. Every page
has stable `data-review-id`s on the elements Ali is likely to comment on.
**Before merging both rounds, diff this file against #80's `review.js` and keep the better one.**

## Facts for Ali to confirm

1. "MD · PhD" (About kicker and fact tile).
2. Where Ali lives now (About fact tile is blank on purpose).
3. Pub Club: status "Live", its public URL, and permission to quote its public example answers
   (the current ones are stand-ins).
4. Magi: "Building, talking to pathology and clinical labs now".
5. *inside*: the teaser lines on the shut door.
6. The two essay margin notes, and the attribution note on the saying.
7. The 404's carpet-weaver folklore line.
8. Sal-e Tahvil 1406: 20 March 2027, 20:24 UTC (to the minute; confirm the second).
9. The 15 picks and their rooms (Mind / Life / World).
10. The Persian copy (hero line, ticker), which is a draft for Ali's own voice.

## What was and wasn't tested

- **Not run:** no browser, Node or ffmpeg existed in the build sandbox, so there are **no page
  screenshots or recordings, and the Playwright tests were not run**. The pages have not been
  opened in a browser by the author of this round. The scripts that produce all of it are committed:
  `tools/shoot.mjs`, `tools/record.mjs`, `tools/test-review.mjs`.
- **Run:** `tools/check-pages.py` (all 7 pages: local links resolve, review.js configured, ids and
  review anchors unique), `tools/jscheck.py` (lexer/bracket check on every JS file; not a parser),
  and `tools/girih-preview.py`, a pure-Python port of the engine geometry, whose output is in
  `shots/engine-contact-sheet.png` and `shots/archive-pattern-geometry.png`.

## Not in this round

No tech decision, no migration, nothing under `.github/`, `CNAME` or deploy config. Fonts load from
Google Fonts in this prototype (the sandbox was offline, so they could not be vendored); every
stack has system fallbacks.
