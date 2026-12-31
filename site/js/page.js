/* page.js — mount the live canvases: the line field, the tile band, and the
   three project tiles. The tiles keep the round-8 home-hero mouse reactions:
   glow under the cursor, ripple on click, a contact-angle sweep on hover and
   focus, and the field takes the hovered tile's accent colour. */
(function () {
  'use strict';
  var G = window.Pattern;
  if (!G) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var seed = G.visit().n;

  /* the deep blue ground: live strapwork, glow under the cursor, ripple on click */
  var field = G.mount(document.getElementById('field'), {
    mode: 'line', scale: 46, glowRadius: 220, width: 1.15,
    bloom: !reduce, interactive: !reduce, track: document.body
  });

  /* a full-width band of glazed tiles: texture, same visit, fixed 4.8.8 tiling */
  G.mount(document.getElementById('band'), {
    mode: 'tile', seed: seed, tiling: '4.8.8', scale: 24, strap: 2.4,
    bloom: false, interactive: false
  });

  /* the three project tiles: glazed patterns seeded off the visit, as in the
     round-8 home hero. Only 4.8.8 and 4.4 are allowed (#120); the round-8
     Pub Club tiling (4.6.12) makes hexagrams and is replaced by 4.4. */
  var tiles = document.querySelectorAll('.tile');
  Array.prototype.forEach.call(tiles, function (tile, i) {
    var cv = tile.querySelector('canvas');
    if (!cv) return;
    var ctl = G.mount(cv, {
      mode: 'tile', seed: seed + (i + 1) * 101,
      tiling: tile.getAttribute('data-tiling') || null,
      scale: 21, strap: 2.6, glowRadius: 110,
      bloom: !reduce, interactive: !reduce
    });
    if (reduce) return; /* patterns stand still: no sweep, no accent */
    var base = ctl.angle, anim = 0;
    function sweep(to) {
      cancelAnimationFrame(anim);
      var from = ctl.angle, t0 = performance.now();
      (function step(now) {
        var t = Math.min(1, (now - t0) / 650);
        var e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        ctl.setAngle(from + (to - from) * e);
        if (t < 1) anim = requestAnimationFrame(step);
      })(t0);
    }
    function on() { field.accent(tile.getAttribute('data-accent')); sweep(base + 16); }
    function off() { field.accent(null); sweep(base); }
    tile.addEventListener('pointerenter', on);
    tile.addEventListener('pointerleave', off);
    tile.addEventListener('focusin', on);
    tile.addEventListener('focusout', off);
  });
})();
