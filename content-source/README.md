# content-source

Original content from the old Jekyll and Astro sites, kept so it can be brought
back onto the new site one piece at a time (plan #126). **Nothing in this folder
is published.** The build (`tests/build.mjs`) copies only `site/` plus
`public/CNAME` into `dist/`; this folder is never read by it.

The old site source itself was removed in issue #131. It is all in Git history;
the last commit that still has it is `47e2a59`.

## What each folder is

Paths mirror where the files lived before the move.

- `_posts/` — the Jekyll posts (Markdown, in `_posts/posts/`), the original
  essays from the old blog.
- `_drafts/` — Jekyll drafts and theme sample posts, never published.
- `images/` — images from the old Jekyll site root: app icons, bio photos,
  theme sample images, post images.
- `Wallpapers/` — the wallpaper images a few posts link to, plus the old
  `index.html` listing page.
- `Books_I_read/` — the old "books I read" page (`index.html`).
- `public/images/` — images the Astro site served from `/images/`: the quote
  graphics and Life Snaps used by the old photos page and home page, and
  `theresabtterway.jpg` used by the HappyPathology post.
- `src/pages/posts/` — the four Astro-era posts (Markdown), originals for the
  Writing step.
- `src/data/` — data files from the Astro site: `posts.js` (post metadata),
  `photos.js` (the photos page collection), `letterboxd.js` (movies page feed
  logic).
- `src/lib/` — `inside-game.ts`, the Three.js globe prototype for the old
  inside page.

## Notes

- These files are kept exactly as they were; links inside them (for example
  `/images/...` or `/Wallpapers/...`) point at old site addresses and are not
  rewritten here.
- Later steps copy what they need from here into `site/`, with Ali's approval
  per piece. Nothing here ships until then.