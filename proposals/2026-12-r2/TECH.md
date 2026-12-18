# Fresh-start tech (round 2, 2026-12)

Ali's brief: drop Astro and Jekyll and rebuild from scratch in a fresh repo layout. This document compares three ways to build a static site on GitHub Pages and recommends one. Ali decides. **Nothing has been migrated.** No `.github/`, `CNAME` or deploy config was changed in this PR.

## What the site has to do

Taken from the four mockups in `mockups/`. They all need the same things; only the CSS differs.

- About 4 hand-designed page templates: home, project, writing index and essay. Later maybe an archive-by-year page and a 404.
- Around 52 Markdown essays (51 old ones plus "There's a Better Way") and a handful of project pages, all with front matter.
- Curated lists driven by data (`featured: true`, `section: brains|ideas|living`) instead of "every post, newest first".
- An RSS/Atom feed, a sitemap, and stable URLs.
- Self-hosted fonts and images. The mockups load Google Fonts for convenience; the real site should serve its own `woff2` files.
- Almost no JavaScript. At most the terminal direction's keyboard shortcuts.
- No live data feeds. Letterboxd and Goodreads are out of scope for round 2, so nothing needs a scheduled rebuild.

## Facts found while checking (2026-12-17)

- **The live site is a stale Astro 5.4.2 build.** `ali.moeeny.com` serves `<meta name="generator" content="Astro v5.4.2">`, last modified 2026-05-15. That is the last successful run of `deploy.yml`. Every deploy since (for example the five dependabot merges on 2026-10-08) has failed. The workflow pins Node 18; `package.json` asks for Astro ^7, which needs Node ≥ 22.12. This confirms the finding in PR #73.
- **Dependency noise:** the current lockfile has about 300 packages, and dependabot has opened 68 PRs on this repo. That is most of the maintenance burden today, and it buys nothing for a mostly static site.
- **The old essay URLs are already broken.** `/posts/repetition-and-persistence/` and `/Wallpapers/` return 404 and `/feed.xml` is gone. Any inbound links from 2015–2019 are dead, so the new site is free to choose URLs. I suggest restoring the old Jekyll scheme `/posts/<slug>/` anyway, because it costs nothing and brings those links back.
- **Node release lines today:** v26 "Lithium" is Active LTS (26.15.1). v24 "Krypton" is Maintenance LTS (24.24.0) until April 2028. v22 reaches end of life in April 2027. GitHub's runners already force Node-20 actions onto Node 24.
- **Current tool versions:** Eleventy 3.1.8 (needs Node ≥ 18; 4.0 is in alpha), Hugo 0.172.3 (released 2026-12-14), `marked` 18.4.2 (needs Node ≥ 20, no dependencies).

## The 51 old posts: what a migration must handle (same for every option)

I checked all 51 files in `_posts/posts/`. The migration is a single one-off script that runs once and gets committed together with its output:

