# Website round 3: bold + Persian flair, current work up front (2026-12)

Follows #74 / PR #75 (round 2) and closes #76. Ali's direction: keep the bold round-2 direction, add **touches** of Persian visual culture (not a heritage site), put **current work on the first screen** (Magi, Pub Club, and a teaser for *inside*), and explore what the site could *do*.

This folder has **three interactive prototypes**. Each has a landing page (the full showcase), one project page and the writing index. They run offline, straight from disk: open `<n>-<slug>/index.html` in a browser. There's no server and no network, and fonts and libraries are vendored.

```
proposals/2026-12-r3/
├── README.md          ← this file: the three concepts and why
├── FUNCTIONALITY.md   ← what the site could do beyond pages (purpose, effort, which concept)
├── TECH.md            ← what each concept would need. No decision, no migration
├── 1-girih/           index.html · project.html (Magi) · writing.html · shots/ · rec/
├── 2-kashi/           index.html · project.html (Pub Club) · writing.html · shots/ · rec/
├── 3-shamseh/         index.html · project.html (Magi) · writing.html (with reader) · shots/ · rec/
├── assets/
│   ├── js/girih.js    ← shared generator for Islamic star patterns (Hankin's method), ~10 KB, no deps
│   ├── js/content.js  ← shared copy: projects, 15 curated essays, full text of 8 essays, the 51-post archive
│   ├── fonts/         ← vendored Google Fonts (OFL), incl. Persian: Vazirmatn, Lalezar, Amiri, Noto Nastaliq Urdu
│   ├── vendor/        ← GSAP 3.15 (ScrollTrigger, Flip), three.js 0.187 as an IIFE. See vendor/README.md
│   └── img/           ← real images, the same ones round 2 used
└── tools/             ← shoot.mjs (screenshots), record.mjs (Playwright → MP4/GIF), fetch-fonts.mjs
```

**Re-shoot / re-record:** `cd tools && npm i --no-save playwright ffmpeg-static && npx playwright install chromium && node shoot.mjs && node record.mjs`.

## What's shared by all three

- **First screen = current work.** Magi (Magi Medical; HappyPathology is its product), Pub Club (pubclub.health) and *inside* are all visible on the first screen at 1440 px. At 390 px, concepts 1 and 3 stack all three, and concept 2 shows Magi plus a peek of Pub Club, with a labelled switcher to swipe to the other two.
- **Secondary:** StringBean Radio and the Obsidian Dropbox Photo Grid plugin. **Past work:** five iOS apps (2011–2013) and DrDDx. **Writing:** the same 15 of 51 essays as round 2, in Brains / Ideas / Living.
- **Copy sources.** Magi and HappyPathology: the wording in issue #76 plus Ali's own April 2026 post "There's a Better Way". Pub Club: only the public pubclub.health home page (the tagline, "How it works", the turmeric answer, the folic-acid quote, "18 papers" by study design, episodes, "Not medical advice"). *inside*: name plus "coming soon". Nothing else is revealed.
- **Persian touches, used sparingly:** the name **علی معینی** next to the Latin, a palette from tilework (lapis, turquoise, saffron, pomegranate, gold), generated girih (never clip art), Persian numerals as ornament, the live Solar Hijri date, and a Nowruz countdown.
- **Motion respects `prefers-reduced-motion`**, and each concept has a fallback (no WebGL → a flat SVG medallion; no JS → the current-work cards and most of each landing page are still plain HTML).

## The three concepts

### 1. Girih Engine: "the pattern is a program"
`1-girih/`

![Concept 1 landing](1-girih/shots/index-desktop-first.jpg)

**Rationale.** Persian geometric ornament is really a set of rules that produce endless surfaces where no two are the same. That's the closest Persian art comes to software, so this concept turns the pattern into a live program and lets the engineer-scientist show their working. A canvas girih (Hankin's "polygons in contact", in `girih.js`) *blooms* in on load, lights up under the cursor, sends a ripple when clicked, morphs as you scroll, and is **seeded per visit** ("pattern № ۱۰۰۵, yours only", ↻ for a new one, `?seed=` to share it). Around it the design is strictly modern: Unbounded at 900, monospace labels, a hard grid, ink on paper sections. The Persian side shows in the pattern, the gold Nastaliq name, the Persian numerals that mark sections, the image masks that morph from octagon to star, and the almanac with today's Persian date and days to Nowruz. Work and pattern are tied together: hovering Magi, Pub Club or *inside* recolours the whole field. *inside* sits behind a turning jali screen. The Magi page is scrollytelling in which a fax becomes a structured LIS-ready record while the background goes from bare tiling (paper) to finished stars (data). The writing index draws **the whole 51-post archive as one girih**, with the 15 picks lit, and each essay gets its own star generated from its title. **Tech:** vanilla JS + Canvas 2D, with zero dependencies.

