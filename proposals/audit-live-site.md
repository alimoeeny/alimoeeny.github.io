# Audit: live Astro site (develop) — SEO, a11y, quick fixes

Report only. Based on reading `origin/develop`; nothing was built or fetched, and no live site was edited. Items I could not confirm by reading are marked **(verify)**. Site domain per `public/CNAME`: `ali.moeeny.com`. Line numbers refer to develop at audit time.

Ranked by impact / effort (1 = do first).

## 1. Content hidden under the fixed sidebar at 769–1024px (mobile/tablet CSS)
- Files: `src/pages/index.astro:619-623`, `src/pages/posts.astro:793-797`, `src/pages/photos.astro:922-926`, `src/pages/movies.astro:248-252`, `src/layouts/PostLayout.astro:408-412`
- Problem: `.sidebar` stays `position: fixed; width: 250px` until 768px (`Layout.astro:177`). Each page drops `padding-right: 250px` at `max-width: 1024px`. Between 769 and 1024px, the right 250px of content sits under the sidebar.
- Change: in each file, change `@media (max-width: 1024px)` to `@media (max-width: 768px)` for the `padding-right: 0` rule. Alternative: set `main { padding-right: calc(250px + 2rem) }` once in `Layout.astro:90` and remove the per-page 250px paddings.

## 2. `/movies` shows fake data and broken images
- File: `src/pages/movies.astro:20-130` (eight hard-coded cards)
- Problems: the posters use `https://source.unsplash.com/random/...`. That endpoint was shut down in 2024, so the images likely fail **(verify)**. All alt text is the generic "Movie poster". The reviews are placeholder text. The page is not the real watch list.
- Change: reuse the data layer from the homepage. In the frontmatter add `import { getRecentMovies } from '../data/letterboxd.js'; const movies = await getRecentMovies(24);`. Replace the cards with `movies.map(...)` as in `index.astro:126-151`. Use `alt={`Poster for ${movie.title}`}`. Delete the eight static cards.

## 3. Wrong Letterboxd username on `/movies`
- File: `src/pages/movies.astro:14`
- Change: `https://letterboxd.com/moeeny/` → `https://letterboxd.com/alimoeeny/`. This matches `Layout.astro:35`, `index.astro:123,154` and the RSS URL in `src/data/letterboxd.js:19`.

## 4. No per-page `<title>`, meta description, canonical or Open Graph tags
- File: `src/layouts/Layout.astro:4-10`
- Problem: every page shares the title "Ali Moeeny MD PhD | Personal Website". There is no `description`, `canonical`, `og:*` or `twitter:*`. Search results and link previews are identical for every page.
- Change: add props and head tags. Replace line 10 with:
  ```astro
  ---
  const { title = 'Ali Moeeny MD PhD', description = 'Personal site of Ali Moeeny MD PhD: projects, photos, posts and movies.', image = '/images/theresabtterway.jpg', type = 'website' } = Astro.props;
  const canonical = new URL(Astro.url.pathname, Astro.site ?? 'https://ali.moeeny.com');
  const ogImage = new URL(image, canonical);
  ---
  <title>{title === 'Ali Moeeny MD PhD' ? title : `${title} | Ali Moeeny MD PhD`}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={canonical} />
  <meta property="og:type" content={type} />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={canonical} />
  <meta property="og:image" content={ogImage} />
  <meta name="twitter:card" content="summary_large_image" />
  ```
  Callers then pass titles: `<Layout title="Posts">` in `posts.astro:6`, `title="Photos"` in `photos.astro`, `title="Movies"` in `movies.astro`. In `PostLayout.astro:6`, use `<Layout title={frontmatter.title} description={frontmatter.excerpt} type="article">`. Also add `site: 'https://ali.moeeny.com'` to `astro.config.mjs:5` (needed for canonical, sitemap and feed). The domain is taken from `public/CNAME` **(verify)**.

## 5. No 404 page; the old Jekyll `404.md` is dead
- Files: `404.md:1-18` (Jekyll front matter plus the Google FixURL script, which has been discontinued); there is no `src/pages/404.astro`.
- Problem: Astro does not process the root `404.md`, so visitors get the host default 404 **(verify)**.
- Change: create `src/pages/404.astro` with `<Layout title="Page not found"><h1>Page not found</h1><p>That page doesn't exist. <a href="/">Back to the home page</a> or browse the <a href="/posts">posts</a>.</p></Layout>`. Delete `404.md`.

