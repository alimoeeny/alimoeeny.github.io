# Website round 2: bold visual directions (2026-12)

Follows #72 / PR #73. Ali found the round-1 mockups too bland, wants **current work up front** with a **curated** selection of past work, and wants to **drop Astro and Jekyll** for a fresh start.

This folder has four visual directions. All four show the same content, so you can compare the look and not the copy. Each one has a home page, a project page (HappyPathology) and a curated writing index, built as static HTML/CSS with no framework. Tech options are in [`TECH.md`](TECH.md). Nothing has been migrated.

```
proposals/2026-12-r2/
├── README.md            ← this file: content model, curation, the four directions
├── TECH.md              ← plain build script vs Eleventy vs Hugo; recommendation
├── assets/img/          ← downscaled copies of real images from images/, public/images/, Wallpapers/
├── mockups/
│   ├── 1-editorial/     index.html · project.html · writing.html · style.css · shots/
│   ├── 2-lab-notebook/
│   ├── 3-terminal/
│   └── 4-gallery/
└── tools/               ← shoot.mjs (screenshots at 1440 + 390), overflow.mjs (checks for horizontal overflow)
```

**View:** open any `mockups/*/index.html` in a browser (fonts load from Google Fonts). **Re-shoot:** `cd tools && npm i --no-save playwright && npx playwright install chromium && node shoot.mjs`.

## Shared content model (same in all four)

**Front and centre: current work**
- **HappyPathology**, the cover story and the project page. Copy comes from the April 2026 post "There's a Better Way"; the image is `theresabtterway.jpg`.
- **Also running:** StringBean Radio and Obsidian Dropbox Photo Grid, with copy from the current Astro home page.

**Curated past work**
- **Apps, 2011–2013:** NIH Events, Journal Club, PicTile, i See You, DisMat (real icons and App Store links from `index.md`), plus DrDDx (from the old navigation).
- **Writing: 15 of the 51 essays, in three sections.** The other 36 sit behind one "archive by year" link instead of an archive dump.

| Section | Essay | Date | Why it made the cut |
|---|---|---|---|
| Brains | As With Copper in Mogadishu, So With Neurons in the Brain | 2015-04-22 | The best title in the archive; plasticity via Stephenson |
| Brains | Why We Don't Know How the Brain Works? | 2015-05-08 | Clear claim: we lack theory, not data |
| Brains | Computation Under Stress | 2015-05-27 | Neuroscientist's angle, ends on a good joke |
| Brains | Why It Takes More Time to Access Our Older Memories | 2015-09-16 | Short open question that reads well |
| Brains | Duality of Conscious and Unconscious Mind | 2017-11-18 | Ends with "we need a couple of people to found a start up": a bridge to the builder |
| Ideas | Finding People | 2015-04-21 | A product idea that still stands |
| Ideas | We Need to Find a Way to Delete Things From Our Brain/Mind | 2015-04-27 | "We need to find the delete command." |
| Ideas | Repetition, and Persistence | 2015-04-29 | The only post tagged "ideas for new products" |
| Ideas | Human Knowledge Synchronization | 2016-03-11 | Ambitious and self-aware |
| Ideas | Artificial Agents, Health, Life and Everything | 2017-11-14 | "The major obstacle here … is the input": the thread that leads to HappyPathology. Used as the recurring pull quote |
| Living | Life Is Short and Loss Aversion Is Strong | 2015-05-07 | The strongest of the 2015 life-advice posts |
| Living | Cruelty of Time vs Cruelty of Space | 2016-03-09 | Personal (Iran → US) and quotable |
| Living | Slightly Diverging Life Tracks | 2017-11-11 | A good image: two almost-parallel lines |
| Living | What Did They Say or Who Said What They Said | 2017-11-12 | Bilingual (Arabic/Persian/English) and has a wallpaper |
| Living | Do Not Ascribe What Can Be Explained by Mediocrity to Malice | 2017-11-16 | Short and has the best wallpaper |

Left out on purpose: theme filler, wallpaper-only posts, single-photo posts, and short "personal" posts like "Let the Fun Begin". They all stay in the archive.

## The four directions

### 1. Editorial: "the magazine"
`mockups/1-editorial/`. Ali's site as a monthly with a cover story. **Type:** Fraunces at optical size 144 and weight 900 for a masthead that spans the page and for headlines (italic and red for emphasis), Newsreader for text, and Inter Tight in tracked capitals for kickers and bylines. **Colour:** warm newsprint `#f2ede3`, ink `#141210` and one loud red `#e0261b`, taken from the red T-shirt in Ali's bio photo. The red is used for the masthead surname, numbers, drop caps and a full-bleed pull-quote band, and nowhere else. **Grid:** 12 columns with hairline rules and double rules. The cover sits on a 7/5 split, the essay page on a 3/6/3 split with a sticky fact box and margin notes, and the writing index groups essays into "departments" with sticky section names. **Motion:** quiet. Red underlines wipe in under nav links, the cover photo slowly scales on hover, app icons go from greyscale to colour. **Imagery:** the HappyPathology fax as a full-width cover photo with a caption, the portrait in multiply-greyscale in the colophon, app icons in greyscale. *Point of view:* writing is first-class, and current work gets the cover-story treatment.

