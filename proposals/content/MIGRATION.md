# Migration: URL map and redirect plan for the 51 old posts

Status: proposal only. No live-site changes. Pub Club is out of scope.
Machine-readable map: [`MIGRATION-url-map.csv`](MIGRATION-url-map.csv) (51 rows).

## 0. Read this first: caveats

- **`proposals/content/INDEX*.md` (batches 1-3) do not exist on `origin/develop`** as of this writing. The "new page" column is therefore **provisional**. Default: keep the post at its current slug, then apply the obvious thematic merges (wallpapers, movies, Instagram-only posts). When the INDEX files land, re-run the mapping. Only the `new_url` and `action` columns should change.
- Old URL rule comes from `_config.yml`: `permalink: /:categories/:title/`, and every post has `categories: posts`. So old URL = `/posts/<slug>/`, where slug is the filename minus date and extension, with its case preserved.
- Current Astro site (`src/pages/posts/*.md`) has only 4 new-style posts, none of them among the 51. Nothing has been migrated yet.
- Hosting: GitHub Pages with custom domain `ali.moeeny.com` (`CNAME`). Pages has **no server-side redirect rules**. See section 2.
- Old `_config.yml` has `url: http://ali.moeeny.com` (http, not https).

Totals (provisional): 40 keep, 7 merge (5 into new combined pages, 2 into one `finding-people` page), 4 drop. 40 + 7 + 4 = 51.

## 1. URL table

Action: keep = page survives at the stated URL, merge = batch 3 merged page, drop = no page, redirect to a parent.

