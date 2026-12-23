# Website round 8 · round 7 exactly + only Ali's #116 feedback

Round 8 is round 7 (which restored round 5's Kashi × Girih richness) plus only the changes Ali asked
for in #116. The full item-by-item mapping, the frame-shape options and the copy options are in
**[CHANGES.md](CHANGES.md)**; the before/after screenshots are in `shots/r8/` and PR #119.

One concept: **Kashi Arcade's surface driven by the Girih Engine.** Geometric frames, haft-rangi tile,
poster type and Nowruz mode from Kashi; a live per-visit pattern, cursor and scroll interaction, the
archive-as-pattern and the fax → data story from Girih.

Static files, no build step. Open from disk or any static server.

## Pages

| Page | File | Try |
|---|---|---|
| Landing | `index.html` | move/click over the hero, hover each tile, pick a frame shape, knock on *inside*'s door, scroll |
| Magi | `magi.html` | scroll through the fax → data story |
| Pub Club | `pubclub.html` | hover the citation chips, sort the wall |
| Writing index | `writing.html` | hover the pattern, filter by room, click a glazed star |
| Essay | `essay.html` | the rosette fills as you read; A+ for larger text |
| About | `about.html` | the headshot slot; the `[Ali writes]` slots for About text and bios |
| Frame shapes | `arches.html` | all five frames on dark and light grounds; click one to use it |
| 404 | `404.html` | click the gap |

## URL switches

- `?review` review mode (stays on across pages until Exit)
- `?nowruz=1` / `?nowruz=0` force Nowruz mode on or off (otherwise: your toggle, or automatic during
  the 13 days after Sal-e Tahvil)
- `?seed=1406` pin the pattern (the № in the header; ↻ makes a new one)
- `?shape=octagon|rounded|medallion|stepped|pointed` pick the arcade frame (#21/#9). Also switchable
  from the toggle on the landing and the cards on `arches.html`; the choice persists per session.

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
box with the label and ghost lines at the target length). The hero title, slogan and ticker are also
Ali's to write: round 8 marks them `[Hero title: Ali to write]`, `[Slogan: Ali to write]` and
`[Ticker copy: Ali to write]` (styling kept), with three options for each in PR #119. Replace a slot
with plain text when ready.

## Headshot

Drop the new photo at `assets/img/ali-2026.jpg` (5:7). See `assets/img/PHOTO.md`.

## Files

```
index.html magi.html pubclub.html writing.html essay.html about.html arches.html 404.html
assets/css/r5.css              tokens, chrome, frames, headshot slot, Nowruz, print
assets/css/<page>.css          one per page
assets/js/girih.js             the pattern engine (line mode + Kashi tile mode)
assets/js/site.js              header/footer patterns, № ↻, Nowruz + countdown, dates, cursor
assets/js/arch.js              the geometric frame system (?shape=, per-layer clip-path)
assets/js/archive.js           generated post list (tools/build-archive.py)
assets/js/archive-pattern.js   the archive drawn as one girih
assets/js/review.js            review mode (standalone)
assets/js/<page>.js            page behaviour
tools/                         archive builder, static checks, engine preview, Playwright scripts
shots/ shots/r8/               screenshots; shots/r8 = round 8 before/after
```

## Tools

```sh
python3 proposals/2026-12-r8/tools/build-archive.py   # regenerate assets/js/archive.js
python3 proposals/2026-12-r8/tools/check-pages.py     # links, ids, review.js on every page
python3 proposals/2026-12-r8/tools/jscheck.py         # offline JS bracket/lexer sanity check
python3 proposals/2026-12-r8/tools/emoji-scan.py      # fail if any colour emoji remains (#20)
python3 proposals/2026-12-r8/tools/girih-preview.py shots/engine-contact-sheet.png

# need Node + Playwright (sandbox: /opt/overseer/playwright):
node proposals/2026-12-r8/tools/test-review.mjs       # review mode on all pages
node proposals/2026-12-r8/tools/shoot-r8.cjs          # → shots/r8/ (round 8 before/after)
node proposals/2026-12-r8/tools/verify-r8.cjs         # header unit, nav star, placeholders, caption AA
node proposals/2026-12-r8/tools/shoot.mjs             # → shots/ (live + still contact sheets)
node proposals/2026-12-r8/tools/record.mjs            # → rec/ (mp4/gif if ffmpeg is installed)
```
