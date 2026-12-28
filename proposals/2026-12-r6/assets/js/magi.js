/* magi.js · round 6 — fax -> order scrollytelling.
   The caption nearest the middle of the viewport sets the stage's step. */
(function () {
  'use strict';
  var stage = document.querySelector('.docstage');
  var caps = Array.prototype.slice.call(document.querySelectorAll('.captions li'));
  if (!stage || !caps.length) return;
  function set(step) {
    stage.setAttribute('data-step', step);
    caps.forEach(function (c) { c.classList.toggle('on', c.getAttribute('data-step') === String(step)); });
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) set(e.target.getAttribute('data-step')); });
  }, { rootMargin: '-45% 0px -45% 0px' });
  caps.forEach(function (c) { io.observe(c); });
  set(1);
})();