| | 1440 | 390 |
|---|---|---|
| Landing | [first screen](1-girih/shots/index-desktop-first.jpg) · [full](1-girih/shots/index-desktop.jpg) | [first](1-girih/shots/index-mobile-first.jpg) · [full](1-girih/shots/index-mobile.jpg) |
| Project (Magi) | [first](1-girih/shots/project-desktop-first.jpg) · [full](1-girih/shots/project-desktop.jpg) | [first](1-girih/shots/project-mobile-first.jpg) · [full](1-girih/shots/project-mobile.jpg) |
| Writing | [first](1-girih/shots/writing-desktop-first.jpg) · [full](1-girih/shots/writing-desktop.jpg) | [first](1-girih/shots/writing-mobile-first.jpg) · [full](1-girih/shots/writing-mobile.jpg) |
| Recordings | [landing.mp4](1-girih/rec/1-girih-home.mp4) · [project.mp4](1-girih/rec/1-girih-project.mp4) · [writing.mp4](1-girih/rec/1-girih-writing.mp4) | [mobile.mp4](1-girih/rec/1-girih-mobile.mp4) |

### 2. Kashi Arcade: "tile and arch, as a poster"
`2-kashi/`

![Concept 2 landing](2-kashi/shots/index-desktop-first.jpg)

**Rationale.** This concept takes the two most recognisable forms of Persian architecture, the pointed **arch** (iwan, mihrab) and **haft-rangi tile**, and flattens them into a loud contemporary poster language: flat cobalt, turquoise, saffron and pomegranate, Bricolage Grotesque condensed to poster scale, and **Lalezar** for the Persian, a display face drawn from the hand-lettered film posters of Tehran's Lalezar Street. It is the nearest relative of round 2's Gallery, reworked for this brief. The first screen is an **arcade**: three arches, three current projects. The tile frames turn and the panels lift on hover, and *inside* is a shut double door that glows at the seam and rattles when you knock. Scroll drives a tile marquee and sets the app tiles into the wall one by one, and the essays sit on arch-topped posters on a pinned horizontal rail. It is seasonal by design: **Nowruz mode** switches to a spring palette, grows sabzeh at the foot of each arch, and lays out the seven S's of the haft-sin with the days left until Nowruz 1406. The Pub Club page is the product told in its own words: the question box types real example questions, and hovering a citation in a real answer lights up its paper in a **wall of 18 sources** coloured by study design, which GSAP Flip can sort. **Tech:** HTML/CSS + GSAP (ScrollTrigger, Flip).

| | 1440 | 390 |
|---|---|---|
| Landing | [first screen](2-kashi/shots/index-desktop-first.jpg) · [full](2-kashi/shots/index-desktop.jpg) | [first](2-kashi/shots/index-mobile-first.jpg) · [full](2-kashi/shots/index-mobile.jpg) |
| Project (Pub Club) | [first](2-kashi/shots/project-desktop-first.jpg) · [full](2-kashi/shots/project-desktop.jpg) | [first](2-kashi/shots/project-mobile-first.jpg) · [full](2-kashi/shots/project-mobile.jpg) |
| Writing | [first](2-kashi/shots/writing-desktop-first.jpg) · [full](2-kashi/shots/writing-desktop.jpg) | [first](2-kashi/shots/writing-mobile-first.jpg) · [full](2-kashi/shots/writing-mobile.jpg) |
| Recordings | [landing.mp4](2-kashi/rec/2-kashi-home.mp4) · [project.mp4](2-kashi/rec/2-kashi-project.mp4) · [writing.mp4](2-kashi/rec/2-kashi-writing.mp4) | [mobile.mp4](2-kashi/rec/2-kashi-mobile.mp4) |

### 3. Shamseh: "illumination, at night"
`3-shamseh/`

![Concept 3 landing](3-shamseh/shots/index-desktop-first.jpg)