## 6. RSS/Atom feed is not served (legacy Jekyll file)
- File: `feed.xml:1-475` (Liquid template; Astro leaves it unrendered, and it sits outside `public/` and `src/pages/`)
- Problem: the feed is not published, and there is no `<link rel="alternate">` in the head. The Liquid would also fail if it were served raw.
- Change:
  1. Add the `@astrojs/rss` dependency in `package.json`.
  2. Create `src/pages/rss.xml.js`:
     ```js
     import rss from '@astrojs/rss';
     import { posts } from '../data/posts.js';
     export function GET(context) {
       return rss({ title: 'Ali Moeeny MD PhD', description: 'Posts by Ali Moeeny', site: context.site,
         items: posts.map(p => ({ title: p.title, pubDate: new Date(p.date), description: p.excerpt, link: `/posts/${p.slug}/` })) });
     }
     ```
  3. Add `<link rel="alternate" type="application/rss+xml" title="Ali Moeeny MD PhD" href="/rss.xml" />` in `Layout.astro` after line 9.
  4. Delete `feed.xml`. This needs `site` from item 4. If the old `/feed.xml` URL had subscribers, serve it from `src/pages/feed.xml.js` instead **(verify)**.

## 7. No `robots.txt` or sitemap
- Files: `public/` has neither; `astro.config.mjs:5`
- Change:
  1. Create `public/robots.txt` containing `User-agent: *`, `Allow: /`, `Sitemap: https://ali.moeeny.com/sitemap-index.xml`.
  2. Add the `@astrojs/sitemap` dependency.
  3. Set `integrations: [sitemap()]` in the config.

## 8. Three posts are published but not listed; the remaining routes are not linked either
- Files: `src/data/posts.js:6-14` lists only 1 post. `src/pages/posts/medical-research-reflections.md`, `minimalism-in-design.md` and `photography-meditation.md` are built as pages, so they are indexable but unreachable from `/posts` and the home page. `src/pages/inside.astro` (a game) is also built, is not in the nav, and has no title or `noindex`.
- Change: either add three entries to `posts.js`, or remove the three `.md` files. If the posts are kept, each needs `excerpt` and a matching slug: `medical-research-reflections` (2025-02-27), `minimalism-in-design` (2025-03-04), `photography-meditation` (2025-02-20). Whether they should be public is the owner's call **(verify)**. Keep the list sorted by date, newest first. For `inside.astro`, once item 4 lands, add `<meta name="robots" content="noindex">` through a `noindex` prop on the layout.

## 9. Heading structure: homepage has no `<h1>`, h3 follows h2 inconsistently
- Files: `src/pages/index.astro:13-16` (first heading is `<h2>Currently Working On</h2>`); cards use `<h3>` (`:20,40,55,83,104,140`). `posts.astro:9` has h1 "Blog" while the nav label and the `<title>` say "Posts".
- Change: add `<h1 class="visually-hidden">Ali Moeeny MD PhD</h1>` as the first child of `.home-container` (`index.astro:13`). Add a global `.visually-hidden { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; }` in `Layout.astro` styles. Change `posts.astro:9` to `<h1>Posts</h1>`, or the nav label at `Layout.astro:26` to "Blog". Inside the homepage "Recent Posts" section the h3 under h2 is fine.

## 10. Landmarks and keyboard access
- File: `src/layouts/Layout.astro:12-44`
- Problems: there is no skip link. `<nav>` has no `aria-label`. The sidebar is an `<aside>` but holds the site-wide nav, and it appears after `<main>` in the DOM, so keyboard users tab through all the page content first. The current page is not marked. There are no `:focus-visible` styles (`.nav-links a` only has `:hover`).
- Change:
  1. Insert `<a class="skip-link" href="#main">Skip to content</a>` right after `<body>`.
  2. Set `<main id="main">`.
  3. Set `<nav class="nav-links" aria-label="Primary">`, and set `aria-current={Astro.url.pathname === '/photos' ? 'page' : undefined}` on each link.
  4. Add CSS `a:focus-visible { outline: 2px solid var(--color-black); outline-offset: 2px; }` and a `.skip-link` rule that is hidden until focused.
  5. Change the sidebar `<aside>` to `<header>`, or give it `aria-label="Site"`.

## 11. Text contrast below WCAG AA
- File: `src/layouts/Layout.astro:54` (`--color-medium: #777777`), also `:169` (footer text uses `--text-color-light` on `#eee`).
- Problem: `#777` on white is about 4.5:1, borderline. On the `#eee` sidebar it is about 3.9:1, which fails AA for 0.8rem text. The same variable is used for dates and meta text on cards (`index.astro:436`, `:467`, `:576`, `:587`).
- Change: set `--color-medium: #595959;` (about 7:1 on white, about 6:1 on `#eee`). Compute exact ratios before merging **(verify)**.

