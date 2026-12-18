/*
 * GirihField: a live, interactive girih pattern on a <canvas>.
 * - draws itself in on load (θ grows from 0, so the tiling "blooms" into stars)
 * - straps near the pointer light up; a click sends a ripple through the stars
 * - scroll morphs θ; setAccent() recolours it for the project being hovered
 * - seeded: the same seed always gives the same pattern (tiling, scale, angle, rotation)
 * Vanilla JS, no dependencies beyond ../assets/js/girih.js.
 */
(function () {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = t => 1 - Math.pow(1 - t, 3);
  const lerp = (a, b, t) => a + (b - a) * t;
  function hex(c) { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mix(a, b, t) { return 'rgb(' + a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',') + ')'; }

  const TILINGS = ['4.8.8', '4.6.12', '3.12.12', '6.6.6'];
  const FOLD = { '4.8.8': 8, '4.6.12': 12, '3.12.12': 12, '6.6.6': 6 };

  function specFromSeed(seed) {
    const r = Girih.rng(seed);
    const tiling = TILINGS[Math.floor(r() * TILINGS.length)];
    return {
      seed, tiling, fold: FOLD[tiling],
      side: tiling === '4.8.8' ? 34 + r() * 18 : tiling === '6.6.6' ? 42 + r() * 18 : 22 + r() * 10,
      theta: (54 + r() * 22) * Math.PI / 180,
      rot: [0, Math.PI / 12, Math.PI / 8, Math.PI / 6][Math.floor(r() * 4)]
    };
  }

  function GirihField(canvas, opts) {
    this.c = canvas; this.x = canvas.getContext('2d');
    this.o = Object.assign({
      bg: '#0a1446', line: '#d9b45a', dark: '#050a24', accent: '#2bc4b4', strap: 2, halo: 7,
      fills: { oct: '#13267a', dod: '#13267a', sq: '#0d1b5c', hex: '#0f1f68', tri: '#0d1b5c' },
      interactive: true, scrollMorph: true, intro: true, glow: 170, alpha: 1
    }, opts || {});
    this.spec = specFromSeed(this.o.seed || 1);
    if (this.o.tiling) Object.assign(this.spec, { tiling: this.o.tiling, fold: FOLD[this.o.tiling] });
    if (this.o.side) this.spec.side = this.o.side;
    if (this.o.theta) this.spec.theta = this.o.theta;
    this.theta = this.o.intro && !reduce ? 0.02 : this.spec.theta;
    this.thetaTarget = this.spec.theta; this.thetaBias = 0;
    this.accent = hex(this.o.accent); this.accentTarget = this.accent;
    this.mouse = { x: -9999, y: -9999, on: 0 };
    this.ripples = []; this.dim = 0; this.dimTarget = 0; this.fade = 1;
    this.start = performance.now(); this.visible = true;
    this.resize = this.resize.bind(this); this.frame = this.frame.bind(this);
    addEventListener('resize', this.resize); this.resize();
    if (this.o.interactive) this.bind();
    new IntersectionObserver(es => { this.visible = es[0].isIntersecting; if (this.visible) this.kick(); }).observe(canvas);
    this.kick();
  }
  GirihField.specFromSeed = specFromSeed;

  GirihField.prototype.resize = function () {
    const dpr = Math.min(devicePixelRatio || 1, 2), r = this.c.getBoundingClientRect();
    this.w = r.width; this.h = r.height; this.c.width = r.width * dpr; this.c.height = r.height * dpr;
    this.x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const R = Math.hypot(this.w, this.h) / 2 + 80;
    this.polys = Girih.build({ tiling: this.spec.tiling, side: this.spec.side, bounds: { x0: -R, y0: -R, x1: R, y1: R } });
    this.kick();
  };

  GirihField.prototype.bind = function () {
    const host = this.o.host || this.c;
    host.addEventListener('pointermove', e => { const r = this.c.getBoundingClientRect(); this.mouse.x = e.clientX - r.left; this.mouse.y = e.clientY - r.top; this.mouse.on = 1; this.kick(); });
    host.addEventListener('pointerleave', () => { this.mouse.on = 0; this.kick(); });
    host.addEventListener('click', e => {
      if (e.target.closest('a,button')) return;
      const r = this.c.getBoundingClientRect(); this.ripple(e.clientX - r.left, e.clientY - r.top);
    });
    if (this.o.scrollMorph) addEventListener('scroll', () => { this.thetaBias = Math.min(scrollY / 900, 1) * 0.32; this.kick(); }, { passive: true });
  };

  GirihField.prototype.ripple = function (x, y) { this.ripples.push({ x, y, t: performance.now() }); this.kick(); };
  GirihField.prototype.setAccent = function (c) { this.accentTarget = hex(c); this.kick(); };
  GirihField.prototype.setTheta = function (deg) { this.thetaTarget = deg == null ? this.spec.theta : deg * Math.PI / 180; this.kick(); };
  GirihField.prototype.setDim = function (d) { this.dimTarget = d; this.kick(); };
  GirihField.prototype.reseed = function (seed) {
    this.spec = specFromSeed(seed); this.thetaTarget = this.spec.theta; this.theta = reduce ? this.spec.theta : 0.02; this.resize(); this.kick();
  };
  GirihField.prototype.kick = function () { if (!this.raf) this.raf = requestAnimationFrame(this.frame); };

  GirihField.prototype.frame = function (now) {
    this.raf = 0;
    const x = this.x, o = this.o, w = this.w, h = this.h;
    const k = reduce ? 1 : 0.075;
    this.theta = lerp(this.theta, this.thetaTarget + this.thetaBias, k);
    this.accent = this.accent.map((v, i) => lerp(v, this.accentTarget[i], k * 1.4));
    this.dim = lerp(this.dim, this.dimTarget, k);
    const breathe = reduce ? 0 : Math.sin(now / 2600) * 0.025;
    const th = this.theta + breathe;

    x.globalAlpha = 1; x.fillStyle = o.bg; x.fillRect(0, 0, w, h);
    x.save(); x.translate(w / 2, h / 2); x.rotate(this.spec.rot + (reduce ? 0 : now / 240000));
    // pointer in pattern space
    const cs = Math.cos(-(this.spec.rot + (reduce ? 0 : now / 240000))), sn = Math.sin(-(this.spec.rot + (reduce ? 0 : now / 240000)));
    const mx = this.mouse.x - w / 2, my = this.mouse.y - h / 2;
    const px = mx * cs - my * sn, py = mx * sn + my * cs;
    const rip = this.ripples.map(r => { const rx = r.x - w / 2, ry = r.y - h / 2; return { x: rx * cs - ry * sn, y: rx * sn + ry * cs, age: (now - r.t) / 1000 }; });
    this.ripples = this.ripples.filter(r => now - r.t < 2400);

    const line = hex(o.line), dark = o.dark, acc = this.accent, glowR = o.glow;
    let busy = !reduce;
    for (const p of this.polys) {
      const star = Girih.hankin(p, th);
      let g = 0;
      if (this.mouse.on) { const d = Math.hypot(p.cx - px, p.cy - py); g = Math.exp(-(d * d) / (glowR * glowR)); }
      for (const r of rip) {
        const d = Math.hypot(p.cx - r.x, p.cy - r.y), front = r.age * 700;
        g = Math.max(g, Math.exp(-Math.pow((d - front) / 60, 2)) * (1 - r.age / 2.4));
      }
      x.beginPath();
      for (let i = 0; i < star.length; i++) { const s = star[i]; i ? x.lineTo(s[0], s[1]) : x.moveTo(s[0], s[1]); }
      x.closePath();
      const f = o.fills[p.kind];
      if (f) { x.globalAlpha = (0.75 + g * 0.25) * o.alpha * (1 - this.dim * 0.7); x.fillStyle = g > 0.02 ? mix(hex(f), acc, g * 0.55) : f; x.fill(); }
      x.globalAlpha = o.alpha * (1 - this.dim * 0.8);
      x.lineJoin = 'round';
      x.strokeStyle = dark; x.lineWidth = o.halo; x.stroke();
      x.strokeStyle = g > 0.02 ? mix(line, acc, Math.min(1, g * 1.3)) : o.line; x.lineWidth = o.strap + g * 1.6; x.stroke();
    }
    x.restore();
    if (Math.abs(this.theta - this.thetaTarget - this.thetaBias) > 0.002 || this.ripples.length) busy = true;
    if (busy && this.visible && !document.hidden) this.raf = requestAnimationFrame(this.frame);
  };

  window.GirihField = GirihField;
})();
