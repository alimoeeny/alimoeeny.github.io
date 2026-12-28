/* essay.js · round 6 — reading progress, larger text, copy link,
   and ?p=<slug> so every star in the archive opens something. */
(function () {
  'use strict';
  var bar = document.querySelector('.progress');
  function progress() {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
  }
  addEventListener('scroll', progress, { passive: true }); progress();

  var larger = document.querySelector('[data-larger]');
  try { if (localStorage.getItem('r6-larger') === '1') { document.body.classList.add('larger'); larger.setAttribute('aria-pressed', 'true'); } } catch (e) {}
  larger.addEventListener('click', function () {
    var on = document.body.classList.toggle('larger');
    larger.setAttribute('aria-pressed', String(on));
    try { localStorage.setItem('r6-larger', on ? '1' : '0'); } catch (e) {}
  });
  var copy = document.querySelector('[data-copy]');
  copy.addEventListener('click', function () {
    var done = function () { copy.textContent = 'Copied'; setTimeout(function () { copy.textContent = 'Copy link'; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, done); else done();
  });

  var q = new URLSearchParams(location.search), slug = q.get('p'), d = q.get('d');
  if (slug && slug !== 'happypathology-theres-a-better-way') {
    var p = (window.R6_POSTS || []).find(function (x) { return x.slug === slug && (!d || x.date === d); });
    if (p) {
      document.querySelector('[data-essay-title]').textContent = p.title;
      document.title = p.title + ' \u00b7 Ali Moeeny, MD, PhD';
      var t = document.querySelector('[data-essay-date]'); t.dateTime = p.date; t.textContent = Archive.fmtDate(p.date);
      document.querySelector('[data-essay-tags]').textContent = (p.tags && p.tags.length ? p.tags.join(' \u00b7 ') : 'Essay') + (p.pick ? ' \u00b7 Pick' : '');
      document.querySelector('[data-mock-note]').hidden = false;
    }
  }
})();
