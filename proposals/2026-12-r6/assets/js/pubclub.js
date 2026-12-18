/* pubclub.js · round 6 — typed example questions and the citation wall.
   All questions and sources are illustrative placeholders for the mock. */
(function () {
  'use strict';
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SOURCES = [
    { id: 1, design: 'Meta-analysis', rank: 1, year: 2023, t: 'Pooled trials of an intervention vs usual care' },
    { id: 2, design: 'Randomised trial', rank: 2, year: 2022, t: 'Multicentre trial, primary outcome at 12 months' },
    { id: 3, design: 'Cohort study', rank: 3, year: 2021, t: 'Prospective cohort, long-term follow-up' },
    { id: 4, design: 'Guideline', rank: 0, year: 2024, t: 'Society guideline, graded recommendations' },
    { id: 5, design: 'Randomised trial', rank: 2, year: 2019, t: 'Single-centre trial, secondary outcomes' },
    { id: 6, design: 'Case-control', rank: 4, year: 2018, t: 'Matched case-control study' },
    { id: 7, design: 'Systematic review', rank: 1, year: 2020, t: 'Review of observational evidence' },
    { id: 8, design: 'Cohort study', rank: 3, year: 2024, t: 'Registry analysis, adjusted for confounders' },
    { id: 9, design: 'Randomised trial', rank: 2, year: 2024, t: 'Pragmatic trial in primary care' },
    { id: 10, design: 'Case series', rank: 5, year: 2017, t: 'Retrospective case series' },
    { id: 11, design: 'Meta-analysis', rank: 1, year: 2025, t: 'Individual-patient-data meta-analysis' },
    { id: 12, design: 'Cohort study', rank: 3, year: 2016, t: 'Retrospective cohort, single health system' }
  ];
  var QA = [
    { q: 'Does a given therapy reduce readmissions in older adults with heart failure?', a: 'Pooled trials suggest a modest reduction<sup data-c="1">1</sup>, driven mostly by one large trial<sup data-c="2">2</sup>; observational data agree<sup data-c="8">8</sup>.' },
    { q: 'What is the evidence for screening interval changes in a low-risk population?', a: 'The current guideline grades it as conditional<sup data-c="4">4</sup>, based on a systematic review<sup data-c="7">7</sup> and a long cohort<sup data-c="3">3</sup>.' },
    { q: 'Is a common lab marker useful for ruling out the diagnosis in the emergency department?', a: 'A recent IPD meta-analysis<sup data-c="11">11</sup> supports a rule-out threshold; a pragmatic trial<sup data-c="9">9</sup> tested it in practice.' }
  ];
  var wall = document.querySelector('[data-wall]'), qEl = document.querySelector('[data-q]'), aEl = document.querySelector('[data-a]');
  if (!wall) return;

  function render(order) {
    var list = SOURCES.slice().sort(order === 'design'
      ? function (a, b) { return a.rank - b.rank || b.year - a.year; }
      : function (a, b) { return b.year - a.year; });
    wall.innerHTML = '';
    list.forEach(function (s) {
      var li = document.createElement('li'); li.setAttribute('data-id', s.id);
      li.innerHTML = '<b></b><span></span>';
      li.firstChild.textContent = '[' + s.id + '] ' + s.design + ' \u00b7 ' + s.year;
      li.lastChild.textContent = s.t;
      wall.appendChild(li);
    });
  }
  render('year');
  document.querySelectorAll('[data-sort]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-sort]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      render(b.getAttribute('data-sort'));
    });
  });
  function light(id) {
    wall.querySelectorAll('li').forEach(function (li) { li.classList.toggle('lit', li.getAttribute('data-id') === id); });
  }
  aEl.addEventListener('pointerover', function (e) { var s = e.target.closest('sup[data-c]'); light(s ? s.getAttribute('data-c') : null); });
  aEl.addEventListener('pointerleave', function () { light(null); });

  var i = 0;
  function play() {
    var item = QA[i % QA.length]; i++;
    aEl.innerHTML = '';
    if (reduced) { qEl.textContent = item.q; aEl.innerHTML = item.a; setTimeout(play, 9000); return; }
    var k = 0;
    (function type() {
      qEl.textContent = item.q.slice(0, ++k);
      if (k < item.q.length) setTimeout(type, 28);
      else setTimeout(function () { aEl.innerHTML = item.a; setTimeout(play, 7000); }, 500);
    })();
  }
  play();
})();