| Issue | Count | Handling |
|---|---|---|
| Mixed extensions `.md` / `.markdown` | 2 / 49 | Rename everything to `.md` |
| Front matter uses `layout`, `modified`, `categories`, `image.feature` (always empty), `excerpt` (empty in 11 posts) | 51 | Keep `title`, `date`, `excerpt`, `tags`. Drop the rest. Add `section` and `featured` for the curated 15 (see README) |
| Dates as full ISO timestamps with `-04:00`/`-05:00` offsets | 51 | Keep them. Templates show only the date |
| Raw HTML in Markdown: `<br />` (10 posts), `&nbsp;` spacer paragraphs (4), `<figure>` blocks (5), YouTube/Spotify `<iframe>` embeds (5 embeds in 4 posts) | — | Remove the `&nbsp;` spacers, turn `<br />` runs into paragraphs, keep `<figure>`. Swap the iframes for link cards, or keep them with `loading="lazy"` (Ali's call) |
| Image paths `/Wallpapers/*.png`, `/images/OurChoicesOfBagel.png` | 6 | Move to `assets/img/`. Note that `OurChoicesOfBagel.png` is referenced with a capital **O** while the file is `OurChoicesofBagel.png`, so the image is already broken on case-sensitive hosting |
| Duplicate slug: two posts called "Finding People" (2015-04-21 and 2015-05-21) | 2 | The old `/:categories/:title/` permalink made them collide. Give the second one `finding-people-2` (or merge them) |
| Persian title (`اصفهان تهران شیراز`, 2015-08-19) | 1 | Keep it as UTF-8 and add `lang="fa" dir="rtl"` on the title |
| Liquid tags (`{{ }}` / `{% %}`) | 0 | None to handle |

The fifteen curated essays and their sections are listed in `README.md`. The other 36 go to an archive-by-year page that is linked but kept out of the way.

## Options

### A. Plain HTML templates + one small Node build script (`build.mjs`)

**What it is:** `content/` holds Markdown with front matter. `templates/` holds JS template-literal functions (`layout()`, `essayPage()`, `writingIndex()`). One script of about 200 lines reads, renders and writes `_site/`. Its only dependency is `marked`. Front matter is parsed by a 20-line parser for the small subset we control (strings, dates, `[a, b]` lists). The CSS from whichever mockup wins is copied in unchanged.

```js
// the whole idea, abridged
for (const file of await glob('content/writing/*.md')) {
  const { data, body } = frontMatter(await readFile(file, 'utf8'));
  posts.push({ ...data, slug: slugFrom(file), html: marked.parse(body) });
}
posts.sort(byDateDesc);
await write('posts/index.html', writingIndex({ featured: posts.filter(p => p.featured), rest: posts }));
for (const p of posts) await write(`posts/${p.slug}/index.html`, essayPage(p));
await write('feed.xml', atom(posts.slice(0, 20)));
```

- **Authoring:** add `content/writing/2027-01-10-some-title.md`, run `npm run dev` (`node --watch build.mjs` plus any static server, for example `npx serve _site` or `python3 -m http.server`), then push. New pages mean a new template function, which is plain JS that Ali can read top to bottom.
- **Migrating the 51 posts:** a `scripts/migrate-jekyll.mjs` that does the table above. It runs once, then is deleted or archived.
- **Maintenance:** one runtime dependency with no transitive deps. Dependabot will open maybe one PR a month, or none if it's switched off. Nothing in the toolchain can change underneath the site. The cost is that features are DIY: feed, sitemap, drafts (`draft: true` → skip), tag pages and live reload are each 5–30 lines, but someone has to write them.
- **Runtime:** Node 24 LTS or newer (`marked` needs ≥ 20). Use `.nvmrc` = `24`, and the same version in CI.
- **Deploy:** about 25 lines of Actions: checkout, setup-node 24, `npm ci`, `node build.mjs`, `upload-pages-artifact` from `_site`, `deploy-pages`. The `CNAME` is copied into `_site/`. That workflow is a `.github/` change, so it belongs in the migration PR, not this one.
- **Risk:** scope creep. If Ali later wants image resizing, pagination, i18n (the Persian posts) or a CMS, the script grows. The way out is easy because content stays plain Markdown and moves to Eleventy unchanged.

### B. Eleventy 3 (11ty)

**What it is:** a mature static site generator written in Node. It turns Markdown + front matter into HTML through Nunjucks, Liquid or WebC templates, and has collections, permalinks and plugins (`@11ty/eleventy-plugin-rss`, `eleventy-img`).

- **Authoring:** the same Markdown files in `content/`, and `npx @11ty/eleventy --serve` gives live reload out of the box. Curated lists come from collections filtered on `featured`/`section`. Templates are Nunjucks, which is a second templating language to learn, but well documented.
- **Migrating the 51 posts:** the easiest of the three. Eleventy reads Jekyll-style front matter as it is, so the migration script only needs the clean-ups in the table. A `writing.11tydata.json` sets `permalink: /posts/{{ page.fileSlug }}/` for the whole folder.
- **Maintenance:** about 127 packages (measured with `npm i @11ty/eleventy@3.1.8`), 22 MB in `node_modules`. Eleventy's track record is good: v1→v2→v3 took about four years with mostly additive changes. Expect several dependabot PRs a month unless they're grouped.
- **Runtime:** Node ≥ 18 for 3.x. Pin Node 24 LTS anyway. 4.0 is in alpha now, so expect a major upgrade in 2027.
- **Deploy:** the same Actions workflow as A, with `npx @11ty/eleventy` as the build step and `_site` as the output folder.
- **Risk:** low. The main cost is the dependency tree and Nunjucks' quirks. It's the safe pick if the site will grow past "a dozen templates".

### C. Hugo

**What it is:** a single Go binary with no Node and no `node_modules`. Very fast. Markdown content, Go `html/template` layouts, and built-in RSS, sitemap, taxonomies and image processing.

- **Authoring:** `hugo server` gives live reload. Content goes in `content/posts/`. Curated lists come from `where .Site.RegularPages "Params.featured" true`. Go templates are terse and unforgiving (`{{ range where ... }}`, context dots), and they're the steepest learning curve here.
- **Migrating the 51 posts:** easy. Hugo reads YAML front matter, and `hugo import jekyll` exists but is aimed at whole Jekyll sites. The same one-off script works. Set `[permalinks] posts = "/posts/:slug/"`.
- **Maintenance:** no package manager churn at all. You pin the Hugo version in CI (`peaceiris/actions-hugo` or a download step). But Hugo is still 0.x and has a history of deprecating template functions and config keys between minor versions (for example the `.Site.Author` deprecation in the 0.12x series), so upgrades need reading release notes. A pinned version can stay put for years.
- **Runtime:** none for Node. One Hugo binary (`hugo` extended 0.172.x), installed through `brew` locally and pinned in CI.
- **Deploy:** an Actions workflow that downloads the Hugo binary, runs `hugo --minify` and uploads `public/`. GitHub's Pages starter workflow for Hugo exists.
- **Risk:** the templating language. If Ali won't touch Go templates often, every small change means re-learning them.

## Comparison

| | A. Plain + `build.mjs` | B. Eleventy 3 | C. Hugo |
|---|---|---|---|
| Dependencies | 1 (`marked`) | ~127 packages | 0 (one binary) |
| Runtime | Node 24 LTS | Node 24 LTS (≥18) | Hugo 0.172.x binary |
| Template language | JS template literals | Nunjucks / Liquid | Go templates |
| Live reload dev server | DIY (`--watch` + static server) | built in | built in |
| Feed, sitemap, tags | DIY, ~60 lines total | plugins | built in |
| 51-post migration | one-off script | one-off script (least work) | one-off script |
| Expected maintenance | near zero | low, dependabot PRs | low, occasional upgrade breakages |
| Lines of config + build you own | ~250 | ~60 | ~40 + templates |
| Fit for the mockups (static HTML/CSS) | exact: the mockups *are* this | very good | good |
| Escape hatch | content moves to B unchanged | — | content moves to A/B with front-matter tweaks |

## Recommendation: A, plain HTML + `build.mjs`. Eleventy is the fallback.

The site is small and hand-designed, and it changes rarely. The thing that actually hurt over the last year was toolchain churn: a deploy that has been broken since May and 68 dependabot PRs. Option A removes that whole class of problem. The mockups in this PR are already static HTML/CSS, so the chosen direction's markup becomes the templates nearly verbatim. Ali can read the entire build in one sitting. Content stays in plain Markdown with conventional front matter, so if the site outgrows the script (image pipeline, pagination, Persian i18n), switching to **Eleventy (B)** is a weekend, not a rewrite.

Pick **B** instead if Ali expects to add many page types or wants live reload and plugins without writing them. Pick **C** only if he wants no Node at all and is comfortable with Go templates.

## Proposed fresh layout (for when Ali gives the go-ahead)

```
/
├── content/
│   ├── writing/          # 2015-04-22-as-with-copper-in-mogadishu.md … (52 files)
│   ├── work/             # happypathology.md, stringbean-radio.md, obsidian-dropbox-photo-grid.md, apps-2011-2013.md
│   └── pages/            # about.md, 404.md
├── templates/            # layout.mjs, home.mjs, project.mjs, writing-index.mjs, essay.mjs, archive.mjs, feed.mjs
├── assets/               # css/site.css (from the chosen mockup), fonts/*.woff2, img/
├── static/               # CNAME, favicon.*, robots.txt: copied to _site as is
├── build.mjs
├── package.json          # { "type": "module", "engines": { "node": ">=24" }, "dependencies": { "marked": "^18" } }
├── .nvmrc                # 24
└── .github/workflows/pages.yml   # added in the migration PR, not here
```

Migration plan when approved (not started): (1) fresh branch with the layout above and the old trees deleted (Jekyll, Astro, Gruntfile, Instagram, theme-setup). (2) One-off migrate script plus a read-through of the 51 posts. (3) Port the chosen mockup's CSS. (4) New `pages.yml` with Node 24, reviewed separately because it touches `.github/`. (5) Point Pages at the Actions build. Right now the Pages settings report `build_type: legacy` from `master`, so that setting needs a look too.
