/* arch.js · round 8 (#21, #9): geometric frame shapes, not doorway/gate arches.
   Switch the outline of every framed tile on the site with ?shape=<id>
   (remembered for the visit), or pick one on arches.html or the landing toggle.

     octagon    girih-tile outline: a rectangle with clipped corners (default)
     rounded    rounded rectangle, the calm tile-card shape
     medallion  a round / oval frame filling the box
     stepped    a stepped (ziggurat-like) geometric frame, muqarnas-free
     pointed    round 5's pointed arch, kept only for comparison (not default)

   Ali's #21: the pointed-arch "doorway/gate" silhouette read too religious, so
   the default is now a geometric tile outline. The animated girih fill inside is
   untouched (#10). Frames are three nested layers (.af frame, .ab bone band,
   .ai interior). For 'pointed' this script changes nothing, so that look stays
   exactly as r5.css draws it (CSS mask). For every geometric shape it swaps each
   layer's mask for a pixel-exact clip-path computed for that layer's own size,
   so the layers stay concentric.
*/
(function () {
  'use strict';

  var SHAPES = {
    'octagon':   { name: 'Octagon (girih tile)', note: 'A rectangle with clipped corners \u2014 the eight-sided outline of a girih tile. Echoes the eight-point stars Ali likes, reads as a glazed tile, not a door. Recommended.' },
    'rounded':   { name: 'Rounded rectangle', note: 'The calm tile-card shape: soft corners, straight sides. The safest, most neutral frame; matches the poster cards elsewhere on the site.' },
    'medallion': { name: 'Medallion (round)', note: 'A round / oval frame filling the box, like a glazed medallion or a round tile. The softest silhouette; no corners at all.' },
    'stepped':   { name: 'Stepped frame', note: 'A geometric frame with stepped (stair-case) corners, ziggurat-like but muqarnas-free. The most graphic and distinctive of the four.' },
    'pointed':   { name: 'Pointed arch (round 5)', note: 'Round 5\u2019s pointed arch, kept only so it can be compared. No longer the default: Ali found the doorway/gate silhouette too religious (#21).' }
  };
  var ALIASES = {
    'tile': 'octagon', 'girih': 'octagon', 'octagonal': 'octagon',
    'rect': 'rounded', 'rectangle': 'rounded', 'round-rect': 'rounded', 'roundrect': 'rounded',
    'round': 'medallion', 'circle': 'medallion', 'ellipse': 'medallion', 'oval': 'medallion',
    'step': 'stepped', 'steps': 'stepped', 'ziggurat': 'stepped', 'zigurat': 'stepped',
    'arch': 'pointed', 'door': 'pointed', 'pointed-arch': 'pointed'
  };
  var DEFAULT = 'octagon';
  var KEY = 'r8:shape';

  function normalise(id) {
    id = String(id || '').toLowerCase().trim();
    id = ALIASES[id] || id;
    return SHAPES[id] ? id : null;
  }

  function current() {
    var p = new URLSearchParams(location.search);
    var q = normalise(p.get('shape')) || normalise(p.get('arch')); /* accept legacy ?arch= */
    if (q) { try { sessionStorage.setItem(KEY, q); } catch (e) { /* ignore */ } return q; }
    try { return normalise(sessionStorage.getItem(KEY)) || DEFAULT; } catch (e) { return DEFAULT; }
  }

  function f(n) { return Math.round(n * 100) / 100; }

  /* Path for a w×h box, origin top-left, y down. Each geometric shape fills the
     box so it works in every container (arcade, hero, portrait, initial, room). */
  function path(id, w, h) {
    var m = Math.min(w, h), r, c, s;
    switch (id) {
      case 'rounded': {
        r = m * .16;
        return 'M' + f(r) + ',0 L' + f(w - r) + ',0 A' + f(r) + ',' + f(r) + ' 0 0 1 ' + f(w) + ',' + f(r) +
          ' L' + f(w) + ',' + f(h - r) + ' A' + f(r) + ',' + f(r) + ' 0 0 1 ' + f(w - r) + ',' + f(h) +
          ' L' + f(r) + ',' + f(h) + ' A' + f(r) + ',' + f(r) + ' 0 0 1 0,' + f(h - r) +
          ' L0,' + f(r) + ' A' + f(r) + ',' + f(r) + ' 0 0 1 ' + f(r) + ',0 Z';
      }
      case 'octagon': {
        c = Math.min(m * .24, w / 2, h / 2);
        return 'M' + f(c) + ',0 L' + f(w - c) + ',0 L' + f(w) + ',' + f(c) +
          ' L' + f(w) + ',' + f(h - c) + ' L' + f(w - c) + ',' + f(h) +
          ' L' + f(c) + ',' + f(h) + ' L0,' + f(h - c) + ' L0,' + f(c) + ' Z';
      }
      case 'medallion': {
        var rx = w / 2, ry = h / 2, cx = w / 2, cy = h / 2;
        return 'M' + f(cx - rx) + ',' + f(cy) +
          ' A' + f(rx) + ',' + f(ry) + ' 0 1 0 ' + f(cx + rx) + ',' + f(cy) +
          ' A' + f(rx) + ',' + f(ry) + ' 0 1 0 ' + f(cx - rx) + ',' + f(cy) + ' Z';
      }
      case 'stepped': {
        s = m * .13;
        return 'M' + f(2 * s) + ',0 L' + f(w - 2 * s) + ',0' +
          ' L' + f(w - 2 * s) + ',' + f(s) + ' L' + f(w - s) + ',' + f(s) + ' L' + f(w - s) + ',' + f(2 * s) + ' L' + f(w) + ',' + f(2 * s) +
          ' L' + f(w) + ',' + f(h - 2 * s) +
          ' L' + f(w - s) + ',' + f(h - 2 * s) + ' L' + f(w - s) + ',' + f(h - s) + ' L' + f(w - 2 * s) + ',' + f(h - s) + ' L' + f(w - 2 * s) + ',' + f(h) +
          ' L' + f(2 * s) + ',' + f(h) +
          ' L' + f(2 * s) + ',' + f(h - s) + ' L' + f(s) + ',' + f(h - s) + ' L' + f(s) + ',' + f(h - 2 * s) + ' L0,' + f(h - 2 * s) +
          ' L0,' + f(2 * s) +
          ' L' + f(s) + ',' + f(2 * s) + ' L' + f(s) + ',' + f(s) + ' L' + f(2 * s) + ',' + f(s) + ' Z';
      }
      default: { // pointed (round 5): apex at y=0, flat bottom at y=h
        r = .6 * w; var a = Math.sqrt(r * r - Math.pow(r - w / 2, 2));
        return 'M0,' + f(h) + ' L0,' + f(a) +
          ' A' + f(r) + ',' + f(r) + ' 0 0 1 ' + f(w / 2) + ',0' +
          ' A' + f(r) + ',' + f(r) + ' 0 0 1 ' + f(w) + ',' + f(a) +
          ' L' + f(w) + ',' + f(h) + ' Z';
      }
    }
  }

  function layers(shapeEl) {
    var af = shapeEl.querySelector('.af');
    var ab = af && af.querySelector('.ab');
    var ai = ab && ab.querySelector('.ai');
    return { af: af, ab: ab, ai: ai };
  }

  function apply(shapeEl, id) {
    id = normalise(id || shapeEl.getAttribute('data-shape')) || current();
    shapeEl.setAttribute('data-shape-current', id);
    var L = layers(shapeEl);
    ['af', 'ab', 'ai'].forEach(function (k) {
      var el = L[k];
      if (!el) return;
      if (id === 'pointed') { // round 5's own CSS mask, untouched
        el.style.removeProperty('-webkit-mask'); el.style.removeProperty('mask');
        el.style.removeProperty('-webkit-clip-path'); el.style.removeProperty('clip-path');
        return;
      }
      var r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var clip = 'path("' + path(id, r.width, r.height) + '")';
      el.style.setProperty('-webkit-mask', 'none'); el.style.setProperty('mask', 'none');
      el.style.setProperty('-webkit-clip-path', clip); el.style.setProperty('clip-path', clip);
    });
  }

  function reflect(id) {
    document.querySelectorAll('[data-shape-select]').forEach(function (s) { s.value = id; });
    document.querySelectorAll('[data-shape-btn]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-shape-btn') === id ? 'true' : 'false');
    });
  }

  var ro = null;
  function init(root) {
    var id = current();
    document.documentElement.setAttribute('data-shape', id);
    var els = (root || document).querySelectorAll('.arch-shape');
    if (!ro && 'ResizeObserver' in window) ro = new ResizeObserver(function (es) { es.forEach(function (e) { apply(e.target); }); });
    els.forEach(function (el) { apply(el); if (ro) ro.observe(el); });
    document.querySelectorAll('[data-shape-select]').forEach(function (sel) {
      if (!sel.options.length) {
        Object.keys(SHAPES).forEach(function (k) {
          var opt = document.createElement('option'); opt.value = k; opt.textContent = SHAPES[k].name; sel.appendChild(opt);
        });
        sel.addEventListener('change', function () { Arch.use(sel.value); });
      }
    });
    document.querySelectorAll('[data-shape-btn]').forEach(function (b) {
      b.addEventListener('click', function () { Arch.use(b.getAttribute('data-shape-btn')); });
    });
    reflect(id);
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
      if (id === DEFAULT) u.searchParams.delete('shape'); else u.searchParams.set('shape', id);
      u.searchParams.delete('arch');
      history.replaceState(null, '', u);
      document.documentElement.setAttribute('data-shape', id);
      document.querySelectorAll('.arch-shape:not([data-shape])').forEach(function (el) { apply(el, id); });
      reflect(id);
      document.dispatchEvent(new CustomEvent('shape:change', { detail: id }));
    }
  };
  window.Arch = Arch;

  // all page scripts are synchronous and run before DOMContentLoaded, so
  // tiles built by writing.js / the arches sheet are in the DOM by then
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(); });
  else init();
})();
