/* pubclub.js — self-typing questions, cited answers, and a citation wall that sorts with FLIP. */
(function () {
  'use strict';
  var G = window.Girih, reduce = window.R5 && R5.reduce;
  G.mount(document.querySelector('.room-girih'), { mode: 'line', seed: G.visit().n + 202, tiling: '4.6.12', scale: 26, track: document.querySelector('.room') });

  /* Study designs, strongest evidence first. Colours are the haft-rangi tiles. */
  var DESIGNS = [
    { k: 'meta', name: 'Meta-analysis', c: 'var(--saffron)' },
    { k: 'rct', name: 'Randomised trial', c: '#5b7be0' },
    { k: 'cohort', name: 'Cohort', c: 'var(--turq)' },
    { k: 'cc', name: 'Case-control', c: '#ef6b7d' },
    { k: 'xs', name: 'Cross-sectional', c: 'var(--blossom)' },
    { k: 'guide', name: 'Guideline', c: 'var(--clay)' }
  ];
  var D = {}; DESIGNS.forEach(function (d, i) { d.rank = i; D[d.k] = d; });

  /* ILLUSTRATIVE stand-ins: descriptive labels, not real citations. Replace with Pub Club's public examples. */
  var SOURCES = [
    ['meta', 2015, 'Exercise for knee osteoarthritis, pooled trials'],
    ['rct', 2018, 'Supervised vs home exercise, 12 weeks'],
    ['rct', 2021, 'Strength training in older adults'],
    ['cohort', 2019, 'Activity and knee pain over 8 years'],
    ['guide', 2020, 'Society guideline, knee and hip OA'],
    ['rct', 2014, 'Exercise vs NSAID for knee pain'],
    ['meta', 2022, 'Vitamin D and fracture risk, pooled trials'],
    ['rct', 2022, 'Daily vitamin D in healthy adults'],
    ['cohort', 2017, 'Blood vitamin D level and fractures'],
    ['cc', 2016, 'Hip fracture cases vs matched controls'],
    ['xs', 2020, 'Vitamin D status survey'],
    ['guide', 2023, 'Bone-health guideline update'],
    ['meta', 2020, 'Sleep duration and blood pressure'],
    ['cohort', 2021, 'Short sleep and incident hypertension'],
    ['rct', 2019, 'Sleep extension in short sleepers'],
    ['xs', 2018, 'Sleep and blood pressure, national survey'],
    ['cc', 2015, 'Shift work and hypertension'],
    ['rct', 2023, 'Cognitive therapy for insomnia and BP']
  ].map(function (s, i) { return { id: i + 1, d: s[0], y: s[1], l: s[2] }; });

  var QA = [
    {
      q: 'Does exercise actually help knee osteoarthritis pain?',
      a: [
        ['Across trials, structured exercise reduces knee pain and improves function', [1, 2, 6]],
        ['with the clearest benefit from supervised programmes of eight weeks or more', [2, 3]],
        ['Benefits fade when people stop, so the habit matters more than the plan', [4]],
        ['Guidelines put it first-line, before medicines', [5]]
      ]
    },
    {
      q: 'Should healthy adults take vitamin D to prevent fractures?',
      a: [
        ['In people who are not deficient, large trials find little or no fracture benefit', [7, 8]],
        ['Observational studies that link low levels to fractures may be confounded by overall health', [9, 10, 11]],
        ['Current guidance targets people at risk rather than everyone', [12]]
      ]
    },
    {
      q: 'Is short sleep linked to high blood pressure?',
      a: [
        ['Pooled studies link habitually short sleep with higher blood pressure', [13, 16]],
        ['and following people over time shows more new hypertension among short sleepers', [14, 17]],
        ['Small trials that lengthen sleep or treat insomnia show modest drops', [15, 18]]
      ]
    }
  ];

  /* ---------- wall ---------- */
  var wall = document.querySelector('[data-wall]');
  var tiles = {};
  SOURCES.forEach(function (s) {
    var li = document.createElement('li');
    li.className = 'src';
    li.setAttribute('data-src', s.id);
    li.style.setProperty('--c', D[s.d].c);
    li.innerHTML = '<span class="sn"></span><span class="sl"></span><span><span class="sd"></span><br><span class="sy"></span></span>';
    li.querySelector('.sn').textContent = (s.id < 10 ? '0' : '') + s.id;
    li.querySelector('.sl').textContent = s.l;
    li.querySelector('.sd').textContent = D[s.d].name;
    li.querySelector('.sy').textContent = s.y;
    li.tabIndex = 0;
    wall.appendChild(li);
    tiles[s.id] = li;
  });
  var legend = document.querySelector('.legend');
  DESIGNS.forEach(function (d) {
    var li = document.createElement('li');
    li.innerHTML = '<i></i><span></span>';
    li.querySelector('i').style.setProperty('--c', d.c);
    li.querySelector('span').textContent = d.name;
    legend.appendChild(li);
  });

  function light(ids) {
    wall.classList.toggle('has-hot', !!(ids && ids.length));
    Object.keys(tiles).forEach(function (k) { tiles[k].classList.toggle('hot', !!ids && ids.indexOf(+k) >= 0); });
    document.querySelectorAll('.cite').forEach(function (c) { c.classList.toggle('hot', !!ids && ids.indexOf(+c.getAttribute('data-cite')) >= 0); });
  }
  Object.keys(tiles).forEach(function (k) {
    var t = tiles[k];
    t.addEventListener('pointerenter', function () { light([+k]); });
    t.addEventListener('pointerleave', function () { light(null); });
    t.addEventListener('focus', function () { light([+k]); });
    t.addEventListener('blur', function () { light(null); });
  });

  /* ---------- FLIP sort ---------- */
  var sortKey = 'design', current = 0;
  function cited() { var ids = []; QA[current].a.forEach(function (s) { ids = ids.concat(s[1]); }); return ids; }
  function sortWall(key, animate) {
    sortKey = key;
    var c = cited();
    var list = SOURCES.slice().sort(function (a, b) {
      if (key === 'year') return a.y - b.y || a.id - b.id;
      if (key === 'cited') return (c.indexOf(a.id) < 0) - (c.indexOf(b.id) < 0) || D[a.d].rank - D[b.d].rank || a.id - b.id;
      return D[a.d].rank - D[b.d].rank || a.y - b.y;
    });
    var first = {};
    if (animate && !reduce) Object.keys(tiles).forEach(function (k) { first[k] = tiles[k].getBoundingClientRect(); });
    list.forEach(function (s) { wall.appendChild(tiles[s.id]); tiles[s.id].classList.toggle('uncited', key === 'cited' && c.indexOf(s.id) < 0); });
    if (!animate || reduce) return;
    Object.keys(tiles).forEach(function (k, i) {
      var t = tiles[k], last = t.getBoundingClientRect(), f = first[k];
      var dx = f.left - last.left, dy = f.top - last.top;
      if (!dx && !dy) return;
      t.style.transition = 'none';
      t.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          t.style.transition = 'transform .7s cubic-bezier(.2,.8,.2,1) ' + (i * 12) + 'ms';
          t.style.transform = '';
          setTimeout(function () { t.style.transition = ''; }, 900 + i * 12);
        });
      });
    });
  }
  document.querySelectorAll('[data-sort]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-sort]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      sortWall(b.getAttribute('data-sort'), true);
    });
  });
  sortWall('design', false);

  /* ---------- typing room ---------- */
  var qEl = document.querySelector('[data-q]'), aEl = document.querySelector('[data-a]'), tabs = document.querySelector('.q-tabs');
  var timer = 0, paused = false, token = 0;
  QA.forEach(function (qa, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.setAttribute('role', 'tab'); b.textContent = 'Example ' + (i + 1);
    b.addEventListener('click', function () { play(i); });
    tabs.appendChild(b);
  });
  function renderAnswer(qa, all) {
    aEl.textContent = '';
    qa.a.forEach(function (s, i) {
      var span = document.createElement('span');
      span.className = 's' + (all ? ' in' : '');
      span.appendChild(document.createTextNode((i ? ' ' : '') + s[0]));
      s[1].forEach(function (id) {
        var c = document.createElement('button');
        c.type = 'button'; c.className = 'cite'; c.setAttribute('data-cite', id);
        c.setAttribute('aria-label', 'Source ' + id + ': ' + SOURCES[id - 1].l);
        c.style.setProperty('--c', D[SOURCES[id - 1].d].c);
        c.textContent = id;
        c.addEventListener('pointerenter', function () { light([id]); });
        c.addEventListener('pointerleave', function () { light(null); });
        c.addEventListener('focus', function () { light([id]); });
        c.addEventListener('blur', function () { light(null); });
        c.addEventListener('click', function () { tiles[id].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); light([id]); });
        span.appendChild(c);
      });
      span.appendChild(document.createTextNode('.'));
      aEl.appendChild(span);
    });
  }
  function play(i) {
    current = i; token++;
    var my = token;
    clearTimeout(timer);
    [].forEach.call(tabs.children, function (b, k) { b.setAttribute('aria-selected', String(k === i)); });
    if (sortKey === 'cited') sortWall('cited', true);
    var qa = QA[i];
    if (reduce) { qEl.textContent = qa.q; renderAnswer(qa, true); return; }
    qEl.textContent = ''; aEl.textContent = '';
    var n = 0;
    (function type() {
      if (my !== token) return;
      qEl.textContent = qa.q.slice(0, ++n);
      if (n < qa.q.length) { timer = setTimeout(type, 28 + Math.random() * 40); return; }
      renderAnswer(qa, false);
      var ss = aEl.querySelectorAll('.s'), k = 0;
      (function next() {
        if (my !== token) return;
        if (k < ss.length) { ss[k++].classList.add('in'); timer = setTimeout(next, 650); return; }
        timer = setTimeout(function wait() {
          if (my !== token) return;
          if (paused) { timer = setTimeout(wait, 500); return; }
          play((current + 1) % QA.length);
        }, 6500);
      })();
    })();
  }
  var room = document.querySelector('.room');
  room.addEventListener('pointerenter', function () { paused = true; });
  room.addEventListener('pointerleave', function () { paused = false; });
  play(0);
})();
