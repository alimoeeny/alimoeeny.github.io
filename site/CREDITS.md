# Credits

The coming-soon page is plain HTML, CSS and JavaScript with no dependencies.
Everything it uses is listed here.

## The geometric pattern (`js/pattern.js`)

The pattern is drawn with **Hankin's "polygons in contact" method**: tile the
plane with regular polygons, shoot two rays from every edge midpoint at a
contact angle, and stop each ray at its first crossing with another ray.

Prior art:

- **E. H. Hankin (1925)**, "On Some Discoveries of the Methods of Design
  Employed in Mohammedan Art", *Journal of the Society of Arts*. The original
  description of the method.
- **Craig S. Kaplan (2005)**, "Islamic Star Patterns from Polygons in Contact",
  *Graphics Interface 2005*. The formalisation used here. The technique and the
  traditional patterns are public domain.
- **The Coding Train, challenge #54 ("Star Patterns")** by Daniel Shiffman —
  <https://github.com/CodingTrain/website-archive> (`CC_054.1_StarPatterns`),
  MIT licensed. This implementation follows that best-known implementation of
  the method (same parameter names `angle`/`delta`, same starting tilings, same
  ray-termination heuristic: keep the crossing with the smallest sum of the two
  ray lengths). The MIT notice is included below and in the header of
  `js/pattern.js`.
- **mulberry32** pseudorandom generator by **Tommy Ettinger**, public domain
  (CC0). Used verbatim as `rng()`.
- The ray-intersection maths is the standard line-intersection formula (as
  popularised by **Paul Bourke**).

The engine was written for this site (rounds 3–8 of the design proposals) and
trimmed for this page. Per the round-8 review (#120) and issue #127, only
tilings that make no six-pointed stars ship: `6.6.6` is excluded because its
cells close into hexagrams, and `4.6.12` is excluded for the same reason — its
hexagonal cells close into hexagrams at the round-8 contact angles (verified
geometrically by `tests/hexagram-check.mjs`). The page ships only `4.8.8` and
`4.4`, which have no hexagonal cells; all 9999 seeds are checked, and 20 seeds
are also rendered as a contact sheet (`tests/shots/seeds-20-contact.png`).

### MIT notice (The Coding Train)

```
MIT License

Copyright (c) 2017 Daniel Shiffman

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Fonts (self-hosted, `fonts/`)

No request is made to any other host. Both fonts are under the **SIL Open Font
License 1.1**; the full licence texts ship alongside them.

- **Lalezar** — Copyright 2015 The Lalezar Project Authors
  (<https://github.com/BornaIz/Lalezar>). Used for the poster line.
  `fonts/lalezar.woff2`, licence: `fonts/LICENSE-Lalezar.txt`.
  From `@fontsource/lalezar` 6.0.1, Latin subset, unchanged.
- **Bricolage Grotesque** — Copyright 2022 The Bricolage Grotesque Project
  Authors (<https://github.com/ateliertriay/bricolage>). Used for the name line
  and all text. `fonts/bricolage-grotesque.woff2` (variable weight 200–800),
  licence: `fonts/LICENSE-Bricolage-Grotesque.txt`.
  From `@fontsource-variable/bricolage-grotesque` 6.0.1, Latin subset, unchanged.

## Favicon

The red mark the live site already uses (`favicon.ico`, `favicon.png`), copied
byte for byte from `public/`.

## Palette and type direction

The palette (deep blue ground, Firoozeh `--turq-lt`, Isfahan khaki
`--saffron`/`--gold`) and the poster typography come from the round-8 design
proposals for this site, as corrected by the round-8 review (#120): Iranian
modern — geometry as texture, never as an emblem.
