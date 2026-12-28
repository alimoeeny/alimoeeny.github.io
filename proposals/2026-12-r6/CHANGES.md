# Round 6 · what changed since round 5, and why

Source: Ali's review of round 5, **#110** (17 comments; #109 was an earlier subset). Comment #1 was a test, so it's ignored. Every other comment is mapped below. Task: #111.

## Before you compare with round 5

**Round 6 was rebuilt, not merged.** The worker guard blocks every way of reading another branch here (`git merge`, `git fetch`, `git show <ref>`, `git checkout <ref> -- path`, `gh pr diff` and the contents API). Round 5 had the same problem with #77 and #80. So `origin/worker/92-…` could not be merged or copied. Instead, round 6 is rebuilt in `proposals/2026-12-r6/` from:

- the element map in #110 (every selector and text Ali commented on), and
- the round 3, 4 and 5 descriptions (#77, #80, #92).

I kept the round 5 structure and names where #110 shows them: `data-review-id="header"`, `nav.nav`, `div.frieze > canvas`, `magi-hero` with `canvas.magi-hero-girih`, `magi-title`, `p.magi-sub.poster > span`, `#story .stage .stage-grid ol.captions`, `arch-magi` and `arch-pubclub` with `span.arch-shape > span.af > span.ab > span.ai > canvas`, `hero-title`, `ticker .ticker-track`, `now .band-head h2`, `archive-teaser .at-pattern canvas.archive-canvas`, `nowruz h2.poster` and `footer canvas.foot-girih`. That way, Ali's next review lines up with this one.

The pieces Ali loved (girih and its pointer reaction, Firoozeh titles, Isfahan khaki, archive pattern, Nowruz countdown, arch animation, social links) are rebuilt to match how #110 describes them. The details may still drift from round 5. **If something he loved looks different, say so in review mode and I'll match it to round 5** once the branch can be read. Round 5 itself is untouched in PR #94, in a different folder, so a later merge won't conflict.

**Title font.** There are no web fonts in the repo, and the sandbox can't download any. So the poster titles use a heavy, condensed stack: Bricolage Grotesque if it's installed, then Avenir Next Condensed, Roboto Condensed and Arial Narrow, with `font-stretch: 75%`. If round 5 shipped a font file, copy it into `assets/fonts/` and it will take over.

## Comment by comment

| # | Ali said | Round 6 |
|---|---|---|
| 1 | test, please ignore | Ignored. |
| 2 | Likes the Magi hero pattern and its reaction to the mouse | **Kept and strengthened.** `canvas.magi-hero-girih` covers the hero. Near the pointer, the stars sharpen (the contact angle bends by up to 20°) and glow Firoozeh. A click sends a ripple. The text sits on a solid panel, so the pattern no longer fights with it. |
| 3 | Likes the title font and style, especially the Firoozeh colour | **Kept, and made an anchor.** `--firoozeh: #35c2c1` is used for every page title, the current nav item, the glazed stars and the arch outline. It's 8.3:1 on the night ground. On sand it switches to `--firoozeh-deep: #0c6b72` (5.3:1). |
| 4 | Loves the yellowish khaki (Isfahan) and its contrast with Firoozeh and the blues | **Kept, as the second anchor.** `--khaki: #d9c48b` is used for arch frames, girih strapwork, links, nav tabs and kickers. "Structured orders out." stays khaki. Everything else is the blues around these two (night `#0a1430`, lapis, cobalt). Pomegranate is now a rare accent, never used for text. |
| 5 | Add MD, PhD; remove the calligraphic name from the header | The header now reads **"Ali Moeeny, MD, PhD"** on every page: the name in the title face, with "MD, PhD" in letterspaced khaki. The calligraphic name is gone. |
| 6 | The Work / Writing / About tabs look out of place: the font doesn't match the dark square background, and the highlight doesn't work | **Redesigned to belong to the system.** There are no boxes or filled backgrounds any more. The tabs use the same condensed title face as the headings, uppercase and letterspaced, in khaki. Hover draws a Firoozeh strapwork rule (two hairlines, like the girih bands) out from the centre. The current page gets the full rule plus a small eight-point star (khatam) above it, and turns Firoozeh. The header band is the same night colour as the page, with a khaki hairline. |
| 7 | Likes the frieze pattern and its reaction to the mouse | **Kept** on every page under the header. It's a strapwork girih band with the visit's pattern number, ↻ for a new pattern, and `?seed=` to pin one. Numbers are Latin now (see #12). |
| 8 | The magi.html caption text is very hard to read | **Fixed site-wide.** The captions sit on a solid `--night-2` panel instead of over the pattern. They're set at **19px / 1.6**, in `--text` (13.4:1), with a 34em measure. The active step is marked by a Firoozeh left border, not by dimming the others. Persian numerals are replaced by "01–05" in khaki. Site-wide, body text is **18px** at line-height 1.65, measure **66ch**, and secondary text is ≥10:1. Essays are 20px serif on sand (14.4:1). The contrast of every text pair is in the table below and checked by `tools/check-pages.py`. |
| 9 | Loves the arch and its animation; wants to try other shapes | **`?arch=` switch and `arches.html`.** There are seven outlines: `pointed` (the round 5 doorway: pointed top, flat bottom), `four-centred` (Persian, Tudor-like), `ogee` (keel), `horseshoe`, `iwan` (pishtaq frame around a pointed arch), `mihrab` (rounded), plus `cusped` (multifoil) as an extra. They're computed per layer as pixel-exact clip paths, so the frame, band and inner girih stay concentric at any size. A Firoozeh outline draws in when the arch scrolls into view. Switch with `?arch=` on any page (remembered for the visit), with the picker under the arcade, or on **`arches.html`**, which shows all seven side by side on dark and light grounds with a note on each. The headshot frame follows the choice too. |
| 10 | Loves the girih inside the Pub Club arch and its reaction to the mouse | **Kept.** Each arch has its own live girih. Magi uses eight-point stars on cobalt; Pub Club uses six-point stars on lapis with khaki glaze, so the two read as a pair. The arches lift on hover, and the pattern bends under the pointer. |
| 11 | Likes the hero style, but the content isn't right for a landing page | **New copy (option B below)**, in the same poster style: "Medicine, minds *and* machines." It's a line about the person and the threads of his work, not a product tagline. No first-person bio. |
| 12 | No Farsi translation mixed into the English site; the Nastaliq is unacceptable | **Removed everywhere.** There's no Farsi text, no EN/FA toggle, no RTL and no Nastaliq or other calligraphic web font. Persian numerals are gone too (pattern numbers, captions). `tools/check-pages.py` fails the build if any Arabic-script character or Nastaliq font shows up in HTML, CSS or JS. Calligraphy will come from the pre-rendered SVG study (#102), so there are **empty `.calli-slot` frames** where it could go: under the landing hero, beside the Writing title, on About and on the 404. They're a quiet double hairline with khaki star corners. In review mode they're labelled "calligraphy slot · #102". |
| 13 | The scrolling banner's content is out of place | **New content (options below).** It's now a mix of current work, recent writing and live facts: what Magi and Pub Club do, the latest essay (read from the post list), *inside* as "soon", the archive count, the two side projects, and the days to Nowruz. "Grew up in Iran" moves to About, where it belongs. It pauses on hover and focus. With reduced motion it stops and wraps. |
| 14 | Likes the style, but the slogan isn't ideal | **"Less typing, more medicine."** is used, and **marked Draft** with a khaki tag. Four more options are below. |
| 15 | Loves the presentation and links of the posts | **Kept.** All 52 real posts (51 from 2015–2019 plus 2026) are drawn as one girih, one star per post, with the 15 picks glazed Firoozeh. Hovering a star shows its title and date and lights its row in the list; hovering the list lights the star. Click to open. The writing page adds filters by year and picks. The data comes from the repo's real posts (`tools/build-archive.py`). |
| 16 | Loves the Nowruz countdown | **Kept.** "Spring arrives at a precise second." counts down to Sal-e Tahvil 1406 (2027-03-20, 20:24 UTC), in the visitor's own time zone. During the 13 days of Nowruz, Nowruz mode turns on by itself (`?nowruz=1` forces it), and sabzeh grows under the countdown. |
| 17 | "Salaam" / سلام are out of place; the social links are good | **Removed both.** The footer is now the name, a short descriptor, and the social links (GitHub, LinkedIn, Instagram, Letterboxd, X, Email) over the girih that turns under the pointer. |

Also kept, as #111 asks: "grew up in Iran" (now on About), `[Ali writes: …]` placeholders for the bio and About text (no invented bio), and review mode on every page (`?review`, the **R** button, Send → a `feedback` issue).

## #11 · Landing hero: three alternatives

None of them writes as Ali in the first person. Where a personal line would go, it's left for `[Ali writes: …]`.

| | Hero line | Sub-line | Why / why not |
|---|---|---|---|
| A | **Ali Moeeny, MD, PhD** | "Physician-scientist and engineer. Building Magi and Pub Club; writing since 2015." | Clear and honest, but it repeats the header, and on its own it doesn't say what ties the work together. A good fallback. |
| **B (used)** | **Medicine, minds and machines.** | "Ali Moeeny, MD, PhD, builds software for clinical labs and for reading the medical literature, and has written here about the brain, medicine and making things since 2015." | It names the three threads that run through the site: the clinical work, the brain essays and the software. It reads as a person, not a company. It's short enough for the poster style Ali liked, and "*and*" in khaki gives the two anchor colours one moment together. |
| C | **Where medicine meets the machine that reads it.** | "Magi reads lab paperwork. Pub Club reads the literature. The essays are the thinking in between." | It's vivid, but it's still a product pitch (the problem with "Software that reads for medicine."), and it would need updating whenever the work changes. |

Optional, under any of them: `[Ali writes: one line in your own voice, if you want one on the landing page.]`

## #13 · Ticker: options

1. **Now:** one line per current project ("Magi: lab faxes in, structured orders out", "Pub Club: questions answered from the literature, with citations", "Soon: inside").
2. **Recent writing:** the latest titles, read live from the post list, so the ticker stays current with no edits.
3. **Project facts:** inputs and outputs, and what changes ("Fax, scans, PDFs, handwriting → LIS-ready orders", "Every claim tied to its paper").
4. **Live facts:** days to Nowruz, the archive count, the pattern number of this visit.
5. **Lines from the essays:** one short quote per essay, linked. This needs Ali to pick the lines, so it isn't used yet.

**Used:** a mix of 1, 2, 3 and 4, with the side projects. Option 5 is the best later upgrade, once Ali has picked the quotes.

## #14 · Slogan: five options (draft)

1. **Less typing, more medicine.** ← used in the mock, marked Draft
2. Paper in, answers out.
3. Read the evidence. Skip the re-typing.
4. Built for the people who read the fine print.
5. Two products, one aim: give clinicians their time back.

Why 1: it's short and concrete, and true of both products (Magi removes re-entry; Pub Club removes hunting through papers). It keeps the rhythm of round 5's "Two products, one habit." without the vague "habit".

## #8 · Contrast (WCAG 2.x; checked by `tools/check-pages.py`)

| Text | Ground | Ratio | Use |
|---|---|---|---|
| `--text #f1ead8` | night `#0a1430` | 15.1:1 | body text |
| `--text-2 #c9d1e4` | night | 11.9:1 | secondary text |
| `--text` | night-2 `#101f47` | 13.4:1 | Magi captions, panels |
| `--khaki #d9c48b` | night | 11.8:1 | links, nav, kickers |
| `--firoozeh #35c2c1` | night | 8.3:1 | titles, current nav |
| `--ink #101b3a` | sand `#f4ecd6` | 14.4:1 | essay body |
| `--firoozeh-deep #0c6b72` | sand | 5.3:1 | essay titles, links on sand |
| `--khaki-deep #6b5320` | sand | 6.2:1 | kickers on sand |
| `--ink` | khaki | 11.0:1 | text on khaki |

Sizes: body 18px, captions 19px, essays 20px (23px with "Larger text"), and nothing below 12px except mono labels in review mode. The measure is 66ch for body text and 34–36em for captions and essays.

## For Ali to confirm

- The hero line (B) and the slogan (draft)
- The ticker mix, and whether to add essay quotes later (option 5)
- The fifteen picks in the archive (a proposal; listed in `tools/build-archive.py`)
- Pub Club wording: "answers from the research literature, with citations". The sandbox couldn't open pubclub.health, so the demo questions and sources are illustrative.
- Magi status ("Building") and the illustrative fax and order (not real patient data)
- The field of the PhD (About says "[confirm field]")
- The Sal-e Tahvil time, to the second (2027-03-20 20:24:36 UTC is from equinox tables)
- Social links: GitHub, LinkedIn, Instagram, Letterboxd, X and Email, taken from `_config.yml`. Remove any he doesn't use.
- Which arch shape (see `arches.html`)

## Not done here

- **Screenshots and recordings:** this sandbox has no browser and no Node (overseer#50), so #111 says to skip them. Instead, `tools/preview.py` (a pure-Python port of the geometry) renders `shots/arches-sheet.png` and `shots/girih-sheet.png`, which I checked by eye.
- **No browser tests.** The JS was reviewed by hand, and `tools/check-pages.py` checks the bracket balance of every script.
- No tech decision, no migration, and nothing under `.github/`, `CNAME` or the deploy config.
