/* page.js — mount the two canvases: the live line field and the tile band. */
(function () {
  'use strict';
  var G = window.Pattern;
  if (!G) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var seed = G.visit().n;

  /* the deep blue ground: live strapwork, glow under the cursor, ripple on click */
  G.mount(document.getElementById('field'), {
    mode: 'line', scale: 46, glowRadius: 220, width: 1.15,
    bloom: !reduce, interactive: !reduce, track: document.body
  });

  /* a full-width band of glazed tiles: texture, same visit, fixed 4.8.8 tiling */
  G.mount(document.getElementById('band'), {
    mode: 'tile', seed: seed, tiling: '4.8.8', scale: 24, strap: 2.4,
    bloom: false, interactive: false
  });
})();
