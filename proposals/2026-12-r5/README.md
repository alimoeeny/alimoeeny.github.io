# Website round 5 · Kashi × Girih, full strength

One concept: **Kashi Arcade's surface driven by the Girih Engine.** Arches, haft-rangi tile, poster
type and Nowruz mode from Kashi; a live per-visit pattern, cursor and scroll interaction, the
archive-as-pattern and the fax → data story from Girih. The mapping is in **[CHANGES.md](CHANGES.md)**.

Static files, no build step. Open from disk or any static server.

## Pages

| Page | File | Try |
|---|---|---|
| Landing | `index.html` | move/click over the hero, hover each arch, knock on *inside*'s door, scroll |
| Magi | `magi.html` | scroll through the fax → data story |
| Pub Club | `pubclub.html` | hover the citation chips, sort the wall |
| Writing index | `writing.html` | hover the pattern, filter by room, click a glazed star |
| Essay | `essay.html` | the rosette fills as you read; A+ for larger text |
| About | `about.html` | the headshot slot; the `[Ali writes]` slots for About text and bios |
| 404 | `404.html` | click the gap |

## URL switches

- `?review` review mode (stays on across pages until Exit)
- `?nowruz=1` / `?nowruz=0` force Nowruz mode on or off (otherwise: your toggle, or automatic during
  the 13 days after Sal-e Tahvil)
- `?seed=1406` pin the pattern (the № in the header; ↻ makes a new one)

## Review mode

1. Add `?review` to any page (or press the round button, bottom right).
2. Hover: elements outline. Click: pin a numbered comment (⌘/Ctrl+Enter saves, **↑ Parent** widens
   to the enclosing element). **Browse** (or Alt-click) uses the page normally.
3. **☰** lists every comment on every page: Locate / Go to page, Edit, Resolve, Delete (Undo).
4. **Send** opens one pre-filled GitHub issue (labels `feedback`, `project:website`) with each open
   comment's page, element, quoted text and viewport. Nothing is sent until you press Submit on
   GitHub. If it is too long for a link, the Markdown is copied for you to paste.

Comments are saved in this browser (`localStorage`). Export/Import moves them between browsers.

## Ali's own words

Bio and About text are Ali's to write. Each spot is a marked slot (`.ali-writes`, dashed saffron
box with the label and ghost lines at the target length): landing hero (short bio, ~40 words),
landing About strip (teaser, ~15 words), About page (~250 words), bios (~40 and ~150 words).
Replace the block with plain `<p>` text.

## Headshot

Drop the new photo at `assets/img/ali-2026.jpg` (5:7). See `assets/img/PHOTO.md`.

## Files

```
index.html magi.html pubclub.html writing.html essay.html about.html 404.html
assets/css/r5.css              tokens, chrome, arches, headshot slot, Nowruz, print
assets/css/<page>.css          one per page
assets/js/girih.js             the pattern engine (line mode + Kashi tile mode)
assets/js/site.js              header/footer patterns, № ↻, Nowruz + countdown, dates, cursor
assets/js/archive.js           generated post list (tools/build-archive.py)
assets/js/archive-pattern.js   the archive drawn as one girih
assets/js/review.js            review mode (standalone)
assets/js/<page>.js            page behaviour
tools/                         archive builder, static checks, engine preview, Playwright scripts
shots/ rec/                    screenshots and recordings
```

## Tools

```sh
python3 proposals/2026-12-r5/tools/build-archive.py   # regenerate assets/js/archive.js
python3 proposals/2026-12-r5/tools/check-pages.py     # links, ids, review.js on every page
python3 proposals/2026-12-r5/tools/jscheck.py         # offline JS bracket/lexer sanity check
python3 proposals/2026-12-r5/tools/girih-preview.py shots/engine-contact-sheet.png

# need Node + Playwright (npm i -D playwright && npx playwright install chromium):
node proposals/2026-12-r5/tools/test-review.mjs       # review mode on all 7 pages
node proposals/2026-12-r5/tools/shoot.mjs             # → shots/
node proposals/2026-12-r5/tools/record.mjs            # → rec/ (mp4/gif if ffmpeg is installed)
```
