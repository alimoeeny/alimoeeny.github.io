# Round 4: Kashi Arcade, with a little Girih

One concept: **Kashi Arcade** (arches, tilework palette, Lalezar poster lettering, Nowruz mode), with a little of the **Girih Engine** (a per-visit generative pattern, used only as texture, a divider and one interaction). Everything is calmer than round 3: more whitespace, hairlines instead of slabs, and one hero moment per screen. See [CHANGES.md](CHANGES.md) for what changed and why.

**Open it:** double-click `index.html`. Everything works offline from disk, with no server, no build step and no network: fonts and images are vendored, and there are no third-party scripts.

| Page | File | The one moment on its first screen |
|---|---|---|
| Landing | `index.html` | The arcade: Magi, Pub Club, *inside* (the door knocks back) |
| Magi | `magi.html` | The arch holding the fax. Further down: fax in, data out (hover to trace a field, or press **Read it**) |
| Pub Club | `pubclub.html` | One wide arch and one question. Further down: citations that find their papers in a wall of 18 sources |
| Writing | `writing.html` | The archive as 51 stars, with the 15 picks glazed. Rooms filter (`?room=ideas`) |
| Essay | `essay.html` | *Artificial Agents, Health, Life and Everything* (2017). `?id=cruelty`, `whatsaid`, `tracks`, `brain`, `delete`, `duality` or `mediocrity` opens the others |
| 404 | `404.html` | A tile panel with one star missing. Click the gap |

Things worth trying:
- `?nowruz=1` (or the green chip in the header): spring palette, sabzeh, and the countdown to the second of Sal-e Tahvil. The mode turns itself on during the 13 days of Nowruz.
- `?seed=1005`: a specific girih. Without it every visit draws its own; the ↻ by the № draws another.
- Footer: **Sound** (off by default; tile tink, door knock, Nowruz chime), **Print** (there is a print layout), **Review mode**.
- Move across the footer pattern and the stars turn.
- Turn on *reduce motion* in your OS. Every state still changes; nothing animates.
- Resize to a phone. The phone layouts were designed separately, not squeezed.

## Review mode (`review.js`)

Leave comments on individual elements, then send them all to the worker as one GitHub issue.

1. **Turn it on** with `?review` on any page, or the small round button at the bottom right. It stays on as you move between pages (until **Exit**, or `?review=0`).
2. **Hover** to outline an element (its tag, class and size are shown). **Click** to pin a numbered marker and open a comment box. **⌘/Ctrl+Enter** saves; **↑ Parent** widens the anchor to the enclosing element.
3. **Browse** mode (or **Alt-click**) uses the page normally while the markers stay pinned. Shortcuts: `C` comment, `B` browse, `L` list, `Esc` closes.
4. The **Comments** panel lists every comment on every page: **Locate**, **Edit**, **Resolve/Reopen**, **Delete** (with undo). Each comment also shows the viewport it was written at (desktop 1440×900, mobile 390×844…) and warns if its element changed, moved or is hidden at the current width.
5. **Send N open comments to GitHub** opens `github.com/alimoeeny/alimoeeny.github.io/issues/new` pre-filled with a title, the labels `feedback` and `project:website`, and a Markdown body. You still press Submit. No token is involved.
   - Each comment carries its **page**, a **stable selector**, the **quoted element text** and the viewport.
   - If the link would be too long for GitHub (over ~7.6 KB), the Markdown is **copied to the clipboard** and also shown in a box, and the issue opens with a one-line body to paste over.
   - **Copy as Markdown**, **Export** and **Import** (JSON) move comments between browsers.

How it anchors: the selector is the element's id (or `data-review-id`) if it has one, otherwise a path of tag + meaningful classes + `:nth-of-type` from the nearest ancestor with an id. State classes (`on`, `lit`, `is-*`…) are skipped. A text snapshot (block-aware `textContent`, so CSS `text-transform` can't break it) is saved too. On reload the selector is tried first, then the text. Comments live in `localStorage`, keyed by repo; the page key is the path from `proposals/` plus any query that changes the content (`?id=` yes, `?seed=` no).

**When it's off, it doesn't touch the design.** Its UI lives in a shadow root attached to `<html>` (not `<body>`) and adds no global CSS. When off, the only thing it renders is the button, and `data-button="off"` hides even that. It also hides itself when printing.

**On any page:** a single dependency-free file. Drop it in with:

```html
<script src="review.js" defer
        data-repo="owner/name"
        data-labels="feedback,project:website"
        data-title="Website review"
        data-ignore-params="seed,nowruz"></script>
```

`window.review` exposes `on()`, `off()`, `comments()`, `markdown()`, `selectorFor(el)` and `snapshot(el)`. `tools/test-review.mjs` checks pinning, persistence, selectors, editing, resolving, the issue URL, the too-long fallback, the unchanged layout when off, and a plain third-party page.

## Files

```
index.html magi.html pubclub.html writing.html essay.html 404.html
review.js                 review mode (standalone, ~48 KB, ~15 KB gzipped)
assets/css/site.css       tokens, type, header, arches, girih band, footer, Nowruz, motion, print
assets/css/{home,project,writing}.css
assets/js/site.js         per-visit girih, Nowruz + countdown, Persian date, Tehran time, sound, reveals
assets/js/girih.js        the girih generator from round 3 (+ nextNowruz)
assets/js/content.js      shared copy from round 3 (bio fixed), plus the live post URLs
assets/js/{home,magi,pubclub,writing,essay}.js
assets/fonts/             Bricolage Grotesque, Instrument Serif, Newsreader, Lalezar, Vazirmatn, JetBrains Mono (OFL)
shots/  rec/              screenshots (1440 / 390) and recordings (MP4 + GIF)
tools/                    shoot.mjs, record.mjs, test-review.mjs (Playwright)
```

Regenerate the media and run the test from the repo root:

```
npm i --no-save playwright ffmpeg-static && (cd node_modules/ffmpeg-static && node install.js) && npx playwright install chromium
node proposals/2026-12-r4/tools/test-review.mjs
node proposals/2026-12-r4/tools/shoot.mjs
node proposals/2026-12-r4/tools/record.mjs
```

This is a prototype, not a migration and not a tech decision. Nothing outside `proposals/2026-12-r4/` changed, except the worker's status note in `.overseer/`.
