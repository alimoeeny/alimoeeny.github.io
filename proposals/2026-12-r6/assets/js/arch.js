/* arch.js · round 6 (#9)
   Seven arch outlines for the arcade and every arch-framed slot, switchable
   site-wide with ?arch=<id> (remembered for the visit) or from arches.html.

     pointed      two-centred pointed top, straight jambs, flat bottom (r5)
     four-centred Persian four-centred arch (Tudor-like), low and broad
     ogee        keel / ogee: convex haunches turning concave to a point
     horseshoe    round horseshoe, wider than its opening
     iwan         pishtaq: rectangular frame around a pointed arch
     mihrab       rounded (semicircular) mihrab niche
     cusped       multifoil (cusped) pointed arch — an extra to compare

   Each .arch-shape holds three layers (.af frame, .ab band, .ai inner).
   arch.js gives each layer a pixel-exact clip-path for its own size and
   draws a Firoozeh outline that animates in.
*/
(function () {
  'use strict';

  var SHAPES = {
    'pointed':      { name: 'Pointed doorway',  note: 'Round 5\u2019s shape: a two-centred pointed top on straight jambs, flat at the bottom. Calm, upright, reads as a door.' },
    'four-centred': { name: 'Four-centred (Persian)', note: 'The Safavid workhorse: tight curves at the shoulders, a long flat rise to a soft point. Broad and low, like the iwans of Isfahan.' },
    'ogee':         { name: 'Ogee / keel',     note: 'Convex haunches that turn concave near the top and meet in a sharp keel. The most decorative, the most \u201cminiature painting\u201d.' },
    'horseshoe':    { name: 'Horseshoe',       note: 'A circle that bulges past its opening. Strong silhouette; more Andalusian and Maghrebi than Persian.' },
    'iwan':         { name: 'Iwan / pishtaq',  note: 'A rectangular portal frame with the pointed arch set inside it, the tile showing in the spandrels. Most architectural, most tile.' },
    'mihrab':       { name: 'Rounded mihrab',  note: 'A semicircular niche on straight jambs. The softest and the most legible at small sizes.' },
    'cusped':       { name: 'Cusped (multifoil)', note: 'A pointed arch with small lobes cut into the curve. Ornate; best kept to one hero arch, not a whole arcade.' }
  };
  var ALIASES = { 'four-centered': 'four-centred', 'tudor': 'four-centred', 'persian': 'four-centred', 'keel': 'ogee', 'pishtaq': 'iwan', 'round': 'mihrab', 'rounded': 'mihrab', 'door': 'pointed', 'multifoil': 'cusped' };
  var DEFAULT = 'pointed';

  function normalise(id) {
    id = String(id || '').toLowerCase().trim();
    id = ALIASES[id] || id;
    return SHAPES[id] ? id : null;
  }

  function current() {
    var q = normalise(new URLSearchParams(location.search).get('arch'));
    if (q) { try { sessionStorage.setItem('r6-arch', q); } catch (e) {} return q; }
    try { return normalise(sessionStorage.getItem('r6-arch')) || DEFAULT; } catch (e) { return DEFAULT; }
  }

  function f(n) { return Math.round(n * 100) / 100; }

  /* Path for a w×h box, apex at y=0, flat bottom at y=h. */
  function path(id, w, h) {
    var s, a, r, P;
    switch (id) {
      case 'four-centred': {
        var r1 = .25 * w, th = 55 * Math.PI / 180, r2 = 1.1 * w;
        var px = r1 - r1 * Math.cos(th), pyo = -r1 * Math.sin(th);          // relative to springing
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
        s = .86 * w;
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
        // pointed arch with three lobes per side, made of small arcs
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
      default: { // pointed
        r = .6 * w; a = Math.sqrt(r * r - Math.pow(r - w / 2, 2)); s = a;
        return 'M0,' + f(h) + ' L0,' + f(s) +
          ' A' + f(r) + ',' + f(r) + ' 0 0 1 ' + f(w / 2) + ',0' +
          ' A' + f(r) + ',' + f(r) + ' 0 0 1 ' + f(w) + ',' + f(s) +
          ' L' + f(w) + ',' + f(h) + ' Z';
      }
    }
  }

  /* Which outline each layer uses: the iwan frames a pointed arch in rectangles. */
  function layerShape(id, layer) {
    if (id === 'iwan') return layer === 'ai' ? 'pointed' : 'rect';
    return id;
  }

  function offset(el, host) {
    var a = el.getBoundingClientRect(), b = host.getBoundingClientRect();
    return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
  }

  var NS = 'http://www.w3.org/2000/svg';

  function apply(shapeEl, id) {
    id = normalise(id || shapeEl.getAttribute('data-arch')) || current();
    shapeEl.setAttribute('data-arch-shape', id);
    ['af', 'ab', 'ai'].forEach(function (cls) {
      var el = shapeEl.querySelector(':scope > .' + cls) || shapeEl.querySelector('.' + cls);
      if (!el) return;
      var r = el.getBoundingClientRect();
      if (!r.width) return;
      el.style.borderRadius = '0';
      var clip = 'path("' + path(layerShape(id, cls), r.width, r.height) + '")';
      el.style.webkitClipPath = clip;
      el.style.clipPath = clip;
    });
    // the outline
    var svg = shapeEl.querySelector(':scope > svg.arch-line');
    if (!svg) {
      svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', 'arch-line'); svg.setAttribute('aria-hidden', 'true');
      svg.appendChild(document.createElementNS(NS, 'path'));
      shapeEl.appendChild(svg);
    }
    var host = shapeEl.getBoundingClientRect();
    var inner = shapeEl.querySelector('.ai') || shapeEl;
    var o = offset(inner, shapeEl);
    svg.setAttribute('viewBox', '0 0 ' + f(host.width) + ' ' + f(host.height));
    var p = svg.firstChild;
    p.setAttribute('d', path(layerShape(id, 'ai'), o.w, o.h));
    p.setAttribute('transform', 'translate(' + f(o.x) + ',' + f(o.y) + ')');
    try {
      var len = Math.ceil(p.getTotalLength());
      p.style.strokeDasharray = len; p.style.setProperty('--len', len);
    } catch (e) {}
  }

  function drawIn(shapeEl) {
    if (shapeEl.classList.contains('drawn')) return;
    shapeEl.classList.add('drawn');
  }

  function init(root) {
    var id = current();
    var els = (root || document).querySelectorAll('.arch-shape');
    var ro = new ResizeObserver(function (es) { es.forEach(function (e) { apply(e.target); }); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { drawIn(e.target); io.unobserve(e.target); } });
    }, { threshold: .3 });
    els.forEach(function (el) { apply(el); ro.observe(el); io.observe(el); });
    document.documentElement.setAttribute('data-arch', id);
    // optional <select data-arch-select>
    document.querySelectorAll('[data-arch-select]').forEach(function (sel) {
      if (!sel.options.length) {
        Object.keys(SHAPES).forEach(function (k) {
          var opt = document.createElement('option'); opt.value = k; opt.textContent = SHAPES[k].name; sel.appendChild(opt);
        });
      }
      sel.value = id;
      sel.addEventListener('change', function () { Arch.use(sel.value); });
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
      try { sessionStorage.setItem('r6-arch', id); } catch (e) {}
      var u = new URL(location.href); u.searchParams.set('arch', id); history.replaceState(null, '', u);
      document.documentElement.setAttribute('data-arch', id);
      document.querySelectorAll('.arch-shape:not([data-arch])').forEach(function (el) {
        el.classList.remove('drawn'); void el.offsetWidth; apply(el, id); el.classList.add('drawn');
      });
      document.querySelectorAll('[data-arch-select]').forEach(function (s) { s.value = id; });
      document.dispatchEvent(new CustomEvent('arch:change', { detail: id }));
    }
  };
  window.Arch = Arch;
})();
