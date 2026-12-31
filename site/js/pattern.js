/*
 * pattern.js — the live geometric pattern for the home page.
 * Trimmed from proposals/2026-12-r8/assets/js/girih.js for issues #127/#132:
 * line field + tile band + the three project tiles (hover sweep and accent
 * recolour kept from the round-8 home hero), no review mode, no Nowruz, no
 * star cursor, no isolated star icons. Tilings: 4.8.8 and 4.4 only. 6.6.6 is
 * excluded
 * because its cells close into six-pointed stars (hexagrams, #120 A5);
 * 4.6.12 is excluded for the same reason: its hexagonal cells close into
 * hexagrams at the round-8 contact angles (verified geometrically by
 * tests/hexagram-check.mjs — e.g. seed 78 lands within 0.003 of the exact
 * Star-of-David ratio). 4.8.8 and 4.4 have no hexagonal cells, so no
 * six-pointed star can appear in any seed.
 *
 * Method and prior art
 * --------------------
 * The patterns are drawn with Hankin's "polygons in contact" method:
 * tile the plane with regular polygons, shoot two rays from every edge
 * midpoint into the polygon at a contact angle, and stop each ray where
 * it first meets another ray (the crossing with the smallest sum of the
 * two ray lengths). The angle turns a plain grid (0 deg) into stars.
 *
 *   - E. H. Hankin, "On Some Discoveries of the Methods of Design Employed
 *     in Mohammedan Art", Journal of the Society of Arts, 1925.
 *   - Craig S. Kaplan, "Islamic Star Patterns from Polygons in Contact",
 *     Graphics Interface 2005. The technique and the traditional patterns
 *     are public domain.
 *   - Daniel Shiffman, The Coding Train challenge #54 ("Star Patterns"),
 *     https://github.com/CodingTrain/website-archive (CC_054.1_StarPatterns).
 *     This implementation follows that best-known implementation of the
 *     method: the same parameter names (angle, delta), the same starting
 *     tilings and the same ray-termination heuristic. The Coding Train
 *     code is MIT licensed; its notice is included below and in CREDITS.md.
 *   - rng() is mulberry32 by Tommy Ettinger (public domain / CC0).
 *   - The ray-intersection maths is the standard line-intersection formula
 *     (as popularised by Paul Bourke).
 *
 * MIT License (The Coding Train, prior art for the Hankin implementation)
 *
 * Copyright (c) 2017 Daniel Shiffman
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
(function (root) {
  'use strict';

  var DEG = Math.PI / 180;

  /* mulberry32 — Tommy Ettinger, public domain */
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- per-visit seed (?seed= pins it; nothing on the page shows it) ---------- */
  var KEY = 'site:visit-seed';
  function readSeed() {
    var q = new URLSearchParams(location.search).get('seed');
    if (q && /^\d+$/.test(q)) return parseInt(q, 10) % 10000;
    var s = null;
    try { s = sessionStorage.getItem(KEY); } catch (e) { /* file:// or private mode */ }
    if (s && /^\d+$/.test(s)) return parseInt(s, 10);
    var n = 1 + Math.floor(Math.random() * 9999);
    try { sessionStorage.setItem(KEY, String(n)); } catch (e) { /* ignore */ }
    return n;
  }
  var visitSeed = null;
  function visit() {
    if (visitSeed == null) visitSeed = readSeed();
    return { n: visitSeed };
  }

  /* 6.6.6 and 4.6.12 are deliberately absent: their hexagonal cells close
   * into hexagrams (#120 A5, #127). Only tilings without hexagons ship. */
  var TILINGS = ['4.8.8', '4.4', '4.8.8'];
  var ANGLES = { '4.8.8': [58, 70], '4.4': [54, 68] };

  function params(seed) {
    var r = rng(seed * 7919 + 17);
    var tiling = TILINGS[Math.floor(r() * TILINGS.length)];
    var lim = ANGLES[tiling];
    var angle = lim[0] + r() * (lim[1] - lim[0]);
    var delta = r() < 0.45 ? 0 : 0.08 + r() * 0.22;
    var perm = [0, 1, 2, 3];
    for (var i = 3; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
    return { tiling: tiling, angle: Math.round(angle * 10) / 10, delta: Math.round(delta * 100) / 100, perm: perm };
  }

  /* ---------- geometry ---------- */
  function polygon(cx, cy, n, side, startDeg, role) {
    var R = side / (2 * Math.sin(Math.PI / n));
    var pts = [];
    for (var k = 0; k < n; k++) {
      var a = (startDeg + k * 360 / n) * DEG;
      pts.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]);
    }
    return { n: n, role: role || 0, c: [cx, cy], pts: pts, R: R };
  }

  function tiling(name, W, H, s) {
    var out = [], i, j, nx, ny;
    if (name === '4.8.8') {
      var a = s * (1 + Math.SQRT2);
      nx = Math.ceil(W / a) + 1; ny = Math.ceil(H / a) + 1;
      for (i = -1; i <= nx; i++) for (j = -1; j <= ny; j++) {
        out.push(polygon(i * a, j * a, 8, s, 22.5, 0));
        out.push(polygon(i * a + a / 2, j * a + a / 2, 4, s, 0, 1));
      }
    } else { /* 4.4 */
      nx = Math.ceil(W / s) + 1; ny = Math.ceil(H / s) + 1;
      for (i = -1; i <= nx; i++) for (j = -1; j <= ny; j++) {
        out.push(polygon(i * s + s / 2, j * s + s / 2, 4, s, 45, (i + j) & 1 ? 1 : 0));
      }
    }
    return out;
  }

  function hankins(poly, angleDeg, delta) {
    var P = poly.pts, n = P.length, th = angleDeg * DEG, hs = [];
    var cx = poly.c[0], cy = poly.c[1];
    var c = Math.cos(th), s = Math.sin(th);
    for (var i = 0; i < n; i++) {
      var a = P[i], b = P[(i + 1) % n];
      var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      var ex = b[0] - a[0], ey = b[1] - a[1], L = Math.hypot(ex, ey);
      ex /= L; ey /= L;
      var nx = -ey, ny = ex;
      if ((cx - mx) * nx + (cy - my) * ny < 0) { nx = -nx; ny = -ny; }
      var dl = (delta || 0) * L / 2;
      // ray leaning back toward vertex a (starts nudged toward b), and the mirror one
      hs.push({ x: mx + ex * dl, y: my + ey * dl, dx: -ex * c + nx * s, dy: -ey * c + ny * s, edge: i, side: 0 });
      hs.push({ x: mx - ex * dl, y: my - ey * dl, dx: ex * c + nx * s, dy: ey * c + ny * s, edge: i, side: 1 });
    }
    var lim = poly.R * 2.2;
    for (var p = 0; p < hs.length; p++) {
      var h = hs[p], best = Infinity, bx = h.x, by = h.y;
      for (var q = 0; q < hs.length; q++) {
        var g = hs[q];
        if (g.edge === h.edge) continue;
        var den = h.dx * g.dy - h.dy * g.dx;
        if (Math.abs(den) < 1e-9) continue;
        var qx = g.x - h.x, qy = g.y - h.y;
        var t = (qx * g.dy - qy * g.dx) / den;
        var u = (qx * h.dy - qy * h.dx) / den;
        if (t > 1e-6 && u > 1e-6 && t < lim && u < lim) {
          var sum = t + u;
          if (sum < best) { best = sum; bx = h.x + h.dx * t; by = h.y + h.dy * t; }
        }
      }
      h.ex = bx; h.ey = by;
    }
    return hs;
  }

  /* the star inside one polygon: midpoint -> ray end -> next midpoint ... */
  function starOf(hs) {
    var pts = [], n = hs.length / 2;
    for (var i = 0; i < n; i++) {
      var h1 = hs[i * 2 + 1];
      pts.push([h1.x, h1.y], [h1.ex, h1.ey]);
    }
    return pts;
  }

  function build(name, W, H, s, angle, delta) {
    var polys = tiling(name, W, H, s);
    var keep = [], segs = [], mids = [];
    var pad = s * 3;
    for (var i = 0; i < polys.length; i++) {
      var p = polys[i];
      if (p.c[0] < -pad || p.c[1] < -pad || p.c[0] > W + pad || p.c[1] > H + pad) continue;
      p.hs = hankins(p, angle, delta);
      p.star = starOf(p.hs);
      keep.push(p);
      for (var k = 0; k < p.hs.length; k++) {
        var h = p.hs[k];
        segs.push(h.x, h.y, h.ex, h.ey);
        mids.push((h.x + h.ex) / 2, (h.y + h.ey) / 2);
      }
    }
    return { polys: keep, segs: new Float32Array(segs), mids: new Float32Array(mids) };
  }

  function path(ctx, pts) {
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }

  function segPath(ctx, segs) {
    ctx.beginPath();
    for (var i = 0; i < segs.length; i += 4) { ctx.moveTo(segs[i], segs[i + 1]); ctx.lineTo(segs[i + 2], segs[i + 3]); }
  }

  /* ---------- colours (CSS custom properties on the canvas) ---------- */
  function cssVar(el, name, fallback) {
    var v = getComputedStyle(el).getPropertyValue(name).trim();
    return v || fallback;
  }
  function readColors(el) {
    return {
      ground: cssVar(el, '--g-ground', 'transparent'),
      line: cssVar(el, '--g-line', 'rgba(216,169,59,.34)'),
      glow: cssVar(el, '--g-glow', '#f4c95d'),
      strap: cssVar(el, '--g-strap', '#f5ecd7'),
      edge: cssVar(el, '--g-strap-edge', '#0f1430'),
      tiles: [
        cssVar(el, '--tile-1', '#1d3fa6'),
        cssVar(el, '--tile-2', '#1fa8a0'),
        cssVar(el, '--tile-3', '#f2a516'),
        cssVar(el, '--tile-4', '#c8243a')
      ]
    };
  }

  /* paint polygons in "tile" (glazed) or "line" (glowing strapwork) style */
  function paint(ctx, geo, W, H, col, style) {
    ctx.clearRect(0, 0, W, H);
    if (col.ground && col.ground !== 'transparent') { ctx.fillStyle = col.ground; ctx.fillRect(0, 0, W, H); }
    var perm = style.perm || [0, 1, 2, 3];
    if (style.mode === 'tile') {
      for (var i = 0; i < geo.polys.length; i++) {
        var p = geo.polys[i];
        ctx.beginPath(); path(ctx, p.pts);
        ctx.fillStyle = col.tiles[perm[p.role % 4]];
        ctx.fill();
        ctx.beginPath(); path(ctx, p.star);
        ctx.fillStyle = col.tiles[perm[(p.role + 2) % 4]];
        ctx.fill();
      }
      var sw = style.strap || 3.2;
      segPath(ctx, geo.segs);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = col.edge; ctx.lineWidth = sw + 2.4; ctx.stroke();
      ctx.strokeStyle = col.strap; ctx.lineWidth = sw; ctx.stroke();
    } else {
      segPath(ctx, geo.segs);
      ctx.lineCap = 'round';
      ctx.strokeStyle = style.accent || col.line;
      ctx.globalAlpha = style.accent ? 0.55 : 1;
      ctx.lineWidth = style.width || 1.15;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  /* ---------- live canvas ----------
   * bloom on arrival, glow under the cursor, ripple on click.
   * With prefers-reduced-motion the caller passes bloom:false and
   * interactive:false, so the pattern is painted once and stands still. */
  function mount(canvas, o) {
    var opt = Object.assign({
      mode: 'line', scale: 44, interactive: true, bloom: true, glowRadius: 190,
      strap: 3.2, width: 1.15, track: null
    }, o || {});
    var seed = opt.seed != null ? opt.seed : visit().n;
    var prm = params(seed);
    var name = opt.tiling || prm.tiling;
    var angle = opt.angle != null ? opt.angle : prm.angle;
    var delta = opt.delta != null ? opt.delta : prm.delta;
    var ctx = canvas.getContext('2d');
    var reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var W = 0, H = 0, dpr = 1, geo = null, col = null;
    var layer = document.createElement('canvas'), lctx = layer.getContext('2d');
    var mouse = { x: -1e5, y: -1e5, on: false };
    var ripples = [];
    var bloomT0 = opt.bloom && !reduce ? -1 : 0;
    var accent = null, pending = null;
    var raf = 0, visible = true, needLayer = true;

    function resize() {
      var r = canvas.getBoundingClientRect();
      var w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
      dpr = Math.min(root.devicePixelRatio || 1, 2);
      if (w === W && h === H && canvas.width === Math.round(w * dpr)) return;
      W = w; H = h;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      rebuild();
    }
    function rebuild() {
      geo = build(name, W, H, opt.scale, angle, delta);
      needLayer = true;
      kick();
    }
    function paintLayer() {
      col = readColors(canvas);
      if (layer.width !== canvas.width || layer.height !== canvas.height) { layer.width = canvas.width; layer.height = canvas.height; }
      lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paint(lctx, geo, W, H, col, { mode: opt.mode, perm: prm.perm, strap: opt.strap, width: opt.width, accent: accent });
      needLayer = false;
    }

    function frame(now) {
      raf = 0;
      if (!geo) return;
      if (needLayer) paintLayer();
      if (bloomT0 === -1) bloomT0 = now;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      var busy = false;
      var bloomR = Infinity;
      if (bloomT0 > 0) {
        var bt = (now - bloomT0) / 1600;
        if (bt < 1) {
          var e = 1 - Math.pow(1 - bt, 3);
          bloomR = e * Math.hypot(W, H) * 0.62;
          busy = true;
        } else bloomT0 = 0;
      }
      if (bloomR < Infinity) {
        ctx.save();
        ctx.beginPath(); ctx.arc(W / 2 * dpr, H / 2 * dpr, bloomR * dpr, 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(layer, 0, 0);
        ctx.restore();
      } else {
        ctx.drawImage(layer, 0, 0);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // glow: bloom front, cursor, ripples
      var segs = geo.segs, mids = geo.mids, R = opt.glowRadius;
      var buckets = [[], [], [], []];
      var live = ripples.filter(function (r) { return now - r.t0 < 1500; });
      ripples = live;
      if (live.length) busy = true;
      var front = bloomR < Infinity;
      if (mouse.on || live.length || front) {
        for (var i = 0, m = 0; i < segs.length; i += 4, m += 2) {
          var x = mids[m], y = mids[m + 1], a = 0, d;
          if (mouse.on) {
            d = Math.hypot(x - mouse.x, y - mouse.y);
            if (d < R) a = Math.pow(1 - d / R, 1.6);
          }
          for (var k = 0; k < live.length; k++) {
            var rp = live[k], age = (now - rp.t0) / 1500, rr = age * Math.max(W, H) * 0.9;
            d = Math.abs(Math.hypot(x - rp.x, y - rp.y) - rr);
            if (d < 34) a = Math.max(a, (1 - d / 34) * (1 - age));
          }
          if (front) {
            d = Math.abs(Math.hypot(x - W / 2, y - H / 2) - bloomR);
            if (d < 40) a = Math.max(a, 1 - d / 40);
          }
          if (a > 0.04) buckets[Math.min(3, Math.floor(a * 4))].push(i);
        }
      }
      ctx.lineCap = 'round';
      ctx.strokeStyle = accent || col.glow;
      var prevOp = ctx.globalCompositeOperation;
      if (opt.mode === 'line') ctx.globalCompositeOperation = 'lighter';
      for (var b = 0; b < 4; b++) {
        if (!buckets[b].length) continue;
        ctx.globalAlpha = (b + 1) / 4;
        ctx.lineWidth = opt.mode === 'tile' ? opt.strap * 0.9 : 1.6 + b * 0.5;
        ctx.beginPath();
        for (var q = 0; q < buckets[b].length; q++) {
          var s = buckets[b][q];
          ctx.moveTo(segs[s], segs[s + 1]); ctx.lineTo(segs[s + 2], segs[s + 3]);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = prevOp;
      if (busy && visible) kick();
    }
    /* offscreen canvases are paused: no frames are scheduled while hidden;
       the IntersectionObserver kicks once when the canvas comes back */
    function kick() { if (!raf && visible) raf = root.requestAnimationFrame(frame); }

    /* hover/focus sweep: ease the contact angle (round-8 home hero) */
    function setAngle(a) {
      if (Math.abs(a - angle) < 0.15) return;
      pending = a;
      root.requestAnimationFrame(function () {
        if (pending == null) return;
        angle = pending; pending = null;
        if (W) rebuild();
      });
    }
    /* recolour the field under a hovered tile (round-8 accent) */
    function setAccent(c) {
      c = c || null;
      if (c === accent) return;
      accent = c;
      needLayer = true;
      kick();
    }

    function local(ev) {
      var r = canvas.getBoundingClientRect();
      return { x: ev.clientX - r.left, y: ev.clientY - r.top, inside: ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom };
    }
    var target = opt.track || canvas;
    function onMove(ev) {
      if (ev.pointerType === 'touch' || !visible) return;
      var p = local(ev);
      mouse.x = p.x; mouse.y = p.y; mouse.on = p.inside;
      kick();
    }
    function onLeave() { mouse.on = false; kick(); }
    function onDown(ev) {
      var p = local(ev);
      if (!p.inside || reduce) return;
      ripple(p.x, p.y);
    }
    function ripple(x, y) {
      ripples.push({ x: x, y: y, t0: performance.now() });
      kick();
    }
    if (opt.interactive && !reduce) {
      target.addEventListener('pointermove', onMove, { passive: true });
      target.addEventListener('pointerleave', onLeave, { passive: true });
      target.addEventListener('pointerdown', onDown, { passive: true });
    }

    var ro = root.ResizeObserver ? new ResizeObserver(function () { resize(); }) : null;
    if (ro) ro.observe(canvas); else root.addEventListener('resize', resize);
    var io = root.IntersectionObserver ? new IntersectionObserver(function (es) {
      visible = es[es.length - 1].isIntersecting;
      if (!visible) mouse.on = false;
      if (visible) kick();
    }) : null;
    if (io) io.observe(canvas);

    resize();
    return {
      get angle() { return angle; },
      get params() { return { tiling: name, angle: angle, delta: delta, seed: seed }; },
      setAngle: setAngle,
      accent: setAccent,
      ripple: ripple,
      destroy: function () {
        if (ro) ro.disconnect(); if (io) io.disconnect();
        target.removeEventListener('pointermove', onMove);
        target.removeEventListener('pointerleave', onLeave);
        target.removeEventListener('pointerdown', onDown);
      }
    };
  }

  root.Pattern = {
    rng: rng, visit: visit, params: params, polygon: polygon, tiling: tiling,
    hankins: hankins, starOf: starOf, build: build, paint: paint, readColors: readColors,
    path: path, segPath: segPath, mount: mount
  };
})(window);
