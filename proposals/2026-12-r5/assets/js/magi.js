/* magi.js — fax → data scrollytelling. The scroll drives the story, the story drives the pattern. */
(function () {
  'use strict';
  var G = window.Girih, reduce = window.R5 && R5.reduce;
  var visitN = G.visit().n;

  G.mount(document.querySelector('.magi-hero-girih'), { mode: 'line', scale: 40, track: document.querySelector('.magi-hero') });
  // same seed and tiling as the Magi arch on the landing page, so the door you walked through matches
  G.mount(document.querySelector('.magi-arch-girih'), { mode: 'tile', seed: visitN + 101, tiling: '4.8.8', scale: 24, strap: 2.8 });

  var story = document.querySelector('.story');
  var stage = story.querySelector('.stage');
  var field = G.mount(stage.querySelector('.stage-girih'), {
    mode: 'line', tiling: '4.8.8', angle: 3, delta: 0, scale: 42, bloom: false, glowRadius: 170, track: stage
  });
  var faxF = [].slice.call(stage.querySelectorAll('.fax [data-f]'));
  var rows = [].slice.call(stage.querySelectorAll('.rec [data-r]'));
  var status = stage.querySelector('.rec-status');
  var last = -1;

  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function update() {
    var r = story.getBoundingClientRect();
    var top = parseFloat(getComputedStyle(stage).top) || 0;
    var p = clamp((top - r.top) / Math.max(1, r.height - stage.offsetHeight));
    if (reduce) p = 1;
    stage.style.setProperty('--p', p.toFixed(4));
    var step = p < 0.04 ? 0 : p < 0.24 ? 1 : p < 0.54 ? 2 : p < 0.8 ? 3 : 4;
    if (step !== last) { stage.setAttribute('data-step', String(step)); last = step; }
    // read: a scan line passes and each field lights as it is found
    var scan = clamp((p - 0.24) / 0.3);
    stage.style.setProperty('--scan', scan.toFixed(3));
    faxF.forEach(function (el) {
      var k = +el.getAttribute('data-f');
      var found = p >= 0.24 && scan >= (k - 0.5) / faxF.length;
      var done = p >= 0.54 && clamp((p - 0.54) / 0.24) >= (k - 0.5) / faxF.length;
      el.classList.toggle('lit', found && !done);
      el.classList.toggle('done', done);
    });
    // structure: rows fill in the same order
    rows.forEach(function (row) {
      var k = +row.getAttribute('data-r');
      row.classList.toggle('lit', p >= 0.54 && clamp((p - 0.54) / 0.24) >= (k - 0.5) / rows.length);
    });
    status.textContent = step < 3 ? 'reading…' : step === 3 ? 'structuring…' : 'routed';
    // the tiling: a plain grid (the fax's form lines) turns into stars as the order becomes data
    field.setAngle(3 + Math.pow(p, 0.9) * 64);
  }
  var raf = 0;
  window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; update(); }); }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
