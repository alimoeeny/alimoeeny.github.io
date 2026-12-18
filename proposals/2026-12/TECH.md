# Tech options (2026-12)

Nothing here has been migrated. Ali decides. See `BRAINSTORM.md` for the directions (D1 Builder's notebook, D2 Essays archive, D3 Stream) and `mockups/` for what they look like.

## Where we are
- `master` deploys with `.github/workflows/deploy.yml`: Node **18**, `npm ci`, `npm run build`, upload `./dist`, GitHub Pages.
- `package.json` pins `astro ^7.2.8`. I checked the registry: **astro 7.2.8 requires Node ≥ 22.12.0** (latest 7.5.x requires ≥ 22.23.4). So the current workflow can't build the current dependencies. I did not run the CI to confirm, but the engines mismatch is in the lockfile. This needs fixing under any option that keeps Astro, and it's a `.github/` change, which this task is not allowed to make. Ali has to do it, or approve it.
- The Letterboxd page fetches RSS at build time. A Pages site only updates when someone pushes, so the film list goes stale unless a scheduled rebuild is added.
- The Jekyll sources (51 posts, layouts, Sass, Gruntfile, Gemfile) sit in the same repo and are not built.

## Options

### A. Finish Astro
- **Content migration:** 51 posts: move `_posts/posts/*.markdown` into an Astro content collection. The front matter is simple (title, date, excerpt, tags). The pieces to handle are the `layout:` key, the date format, and `{{ site.url }}` Liquid in a few posts. Realistically a 50-line script plus a read-through. Astro pages already exist (`src/pages`), and `posts.js` should be replaced by a collection so that posts aren't listed by hand.
- **Build and deploy:** the existing workflow works once Node goes to 22 or later (one line, but in `.github/`). Output is static `dist/`, so GitHub Pages stays as is. `CNAME` is already in `public/`.
- **Node:** 22.12+ (24 LTS recommended). Needs `nvm`/`.nvmrc` locally.
- **Maintenance:** moderate. Astro majors arrive about yearly, dependabot is already creating PRs (the log shows a dozen), and `node_modules` is back. Hand-written CSS means no framework churn.
- **Fit:** D1 excellent. D2 excellent (content collections, RSS, tag pages are built in). D3 good (build-time fetch of RSS, and Goodreads can be fetched in the same way). Astro's islands also keep the `inside` three.js game alive without affecting other pages.
- **Cost:** S–M. The site is already 60% there.

### B. Go back to Jekyll
- **Content migration:** the posts are already in place. But the *site* needs rewriting. The Minimal Mistakes theme is a 2014 fork with a dead `about` page, an unused `instagram` plugin and UA analytics. The newer Astro pages (home, projects, photos, movies) would have to be rebuilt in Liquid.
- **Build and deploy:** GitHub Pages builds Jekyll natively, with no workflow needed, but only with its plugin whitelist. `jekyll-sitemap` is OK and the `instagram` plugin isn't. Using a custom workflow would give full control.
- **Node:** none for the site (Gruntfile and Sass would remain). Needs Ruby locally (Gemfile has the old `octopress ~> 3.0`).
- **Maintenance:** low runtime churn, but Ruby/Bundler setup is a recurring chore and the ecosystem moves slowly.
- **Fit:** D2 excellent, D1 fine, D3 poor (live feeds need plugins or client-side JS).
- **Cost:** M. It reverses work already done and gives nothing new. **Not recommended.**

### C. Eleventy (11ty) 3
- **Content migration:** the Jekyll posts need only front-matter tweaks. Eleventy accepts Liquid, so old templates port with the least rewriting. The Astro pages would be re-done in Nunjucks/Liquid, and the `inside` game would be plain JS.
- **Build and deploy:** a static `_site/` directory built in the same GitHub Actions flow as today (Node ≥18, so the current workflow even runs on Node 18). Same Pages setup.
- **Node:** ≥ 18.
- **Maintenance:** low. Few dependencies, rare breaking changes. Data files make the Letterboxd/Goodreads fetches easy (`@11ty/eleventy-fetch` caches them).
- **Fit:** D2 very good, D1 good, D3 good.
- **Cost:** M. A rewrite of the Astro pages that exist, for a lighter toolchain.

### D. Hand-written static HTML plus a small build script (or no build)
- **Content migration:** a one-off script converts the posts to HTML. After that, new posts are new files.
- **Build and deploy:** serve straight from the repo. No CI at all, or a 20-line script. This is the most robust option over ten years.
- **Node:** none or any.
- **Maintenance:** lowest on dependencies, but highest per post (no templating, tags and indexes by hand or with a script). The mockups in this PR are literally this approach.
- **Fit:** D1 good (few pages). D2 poor beyond a few dozen posts (51 + new). D3 poor (feeds need a build step).
- **Cost:** S for D1, L for D2/D3 in practice.

## Comparison

| | A. Astro | B. Jekyll | C. Eleventy | D. Plain HTML |
|---|---|---|---|---|
| Starting point | 60% built | Old theme, rebuild | From scratch | From scratch |
| Move 51 posts | small script | none | tiny script | script |
| Reuse existing Astro pages | yes | no | partly | no |
| Node | 22+ (CI fix needed) | none | 18+ | none |
| GitHub Pages | Actions (exists) | native or Actions | Actions | native |
| Build-time feeds (D3) | easy | hard | easy | none |
| Ongoing churn | medium | low-medium | low | very low |
| Overall effort | S–M | M | M | S–L |

## Recommendation
**Finish Astro (A).** It's mostly built, it already has the Pages workflow, and it covers all three directions (collections for D2, build-time feeds for D3). The 51 old posts need a one-off conversion script and nothing else. The main cost is Node: bump the workflow to Node 22 or newer (24 LTS is best), add `.nvmrc`, and put an Astro *content collection* in place of `src/data/posts.js`.

If Ali wants the fewest moving parts for the next ten years, **Eleventy (C)** is the credible alternative. I'd pick it only if he intends to drop D3 and the three.js game and wants a lighter toolchain. Going back to Jekyll is the least attractive option.

## Prerequisites regardless of choice (none done here)
1. Pick one toolchain, then delete the other one's sources (Jekyll files or Astro files), plus Gruntfile, Instagram files and the `theme-setup` / theme-doc pages.
2. Fix the CI Node version (A) or the equivalent.
3. Replace the dead UA analytics ID, or drop it.
4. Check the Letterboxd username (`moeeny` is linked, `alimoeeny` is fetched).
5. Remove filler posts and made-up photo dates in `src/data/`.
6. Add a scheduled rebuild if live feeds matter.
