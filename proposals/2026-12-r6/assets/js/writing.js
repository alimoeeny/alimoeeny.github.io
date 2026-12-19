/* writing.js · round 6 — writing index: archive pattern + filters + list. */
(function () {
  'use strict';
  var posts = window.R6_POSTS || [];
  var ul = document.querySelector('[data-all]');
  var box = document.querySelector('[data-filters]');
  var newest = posts.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
  var arch = Archive.mount(document.querySelector('.archive-canvas'), {
    posts: posts, cols: 13, list: ul, tip: document.querySelector('.at-tip'), scrollList: false
  });
  var years = [];
  posts.forEach(function (p) { var y = p.date.slice(0, 4); if (years.indexOf(y) < 0) years.push(y); });
  var filters = [{ k: 'all', label: 'All ' + posts.length }, { k: 'picks', label: 'Picks' }].concat(years.map(function (y) { return { k: y, label: y }; }));
  function test(k) {
    if (k === 'all') return null;
    if (k === 'picks') return function (p) { return p.pick; };
    return function (p) { return p.date.slice(0, 4) === k; };
  }
  function apply(k) {
    var f = test(k);
    arch.setFilter(f);
    Archive.renderList(ul, f ? newest.filter(f) : newest);
    box.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-k') === k)); });
  }
  filters.forEach(function (f) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = f.label; b.setAttribute('data-k', f.k);
    b.addEventListener('click', function () { apply(f.k); });
    box.appendChild(b);
  });
  apply('all');
})();
