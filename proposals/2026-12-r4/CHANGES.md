# Round 4: what changed since round 3, and why

Round 3 (PR #77) had three concepts. Ali's verdict: **"beautiful"**. He liked 2 (Kashi Arcade) most, then 1 (Girih Engine). 3 (Shamseh) wasn't his style.
Round 4 is **one concept: Kashi Arcade, with a little of the Girih Engine, toned down.** This file covers what changed from round 3 and why.

## 1. One concept, not three

| Kept from **Kashi Arcade** (2) | Taken from **Girih Engine** (1), used sparingly | Dropped |
|---|---|---|
| Pointed arches, one per project, on the first screen | The per-visit girih (`girih.js`, Hankin's method), now only used as **texture** (the arch frames), a **divider** (the band with its № and ↻) and an **interaction** (the footer "loom": move across it and the stars turn) | Concept 3, Shamseh: the three.js medallion and the gold-on-black palette |
| Haft-rangi palette: cobalt, turquoise, saffron, pomegranate | № of the visit in Persian numerals, `?seed=` | The full-screen generative hero canvas |
| Lalezar for Persian display, condensed Bricolage for Latin | The archive drawn as one pattern, now a **strip of 51 stars** on the writing page, with the 15 picks glazed | Cursor glow, click ripples, scroll morphing |
| Nowruz mode, the haft-sin | The Persian date, and the Nowruz countdown | |
| The *inside* door that stays shut | | |
| Pub Club's citation-to-source wall | Magi's fax-to-data demo (no longer scroll-pinned) | |

## 2. Toned down: one hero moment per screen

Round 3's Kashi landing ran about five effects at once. Round 4 gives each screen **one** moment and keeps everything else quiet.

| Screen | Round 3 | Round 4 |
|---|---|---|
| Landing, first screen | Name stamps in, arches rise, tile frames spin in from 1.6× and 22°, hover lifts the panel 16px with a springy ease **and** turns the frame 15° and scales it 1.12× | Arches rise once (1.2 s, no bounce). Hover does one thing: the arch's girih "breathes" (the contact angle opens by about 10°) and the panel rises 6px |
| Below the hero | Full-width tile marquee scrubbed by scroll, with 3px ink rules above and below | One thin girih band at 32% opacity, with the visit's № |
| Also running | Flip cards that spin 180° | A plain list. The octagon icon turns 45° on hover |
| Shipped apps | Tiles spin in from 45° with an overshoot, and the cell turns saffron on hover | Small octagons in a calm grid |
| Writing | Pinned section with posters scrolling sideways | **One** poster arch (the hero of this screen) next to a simple list of five |
| Pub Club | Typing loops forever, and tiles spring in from 90° | Types once on arrival, then only when you pick an example. The wall sorts with a short FLIP |
| Magi | (Concept 1) Pinned scrollytelling, with the pattern morphing behind it | A static side-by-side. Hover a field to trace it, or press **Read it** to watch the scan once |

Across every page:
- **More whitespace**: sections sit 88–144px apart (round 3: 50–70px), and the layout is narrower (1320px max).
- **Hairlines instead of slabs**: 1px rules in a warm grey replace the 3px ink borders and the 8–10px offset shadows.
- **Colour lives on the arches.** Everywhere else is ink on glaze with a single cobalt accent. Each project keeps its colour (Magi turquoise, Pub Club saffron, inside ink), and so does each writing room.
- **Uppercase is reserved for display type.** Labels are small mono, and body text is sentence case.
- **No GSAP, ScrollTrigger, Flip or three.js.** All motion is CSS plus small vanilla scripts (the FLIP sort, for example, is 10 lines), which removes roughly 730 KB of vendored libraries. Round 4 has no third-party code.
- **`prefers-reduced-motion` is respected everywhere**: no intro, no breathing, no typing, instant FLIP. Every state change still happens; it just isn't animated.

## 3. Fixes from the #77 review
- **"Grew up in Iran"** replaces "Born in Iran" / "born and raised" in the tagline, the bio and the shared content file.
- **Magi links stay on happypathology.com.** The Magi page lives on Ali's site, and every product link goes to happypathology.com.

## 4. New in round 4
- **Pages**: landing, **Magi** (round 3's Kashi had only Pub Club), Pub Club, writing index, an **essay reader** (`essay.html`, plus `?id=` for the other seven essays whose text we have) and a **404**.
- **Phone layouts designed, not squeezed.** On the landing, the arcade becomes three narrow arches (number, name, state) with a one-line caption list underneath, so all three projects fit on the first screen at 390px. On the Magi page, "side by side" becomes a fax/record switch. The essay gets its own sizes. The writing archive becomes 3 rows of 17 stars.
- **Typographic craft**: a tiled arch initial on each essay, Newsreader for long reading, hanging punctuation, `text-wrap: balance/pretty`, Persian numerals for numbering, and both calendars on every date (14 November 2017 · ۲۳ آبان ۱۳۹۶). One margin note, set apart from Ali's text. A girih star as the end mark.
- **Micro-interactions**: underlines draw in, arrows nudge, a diamond marks the current nav item, links' octagons turn, the inside door knocks back (four replies), "Copy link" confirms, and an "Aa" toggle sets larger essay text.
- **Nowruz**: the header chip **is** the countdown ("Nowruz in ۹۲ days"). Nowruz mode adds a live countdown **to the second** of Sal-e Tahvil, shown in your local time, plus the haft-sin and sabzeh growing at the foot of the arches. It also **turns itself on during the 13 days of the holiday** (until Sizdah Bedar) unless you switch it off.
- **Sound, off by default**: a footer switch, remembered between visits. Sounds play only on explicit clicks, never on hover: a glazed-tile *tink*, a wooden knock on the inside door and a four-note chime for Nowruz. They are synthesised with WebAudio, so there are no audio files.
- **The time in Tehran** sits next to today's Persian date in the About section.
- **Print stylesheet**: ink only, no tiles, and links spelled out. The landing prints as a one-page summary, and the essay prints as a clean article.
- **A 404 page**: a tile panel with one star missing. Click the gap and the tile is set.
- **Review mode** (`review.js`): see the README.

## 5. Facts for Ali to confirm before anything ships
- The *inside* name and teaser line ("Not yet", "Something is being built in there").
- The Persian copy is a draft: نوشته‌ها, مغز / ایده / زندگی, به زودی, the haft-sin glosses.
- The new bio line: "Grew up in Iran, and now builds software that reads for medicine: lab faxes at Magi, research papers at Pub Club."
- Magi's status, "Building", and the illustrative fax (it is not the product's real interface).
- Quoting Pub Club's example answers (all from the public pubclub.health home page).
- The 404's line about carpet weavers leaving one deliberate flaw is phrased as folklore ("are said to").
- The margin notes on two essays (Magi and the 2017 essay; "grew up in Iran" on *Cruelty of Time vs Space*).
