/*
 * girih.js: a tiny generator for Islamic geometric star patterns.
 *
 * Method: Hankin's "polygons in contact". Take a periodic tiling of regular
 * polygons; from the midpoint of every edge send two rays into each polygon,
 * each tilted by the contact angle θ from the edge. Rays from neighbouring
 * midpoints meet near the shared vertex. The broken lines that result are the
 * classic girih straps; the shape they enclose inside each polygon is its star.
 * Changing θ (about 30°–80°) morphs the whole pattern, which is what the
 * prototypes animate.
 *
 * Plain script, no modules, so it works from file://. Exposes window.Girih.
 * Round 4: unchanged from round 3 except nextNowruz() for the live countdown.
 */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2;

  // A regular polygon with n sides, inradius r, first edge normal at angle phi.
  function regular(cx, cy, n, side, phi, kind) {
    const R = side / (2 * Math.sin(Math.PI / n));
    const verts = [];
    for (let k = 0; k < n; k++) {
      const a = phi + (k + 0.5) * TAU / n - TAU / n; // vertices sit between normals
      verts.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]);
    }
    return { cx, cy, n, verts, kind: kind || 'p' + n, R };
  }

  const TILINGS = {
    // 4.8.8: octagons and squares -> eight-pointed stars (very common in Persian tilework)
    '4.8.8': function (L, b) {
      const s = L * (1 + Math.SQRT2), out = [];
      const i0 = Math.floor(b.x0 / s) - 1, i1 = Math.ceil(b.x1 / s) + 1;
      const j0 = Math.floor(b.y0 / s) - 1, j1 = Math.ceil(b.y1 / s) + 1;
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        out.push(regular(i * s, j * s, 8, L, 0, 'oct'));
        out.push(regular((i + 0.5) * s, (j + 0.5) * s, 4, L, Math.PI / 4, 'sq'));
      }
      return out;
    },
    // 4.6.12: dodecagons, hexagons, squares -> twelve-pointed rosettes
    '4.6.12': function (L, b) {
      const r12 = L * (2 + Math.sqrt(3)) / 2, D = 2 * r12 + L, out = [];
      const h = D * Math.sqrt(3) / 2;
      const j0 = Math.floor(b.y0 / h) - 1, j1 = Math.ceil(b.y1 / h) + 1;
      for (let j = j0; j <= j1; j++) {
        const off = (j & 1) ? D / 2 : 0;
        const i0 = Math.floor((b.x0 - off) / D) - 1, i1 = Math.ceil((b.x1 - off) / D) + 1;
        for (let i = i0; i <= i1; i++) {
          const x = i * D + off, y = j * h;
          out.push(regular(x, y, 12, L, 0, 'dod'));
          // squares on three of the six lattice edges (0°, 60°, 120°)
          for (const a of [0, Math.PI / 3, 2 * Math.PI / 3]) {
            out.push(regular(x + Math.cos(a) * D / 2, y + Math.sin(a) * D / 2, 4, L, a, 'sq'));
          }
          // hexagons at the centroids of the two triangles above-right
          const rc = D / Math.sqrt(3);
          for (const a of [Math.PI / 6, Math.PI / 2]) {
            out.push(regular(x + Math.cos(a) * rc, y + Math.sin(a) * rc, 6, L, Math.PI / 6, 'hex'));
          }
        }
      }
      return out;
    },
    // 6.6.6: hexagons -> six-pointed stars and the hexagram lattice
    '6.6.6': function (L, b) {
      const r = L * Math.sqrt(3) / 2, D = 2 * r, h = D * Math.sqrt(3) / 2, out = [];
      const j0 = Math.floor(b.y0 / h) - 1, j1 = Math.ceil(b.y1 / h) + 1;
      for (let j = j0; j <= j1; j++) {
        const off = (j & 1) ? D / 2 : 0;
        const i0 = Math.floor((b.x0 - off) / D) - 1, i1 = Math.ceil((b.x1 - off) / D) + 1;
        for (let i = i0; i <= i1; i++) out.push(regular(i * D + off, j * h, 6, L, 0, 'hex'));
      }
      return out;
    },
    // 3.12.12: dodecagons and triangles -> twelve-pointed stars in a tighter weave
    '3.12.12': function (L, b) {
      const r12 = L * (2 + Math.sqrt(3)) / 2, D = 2 * r12, h = D * Math.sqrt(3) / 2, out = [];
      const j0 = Math.floor(b.y0 / h) - 1, j1 = Math.ceil(b.y1 / h) + 1;
      for (let j = j0; j <= j1; j++) {
        const off = (j & 1) ? D / 2 : 0;
        const i0 = Math.floor((b.x0 - off) / D) - 1, i1 = Math.ceil((b.x1 - off) / D) + 1;
        for (let i = i0; i <= i1; i++) {
          const x = i * D + off, y = j * h;
          out.push(regular(x, y, 12, L, 0, 'dod'));
          const rc = D / Math.sqrt(3);
          out.push(regular(x + Math.cos(Math.PI / 6) * rc, y + Math.sin(Math.PI / 6) * rc, 3, L, Math.PI / 6 + Math.PI, 'tri'));
          out.push(regular(x + Math.cos(Math.PI / 2) * rc, y + Math.sin(Math.PI / 2) * rc, 3, L, 3 * Math.PI / 2, 'tri'));
        }
      }
      return out;
    }
  };

  function intersect(p, d, q, e) {
    const den = d[0] * e[1] - d[1] * e[0];
    if (Math.abs(den) < 1e-9) return null;
    const t = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / den;
    return [p[0] + d[0] * t, p[1] + d[1] * t];
  }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function norm(v) { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; }

  // Hankin construction for one polygon. Returns the star outline
  // [m0, P0, m1, P1, ...] where m are edge midpoints and P the ray meeting points.
  function hankin(poly, theta) {
    const v = poly.verts, n = v.length, c = [poly.cx, poly.cy];
    const ct = Math.cos(theta), st = Math.sin(theta);
    const mids = v.map((a, i) => { const b = v[(i + 1) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; });
    const inward = mids.map(m => norm(sub(c, m)));
    const star = [];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, V = v[j];                   // shared vertex of edges i and j
      const u1 = norm(sub(V, mids[i])), u2 = norm(sub(V, mids[j]));
      const d1 = [ct * u1[0] + st * inward[i][0], ct * u1[1] + st * inward[i][1]];
      const d2 = [ct * u2[0] + st * inward[j][0], ct * u2[1] + st * inward[j][1]];
      const P = intersect(mids[i], d1, mids[j], d2) || V;
      star.push(mids[i], P);
    }
    return star;
  }

  function build(opts) {
    const t = TILINGS[opts.tiling] || TILINGS['4.8.8'];
    const polys = t(opts.side, opts.bounds);
    return polys;
  }

  // Seeded PRNG (mulberry32)
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
  function fa(x) { return String(x).replace(/[0-9]/g, d => FA_DIGITS[+d]); }

  // Persian (Solar Hijri) date via Intl, with a safe fallback.
  function persianDate(d, opts) {
    try {
      return new Intl.DateTimeFormat('fa-IR-u-ca-persian', opts || { year: 'numeric', month: 'long', day: 'numeric' }).format(d || new Date());
    } catch (e) { return fa((d || new Date()).toISOString().slice(0, 10)); }
  }

  // Days until the next Nowruz (March equinox, ~20/21 March).
  function daysToNowruz(now) {
    now = now || new Date();
    const y = now.getUTCFullYear();
    // approximate equinox instants (UTC) for the next few years
    const eq = { 2026: '2026-03-20T14:46Z', 2027: '2027-03-20T20:25Z', 2028: '2028-03-20T02:17Z', 2029: '2029-03-20T08:01Z', 2030: '2030-03-20T13:52Z' };
    let next = new Date(eq[y] || (y + '-03-20T12:00Z'));
    if (now > next) next = new Date(eq[y + 1] || ((y + 1) + '-03-20T12:00Z'));
    return Math.ceil((next - now) / 864e5);
  }

  // The exact moment of the next Nowruz (Sal-e Tahvil = March equinox), plus the Persian year it starts.
  function nextNowruz(now) {
    now = now || new Date();
    const eq = { 2026: '2026-03-20T14:46Z', 2027: '2027-03-20T20:25Z', 2028: '2028-03-20T02:17Z', 2029: '2029-03-20T08:01Z', 2030: '2030-03-20T13:52Z', 2031: '2031-03-20T19:41Z' };
    let y = now.getUTCFullYear(), at = new Date(eq[y] || (y + '-03-20T12:00Z'));
    if (now > at) { y += 1; at = new Date(eq[y] || (y + '-03-20T12:00Z')); }
    const prev = new Date(eq[y - 1] || ((y - 1) + '-03-20T12:00Z'));
    return { at, year: y - 621, sincePrev: (now - prev) / 864e5 };
  }

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function pathD(pts) {
    return 'M' + pts.map(p => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('L') + 'Z';
  }

  // A round medallion (shamseh) cut out of a tiling, centred on one polygon.
  // Returns an SVG string. opts: tiling, side, theta, radius, line, fills{kind:color}, bg, width, ring
  let uid = 0;
  function medallion(opts) {
    const o = Object.assign({ tiling: '4.8.8', side: 30, theta: 1.18, radius: 100, line: '#d9b45a', width: 2.2, fills: {}, bg: 'none', ring: true }, opts || {});
    const R = o.radius, id = 'gm' + (++uid);
    const polys = build({ tiling: o.tiling, side: o.side, bounds: { x0: -R * 1.4, y0: -R * 1.4, x1: R * 1.4, y1: R * 1.4 } });
    let fills = '', lines = '';
    for (const p of polys) {
      if (Math.hypot(p.cx, p.cy) > R + p.R) continue;
      const d = pathD(hankin(p, o.theta));
      const f = o.fills[p.kind];
      if (f) fills += '<path d="' + d + '" fill="' + f + '"/>';
      lines += '<path d="' + d + '"/>';
    }
    return '<svg class="medallion" viewBox="' + (-R - 4) + ' ' + (-R - 4) + ' ' + (2 * R + 8) + ' ' + (2 * R + 8) + '" aria-hidden="true">' +
      '<defs><clipPath id="' + id + '"><circle r="' + R + '"/></clipPath></defs>' +
      '<circle r="' + R + '" fill="' + o.bg + '"/>' +
      '<g clip-path="url(#' + id + ')">' + fills + '<g fill="none" stroke="' + o.line + '" stroke-width="' + o.width + '" stroke-linejoin="round">' + lines + '</g></g>' +
      (o.ring ? '<circle r="' + R + '" fill="none" stroke="' + o.line + '" stroke-width="' + o.width * 1.2 + '"/>' : '') + '</svg>';
  }

  // A rectangular panel of pattern (for frames, bands, spandrels). Returns an SVG string.
  function panel(opts) {
    const o = Object.assign({ tiling: '4.8.8', side: 20, theta: 1.18, w: 400, h: 400, line: '#fff', width: 1.5, fills: {}, bg: 'none', cls: 'gpanel' }, opts || {});
    const polys = build({ tiling: o.tiling, side: o.side, bounds: { x0: -o.side * 2, y0: -o.side * 2, x1: o.w + o.side * 2, y1: o.h + o.side * 2 } });
    let fills = '', lines = '';
    for (const p of polys) {
      if (p.cx < -p.R || p.cy < -p.R || p.cx > o.w + p.R || p.cy > o.h + p.R) continue;
      const d = pathD(hankin(p, o.theta));
      const f = o.fills[p.kind];
      if (f) fills += '<path class="k-' + p.kind + '" d="' + d + '" fill="' + f + '"/>';
      lines += '<path d="' + d + '"/>';
    }
    return '<svg class="' + o.cls + '" viewBox="0 0 ' + o.w + ' ' + o.h + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<rect width="' + o.w + '" height="' + o.h + '" fill="' + o.bg + '"/>' + fills +
      '<g fill="none" stroke="' + o.line + '" stroke-width="' + o.width + '" stroke-linejoin="round">' + lines + '</g></svg>';
  }

  root.Girih = { hash, pathD, medallion, panel, TILINGS: Object.keys(TILINGS), build, hankin, regular, rng, fa, persianDate, daysToNowruz, nextNowruz };
})(window);
