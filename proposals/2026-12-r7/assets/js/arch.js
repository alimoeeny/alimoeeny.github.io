/* arch.js · round 7 (#9), ported from round 6's arch.js.
   Switch the outline of every arch on the site with ?arch=<id> (remembered for
   the visit), or pick one on arches.html.

     pointed      round 5's arch (default): left exactly as r5.css draws it
     four-centred Persian four-centred arch (Tudor-like), low and broad
     ogee         keel / ogee: convex haunches turning concave to a point
     horseshoe    round horseshoe, wider than its opening
     iwan         pishtaq: rectangular frame around a pointed arch
     mihrab       rounded (semicircular) mihrab niche
     cusped       multifoil (cusped) pointed arch, an extra to compare

   Round 5's arches are three nested layers (.af frame, .ab bone band, .ai
   interior), each masked with the --arch SVG in r5.css. For the default
   (pointed) this script changes nothing, so the default look is round 5's.
   For any other shape it swaps each layer's mask for a pixel-exact clip-path
   computed for that layer's own size, so the layers stay concentric.
*/
(function () {
  'use strict';

  var SHAPES = {
    'pointed':      { name: 'Pointed (round 5)', note: 'Round 5\u2019s arch, unchanged: a pointed top on straight jambs, flat at the bottom. Calm, upright, reads as a door.' },
    'four-centred': { name: 'Four-centred (Persian)', note: 'The Safavid workhorse: tight curves at the shoulders, a long flat rise to a soft point. Broad and low, like the iwans of Isfahan.' },
    'ogee':         { name: 'Ogee / keel', note: 'Convex haunches that turn concave near the top and meet in a sharp keel. The most decorative, the most \u201cminiature painting\u201d.' },
    'horseshoe':    { name: 'Horseshoe', note: 'A circle that bulges past its opening. Strong silhouette; more Andalusian and Maghrebi than Persian.' },
    'iwan':         { name: 'Iwan / pishtaq', note: 'A rectangular portal frame with the pointed arch set inside it, the tile showing in the spandrels. Most architectural.' },
    'mihrab':       { name: 'Rounded mihrab', note: 'A semicircular niche on straight jambs. The softest and the most legible at small sizes.' },
    'cusped':       { name: 'Cusped (multifoil)', note: 'A pointed arch with small lobes cut into the curve. Ornate; best kept to one hero arch, not a whole arcade.' }
  };
  var ALIASES = { 'four-centered': 'four-centred', 'tudor': 'four-centred', 'persian': 'four-centred', 'keel': 'ogee', 'pishtaq': 'iwan', 'round': 'mihrab', 'rounded': 'mihrab', 'door': 'pointed', 'multifoil': 'cusped' };
  var DEFAULT = 'pointed';
  var KEY = 'r7:arch';

  function normalise(id) {
    id = String(id || '').toLowerCase().trim();
    id = ALIASES[id] || id;
    return SHAPES[id] ? id : null;
  }

  function current() {
    var q = normalise(new URLSearchParams(location.search).get('arch'));
    if (q) { try { sessionStorage.setItem(KEY, q); } catch (e) { /* ignore */ } return q; }
    try { return normalise(sessionStorage.getItem(KEY)) || DEFAULT; } catch (e) { return DEFAULT; }
  }

  function f(n) { return Math.round(n * 100) / 100; }

  /* Path for a w×h box, apex at y=0, flat bottom at y=h (from round 6). */
  function path(id, w, h) {
    var s, a, r;
    switch (id) {
      case 'four-centred': {
        var r1 = .25 * w, th = 55 * Math.PI / 180, r2 = 1.1 * w;
        var px = r1 - r1 * Math.cos(th), pyo = -r1 * Math.sin(th);
        var c2x = px + r2 * Math.cos(th), c2yo = pyo + r2 * Math.sin(th);
        var rise = -(c2yo - Math.sqrt(r2 * r2 - Math.pow(w / 2 - c2x, 2)));
        s = Math.min(rise, h * .9);
        return 'M0,' + f(h) + ' L0,' + f(s) +
          ' A' + f(r1) + ',' + f(r1) + ' 0 0 1 ' + f(px) + ',' + f(s + pyo) +
          ' A' + f(r2) + ',' + f(r2) + ' 0 0 1 ' + f(w / 2) + ',' + f(s - rise) +
          ' A' + f(r2) + ',' + f(r2) + ' 0 0 1 ' + f(w - px) + ',' + f(s + pyo) +
          ' A' + f(r1) + ',' + f(r1) + ' 0 0 1 ' + f(w) + ',' + f(s) +
          ' L' + f(w) + ',' + f(h) + ' Z';
      }
      case 'ogee': {
        s = Math.min(.86 * w, h * .9);
        return 'M0,' + f(h) + ' L0,' + f(s) +
          ' C0,' + f(s - .46 * w) + ' ' + f(.4 * w) + ',' + f(s - .5 * w) + ' ' + f(w / 2) + ',0' +
          ' C' + f(.6 * w) + ',' + f(s - .5 * w) + ' ' + f(w) + ',' + f(s - .46 * w) + ' ' + f(w) + ',' + f(s) +
          ' L' + f(w) + ',' + f(h) + ' Z';
      }
      case 'horseshoe': {
        var R = w / 2, d = .09 * w;
        var yj = R + Math.sqrt(R * R - Math.pow(R - d, 2));
        return 'M' + f(d) + ',' + f(h) + ' L' + f(d) + ',' + f(yj) +
          ' A' + f(R) + ',' + f(R) + ' 0 1 1 ' + f(w - d) + ',' + f(yj) +
          ' L' + f(w - d) + ',' + f(h) + ' Z';
      }
      case 'mihrab': {
        var Rm = w / 2;
        return 'M0,' + f(h) + ' L0,' + f(Rm) + ' A' + f(Rm) + ',' + f(Rm) + ' 0 0 1 ' + f(w) + ',' + f(Rm) + ' L' + f(w) + ',' + f(h) + ' Z';
      }
      case 'rect':
        return 'M0,0 L' + f(w) + ',0 L' + f(w) + ',' + f(h) + ' L0,' + f(h) + ' Z';
      case 'cusped': {
        r = .6 * w; a = Math.sqrt(r * r - Math.pow(r - w / 2, 2)); s = a;
        var pts = [], N = 4, i, t, cxL = r, cyL = s;
        var t0 = Math.PI, t1 = Math.PI + Math.acos((r - w / 2) / r);
        for (i = 0; i <= N; i++) { t = t0 + (t1 - t0) * i / N; pts.push([cxL + r * Math.cos(t), cyL + r * Math.sin(t)]); }
        var d1 = 'M0,' + f(h) + ' L0,' + f(s);
        var lobe = function (p, q) { var L = Math.hypot(q[0] - p[0], q[1] - p[1]) * .56; return ' A' + f(L) + ',' + f(L) + ' 0 0 1 ' + f(q[0]) + ',' + f(q[1]); };
        for (i = 1; i < pts.length; i++) d1 += lobe(pts[i - 1], pts[i]);
        var mirror = pts.map(function (p) { return [w - p[0], p[1]]; }).reverse();
        for (i = 1; i < mirror.length; i++) d1 += lobe(mirror[i - 1], mirror[i]);
        return d1 + ' L' + f(w) + ',' + f(h) + ' Z';
      }
      default: { // pointed (only used inside the iwan frame)
        r = .6 * w; a = Math.sqrt(r * r - Math.pow(r - w / 2, 2)); s = a;
        return 'M0,' + f(h) + ' L0,' + f(s) +
          ' A' + f(r) + ',' + f(r) + ' 0 0 1 ' + f(w / 2) + ',0' +
          ' A' + f(r) + ',' + f(r) + ' 0 0 1 ' + f(w) + ',' + f(s) +
          ' L' + f(w) + ',' + f(h) + ' Z';
      }
    }
  }

  /* the iwan frames a pointed arch in rectangles */
  function layerShape(id, layer) {
    if (id === 'iwan') return layer === 'ai' ? 'pointed' : 'rect';
    return id;
  }

  function layers(shapeEl) {
    var af = shapeEl.querySelector('.af');
    var ab = af && af.querySelector('.ab');
    var ai = ab && ab.querySelector('.ai');
    return { af: af, ab: ab, ai: ai };
  }

  function apply(shapeEl, id) {
    id = normalise(id || shapeEl.getAttribute('data-arch')) || current();
    shapeEl.setAttribute('data-arch-shape', id);
    var L = layers(shapeEl);
    ['af', 'ab', 'ai'].forEach(function (k) {
      var el = L[k];
      if (!el) return;
      if (id === DEFAULT) { // round 5's own CSS mask
        el.style.removeProperty('-webkit-mask'); el.style.removeProperty('mask');
        el.style.removeProperty('-webkit-clip-path'); el.style.removeProperty('clip-path');
        return;
      }
      var r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var clip = 'path("' + path(layerShape(id, k), r.width, r.height) + '")';
      el.style.setProperty('-webkit-mask', 'none'); el.style.setProperty('mask', 'none');
      el.style.setProperty('-webkit-clip-path', clip); el.style.setProperty('clip-path', clip);
    });
  }

  var ro = null;
  function init(root) {
    var id = current();
    document.documentElement.setAttribute('data-arch', id);
    var els = (root || document).querySelectorAll('.arch-shape');
    if (!ro && 'ResizeObserver' in window) ro = new ResizeObserver(function (es) { es.forEach(function (e) { apply(e.target); }); });
    els.forEach(function (el) { apply(el); if (ro) ro.observe(el); });
    document.querySelectorAll('[data-arch-select]').forEach(function (sel) {
      if (!sel.options.length) {
        Object.keys(SHAPES).forEach(function (k) {
          var opt = document.createElement('option'); opt.value = k; opt.textContent = SHAPES[k].name; sel.appendChild(opt);
        });
        sel.addEventListener('change', function () { Arch.use(sel.value); });
      }
      sel.value = id;
    });
  }

  var Arch = {
    SHAPES: SHAPES,
    path: path,
    current: current,
    normalise: normalise,
    apply: apply,
    init: init,
    use: function (id) {
      id = normalise(id); if (!id) return;
      try { sessionStorage.setItem(KEY, id); } catch (e) { /* ignore */ }
      var u = new URL(location.href);
      if (id === DEFAULT) u.searchParams.delete('arch'); else u.searchParams.set('arch', id);
      history.replaceState(null, '', u);
      document.documentElement.setAttribute('data-arch', id);
      document.querySelectorAll('.arch-shape:not([data-arch])').forEach(function (el) { apply(el, id); });
      document.querySelectorAll('[data-arch-select]').forEach(function (s) { s.value = id; });
      document.dispatchEvent(new CustomEvent('arch:change', { detail: id }));
    }
  };
  window.Arch = Arch;

  // all page scripts are synchronous and run before DOMContentLoaded, so
  // arches built by writing.js are in the DOM by then
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(); });
  else init();
})();
