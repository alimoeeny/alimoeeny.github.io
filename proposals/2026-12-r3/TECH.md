# What each concept would need (round 3)

This is **not a tech decision and not a migration plan.** It lists what each prototype depends on, so whichever stack is chosen later (round 2's TECH.md compared a plain build script, Eleventy and Hugo) knows what it has to carry. All three concepts are static sites and can be hosted on GitHub Pages as they are.

## Common to all three

| Need | Detail |
|---|---|
| **Pages** | Landing, project pages (one per current project), writing index, essay pages, archive. In the prototypes, the shared copy lives in `assets/js/content.js`. A real site would generate it from Markdown and front matter plus a small `projects` data file. |
| **Persian text** | Correct `lang="fa"` and `dir="rtl"` on Persian runs, and Persian digits via a tiny `fa()` helper. The Solar Hijri date uses the built-in `Intl.DateTimeFormat('fa-IR-u-ca-persian')`, so no date library is needed. |
| **Fonts** | Self-hosted woff2 (all OFL). **Noto Nastaliq Urdu must be subset** to the few words set in Nastaliq: the full font is several hundred KB, and the subset in `assets/fonts` is about 100 KB per weight. That needs a subsetting step (pyftsubset or glyphhanger) whenever new Nastaliq text is added. Persian body fonts (Vazirmatn, Amiri, Lalezar) only need their `arabic` unicode-range file. |
| **Shared generator** | `assets/js/girih.js` (~3.6 KB gzipped, no dependencies). It produces star patterns for canvas, SVG strings or three.js shapes, so it can also run at **build time** in Node (it only touches `window` to export itself) for OG images or static SVG. |
| **Reduced motion and fallbacks** | Every animation checks `prefers-reduced-motion`. The WebGL concept has an SVG fallback. |
| **Images** | The same images as round 2. OG images per page would need a build step (see FUNCTIONALITY #5). |

## 1. Girih Engine

| | |
|---|---|
| **Runtime JS** | None from third parties. Own code: `girih.js` + `pattern.js` (canvas renderer) + page scripts, about 12 KB gzipped in total. |
| **Rendering** | Canvas 2D for the live field (DPR-aware, pauses when off screen or in a hidden tab) and inline SVG for medallions and the archive pattern. |
| **Build needs** | Any static generator. Optionally, a Node step to pre-render per-essay stars and OG images with the same `girih.js`. |
| **Performance** | Lightest of the three. The canvas costs some CPU while animating; a real GPU-backed browser runs it at 60 fps (headless software rendering manages ~20 fps). A mobile budget might lower the pattern density or the frame rate. |
| **Content model extras** | A `seed` per page (optional), the archive list (date, title, curated flag). |
| **Risks** | Hand-rolled canvas code needs care for accessibility (it's decorative, `aria-hidden`) and battery (it already pauses off screen). |

## 2. Kashi Arcade

| | |
|---|---|
| **Runtime JS** | **GSAP 3.15**: core + ScrollTrigger + Flip, about 56 KB gzipped. It's free under GSAP's "Standard no-charge" license, which allows commercial use but isn't OSI open source. Own code is about 6 KB gzipped. |
| **Rendering** | HTML/CSS. Arches are SVG `clipPath`s in `objectBoundingBox` units, and the tile frames and bands are inline SVG from `girih.js`. |
| **Build needs** | Any static generator. GSAP can be vendored as files (as here) or bundled. |
| **Performance** | Cheap: the animations are transforms and opacity. The pinned horizontal poster rail needs testing on iOS Safari. Lots of inline SVG tiles make for a large DOM, so pre-rendering them to static SVG files at build time would help. |
| **Content model extras** | A colour per project and per essay section, a pull quote per essay (for the posters), and seasonal settings (Nowruz and Yalda dates, haft-sin labels). |
| **Risks** | Bold colour needs contrast checks (saffron with ink is fine, saffron with cream is not). Seasonal mode needs date logic plus a manual override. |

## 3. Shamseh

| | |
|---|---|
| **Runtime JS** | **three.js 0.187** (MIT). Here it's re-bundled as an IIFE for `file://` use, about 148 KB gzipped. A real build could tree-shake further or load it as an ES module. Own code is about 8 KB gzipped (medallion, reader, i18n). |
| **Rendering** | WebGL for the hero medallion (extruded girih tiles, PBR gold and enamel, `RoomEnvironment` reflections). Everything else is HTML/CSS. There's an SVG fallback when WebGL is unavailable. |
| **Build needs** | Bundling (esbuild or Vite) for three.js is the cleanest option, otherwise vendored files. An **i18n layer**: a strings file for EN/FA, and per-essay translations as separate Markdown files linked by slug. The reader needs essay bodies as HTML in the page or fetched as JSON. |
| **Performance** | Heaviest of the three: ~150 KB of JS plus GPU work. Lazy-load three.js after first paint (show the SVG medallion first, then swap), cap the pixel ratio at 2, and pause when off screen (already done). |
| **Content model extras** | `title_fa`, `summary_fa` and an optional `body_fa` per essay. Labels in two languages. Which essays the reader can open. |
| **Risks** | The cost of writing and maintaining Persian copy. WebGL on low-end phones (use the fallback). Nastaliq subsetting has to run whenever new Nastaliq words are added. |

## What this does **not** do

- No stack is chosen, nothing is migrated, and the live site (`ali.moeeny.com`, still on the failing Astro deploy noted in round 2) is untouched.
- Nothing under `.github/`, `CNAME` or the deploy config was changed. Ideas that need a scheduled Action (FUNCTIONALITY #1, #12, #18) are left for when the stack is chosen.