**Rationale.** This concept borrows from the **Persian illuminated manuscript** (tazhib): the *shamseh* (the gold sun medallion that opens a book), the *sarlowh* (the illuminated title panel), and the diagonal marginal notes (*hashiyeh*). It renders them as a dark, crafted, 3D web experience. The hero is a **gold and enamel shamseh in three.js**, built from the same girih generator. It flies together tile by tile, tilts under the cursor, takes on the colour of whichever project you hover, and **unfolds into layers as you scroll**. The type pairs a gold Nastaliq name with Fraunces italic at 900. It is the most bilingual of the three: a real **EN/FA toggle** flips the layout to right-to-left, switches the numerals to Persian, and swaps in Persian labels and project lines (draft copy for Ali to rewrite). The Magi page is a manuscript folio with a sarlowh header, a diagonal margin note quoting Ali's 2017 line "the major obstacle … is the input", and a before/after you drag to wipe from the fax to the structured record. The writing page has an **essay reader**: a parchment folio over the night sky with page turns that respect the reading direction (in Persian, → goes back), a progress rosette, deep links (`#read-cruelty`), and the essay "What Did They Say" with its original Arabic and Persian set in Naskh. **Tech:** three.js (vendored) + vanilla JS.

| | 1440 | 390 |
|---|---|---|
| Landing | [first screen](3-shamseh/shots/index-desktop-first.jpg) · [full](3-shamseh/shots/index-desktop.jpg) | [first](3-shamseh/shots/index-mobile-first.jpg) · [full](3-shamseh/shots/index-mobile.jpg) |
| Project (Magi) | [first](3-shamseh/shots/project-desktop-first.jpg) · [full](3-shamseh/shots/project-desktop.jpg) | [first](3-shamseh/shots/project-mobile-first.jpg) · [full](3-shamseh/shots/project-mobile.jpg) |
| Writing | [first](3-shamseh/shots/writing-desktop-first.jpg) · [full](3-shamseh/shots/writing-desktop.jpg) | [first](3-shamseh/shots/writing-mobile-first.jpg) · [full](3-shamseh/shots/writing-mobile.jpg) |
| Recordings | [landing.mp4](3-shamseh/rec/3-shamseh-home.mp4) · [project.mp4](3-shamseh/rec/3-shamseh-project.mp4) · [writing + reader.mp4](3-shamseh/rec/3-shamseh-writing.mp4) | [mobile.mp4](3-shamseh/rec/3-shamseh-mobile.mp4) |

## How they differ, in one line each

1. **Girih Engine** treats Persian geometry as *code*: modern and technical, with one generative idea that runs everywhere. It is the lightest to build and the easiest to keep consistent.
2. **Kashi Arcade** treats Persian architecture as *graphic design*: the warmest and most public-facing, and the best fit for Pub Club's consumer voice and for seasonal moments.
3. **Shamseh** treats the Persian book as *craft*: the most personal and the most bilingual, best for the writing, and the heaviest in tech and content.

They can also be mixed. The girih generator, the EN/FA toggle, the reader and Nowruz mode are all independent of the visual concept they sit in (see [FUNCTIONALITY.md](FUNCTIONALITY.md)).

## About the screenshots and recordings

- Screenshots: `shots/{index,project,writing}-{desktop,mobile}[-first].jpg`. `-first` is the first screen (1440×900 or 390×844), and the others are full page. They were taken with reduced motion, so they show each page's final state. Full-page shots unpin the scroll-driven sections so their end state is visible. Concept 1 uses `?seed=1005`.
- Recordings: `rec/*.mp4`, plus GIFs of each landing and mobile take. They were made with Playwright (`tools/record.mjs`) in headless Chromium, which renders canvas and WebGL in software at roughly 15–20 fps. A few takes are sped up (≤1.7×) to stay near 10 s. A real browser runs them at 60 fps.

## Facts to confirm before anything ships

- **Magi's public URL.** I couldn't find a public Magi Medical site (magimedical.com redirects to a parked "lander"), so Magi links go to happypathology.com. Also confirm Ali's title, and whether "Magi Medical" is the right public name.
- **Pub Club**: is it OK to quote the turmeric answer and the folic-acid line on Ali's site? Does pubclub.health accept a prefilled question (`?q=`)? That would allow an "ask from here" box (see FUNCTIONALITY.md).
- **inside**: is "inside" the final name, lower-case? `content.js` also holds a Persian name for it (*درون*) that no page shows. Use it or drop it?
- **Persian copy** in concept 3 (labels, the project lines, the bio) is a draft for Ali to rewrite in his own voice. Essay titles stay in English.
- **Status labels** ("Building", "Live", "Soon") are placeholders for the live "now" status idea.
- Carried over from round 2: app years, "MD PhD / physician and neuroscientist", the one-line bio, and the Letterboxd handle.
- The essay texts in `content.js` are Ali's public posts with `&nbsp;` spacers removed and two typos fixed ("too almost parallel" → "two", "augments" → "augment").
