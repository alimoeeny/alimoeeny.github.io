/* about.js — hero field, the pattern inside the empty portrait arch, copyable bios. */
(function () {
  'use strict';
  var G = window.Girih;
  G.mount(document.querySelector('.a-hero-girih'), { mode: 'line', scale: 42, track: document.querySelector('.a-hero') });
  var pg = document.querySelector('.portrait-girih');
  if (pg) G.mount(pg, { mode: 'tile', seed: G.visit().n + 404, tiling: '4.6.12', scale: 16, strap: 2, glowRadius: 120 });

  document.querySelectorAll('[data-copy-bio]').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = b.closest('.bio').querySelector('p').textContent.trim();
      var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1400); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, done);
      else {
        var ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.left = '-9999px';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) { /* ignore */ }
        ta.remove(); done();
      }
    });
  });
})();
