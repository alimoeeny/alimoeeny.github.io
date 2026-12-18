# What the site could *do* (round 3)

These are ideas beyond static pages. Each one lists what it's for, its effort, and which concept it fits (**1** Girih Engine, **2** Kashi Arcade, **3** Shamseh). "Built" means it already works in a prototype, so you can try it there.

**Effort scale** (one person, on top of whatever stack is picked): **S** ≤ 1 day · **M** 2–4 days · **L** a week or more, or it needs a service.
**Static** means it runs on GitHub Pages with no server. Some ideas need a build-time fetch (a scheduled GitHub Action) or a third-party service.

## Ranked shortlist

If Ali wants only a few, take these first: **1** (now status), **2** (EN/FA), **3** (reader), **4** (pattern per visit) and **8** (seasonal). They are the most "him", and all five work on a static host.

## The ideas

| # | Idea | What it's for | Effort | Fits | Hosting | Status |
|---|---|---|---|---|---|---|
| 1 | **Live "now" status per project** | Keeps the first screen honest and alive. Each project shows a dot plus a short line ("Building: fax → LIS routing", "Live: new episode Tue", "Soon"). One `now.json` that Ali edits, or a scheduled Action fills from a source (latest release, latest episode, last commit). Show "updated 3 days ago". | S (hand-edited) · M (automated) | 1, 2, 3 | Static + optional Action | Placeholders in all three |
| 2 | **EN/FA toggle** | His name, the interface and selected essays in Persian, for Persian-speaking readers and as a statement of identity. It flips direction (RTL), numerals and labels, and remembers the choice. The cost is in **translation**, not code. | M (code S + copy) | **3** (built), 1, 2 | Static | Built in 3 |
| 3 | **Essay reader** | Essays read like objects, not blog posts: a focused overlay with page turns, a reading-progress rosette, keyboard navigation (arrow direction follows the language), deep links (`#read-<slug>`), and Esc to close. Works with the 15 curated essays without porting the whole archive's styling. | S–M | **3** (built), 1 | Static | Built in 3 |
| 4 | **Pattern unique per visit, shareable** | A signature nobody else has: every visit gets its own girih (seeded), with a "№" in Persian numerals, a button for a new one, and `?seed=` to share it. Costs about 10 KB of JS. | S | **1** (built), 3 | Static | Built in 1 |
| 5 | **Generated star per essay** (and per project) | Every essay gets a permanent visual identity generated from its title, so it needs no illustration work. The same code can render **Open Graph images** at build time, so links shared on social show the star. | S (on page) · M (OG images) | **1** (built), 2, 3 | Static (build step for OG) | Built in 1 (on page) |
| 6 | **The archive as a pattern** | Shows all 51 posts without an archive dump: one girih where each star is a post in time order, the curated ones lit, the Persian post in turquoise. Hover for the title, click to jump. | S | **1** (built) | Static | Built in 1 |
| 7 | **Timeline of work, 2011 → now** | Tells the arc: iOS apps (2011–13) → DrDDx → essays (2015–19) → StringBean → Magi, Pub Club, *inside*. A horizontal scroll through a corridor of arches (2), or a girih strip where each node is a project (1). | M | 2, 1 | Static | Idea |
| 8 | **Seasonal modes: Nowruz, Yalda** | Small yearly moments that feel personal and Persian without being a costume. Nowruz (≈20 March to Sizdah Bedar, 2 April) brings a spring palette, sabzeh and the haft-sin. *Shab-e Yalda* (≈21 Dec) brings a pomegranate-and-night palette and maybe a Hafez line. They switch on by date, with a manual toggle. | S each | **2** (Nowruz built), 1, 3 | Static | Nowruz built in 2 |
| 9 | **Persian calendar almanac** | Today's Solar Hijri date and the days to Nowruz, from the browser's built-in `Intl` Persian calendar (no library). A quiet bilingual signal in the footer or about section. | S | 1, 2, 3 (built in all) | Static | Built |
| 10 | **The *inside* teaser** | Builds anticipation without revealing anything. A shut door that rattles (2), a turning jali screen (1), ink that won't settle (3). Optionally add a "knock" counter or "tell me when it opens" email capture (Buttondown or a form service), then swap in the real page on launch day. | S (visual) · M (with signup) | 1, 2, 3 | Static + form service | Visual built in all |
| 11 | **"Ask Pub Club" from Ali's site** | Turns the showcase into a doorway: a question box on the Pub Club card or page that opens pubclub.health with the question filled in. **Needs** pubclub.health to accept a query parameter (not confirmed). | S (if supported) | **2**, 1, 3 | Static | Typing demo in 2 |
| 12 | **Latest Pub Club episode** | Shows Pub Club is alive: the latest episode's question and a thumbnail, fetched at build time from YouTube RSS or oEmbed. No runtime third-party embeds, so it stays fast and private. | S–M | 2, 1 | Static + scheduled Action | Idea |
| 13 | **"Fax → data" explainer** | Explains Magi in 10 seconds without a sales deck: scroll to watch a requisition become a structured order and get routed to the LIS (1), or drag a before/after (3). Uses illustrative data only. | M | **1** (built), **3** (built) | Static | Built in 1 and 3 |
| 14 | **Citation wall** | Pub Club's core promise, made tangible: hovering a claim lights up its source, and the sources sort by study design. It could be fed from a real published Pub Club answer (public link) at build time. | M | **2** (built) | Static (build fetch) | Built in 2 (static data) |
| 15 | **Command palette (⌘K / `/`)** | Fast navigation for the technical audience: jump to any project or essay, toggle EN/FA, roll a new pattern, open the reader. | M | 1, 3 | Static | Idea |
| 16 | **Wallpaper generator** | Ali made typographic wallpapers in 2015–17. This brings that back: download the current girih (or an essay's star with its pull quote) at your screen size, as PNG from the canvas. | S–M | 1, 2 | Static | Idea |
| 17 | **Bilingual essay pairs** | For the few essays Ali translates: English and Persian side by side, or toggled paragraph by paragraph in the reader. "What Did They Say", with its Arabic and Persian sayings, is the natural first one. | M (+ translation) | 3 | Static | Idea |
| 18 | **"Recently" strip** | Carries over what the current Astro site already has: latest photos and Letterboxd films, fetched at build time and shown as a small strip near the footer. | S–M | 1, 2, 3 | Static + scheduled Action | On today's site |
| 19 | **Feeds and reading metadata** | RSS/Atom and JSON Feed for the writing, with reading time and an `updated` date. Expected basics that are cheap with any generator. | S | all | Static | Idea |
| 20 | **Accessibility and fallbacks** | Reduced-motion, no-WebGL and no-JS paths, keyboard focus on every interactive piece, and `lang`/`dir` set correctly for Persian. This is a requirement, not a feature, and it gets harder to add later. | S–M per concept | all | Static | Partly built (reduced motion, WebGL fallback) |

## Notes

- **Everything above can stay on GitHub Pages.** Items 1, 12 and 18 need a scheduled GitHub Action, which is a later decision since it touches `.github/`. Item 10's signup needs a form or newsletter service.
- **The girih generator is the reusable core.** It is ~10 KB of plain JS with no dependencies. Items 4, 5, 6, 16 and concept 3's medallion all come from it, and it can render to Canvas, SVG or three.js geometry.
- **The translation effort (2, 17) is the real cost**, not the code. Start with the name, the navigation, the current-work lines and one essay.
