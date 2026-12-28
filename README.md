# ali.moeeny.com

The site is a single "coming soon" page: **Ali Moeeny, MD PhD** — **Coming soon**.

## What is here

- `site/` — everything that ships: plain HTML, CSS and JavaScript, no framework
  and no dependencies. `index.html` is the page; `404.html` is the same page, so
  every old address shows it too. Fonts are self-hosted in `site/fonts/`
  (Lalezar + Bricolage Grotesque, SIL OFL). The geometric pattern engine is
  `site/js/pattern.js`; prior art and licences are in `site/CREDITS.md`.
- `public/CNAME` — the custom domain, copied into the build unchanged.
- `tests/` — the build script, a preview server and the acceptance tests.
- `content-source/` — the original posts, drafts, images and old page data,
  kept for bringing the content back. Nothing in it ships; see its README.
- `proposals/` — the design rounds and content drafts. Not shipped.
- The old Astro and Jekyll source was removed (issue #131). It is all in Git
  history; the last commit that still has it is `47e2a59`.

## Preview

```sh
npm ci
npm run build     # empties dist/, copies site/ into it, adds public/CNAME
npm run preview   # serves dist/ at http://localhost:4173/
```

`npm test` runs the acceptance tests (needs the sandbox Playwright/Chromium):
exact visible text, no foreign requests, no emoji, CNAME present, four widths
without sideways scroll, contrast over the pattern, reduced motion, no-JS
fallback, the nested 404, and a 20-seed check that no six-pointed stars appear.
Screenshots land in `tests/shots/`.

## How it goes live

The deploy workflow (`.github/`, unchanged) runs `npm ci && npm run build` and
publishes `dist/`. Merging into `develop` publishes nothing; only Ali moves
`develop` to `master`, which deploys to ali.moeeny.com.
