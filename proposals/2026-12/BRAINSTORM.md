# Brainstorm: what should ali.moeeny.com be? (2026-12)

Snapshot of `origin/develop` (last commit 2026-10-08, a dependabot merge). Last meaningful content commit 2026-04-07.

## 1. Inventory

The repo holds **two sites at once**: an old Jekyll site (Minimal Mistakes theme, 2015) and a newer, partly finished Astro site. Only Astro is built by CI (`deploy.yml`, Node 18, `npm run build`, on push to `master`). The Jekyll sources are dead weight that Astro ignores.

### Astro (live build)
| Page | File | Last updated | Notes |
|---|---|---|---|
| Home | `src/pages/index.astro` (660 lines) | 2026-04-07 | Featured "Currently Working On" (HappyPathology), 3 projects (StringBean Radio, Obsidian Dropbox Photo Grid, …), latest photos, recent posts, recently watched |
| Posts index | `src/pages/posts.astro` | 2025-03-05 | Driven by `src/data/posts.js`, which lists **1** post |
| Posts | `src/pages/posts/*.md` (4) | 1 from 2026-04-07, 3 from 2025-03-05 | Only `happypathology-theres-a-better-way` is real and listed. The other three (minimalism in design, medical research reflections, photography meditation) look like template filler and are not in `posts.js` |
| Photos | `src/pages/photos.astro` + `src/data/photos.js` | 2025-03-05 | 12 items, all quote cards, wallpapers and "Life Snaps", not photographs. The dates (Jan to Mar 2025) look made up |
| Movies | `src/pages/movies.astro` + `letterboxd.js` | 2025-03-05 | Fetches Letterboxd RSS at build time. It links to `letterboxd.com/moeeny/` but the fetch uses `/alimoeeny/rss/`, so one of them is probably wrong |
| Inside | `src/pages/inside.astro` + `src/lib/inside-game.ts` (252 lines) | 2026-04-07 | three.js game experiment. Not linked from the home page as far as I can see |
| Layouts | `Layout.astro`, `PostLayout.astro` | n/a | Hand-written CSS, no framework |

Dependencies: `astro ^7.2.8`, `three`, `fast-xml-parser`. The README is the untouched Astro starter. **The CI Node version (18) is older than what Astro 7 will need, so the build is likely broken or about to break** (see TECH.md).

### Jekyll (legacy, not built)
| Item | Count | Dates |
|---|---|---|
| Posts `_posts/posts/` | **51** (about 9,500 words) | 2015-04-14 to 2019-07-07. 35 posts in Apr–May 2015 (a daily-blogging burst; 39 in 2015 overall), then sporadic: 2015-08/09, 2016-03, 2017-11, 2019-07 |
| Drafts `_drafts/` | 8 | 7 are theme sample posts, plus "logicandatheistis" |
| Pages | `index.md` (2019-07-08), `about/index.md` (2015-04-14), `404.md`, `posts/index.md`, `Books_I_read/index.html` (2015-04-29), `Wallpapers/index.html` (2017-11-16) | `about/index.md` is still the **Minimal Mistakes theme documentation**, not an about page about Ali |
| Config | `_config.yml`, `_data/`, `_includes`, `_layouts`, `_sass`, `Gruntfile.js`, `Gemfile`, `theme-setup/`, `_templates` | The Google Analytics ID is UA-2541934-1, which Google has shut down |

Post topics are mostly short essays on brains, habits, decisions and society, plus startup and product ideas. Examples: "Repetition, and Persistence", "I Don't Know How to Rest?", "Do not ascribe what can be explained by mediocrity to malice", "Duality of conscious and unconscious mind", and "Podcasts I listen to, summer 2019".

### Other content
- **Books_I_read**: one page with a Goodreads grid widget (an external script, 5 books, user 1095318). It has a short intro text.
- **Wallpapers**: 5 images (2014–2017) and an index page. The same images and more are in `public/images/` (15 files).
- **Instagram**: `instagram.go`, `instagram.txt`, `.instagram-cache/` (2 cache files) and a Jekyll `instagram` plugin. Nothing renders it any more. Treat it as dead.
- **My Apps** (front matter of `index.md`, commented out): NIH Events, Journal Club, PicTile, i See You and DisMat. These are 2010–2013 iOS apps and the icons are in `images/*512.png`.
- **Elsewhere**: DrDDx (drddx.com, in the old nav), Letterboxd, GitHub `alimoeeny`, StringBean Radio, HappyPathology, Obsidian plugin.
- **Bio** (from `_config.yml`): "Ali Moeeny MD PhD", "It has been a bit crazy so far. But I've been told only the first 100 years or so will be like that."

### Takeaways
1. The strongest unexploited asset is the 51-post archive (2015–2019). Nothing in the Astro site links to it.
2. The Astro site is shaped like a "what I'm doing now" page, but its content is thin: 1 real post, 12 quote cards and a movie feed.
3. There are two sets of sources, two toolchains and stale analytics. Cleanup is needed whichever direction wins.

## 2. Directions

Effort: S ≈ a weekend, M ≈ 1–2 weeks of evenings, L ≈ a month or more.