## 12. Images: no dimensions, no lazy loading, and the logo and photo grid are large files
- Files: `src/pages/index.astro:29,49,64,80,132,155`, `src/pages/photos.astro:17`, `src/layouts/PostLayout.astro` (markdown images)
- Problem: no `width`/`height`, which causes layout shift. No `loading="lazy"` on below-the-fold images. The remote Letterboxd poster and the logo are fetched at build time or on every page view **(verify)**.
- Change:
  1. Add `loading="lazy" decoding="async"` to all `<img>` below the fold. That is every image except the hero at `index.astro:29`, which gets `fetchpriority="high"`.
  2. Add `width`/`height` attributes. They can be ratios, since the CSS sets the final size.
  3. The photo grid on `photos.astro:17` is the main win.
  4. Several `/public/images/*.png` quote images may be large **(verify)**. Consider moving them to `src/assets` and using `astro:assets` `<Image>` to produce webp.

## 13. Weak or duplicated alt text
- Files:
  - `src/data/photos.js:10-77` — most alts are "Quote about …". Since the images are quote cards, the alt should contain the quote text. e.g. line 32, `alt: "Quote about importance and time"`, should be the actual words on the image. Lines 44 and 52 use the same alt "Life Snaps photograph" for two different photos. Describe each one.
  - `src/pages/index.astro:29` — `alt="There's a better way"` is OK but is inside a link that already has a heading. Use `alt=""` since the card text covers it.
  - `src/pages/index.astro:64` and `:49` — "Obsidian Dropbox Photo Grid" and "StringBean Radio Logo" are acceptable. Drop "Logo" if you like. The alt on `:64` could say what the screenshot shows.
  - `src/pages/movies.astro:22,34,...` — see item 2.
  - `src/pages/posts/happypathology-theres-a-better-way.md:20` — `![There's a better way]` has the same alt as the title and could be more specific.
- Note: PostLayout applies `filter: grayscale(100%)` to all post images (`PostLayout.astro:338`), which could make colour-dependent content unreadable. Consider dropping it for post body images.

## 14. Mobile bottom bar: tap targets, hidden links, safe-area
- File: `src/layouts/Layout.astro:176-223`
- Problems:
  - At ≤768px the sidebar becomes a 60px bottom bar. The logo, GitHub/Mastodon/Letterboxd links and the copyright are all `display:none`, so on phones the social links and footer are unreachable.
  - The nav link tap area is `padding: 0.5rem 0` (about 36px tall, under the 44px guidance).
  - The viewport meta lacks `viewport-fit=cover` and there is no `env(safe-area-inset-bottom)` padding on iPhones.
  - `overflow-y: hidden` on the bar clips four links on very narrow screens **(verify)**.
- Change:
  1. Keep `.social-links` visible by adding them in the main content footer, or add a "More" link.
  2. In the media query, `.nav-links a { padding: 0.9rem 0; }`.
  3. `.sidebar { height: calc(60px + env(safe-area-inset-bottom)); padding-bottom: env(safe-area-inset-bottom); }` and `main { margin-bottom: calc(60px + env(safe-area-inset-bottom)); }`.
  4. Set `.nav-links { flex-wrap: nowrap; gap: 1rem; overflow-x: auto; }`.
  5. Update line 5 to `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />`.

## 15. Housekeeping: stale Jekyll files, debug logs, unused template, post date format
- Files and changes:
  - `src/components/Welcome.astro` is the unused Astro starter template (it also has `alt="Astro Homepage"`). Delete it, and `src/assets/astro.svg` and `background.svg` if nothing else uses them.
  - `src/pages/inside.astro:7-22` has five `console.log` calls and an inline `style` on `#game-container`. Remove the logs (keep the `console.error`). `DOMContentLoaded` inside a bundled module script may already have fired by then, so `initGame` could never run **(verify)**. Safer: call `initGame('game-container')` directly.
  - The root holds a large legacy Jekyll tree (`_layouts/`, `_includes/`, `_posts/`, `_config.yml`, `Gemfile`, `Gruntfile.js`, `assets/js/vendor/*`, `.instagram-cache/`, `_plugins/`, `Books_I_read/`, `Wallpapers/`, `about/`, `theme-setup/`). Astro does not serve any of it, so `/about` and the like 404 **(verify)**. If they were once live URLs, add redirects. Otherwise remove them in a separate cleanup PR.
  - `.github/workflows/deploy.yml` — I could not read it, so the build and deploy path was not audited **(verify)**.
  - `src/layouts/PostLayout.astro:237` uses `datetime={frontmatter.date}`. YAML parses `2026-04-07` into a Date object, so the rendered attribute may be a long date string. Use `datetime={new Date(frontmatter.date).toISOString().slice(0,10)}`.
  - External links with `target="_blank"` already have `rel="noopener noreferrer"`. No change needed.