### 2. Lab notebook: "the investigator's notebook"
`mockups/2-lab-notebook/`. Leans on the MD PhD: projects are *experiments*, essays are numbered *observations*. **Type:** IBM Plex Mono for structure and headings, IBM Plex Serif for prose, and Caveat as hand-written margin notes ("← received by fax, 2019", "start here →"). **Colour:** graph paper (`#f8f6ef` with a 24 px blue grid and a 120 px major grid), blueprint-blue ink `#2449b8`, highlighter yellow `#fff05a` (plus green and pink to code the three writing sections), and a red "IN PROGRESS" rubber stamp that echoes the "RECEIVED" stamp on the fax. **Grid:** a 24 px module and a red notebook-margin rule, with dates, figure and plate numbers sitting in the margin. The project page is a write-up (§1 Background, §2 Specimen, §3 Hypothesis & method, §4 Expected result). The writing index is a log table numbered by each essay's real position in the 51-post archive. **Motion:** highlighter sweeps under titles on hover, buttons lift off their offset shadows. **Imagery:** images are taped in like specimens (polaroid portrait with tape, Fig. 1 fax with a red ring, the app icons as "Plate II", and the `NovelStimsOptim.jpg` shape stimuli as "Plate III"). *Point of view:* the scientist who builds, with the working shown.

### 3. Terminal / brutalist: "ps aux | grep ali"
`mockups/3-terminal/`. The engineer's version: loud, fast, honest. **Type:** Archivo at its narrowest and heaviest (wdth 62, wght 900), set in capitals at up to 318 px, against JetBrains Mono for everything else. **Colour:** near-black `#0b0b0b`, off-white and one acid lime `#c6ff1a`, plus a warning red used only for strike-throughs and diff deletions. **Grid:** hard 1 px cells on a 12-column grid with no radius and no shadows. Every section is labelled like a command (`ps aux`, `ls -l ~/shipped/2011-2013`, `grep -r "input" ~/writing`, `man ali`). The project page is a README: badges, the four steps struck through in red, a `git diff` of the lab workflow (red `- someone reads the fax`, lime `+ HappyPathology converts …`) and an ASCII flow diagram. **Motion:** a blinking cursor, a lime ticker of what's running, and instant hover inversions with no easing on purpose. Keyboard shortcuts n/w/r/a are the only JS. **Imagery:** every photo is a lime/black duotone (greyscale + contrast, multiplied onto lime) that flips to the original on hover. App icons are greyscale until hovered. *Point of view:* a builder's status page that you read like a shell session.

### 4. Gallery: "works, 2011–2026"
`mockups/4-gallery/`. Treats Ali's output as an exhibition, and takes its palette from art he has already made: the typographic wallpapers. **Type:** Bricolage Grotesque at weight 800 with tight negative tracking for wall titles and posters, and Instrument Serif italic for room numbers and museum labels ("*There's a Better Way*, 2026. Software; paper, fax, PDF. ● Work in progress"). **Colour:** each section is a painted wall. Cream for Room I (from the HappyPathology slide), leaf/lime from the StringBean logo, oxblood from "Don't Be a Monument", coral from "See What They Say", midnight + pink from "Assume Banal Intentions", sky from "Keep Calm". **Grid:** rooms instead of pages (I Now, II Works, III Writing, IV About). Framed works carry museum labels. Side projects sit on a scroll-snap horizontal rail. The apps are a salon hang (an uneven grid of coloured tiles), and the essays are posters, each with one real quote, interleaved with the real wallpapers. **Motion:** frames lift and tilt on hover, posters rise, and the rails snap. **Imagery:** large and framed: the fax slide, the wallpapers at full bleed, app icons as objects on coloured walls, a tilted framed portrait. *Point of view:* the most visual and the most personal; the essays get read *because* the posters make them look like objects worth having.

### If I had to pick
**1 (Editorial)** for longevity, because it serves both the current work and the essays without gimmicks. **4 (Gallery)** if Ali wants the strongest visual identity and is happy to keep producing visuals (posters and wallpapers) for new writing. 2 and 3 are the most distinctive, but they hold onto their metaphor tightly, and each new page has to fit it.

## Facts to confirm before any of this ships
- **App years** (2011, 2011, 2011, 2012, 2013) are inferred from App Store IDs and the "2010–13" note in the issue.
- **"Medicine · Neuroscience · Software"** and **"Physician, neuroscientist"**: inferred from "MD PhD", the essays and the shape-stimulus image. Confirm the PhD field.
- **`NovelStimsOptim.jpg`** is in `images/` but nothing references it. Labelled only as "novel shape stimuli, from the archive".
- **"Born and raised in Iran, now in the US"** comes from "Cruelty of Time vs Cruelty of Space" and "What Do People Do in Small Cities?".
- **HappyPathology "Founder" role**: inferred from "I'm currently working on HappyPathology".
- **LinkedIn / Letterboxd handles** come from `_config.yml` and the Astro home page (`alimoeeny`). PR #73 noted that Letterboxd may be `moeeny`.
- **The bio sentence** ("builds software for medicine") is new copy and needs Ali's wording.

## Screenshots
Each mockup has `shots/{index,project,writing}-{desktop,mobile}.jpg`, full-page at 1440 and 390 px wide. They are embedded in the PR description.