1. **Builder's notebook (portfolio plus writing).** A home page that says what Ali is building *now* (HappyPathology, StringBean Radio, the Obsidian plugin) with a short bio, and recent writing underneath. Audience: collaborators, customers, recruiters. Tone: plain, confident, technical. *Reuses:* the Astro home sections, `posts.js`, the HappyPathology post, the project cards. **M.**
2. **The Essays archive.** A reading-first site that brings back all 51 posts as a quiet, typographic archive with tags and year grouping, plus new posts. Audience: curious readers and people who follow Ali's thinking. Tone: reflective and unhurried. *Reuses:* the 51 Jekyll posts (the excerpts and tags are already written), the Wallpapers as post art. **M** (a one-off conversion script plus design).
3. **The Stream (lifelog / taste).** One reverse-chronological feed that mixes posts, films (Letterboxd), books (Goodreads), podcasts, and quote or wallpaper cards. Audience: friends and people who like Ali's taste. Tone: casual and personal. *Reuses:* `letterboxd.js`, Goodreads, `photos.js`, the podcast post, the wallpapers. **M–L** (several feeds to keep working).
4. **Digital garden.** Short, interlinked notes with "seedling / growing / evergreen" status and backlinks. The old posts become seedlings. Audience: other thinkers and tinkerers. Tone: exploratory and unfinished on purpose. *Reuses:* the 51 posts, especially the product-idea essays. **M–L.**
5. **Business-card single page.** One screen: photo, one-line bio, 5 links (HappyPathology, GitHub, LinkedIn, Letterboxd, email). Audience: anyone who just got his card or his email. Tone: minimal. *Reuses:* the bio photo, the bio line, the social handles from `_config.yml`. **S.**
6. **Quote-card and wallpaper gallery.** Make the "photos" page the product: a shareable gallery of the aphorism wallpapers ("Keep Calm and Power Through the Awkwardness", "It is our choices") with download links. Audience: social visitors and phone-wallpaper users. Tone: punchy. *Reuses:* `photos.js`, `Wallpapers/`, `public/images`. **S–M.**
7. **Lab / playground.** A showcase of experiments: the three.js "inside" game, the Obsidian plugin, small tools, with live demos. Audience: developers and the curious. Tone: playful. *Reuses:* `inside-game.ts`, the project cards. **M** (needs new experiments to be worthwhile).
8. **HappyPathology-first landing.** Make the site mostly the current company pitch, with a short "about the founder" section. Audience: lab managers. Tone: sales, with credibility from the MD PhD. *Reuses:* the HappyPathology post and image. **S**. The catch is that it duplicates happypathology.com, and the personal site then stops being personal.
9. **Bilingual (EN/FA) personal site.** The old tags already include علی معینی. Offer Persian versions of selected essays and the bio, with right-to-left support. Audience: Persian-speaking readers. Tone: warm and personal. *Reuses:* bio, selected posts (they would need translating). **L.**
10. **Now / uses / changelog page.** A Derek Sivers-style `/now` plus `/uses`, `/ideas` and a short changelog, with no blog. Audience: people who already know Ali. Tone: honest and low-maintenance. *Reuses:* the HappyPathology post, the podcast list, the project cards. **S.**
11. **Ideas lab ("ideas for new products").** Mine the 2015 essays for product ideas (finding people, support groups for goals, deleting memories, "artificial agents and health") and republish them as an idea index with "what happened since" notes. Audience: founders and builders. Tone: speculative and wry. *Reuses:* roughly 10 posts picked by hand (only one carries the "ideas for new products" tag). **M.**
12. **Medicine × software ("MD PhD who ships").** Position the site around the unusual intersection: clinical background, neuroscience essays, lab automation, DrDDx. Audience: health-tech people. Tone: credible and thoughtful. *Reuses:* neuroscience essays, HappyPathology, the DrDDx link. **M.**

## 3. Recommendation: top 3

**1. Builder's notebook (direction 1, with 12's positioning folded in).**
It matches what the Astro site already attempts and what Ali is doing now. It gives visitors a reason to come (HappyPathology, StringBean, plugin) and keeps writing as a section. It also needs the least new content. The risk is that "projects" pages go stale. Keep the projects list short.

**2. The Essays archive (direction 2).**
51 posts and about 9,500 words are the only deep content on this site, and they are currently orphaned. Reviving them costs one conversion script. The excerpts, dates and tags already exist. Quality is uneven, so the mockup shows a curated "start here" shelf. It is also the cheapest to maintain: Markdown in, HTML out.

**3. The Stream (direction 3).**
The site already has the plumbing for Letterboxd, Goodreads and the quote cards. A single feed turns thin sections into one lively page, and it gives a reason to return that doesn't depend on Ali writing essays. It's the most work and has the most moving parts (external feeds). I'm recommending it over the digital garden because it uses what is already built.

Suggested path: **1 as the home page, 2 as its `/writing` section, 3 as a later `/stream` page.** They are layers rather than rivals. If Ali wants only one, pick 1.

Not recommended now: 8 (duplicates happypathology.com), 9 (needs translation effort), 7 (no new experiments yet).
