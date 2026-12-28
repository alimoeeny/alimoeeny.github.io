# Website round 6 · Kashi × Girih, after Ali's review of round 5

Round 6 applies Ali's 17 review comments on round 5 (#110, PR #94). It keeps what he liked and changes what he flagged. Everything here runs offline from disk: no server, no build step, no third-party scripts or fonts.

**Start here:** open `index.html` in a browser.
**What changed and why, comment by comment:** [CHANGES.md](CHANGES.md).

## Pages

| Page | What to look at |
|---|---|
| `index.html` | New hero copy (#11), the arcade with switchable arches (#9, #10), the new ticker (#13), the draft slogan (#14), the archive pattern (#15), the Nowruz countdown (#16), and the footer without "Salaam" (#17) |
| `magi.html` | The hero girih (#2), Firoozeh title (#3), khaki line (#4), and the fax-to-order story with readable captions (#8) |
| `pubclub.html` | Typed example question, with citations that light up their source in the wall |
| `writing.html` | All 52 posts as one star pattern, with filters by year and picks |
| `essay.html` | Long reading on sand at 20px, with reading progress, larger text and copy link |
| `about.html` | The headshot slot (arch-framed), facts, and `[Ali writes: …]` placeholders for the bio |
| `404.html` | A missing tile you can set back |
| **`arches.html`** | **The seven arch outlines side by side, on dark and light grounds, for Ali to pick (#9)** |

## Things to try

- **Arch shape:** add `?arch=` to any page: `pointed` (round 5), `four-centred`, `ogee`, `horseshoe`, `iwan`, `mihrab`, or `cusped` as an extra. It's remembered for the visit. You can also use the picker under the arcade, or **Use this shape** on `arches.html`.
- **Girih:** move the pointer over the header frieze, the hero, the arches or the footer. Click to send a ripple. Use ↻ in the frieze for a new pattern, or `?seed=1234` to pin one.
- **Review mode:** add `?review` or press the round **R** button at the bottom right. Click any element to comment, then **Send to GitHub** opens a pre-filled `feedback` issue in the same format as #110.
- **Nowruz:** `?nowruz=1` turns on Nowruz mode (sabzeh under the countdown). `?now=2027-03-21` simulates a date.
- **Reduced motion:** with the OS setting on, the pattern doesn't breathe or ripple, the ticker stops and wraps, and the arches don't animate in.

## Files

```
index.html magi.html pubclub.html writing.html essay.html about.html 404.html arches.html
assets/css/r6.css          one stylesheet: tokens, type, components, pages, print
assets/js/girih.js         Hankin girih engine (488 and hex), pointer, ripple, breathing, seed
assets/js/arch.js          the arch outlines, ?arch=, pixel-exact clip paths and the outline draw-in
assets/js/site.js          frieze/footer girih, ticker, Nowruz countdown, current nav item
assets/js/archive.js       the archive-as-pattern (one star per post)
assets/js/posts-data.js    generated from the repo's real posts (tools/build-archive.py)
assets/js/review.js        review mode
assets/js/{magi,pubclub,writing,essay,lost}.js   page behaviour
tools/build-archive.py     regenerates posts-data.js from _posts/ and src/pages/posts/
tools/check-pages.py       static checks: name, no Arabic script or Nastaliq, contrast, links, review on every page
tools/preview.py           pure-Python port of the arch and girih geometry, renders shots/*.png
shots/arches-sheet.png     all seven arches with a girih inside (from preview.py)
shots/girih-sheet.png      the two tilings at three contact angles (from preview.py)
```

Checks: `python3 tools/check-pages.py` (all pass), `python3 tools/preview.py`.
