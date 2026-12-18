# Round 4 audit: accessibility, performance, mobile

Report only. Nothing in the proposal or the live site was changed.

- **Audited:** `proposals/2026-12-r4/` on `worker/79-website-round-4-kashi-a-bit-of-girih-ton` (PR #80). This file sits next to it so that it moves with the proposal when #80 merges.
- **Method:** headless Chromium (Playwright). The seven pages were `index`, `magi`, `pubclub`, `writing`, `essay`, `essay?id=whatsaid` and `404`, opened from `file://` at 360, 390 and 1440 px. I read the source and added computed-style scans (contrast, tap targets, overflow, headings). Contrast ratios are WCAG 2.x, computed from the tokens in `assets/css/site.css:5-9`. I did not run a screen reader. Anything marked *(verify)* needs a real AT check.
- **Line refs** are `file:line` inside `proposals/2026-12-r4/`.

**Summary.** There is no horizontal overflow at 360 or 390 on any page, and the phone layouts are good. The problems are:

1. Semantics: `role="listitem"` on links, the Magi tabs, and hidden mobile labels.
2. Contrast of the small mono and kicker text, and of the faint UI.
3. Weak focus indication on the arches.
4. Small tap targets.
5. Two image files that are 20 to 50 times larger than they need to be.
6. `review.js` is a keyboard dead end, and it ships on every page.

---

## 1. Accessibility

### 1.1 Contrast (palette tokens)

| Pair (text / background) | Ratio | Verdict |
|---|---|---|
| ink `#17130f` / glaze `#f6f1e7` | 16.4 | pass |
| ink-2 `#3b342b` / glaze | 10.9 | pass |
| cobalt `#1f3fae` / glaze | 7.8 | pass |
| muted `#6f6656` / glaze | 5.0 | pass, but 4.47 on glaze-2 `#ece4d3`, so **fails** on that surface |
| muted / paper `#fffdf8` | 5.6 | pass |
| pome `#c8253f` / glaze | 4.9 | pass |
| turq-ink `#0b6e6a` / glaze | 5.4 | pass |
| **leaf `#3c8d4e` / glaze (text)** | **3.65** | **fails** below 24 px |
| Nowruz leaf / Nowruz glaze `#f1f5e6` | 3.71 | fails (same text) |
| Nowruz cobalt `#2f7a43` / Nowruz glaze | 4.75 | pass |
| **turq `#12a5a0` / glaze** | **2.7** | fails as text; as a non-text marker it is under 3:1 |
| **saffron `#f2a81a` / glaze** | **1.8** | fails; never use it as text or a line on glaze |
| **rule `#d9cfbb` / glaze** | **1.37** | fine for hairlines, fails as a UI boundary or icon (needs 3:1) |
| ink / turq panel | 6.1 | pass (Magi panel text) |
| ink / saffron panel | 9.1 | pass (Pub Club panel text) |
| glaze / pome panel | 4.9 | pass at full opacity |
| white / pome | 5.5 | pass |
| white / turq | 3.0 | fails below 24 px, so never put white text on turq |
| white / saffron | 2.0 | fails |
| white / leaf (Nowruz chip, pressed) | 4.04 | fails at 13 px |
| girih frame line (glaze at .62) / cobalt arch | 4.0 | decorative, fine |
| girih frame line / turq or saffron arch | 1.9 | decorative, but see 1.2 |

Failures found by the computed-style scan, plus the token table:

- `assets/css/site.css:80`: `.nz-chip b` is leaf text on glaze, 13 px bold, 3.65:1. Use `--turq-ink`, or a darker leaf of about `#2e7340` (4.9:1).
- `assets/css/site.css:81-82`: the pressed chip is white on leaf, 13 px, 4.04:1. Darken the pressed background to about `#2f7a43`, which gives 5.2:1.
- `assets/css/home.css:52` and `:59`: `.nzp-title` and `.haftsin b` are leaf-coloured Persian text. At 52 and 30 px they count as large and pass, but only at 3.65:1. They would fail at the 24 px mobile size at `home.css:167`, though that is also "large" by the 24 px rule, so it passes narrowly.
- `assets/css/home.css:98`: `.poster .kicker` is 12 px, glaze at .75 alpha on pome, **3.3:1**. Use full-opacity glaze, which gives 4.9:1.
- `assets/css/project.css:112`: `.pc-hero .kicker` is 12 px, ink at .6 alpha on saffron, **3.7:1**. That includes the "Work" back link. Use full ink.
- `assets/css/project.css:59`: `.f small` is 10 px, `#888` on the fax paper, **3.5:1**. It is a mock document, so this is arguable, but it is real text that people read. Use `#6b6b6b` or darker (5.3:1).
- `assets/css/writing.css:75`: `.e-meta .sep` is rule on glaze, 1.4:1. It is a decorative dot. Mark it `aria-hidden` or leave it.
- `assets/css/writing.css:17`: unpicked archive stars are `var(--rule)` on glaze, **1.37:1**. They are 36 of the 51 links on the page. They are meant to be quiet, but as controls they need about 3:1. Use `--muted` at lower opacity or a stroke around `#a79d88` (2.6:1 is still short, so `#8f8571` gives 3.4:1).
- `assets/css/home.css:18`: `.bay .no` is the glaze numeral on turq or saffron at about 2:1. It is `aria-hidden` and decorative, so it is fine for access. Note it for design only.
- `assets/css/home.css:38`: `.door h2` is outline-only text (transparent fill, 1.2 px glaze stroke on ink). Contrast is high, but a 1.2 px stroke is hard to read for low-vision users. It is also not selectable text in some browsers. Consider a filled glaze `inside`.
- `review.js:147`: the review button idles at `opacity: .55`. This is a dev control only.

### 1.2 Keyboard and focus

- **Focus ring.** `site.css:48` gives one global ring: a 2 px cobalt outline. It is fine on glaze (7.8:1). It will be invisible on cobalt or ink surfaces (cobalt on ink is only about 2.1:1), for example anything focusable on the dark "says" band on `pubclub.html`. *(verify)* Add a second ring colour, such as `box-shadow: 0 0 0 4px var(--glaze)`, or switch to `outline-color: currentColor` on dark panels.
- **Landing arches lose the outline.** `home.css:13` and `:16` set `outline: none` on `.bay` and `.bay .arch`. The replacement indicator is `home.css:17`, which switches the 14 px frame from cobalt to ink. That is a roughly 2.1:1 change on a thin strip, plus a 6 px panel nudge. It does not meet the 3:1 focus-appearance bar and is easy to miss. Keep a real outline: `outline: 3px solid var(--cobalt); outline-offset: 4px` on `.bay:focus-visible .arch` and on the door.
- **Wrong roles on links.** `index.html:39` and `:52`: `<a class="bay" role="listitem">` replaces the link role with `listitem`. Screen readers will not announce these as links, although they stay focusable. The same happens at `assets/js/writing.js:28`, where all 51 archive stars are `<a role="listitem">`. Put `role="list"` on a `<ul>` and wrap each link in an `<li>`, or drop the roles. `index.html:38` also has `role="list"` on a `div`.
- **The door** (`index.html:66`) is `div role="button" tabindex="0"` and handles Enter and Space (`home.js:16`), which is correct. But `aria-live="polite"` on `#knock` (`index.html:73`) sits inside a `role="button"`, whose children are presentational. The knock reply may not be announced *(verify)*. Move `#knock` outside the button and keep the live region there. Also, `.knock` is `display: none` on phones until it is first used (`home.css:152`), which is fine.
- **Tab order on the landing page** follows the DOM and is sensible: skip link, mark, nav, chip, Magi, Pub Club, door, and so on. Two issues:
  - On phones the arcade and `.now-list` (`index.html:81-85`) both link to Magi and Pub Club, so that is four stops for two destinations, and the list is read twice. Hide one from AT on phones: `aria-hidden` plus `tabindex=-1` on the three narrow arches would do it, but they would stop being operable by touch. The better option is to keep the arches and make `.now-list` a visually hidden or `aria-hidden` caption. Alternatively, merge it into the arches.
  - On `writing.html` the 51 stars come first (`writing.html:39`). A keyboard user presses Tab 51 times before reaching the room filter and the list. Use a roving tabindex (one stop, arrow keys inside), or take the strip out of the tab order and expose the same 15 picks through the list that already exists. Also, activating a pick star scrolls the list but leaves focus on the star (`writing.js:34-43`). Move focus to the target `<li>`'s link.
- **Magi tabs** (`magi.html:78-82`, `assets/js/magi.js:14-22`). The markup is `role="tablist"` / `role="tab"`, but there is no `role="tabpanel"`, no `aria-controls`, no roving `tabindex`, and no arrow-key handling. That is a half-implemented ARIA pattern, which is worse than plain buttons. Either implement the full pattern, or use three `aria-pressed` buttons like the Nowruz chip. There is also **no keyboard or touch way to trace a field**: the linked highlight uses only `pointerenter` and `pointerleave` (`magi.js:28-29`). The `h2` says "hover a field to trace it", so make the fields focusable (or add `focus` and `blur` handlers) and say "hover or focus". "Read it" does give a non-hover route, so this is Medium severity.
- **"Read it" progress** (`magi.js:38-41`): `#recState` changes from "ready" to "reading…" to "sent to LIS ✓", but it is not a live region. Add `aria-live="polite"` and `role="status"`.
- **Pub Club.**
  - Citation chips `.cite` (`pubclub.js:45-51`) show the tile highlight on focus and pointer. The meaning (which paper) exists only visually. The 18-tile wall is `div`s with `title` (`pubclub.js:39`). Give the wall a text list equivalent or `aria-hidden` it, and say so in the legend.
  - Study design is colour-coded (`pubclub.js:28-30`), and the legend is colour-only plus text counts. Each tile also has its own medallion pattern, so it is partly redundant. That is acceptable.
  - The typed question has no live announcement and restarts on each chip, which is fine. The sort button changes its label *and* sets `aria-pressed` (`pubclub.js:61-62`), so it reads as "Back to as found, pressed". Pick one.
- **404.** The tile gap is `<g tabindex="0" role="button">` with Enter and Space handled (`404.html:116`, `:127`), which is good. The hint at `404.html:76` is `aria-live`, also good.
- **Footer loom and bands.** These are pointer-only toys. They are `aria-hidden`, and `title` text is not available to touch or keyboard. The `.seed` re-roll button (`index.html:113`) is keyboard operable.
- **Names hidden on phones.** `site.css:151` sets `.nz-chip .lbl { display: none }`. `display: none` removes the text from the accessibility tree, so on phones the chip's accessible name is only the Persian-digit count ("۹۲"). The "Nowruz in … days" text is gone, and `title` is only a description. Add `aria-label="Nowruz mode, N days to go"` (updated from `site.js:117`). The same applies to `.seed .lbl` (`site.css:156`), where the name becomes "№ ۱۰۰۵". Use a visually-hidden class instead of `display: none`.
- **Skip link:** present on every page (`index.html:21`, `site.css:46-47`) and it works.

### 1.3 Reduced motion

Mostly handled well. `site.css:138-142` zeroes animation and transition durations, restores `.rv`, and sets smooth-scroll to auto. JS honours `R4.reduce` for the arch "breathe" (`site.js:45`), the loom (`site.js:81`), the typing (`pubclub.js:12`), the sort FLIP (`pubclub.js:64`), the door rattle (`home.js:12`), "Read it" (`magi.js:37`) and the reveal (`site.js:171`). Gaps:

- `site.css:140` uses `animation-duration: .001ms` but does not clear `animation-iteration-count`. The infinite `pulse` on the "Building" dot (`home.css:21`) therefore keeps cycling at a near-zero period. Add `animation-iteration-count: 1 !important` or `animation: none` for the infinite ones.
- `R4.reduce` is a getter, but the code never listens for `change` (`site.js:7`, `:14`). Switching the OS setting mid-visit does not take effect until reload. This is minor.
- The countdown (`site.js:156`) ticks every second and the Tehran clock every 30 s (`site.js:164`). That is information, not decoration, so it is acceptable. `role="timer"` is implicitly `aria-live="off"`, which is right.
- Sound is off by default and only starts on click (`site.js:93`, `:111`). Good.
- `review.js:375` runs a `requestAnimationFrame` loop for as long as review mode is on, regardless of motion settings. It is a dev tool, so it should not ship (see section 2).
- The backdrop blur on the sticky header (`site.css:63`) is not motion, but it is expensive, see section 2.

### 1.4 Alt text

- All eight `<img>`s on the landing page are either `alt=""` on icons inside a link whose text names the item (`index.html:123-133`, correct), or `alt="Ali Moeeny"` for the portrait (`index.html:167`). Good. The portrait could say what it is: "Portrait of Ali Moeeny".
- `magi.html:131` has a full description for the fax image. Good.
- **`writing.html:48`:** `fax-better-way.jpg` has `alt=""`, but the file is a content image: a fax with the words "Read. Type. Check. Repeat. There's a better way." The Magi page describes it, so copy that alt, or confirm that the image is a pure illustration of a linked essay.
- Inline SVGs are correctly hidden or labelled: the 404 panel is `role="img"` with a label (`404.html:114`), and the other SVGs are `aria-hidden`. The `<h1>` on `essay.html` contains mixed English and Persian; check `lang` on the Persian runs *(verify)*. Persian inline text carries `lang="fa"` almost everywhere.
- Four files in `assets/img/` (`pubclub-preview.png`, `wp-keepcalm.jpg`, `wp-mediocrity.jpg`, `wp-time.jpg`, `wp-whatsaid.jpg`) are not referenced by any page, script or stylesheet. They have no alt text because they are not used. See section 2.

### 1.5 Heading structure

| Page | Outline | Problem |
|---|---|---|
| `index.html` | h1, h2 ×3 (Magi, Pub Club, inside), h2, h2, **h4** ×2 | footer jumps h2 to h4 (`index.html:188-189`) |
| `magi.html` | h1, h2, **h4** ×2 | same |
| `pubclub.html` | h1, h2 ×3, h3 ×3, **h4** ×2 | same, and h3s sit under the third h2 correctly |
| `writing.html` | h1, **h4** ×2 | **no h2 at all.** The archive strip, the rooms and the list have no headings, and list items are not headings |
| `essay.html` | h1, **h4** ×2 | essay body is paragraphs only. Fine for short pieces, but add h2s if essays have sections |
| `404.html` | h1, h4 ×2 | same footer jump |

Fixes: make footer `h4`s `h2` (visually the same, since they are styled by class), and give the Writing page an `h2` for "The archive" and "The fifteen". On the landing page the three arch `h2`s are inside links, which is fine. The `Also running, and shipped` heading (`index.html:120`) mixes a heading with a styled `<i>`, which reads as one phrase. That is acceptable.

### 1.6 `review.js` keyboard operability

`review.js` is 696 lines, 48 KB, loaded on all six pages (`index.html:201`). It is a review aid, so it need not be perfect, but **it blocks keyboard-only reviewers**:

- **Picking an element is mouse-first.** The hover outline is driven by `pointermove` (`review.js:612-615`) and the comment box opens from `click` (`:624`). A keyboard user can only comment on something by focusing it and pressing Enter, which triggers a synthetic click that the handler intercepts (`:627-628`). That does not work for non-focusable text, which is most of what reviewers will comment on. There is no keyboard way to move the highlight (arrow or Tab through elements), and the **↑ Parent** control is mouse-only in practice.
- **Single-letter shortcuts** `C`, `B`, `L` (`review.js:652-654`) are on while review mode is on, with no way to turn them off. That is a WCAG 2.1.4 issue. They are skipped while typing in a textarea or when Ctrl, Cmd or Alt is held. Add a modifier, or a "disable shortcuts" switch.
- **Focus is lost on every re-render.** `render()` rebuilds the whole shadow root with `r.innerHTML = h` (`:288`, `:301`). Toggling Comment or Browse, opening the panel, or resolving a comment drops focus to `<body>`. Refresh only the parts that changed, or restore focus after render.
- **Dialogs** (`:416`, `:518`, `:597`) have `role="dialog"` and an `aria-label`, but there is no `aria-modal`, no focus trap, and no return of focus to the trigger on close. Escape works in the comment box and the export modal (`:426-428`, `:527`).
- **Toast and undo** (`:532-538`): no `role="status"` / `aria-live`, and the undo button disappears when the toast times out, with no keyboard alternative.
- **Positives:** the toolbar has `role="toolbar"` and a label (`:292`). Toggle buttons use `aria-pressed`. Markers are real `<button>`s with a label (`:348`). Escape unwinds one level at a time (`:638-645`). ⌘/Ctrl+Enter saves.
- **Small controls on phones.** The floating button is 36 px high (`review.js:146`), and it sits over page content at 360 px wide (bottom right, visible in a 360 px screenshot of the landing page). The panel's `×` and the marker pins (26 px) are also below 44 px.
- It is designed to leave no trace when off, but the button and a script that adds roughly 15 KB (gzipped) are still on the page. See section 2.

---

## 2. Performance

All numbers are bytes actually fetched from disk at 390 px after scrolling the page once, so lazy images are included. Font files are loaded per `unicode-range`. **Text assets compress well under GitHub Pages (gzip), images and WOFF2 do not.**

### 2.1 Page weight

| Page | Fonts | Images | JS | CSS + HTML | **Total** | Requests |
|---|---|---|---|---|---|---|
| `index.html` | 335 KB | **816 KB** | 71 KB | 53 KB | **1.27 MB** | 23 |
| `magi.html` | 366 KB | 84 KB | 72 KB | 53 KB | 0.58 MB | 17 |
| `pubclub.html` | 498 KB | 0 | 74 KB | 52 KB | 0.62 MB | 17 |
| `writing.html` | 366 KB | 84 KB | 94 KB | 40 KB | 0.58 MB | 18 |
| `essay.html` | 445 KB | 0 | 94 KB | 41 KB | 0.58 MB | 16 |
| `404.html` | 366 KB | 0 | 70 KB | 31 KB | 0.47 MB | 14 |

The landing page is twice as heavy as the others, and nearly all of that is five PNGs shown as 52 to 64 px tiles. There are no render-blocking third-party requests, and the proposal opens offline.

### 2.2 Largest assets

| Asset | Size | Shown as | Note |
|---|---|---|---|
| `assets/img/obsidian-grid.png` | **450 KB** | 52-64 px | 512×512 RGBA. A 128 px WebP would be about 6-10 KB. 98% saving. |
| `assets/img/app-iseeyou.png` | **173 KB** | 52 px | 256×256. Resize to 128 px and use WebP or a quantised PNG, about 10 KB. |
| `assets/fonts/Newsreader-30.woff2` | 132 KB | essay and Pub Club body | variable italic or roman. Needed only on essay, Pub Club and quote blocks. |
| `assets/fonts/BricolageGrotesque-15.woff2` | 132 KB | every page | the display face with the width axis. The biggest font and unavoidable, but it can be subset to Latin only (see below). |
| `assets/img/app-dismat.png` | 50 KB | 52 px | same treatment |
| `review.js` | 48 KB (15 gz) | every page | a dev tool |
| `assets/fonts/Lalezar-20.woff2` | 52 KB | every page | for a handful of Persian words |
| `assets/fonts/Vazirmatn-11, -13` | 46 + 35 KB | most pages | Persian body text and digits (`fa()` output) |
| `assets/img/fax-better-way.jpg` | 84 KB | 350 px wide | 1375 px source, displayed at about 350 px on phones and about 600 px on desktop. A 900 px WebP would be about 30 KB. |
| `assets/img/ali.jpg` | 45 KB | 190-280 px | 800 px source. A 560 px WebP would be about 18 KB. |
| `assets/js/content.js` | 19 KB (7.6 gz) | writing and essay | the archive and essay text. Fine. |

In total the fonts directory is **984 KB** across 21 files. Only 7 to 9 files load per page, but each page pulls 335 to 500 KB of fonts. That is more than every other asset on the non-landing pages combined.

**Unreferenced files.** `pubclub-preview.png` (59 KB) and `wp-keepcalm.jpg`, `wp-mediocrity.jpg`, `wp-time.jpg`, `wp-whatsaid.jpg` (115 KB together) are not used anywhere. Delete them or they will ship.

**Recordings and screenshots.** The proposal folder also holds `rec/` (about 22 MB of `.gif` and `.mp4`) and `shots/` (about 8 MB). These are review material and must not be deployed with the site. The GIFs are 2-3× the size of the matching MP4s, so use MP4 only.

### 2.3 Animation and runtime cost

Measured at a 4× CPU slowdown, which approximates a mid-range phone:

- **Girih generation at load.** `Girih.panel` builds SVG strings (`site.js:41`, `:67`, `:73`) for every arch frame, band strip and the footer loom. On the landing page that is about **430 KB of SVG markup and about 2,900 DOM nodes** (the page is only 14 KB of HTML). `R4.setSeed` takes about 115 ms at 4× (about 30 ms on a desktop), and there is one **400 ms long task** on load at 4× (`first-contentful-paint` at 228-584 ms in the test, so painting is not blocked for long). The footer loom alone is 130 KB of markup, 710 nodes. Lazy-draw the loom and the band when they are near the viewport (the `IntersectionObserver` is already there), and skip the three frames' hover re-render when not needed.
- **Hover "breathe"** (`site.js:44-53`) re-runs `innerHTML` for the whole arch frame on every frame for 1.1 s (about 200-350 nodes each time). It held 60 fps in the headless test at 4× slowdown, but it churns DOM and is easy to trip with the pointer moving across three arches. The loom does the same on `pointermove`, throttled to one per frame (`site.js:80-85`). A cheaper approach is to draw once and rotate the SVG group with a CSS transform, but that changes the pattern, so it is a design call.
- **`clip-path: url(#arch)`** (`site.css:87`, `:90`) on large, transforming panels is software-painted in most browsers. It is used on the arches while `.panel` also transitions `transform` (`home.css:15`) and `.bay` has a 1.2 s entrance animation (`home.css:211`). The cost is fine on desktop. Check on a low-end Android *(verify)*.
- **`backdrop-filter: blur(10px)`** on the sticky header (`site.css:63`) forces a repaint of whatever scrolls under it on every frame. It is the single most likely scroll-jank source on phones. Use an opaque `--glaze` at 96% and drop the blur.
- **CLS** is about 0 on the landing page at 390 px (0.0014). No layout-shift problems from lazy images (the size comes from CSS).
- **Infinite animation** is limited to the pulse dot (`home.css:21`), which is cheap. The 1-second countdown timer is also cheap.
- **`.js .rv` and the intro** set `opacity: 0` first (`site.css:135`, `home.css:209-211`). If JS fails, the `js` class is never added, so content stays visible. Good progressive enhancement. But `writing.html` and `essay.html` render their lists from JS (`writing.js:50`, `essay.js`), so those pages are blank without it. This is acceptable for a proposal, but note it for the live site (an SEO risk for the essays).

### 2.4 What to cut or lazy-load

1. **Re-encode the five landing icons** (`obsidian-grid`, `app-iseeyou`, `app-dismat`, `stringbean`, `app-journalclub`) to 128 px WebP. That saves about **720 KB** on the landing page (from 1.27 MB to about 0.55 MB). They already use `loading="lazy"`, but `obsidian-grid.png` is the first item below the fold on phones. Add `width` and `height` attributes.
2. **Do not ship `review.js`** to production, or load it only when `?review` is present (inject it from a 5-line loader). Saves 48 KB (15 gz) and a floating button, a `requestAnimationFrame` loop, and global listeners on every page.
3. **Fonts.** Subset Bricolage Grotesque to the needed axes and Latin. Load Newsreader only on `essay`, `pubclub` and any page with `.quote` (the CSS already scopes it, but the `@font-face` is always declared, so it loads only where used; check that `magi.html` does not pull it by accident, it does not). Preload only `BricolageGrotesque` and `Lalezar` (`<link rel=preload as=font crossorigin>`), which are used above the fold on every page. The two Vazirmatn files could be merged into one Arabic-range subset.
4. **Draw the footer loom and the band strip lazily** (see 2.3), about 130 KB of markup and 700 nodes saved from first paint.
5. **Drop the unused assets** (5 files, about 175 KB) and the recordings from any deployed folder.
6. Replace `fax-better-way.jpg` (1375 px) with a 900 px WebP, and give both uses the same alt text.

---

## 3. Mobile (360 and 390 px)

**Overflow: none.** `scrollWidth` equals the viewport at 360 and 390 on all seven pages, and no element extends past the viewport. The phone layouts are properly redesigned (three narrow arches, a list under them, a stacked hero) and read well in the 360 px captures. Remaining items:

### 3.1 Tap targets

Pointer targets below 44 px. WCAG 2.2 AA (2.5.8) requires 24×24 px or enough spacing. 44 px is the usual mobile guideline. Sizes are at 390 px.

| Where | Element | Size | Against 24 px AA |
|---|---|---|---|
| all pages, header (`site.css:66`, `:69`) | `.mark` link | 156×20 | fail on height, but it is the only link on its line |
| all pages, header | nav links "Work", "Writing" | 35-51×25 | borderline pass, 16 px apart |
| all pages, header (`site.css:151`) | Nowruz chip | 51×32 | passes 24, fails 44 |
| `writing.html` archive (`writing.css:114`, `writing.js:28`) | 51 star links | **17×17**, 21 px pitch | **fail** |
| `pubclub.html` (`project.css:140`) | citation buttons `.cite` | **21×21**, 1 px margin | **fail** (24 px circle spacing not met) |
| `index.html:171` and footers | text links in the about row, footer | 45-173×19-27, with 6 px or 10 px gaps | borderline: height 19 plus a 6 px gap is under 24 |
| footers (`site.css:117`, `:118`) | Sound switch, "Print", "Review mode" | 102×22, 43×22, 88×19 | **fail** on height |
| bands (`site.css:97`) | `.seed` button | 89×32 | passes |
| `magi.html` | "The fax" and "The record" tabs, "Read it" | 82-105×33-35 | passes 24, fails 44 |
| `pubclub.html` | "Sort by study design" | 159×30 | passes |
| `essay.html` | Copy link, Print, Aa | 49-94×33 | passes |
| `pubclub.html` | "Ask ↗" | 68×36 | passes |

Overall, 15-21 targets per page are under 44 px, 63 on `writing.html` (the stars), and the footer controls are the weakest. The biggest group to fix is the **archive star strip at 17 px**: a 3-row grid of 17 columns (`writing.css:114`) leaves each star about 17 px wide. Either make it 9-10 columns (about 32 px stars, six rows), or make the strip decorative and move the selection into the list.

### 3.2 Layout notes

- **Text under 12 px.** About 20-30 text nodes per page are under 12 px. They include the 9 px state labels in the narrow arches (`home.css:149`), the 10-11 px mono labels (`site.css:97`, `:114`, `home.css:56`, `:89`), the 10 px fax labels (`project.css:59`) and the 10 px `.src` counters. Combined with the contrast failures in 1.1 (12 px kickers at 3.3 and 3.7:1), these are the least readable things on a phone. Set 11 px as the floor and 12 px for anything on a coloured panel.
- **Landing arcade** (`home.css:145`): three arches at 236 px high with 27 px names. "PUB CLUB" breaks onto two lines and fits at 360 px. The `.state` label (9 px) is the weak point.
- **Pub Club** (`project.css:206`): `.chips` are `display: none` on phones, so there is no way to change the example question on a phone, while the lead sentence still implies the box is interactive. This is a content choice, but say so, or show the chips in a horizontal scroll row.
- **Fixed `height: 520px` poster** (`home.css:95`) becomes 400 px on phones (`:177`), which is fine. `html { scroll-padding-top: 88px }` (`site.css:27`) is 32 px more than the 56 px phone header, which leaves a gap under anchored sections. Use 72 px on phones.
- **Print layout** exists and hides the arcade. Not part of this audit.
- **The review button** overlaps content at the bottom right at 360 px and the review bar goes edge to edge at under 640 px (`review.js:246`). Only matters in review mode.
- The header holds mark, three links and the chip in 360 px with no overflow (`site.css:147-151`), and the "About" link is dropped on phones (`site.css:150`). Check this is intended: it is the only way to reach About except scrolling. The page is short enough that this is acceptable.

---

## 4. Ranked fixes (feeds the revision task after the direction is chosen, website#78)

| # | Fix | Where | Effort |
|---|---|---|---|
| 1 | **Re-encode the landing page icons** to 128 px WebP and add `width` and `height`. Saves about 720 KB (the landing page falls from 1.27 MB to about 0.55 MB). Also shrink `fax-better-way.jpg` and `ali.jpg`, and delete the 5 unused images. | `assets/img/*`, `index.html:123-133`, `:167` | S |
| 2 | **Fix link roles**: remove `role="listitem"` from `<a>` (use `ul` and `li`). Give the footer `h4`s real `h2`s. Give `writing.html` an `h2` for each section. | `index.html:38-39,52,188-189`, `writing.js:28`, all footers, `writing.html:38` | S |
| 3 | **Contrast pass**: darken leaf text and the pressed chip, make the poster and Pub Club kickers fully opaque, darken `#888`, and give the quiet star strip 3:1. Stop using turq, saffron and white as text colours on glaze. | `site.css:80-82`, `home.css:98`, `project.css:59`, `:112`, `writing.css:17` | S |
| 4 | **Real focus indicators on the arches** (restore an outline, 3:1 or better). Add a second ring colour for dark and cobalt surfaces. | `home.css:13-17`, `site.css:48` | S |
| 5 | **Accessible names on phones**: replace `display: none` with a visually-hidden class for `.nz-chip .lbl` and `.seed .lbl`, or add `aria-label`s. Make the Magi tabs a full tab pattern, or plain `aria-pressed` buttons. Make the field trace work on focus. Add live regions to `#recState`. | `site.css:151,156`, `magi.html:78-83`, `magi.js:14-29,38-41` | S-M |
| 6 | **Touch targets**: raise footer links and toggles to at least 24 px high (ideally 44 px with padding), enlarge `.cite` to 28-32 px, add padding to nav links, and rework the 17 px star strip (fewer columns, or decorative plus a roving tabindex). Fix the 51-stop tab sequence and the focus after a pick. | `site.css:117-118`, `project.css:140`, `writing.css:16,114`, `writing.js:28,34-43` | M |
| 7 | **Keep `review.js` out of production** (load it only with `?review`, and put it behind a loader). Fix its keyboard story before the next review round: a keyboard way to pick and widen the anchor, focus preserved across `render()`, a shortcut off switch, `aria-modal` and focus return, a live toast. | `index.html:201` (and 5 more pages), `review.js:279-301,375,416-428,532,648-655` | M |
| 8 | **Cut runtime SVG cost**: draw the footer loom and the band lazily, and avoid re-running `innerHTML` for the frames on hover (or throttle it). Replace the header `backdrop-filter` with an opaque tint. | `site.js:63-75,44-53`, `site.css:63` | M |
| 9 | **Fonts**: preload the two always-needed faces, subset Bricolage and Newsreader, merge the Vazirmatn subsets. Aim for under 250 KB of fonts on content pages (now 335-500 KB). | `assets/fonts/*`, `fonts.css`, page `<head>`s | M |
| 10 | **Reduced-motion and phone text polish**: stop infinite animations from looping under reduced motion (`animation-iteration-count: 1`), respond to the OS setting changing, set a floor of 11 px for small labels (9 px on the arches), and decide what to do about the hidden example chips on phones. | `site.css:138-142`, `home.css:21,149`, `project.css:206`, `site.js:7` | S |

Effort key: **S** is under about 2 hours, **M** is half a day to a day, **L** is more than a day. None of the fixes is L, because the structure of the proposal is sound: they are mostly markup, sizing and asset work. The one design-dependent item is the star strip in #6. It may be dropped or reworked if Ali does not choose the Kashi direction.