| # | Old URL | Action | New page |
|---|---|---|---|
| 1 | `/posts/let-the-fun-begin/` | drop | `/posts/` |
| 2 | `/posts/fear-of-being-a-loser/` | keep | same |
| 3 | `/posts/childhood-attitude-toward-money/` | keep | same |
| 4 | `/posts/the-problem-with-visual-stories/` | keep | same |
| 5 | `/posts/the-problem-with-philosophy/` | keep | same |
| 6 | `/posts/finding-people/` (2015-04-21) | merge | `/posts/finding-people/` (survivor) |
| 7 | `/posts/as-with-copper-in-mogadishu-so-with-neurons-in-the-brain/` | keep | same |
| 8 | `/posts/learning-to-enjoy/` | keep | same |
| 9 | `/posts/keep-calm-and-power-through-the-awkwardness/` | merge | `/wallpapers/` |
| 10 | `/posts/we-need-to-find-a-way-to-delete-things-from-our-brain-mind/` | keep | same |
| 11 | `/posts/what-does-it-mean-that-world-is-far-from-perfect/` | keep | same |
| 12 | `/posts/mobile-wallpaper/` | merge | `/wallpapers/` |
| 13 | `/posts/repetition-and-persistence/` | keep | same |
| 14 | `/posts/when-trusting-your-emotions-is-a-bad-idea/` | keep | same |
| 15 | `/posts/only-if-we-could-turn-off-parts-of-our-brain-when-we-wanted-to/` | keep | same |
| 16 | `/posts/ex-machina-a-movie-i-like/` | merge | `/movies/` |
| 17 | `/posts/it-is-our-choices/` | merge | `/wallpapers/` (has prose; see Q3) |
| 18 | `/posts/learn-to-expand-your-life/` | keep | same |
| 19 | `/posts/lying-to-yourself/` | keep | same |
| 20 | `/posts/life-is-short-and-loss-aversion-is-strong/` | keep | same |
| 21 | `/posts/why-we-dont-know-how-the-brain-works/` | keep | same |
| 22 | `/posts/why-evolution-is-hard-to-understand-for-some-people/` | keep | same |
| 23 | `/posts/what-if-we-had-full-control-over-our-bodies/` | keep | same |
| 24 | `/posts/things-our-lives-still-depend-on/` | keep | same |
| 25 | `/posts/clusters-of-things-in-life/` | keep | same |
| 26 | `/posts/the-man-and-the-robot-who-wanted-to-be-on/` | keep | same |
| 27 | `/posts/i-dont-know-how-to-rest/` | keep | same |
| 28 | `/posts/cohabitation-with-nature/` | keep | same |
| 29 | `/posts/self-development-and-selfishness/` | keep | same |
| 30 | `/posts/finding-people/` (2015-05-21, same URL as #6) | merge | `/posts/finding-people/` |
| 31 | `/posts/moving-up-and-down-the-normality-ladder/` | keep | same |
| 32 | `/posts/what-is-it-with-car-manufacturers/` | keep | same |
| 33 | `/posts/will-we-ever-eliminate-hunger/` | keep | same |
| 34 | `/posts/computation-under-stress/` | keep | same |
| 35 | `/posts/inherent-conflict/` | keep | same |
| 36 | `/posts/dc-startup-culture/` | drop | `/photos/` |
| 37 | `/posts/IsfahanTehranShiraz/` | drop | `/photos/` |
| 38 | `/posts/sometimes-life-feels-like-this/` | drop | `/photos/` |
| 39 | `/posts/why-it-takes-more-time-to-access-our-older-memories/` | keep | same |
| 40 | `/posts/Asymmetry/` | keep | `/posts/asymmetry/` (lowercased) |
| 41 | `/posts/Zootopia/` | merge | `/movies/` |
| 42 | `/posts/cruelty-of-time-vs-cruelty-of-space/` | keep | same |
| 43 | `/posts/human-knowledge-synchronization/` | keep | same |
| 44 | `/posts/slightly-diverging-life-tracks/` | keep | same |
| 45 | `/posts/what-did-they-say-or-who-said-what-they-said/` | keep | same |
| 46 | `/posts/what-do-people-do-in-small-cities/` | keep | same |
| 47 | `/posts/artificial-agents-health-life-and-everything/` | keep | same |
| 48 | `/posts/being-nice-vs-providing-good-service/` | keep | same |
| 49 | `/posts/do-not-ascribe-what-can-be-explained-by-mediocrity-to-malice/` | keep | same |
| 50 | `/posts/duality-of-conscious-and-unconscious-mind/` | keep | same |
| 51 | `/posts/podcasts-I-listen-to-these-days-summer-2019/` | keep | `/posts/podcasts-i-listen-to-these-days-summer-2019/` (lowercased) |

Notes on the merges (all provisional until batch 3 INDEX exists):
- **`finding-people`**: two posts (2015-04-21, 2015-05-21) share one slug, so Jekyll emits a single `/posts/finding-people/` and one post silently overwrites the other. Only one of the two is likely reachable today. The merged page keeps that URL, so no redirect is required.
- **`/wallpapers/`** (rows 9, 12, 17): merged gallery of the wallpaper posts.
- **`/movies/`** (rows 16, 41): `src/pages/movies.astro` already exists. Merge only if it can carry free text. Otherwise keep them as posts (Q2).
- **`/photos/`** (rows 36-38): `src/pages/photos.astro` exists. These posts are only an Instagram embed plus a Google static map. The hotlinked media is likely dead (see section 3).

## 2. Redirect plan

GitHub Pages cannot do 301s, and `.htaccess`/`_redirects` files are ignored. Options:

| Option | Where it applies | Pros | Cons |
|---|---|---|---|
| A. Static redirect pages (`<meta http-equiv="refresh">` + `<link rel="canonical">` + JS fallback) | Stays on GitHub Pages | Works today, zero infra, reviewable in a PR | Not a real 301. Search engines treat it as a soft redirect (usually honoured). Slower for users. |
| B. Host rules (Netlify `_redirects` / Cloudflare Pages / Cloudflare Bulk Redirects) | Only if hosting moves | True 301s, one file, cheap | Requires a hosting or DNS decision (Q1) |

**Recommendation:** ship A for every old URL that changes (it works with no hosting change), and generate the same CSV into B as a `_redirects` file if hosting moves later. Both are generated from `MIGRATION-url-map.csv` so they cannot drift.

Per-row plan (full detail in the CSV `redirect` column):

- **keep, same URL (38 posts):** nothing to do. Make sure the Astro build emits `/posts/<slug>/` with trailing slash (`build.format: 'directory'`, the default).
- **keep, renamed (rows 40, 51):** case-only change. Add redirect stubs from the old mixed-case URL. Note that GitHub Pages is case-sensitive, so `/posts/Asymmetry/` and `/posts/asymmetry/` are different URLs.
- **merge (rows 6, 9, 12, 16, 17, 30, 41):** redirect to the merged page. For `/wallpapers/` and `/movies/`, add an anchor per old post (e.g. `/movies/#zootopia`) so the redirect lands on the right section. Anchors are preserved by meta-refresh targets, not by 301 rules that drop the fragment, so list them in the stub only. Rows 6 and 30 need no redirect (same URL).
- **drop (rows 1, 36, 37, 38):** redirect to the nearest parent (`/posts/` or `/photos/`). Do not return 404 or 410 here, because the old URLs may have inbound links.

The stub files should live in `public/posts/<slug>/index.html`, so Astro copies them as-is. Retire them only after about a year (Q6).

## 3. Feeds, image paths and link breakers

**Feeds**
- Old feed: `/feed.xml` (Atom, 20 latest posts, entry ids are `{{ site.url }}{{ post.id }}`, i.e. `http://ali.moeeny.com/posts/<slug>`). The Astro site has no feed. **Subscribers will silently see nothing new.**
- Plan: keep `/feed.xml` at the same path (Astro `@astrojs/rss`, or a hand-built Atom endpoint). Keep the same entry ids for kept posts so readers do not re-show old items as new. Only the ids of renamed posts (rows 40, 51) are at risk. Keep the old ids in the feed for those (Q5).
- Dropped and merged posts: leave them out of the feed. Do not re-announce them.
- No RSS `/rss.xml` or `/atom.xml` existed. Nothing else to preserve.

**Image paths**
- Posts reference root-relative `/Wallpapers/*` (5 files: `iphonewallpaper20141017ElkridgeMDUSA.jpg`, `itisourchoices.png`, `KeepCalmandPowerThroughTheAwkwardness.png`, `WhatSaidWhoSaid.png`, `BanalIntentionsMediocrityNotEvil.jpg`) and `/images/OurChoicesOfBagel.png`.
- The Astro tree serves from `public/`. `public/images/` already holds copies of the wallpapers but **at `/images/…`, not `/Wallpapers/…`**. Those old direct image URLs are also likely linked from outside (wallpaper posts get shared). Keep `/Wallpapers/*` serving: copy or move the folder to `public/Wallpapers/`, or redirect-stub each image (images cannot use meta refresh, so copying is the only path on GitHub Pages).
- **Existing bug:** `it-is-our-choices` references `/images/OurChoicesOfBagel.png` but the file is `images/OurChoicesofBagel.png` (lower-case "of"). This works on case-insensitive local filesystems and breaks on GitHub Pages. Fix the reference during migration.
- `_posts/posts/2015-08-14-dc-startup-culture`, `IsfahanTehranShiraz` and `sometimes-life-feels-like-this` hotlink `scontent.cdninstagram.com` (signed, expiring URLs from 2015) and the `maps.googleapis.com` static map (now needs an API key). Treat all as dead, which is another reason to drop them.
- `Wallpapers/index.html` exists in the old tree, so `/Wallpapers/` is a live directory listing. Redirect it to `/wallpapers/` (note the case again).

**Other things that would break links**
- Slug collision `finding-people` (above).
- Mixed-case slugs (`Asymmetry`, `Zootopia`, `IsfahanTehranShiraz`, `podcasts-I-listen-…`).
- `/posts/` index (`posts/index.md`, layout `post-index`) must keep existing. The new `src/pages/posts.astro` covers it, so verify the trailing slash form.
- Pagination, tag and category pages from the old theme (if any are indexed) are not covered by the 51 posts. Check `sitemap.xml` for them before cut-over.
- `http://` vs `https://`: old canonical, feed ids and the Disqus comment thread identifier all use the `http` URL or the old path. Comments on the 51 posts keyed by URL would be orphaned (Q4).
- Google Analytics `UA-2541934-1` (Universal Analytics, shut down in 2023) and Disqus `alimoeeny` are in the old `_config.yml`. Not link breakers, but worth a decision.
- `jekyll-sitemap` generated `/sitemap.xml`. Regenerate it (`@astrojs/sitemap`) and resubmit it after cut-over.
- `404.md` exists. Make sure the Astro build has a `404.astro` so unmapped URLs fail gracefully.

## 4. Open questions for Ali (each with a recommendation)

1. **Where will the site be hosted after the migration (stay on GitHub Pages, or Netlify/Cloudflare)?** Recommendation: stay on GitHub Pages and use static redirect stubs. Only 11 of 51 URLs change, so real 301s are not worth a hosting move.
2. **Are movie notes (Zootopia, Ex Machina) a better fit as `/movies/` entries or as standalone posts?** Recommendation: if `/movies/` can show free text, merge. Otherwise keep both as posts.
3. **`it-is-our-choices` has prose plus a wallpaper. Merge or keep?** Recommendation: keep it as a post and have `/wallpapers/` link to it. Merge only the pure-image posts (`mobile-wallpaper`, `keep-calm-…`).
4. **What should happen to Disqus comments on the old posts?** Recommendation: if there are any real comments, keep the Disqus embed with the old URL as `disqus_identifier` for kept posts. If there are none worth keeping, drop Disqus.
5. **Do you have feed subscribers whose readers break on a changed entry id?** Recommendation: keep `/feed.xml` at the same path, and keep old ids verbatim, `http://ali.moeeny.com/posts/<slug>`, even after moving to https.
6. **How long should redirect stubs stay?** Recommendation: at least 12 months, then review traffic to the old URLs before deleting.
7. **Lowercase the mixed-case slugs (rows 40, 51) or keep exact case?** Recommendation: lowercase them and add stubs. It is the one place we change URLs without a content reason, but it avoids case-sensitivity bugs.
8. **Drop the four low-content posts (`let-the-fun-begin` and the three Instagram embeds) or keep them as is?** Recommendation: drop, redirect to the parent pages. The embeds are dead.
9. **Which of the two `finding-people` posts is canonical, and should the merged page keep both texts?** Recommendation: keep the 2015-04-21 body as the main text and append the 2015-05-21 follow-up, with both dates shown.
10. **When do the batch INDEX files land?** Recommendation: land them first, then re-run the mapping. This proposal assumes the default (keep slug) until then.

## 5. Suggested cut-over checklist (not executed)

1. Generate stubs from the CSV into `public/posts/<slug>/index.html`, `public/Wallpapers/…` and the `Wallpapers/` redirect.
2. Fix the `OurChoicesOfBagel.png` case mismatch.
3. Add `/feed.xml`, `/sitemap.xml` and `404`.
4. Crawl the old sitemap against the new build. All 51 old URLs must return 200 or a stub.
5. Resubmit the sitemap in Search Console.
