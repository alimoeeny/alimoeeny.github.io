/* essay.js — head pattern, tiled initial, progress rosette, larger text, copy link. */
(function () {
  'use strict';
  var G = window.Girih;
  G.mount(document.querySelector('.e-head-girih'), { mode: 'line', scale: 34, track: document.querySelector('.e-head') });
  G.mount(document.querySelector('.initial-girih'), { mode: 'tile', seed: G.visit().n + 303, tiling: '4.8.8', scale: 8, strap: 1.4, interactive: false, bloom: false });

  /* a 16-point star that draws itself as you read */
  var pts = [];
  for (var i = 0; i < 32; i++) {
    var a = -Math.PI / 2 + i * Math.PI / 16, r = i % 2 ? 30 : 46;
    pts.push((r * Math.cos(a)).toFixed(2) + ' ' + (r * Math.sin(a)).toFixed(2));
  }
  var d = 'M' + pts.join('L') + 'Z';
  var ro = document.querySelector('.rosette');
  var bg = ro.querySelector('.ro-bg'), fg = ro.querySelector('.ro-fg'), pct = document.querySelector('.ro-pct');
  bg.setAttribute('d', d); fg.setAttribute('d', d);
  var len = fg.getTotalLength ? fg.getTotalLength() : 600;
  fg.style.strokeDasharray = len;
  var text = document.querySelector('.e-body');
  function progress() {
    var r = text.getBoundingClientRect();
    var p = Math.max(0, Math.min(1, (window.innerHeight * 0.6 - r.top) / Math.max(1, r.height)));
    fg.style.strokeDashoffset = (len * (1 - p)).toFixed(1);
    pct.textContent = Math.round(p * 100) + '%';
    ro.classList.toggle('done', p > 0.985);
  }
  window.addEventListener('scroll', progress, { passive: true });
  window.addEventListener('resize', progress);
  progress();

  var size = document.querySelector('[data-size]');
  var big = false;
  try { big = localStorage.getItem('r5:big') === '1'; } catch (e) { /* ignore */ }
  function setBig(v) {
    big = v; document.body.classList.toggle('big', v); size.setAttribute('aria-pressed', String(v));
    try { localStorage.setItem('r5:big', v ? '1' : '0'); } catch (e) { /* ignore */ }
  }
  setBig(big);
  size.addEventListener('click', function () { setBig(!big); });

  var copyBtn = document.querySelector('[data-copy]');
  copyBtn.addEventListener('click', function () {
    var url = location.href.split('#')[0].replace(/[?&](review|seed)(=[^&]*)?/g, '');
    var done = function () { copyBtn.textContent = '✓'; setTimeout(function () { copyBtn.textContent = '⧉'; }, 1400); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(done, done);
    else done();
  });

  var c = document.querySelector('[data-archive-count]');
  if (c && window.ARCHIVE) c.textContent = G.fa(window.ARCHIVE.length) + ' posts';
})();
