/*
 * Shamseh: a gold, enamelled star medallion in three.js, built from the same girih generator.
 * Each star of a 12-fold pattern becomes an extruded tile; tile types sit at different depths,
 * so the medallion has relief. Pointer tilts it, scroll "unfolds" the layers, setTone() tints it.
 * Falls back to a flat SVG medallion if WebGL is unavailable.
 */
(function () {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function Shamseh(host, opts) {
    this.host = host; this.o = Object.assign({ radius: 10, side: 1.55, tiling: '4.6.12', theta: 64 }, opts || {});
    let ok = false;
    try { const c = document.createElement('canvas'); ok = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) {}
    if (!ok || !window.THREE) { this.fallback(); return; }
    this.init();
  }

  Shamseh.prototype.fallback = function () {
    this.host.classList.add('flat');
    this.host.innerHTML = Girih.medallion({ tiling: this.o.tiling, side: 14, theta: this.o.theta * Math.PI / 180, radius: 140, line: '#e9c46a', width: 2.4, fills: { dod: '#163a8a', hex: '#1f8f86', sq: '#0b1030' }, bg: '#0b1030' });
    this.setTone = () => {}; this.setUnfold = () => {};
  };

  Shamseh.prototype.init = function () {
    const T = THREE, o = this.o;
    const r = this.renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 0.95;
    this.host.appendChild(r.domElement);
    const scene = this.scene = new T.Scene();
    const cam = this.cam = new T.PerspectiveCamera(32, 1, 0.1, 200); cam.position.set(0, 0, 44);
    const pm = new T.PMREMGenerator(r); scene.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.32;
    scene.add(new T.AmbientLight(0x404a80, 0.6));
    const key = new T.DirectionalLight(0xffe2a8, 3.2); key.position.set(-8, 12, 20); scene.add(key);
    this.rim = new T.PointLight(0x2fb7a8, 120, 60); this.rim.position.set(14, -8, 10); scene.add(this.rim);

    const gold = new T.MeshStandardMaterial({ color: 0xb8862b, metalness: 1, roughness: 0.3 });
    const goldDark = new T.MeshStandardMaterial({ color: 0x7a5718, metalness: 1, roughness: 0.45 });
    this.enamel = {
      dod: new T.MeshPhysicalMaterial({ color: 0x12307f, metalness: 0, roughness: 0.55, clearcoat: .15, clearcoatRoughness: 0.4 }),
      hex: new T.MeshPhysicalMaterial({ color: 0x137a70, metalness: 0, roughness: 0.55, clearcoat: .15, clearcoatRoughness: 0.4 }),
      sq: new T.MeshPhysicalMaterial({ color: 0x0a0f2e, metalness: 0, roughness: 0.7, clearcoat: .3 })
    };
    this.baseColors = { dod: 0x12307f, hex: 0x137a70 };

    const g = this.group = new T.Group(); scene.add(g);
    this.layers = [];
    const theta = o.theta * Math.PI / 180, R = o.radius;
    const polys = Girih.build({ tiling: o.tiling, side: o.side, bounds: { x0: -R * 1.3, y0: -R * 1.3, x1: R * 1.3, y1: R * 1.3 } });
    const depth = { dod: 0.9, hex: 0.6, sq: 0.45, tri: 0.45 };
    for (const p of polys) {
      const dist = Math.hypot(p.cx, p.cy);
      if (dist > R - p.R * 0.2) continue;
      const star = Girih.hankin(p, theta).map(v => [p.cx + (v[0] - p.cx) * 0.86, p.cy + (v[1] - p.cy) * 0.86]);
      // enamel star
      const sh = new T.Shape(star.map(v => new T.Vector2(v[0], -v[1])));
      const geo = new T.ExtrudeGeometry(sh, { depth: depth[p.kind] || .5, bevelEnabled: true, bevelThickness: .08, bevelSize: .06, bevelSegments: 2 });
      const m = new T.Mesh(geo, this.enamel[p.kind] || this.enamel.sq);
      // gold strap around the star: the polygon minus the star, as a shape with a hole
      const outer = new T.Shape(p.verts.map(v => new T.Vector2(v[0], -v[1])));
      outer.holes.push(new T.Path(star.slice().reverse().map(v => new T.Vector2(v[0], -v[1]))));
      const fgeo = new T.ExtrudeGeometry(outer, { depth: (depth[p.kind] || .5) + 0.35, bevelEnabled: true, bevelThickness: .1, bevelSize: .05, bevelSegments: 2 });
      const f = new T.Mesh(fgeo, p.kind === 'dod' ? gold : goldDark);
      const tile = new T.Group(); tile.add(m); tile.add(f);
      tile.userData = { kind: p.kind, dist, base: 0, phase: Math.atan2(p.cy, p.cx) };
      g.add(tile); this.layers.push(tile);
    }
    // the rim: a thick gold ring
    const ring = new T.Shape(); ring.absarc(0, 0, R + 0.9, 0, Math.PI * 2, false);
    const hole = new T.Path(); hole.absarc(0, 0, R - 0.1, 0, Math.PI * 2, true); ring.holes.push(hole);
    const rim = new T.Mesh(new T.ExtrudeGeometry(ring, { depth: 1.5, bevelEnabled: true, bevelThickness: .2, bevelSize: .15, bevelSegments: 3, curveSegments: 96 }), gold);
    rim.position.z = -0.3; g.add(rim); this.rimMesh = rim;
    // backing disc
    const back = new T.Mesh(new T.CircleGeometry(R + 0.2, 96), new T.MeshStandardMaterial({ color: 0x060818, roughness: .9 }));
    back.position.z = -0.05; g.add(back);

    // gold dust
    const N = 600, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { const a = Math.random() * Math.PI * 2, rr = R * (1.3 + Math.random() * 2.4); pos[i * 3] = Math.cos(a) * rr; pos[i * 3 + 1] = Math.sin(a) * rr; pos[i * 3 + 2] = (Math.random() - .5) * 20; }
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    this.dust = new T.Points(pg, new T.PointsMaterial({ color: 0xe9c46a, size: 0.12, transparent: true, opacity: .7 }));
    scene.add(this.dust);

    this.ptr = { x: 0, y: 0 }; this.tilt = { x: 0, y: 0 }; this.unfold = 0; this.unfoldT = 0; this.tone = null;
    addEventListener('pointermove', e => { this.ptr.x = e.clientX / innerWidth * 2 - 1; this.ptr.y = e.clientY / innerHeight * 2 - 1; });
    this.resize = this.resize.bind(this); addEventListener('resize', this.resize); this.resize();
    this.t0 = performance.now(); this.visible = true;
    new IntersectionObserver(es => { this.visible = es[0].isIntersecting; if (this.visible) this.loop(); }).observe(this.host);
    this.loop = this.loop.bind(this); this.loop();
  };

  Shamseh.prototype.resize = function () {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    this.renderer.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    this.cam.position.z = w / h < 0.9 ? 52 : 44;
  };

  // tint the enamel toward a project colour (or back)
  Shamseh.prototype.setTone = function (hex) { this.tone = hex == null ? null : new THREE.Color(hex); this.loop(); };
  Shamseh.prototype.setUnfold = function (v) { this.unfoldT = v; this.loop(); };

  Shamseh.prototype.loop = function () {
    if (this.raf) return;
    const step = (now) => {
      this.raf = 0;
      const t = (now - this.t0) / 1000, k = reduce ? 1 : 0.06;
      const intro = reduce ? 1 : Math.min(1, t / 2.4), ease = 1 - Math.pow(1 - intro, 4);
      this.tilt.x += (this.ptr.y * 0.35 - this.tilt.x) * k; this.tilt.y += (this.ptr.x * 0.45 - this.tilt.y) * k;
      this.unfold += (this.unfoldT - this.unfold) * (reduce ? 1 : 0.08);
      const g = this.group;
      g.rotation.x = this.tilt.x - 0.12; g.rotation.y = this.tilt.y + (reduce ? 0 : Math.sin(t * .3) * .08);
      g.rotation.z = (reduce ? 0 : t * 0.05) + (1 - ease) * 1.2;
      g.scale.setScalar(0.6 + 0.4 * ease);
      for (const L of this.layers) {
        const u = L.userData;
        // intro: tiles fly in from depth, staggered by distance from the centre
        const d = Math.max(0, Math.min(1, intro * 2.2 - u.dist / this.o.radius));
        const ed = 1 - Math.pow(1 - d, 3);
        const lift = (u.kind === 'dod' ? 6 : u.kind === 'hex' ? 3.5 : 1.5) * this.unfold;
        L.position.z = (1 - ed) * -30 + lift + (reduce ? 0 : Math.sin(t * 1.3 + u.phase * 2 + u.dist) * 0.08);
        L.scale.setScalar(0.3 + 0.7 * ed);
      }
      this.rimMesh.position.z = -0.3 - this.unfold * 2;
      for (const kind of ['dod', 'hex']) {
        const target = this.tone || new THREE.Color(this.baseColors[kind]);
        this.enamel[kind].color.lerp(target, kind === 'dod' ? 0.06 : 0.03);
      }
      this.dust.rotation.z = reduce ? 0 : -t * 0.02;
      this.renderer.render(this.scene, this.cam);
      if (this.visible && !document.hidden && !(reduce && intro >= 1 && Math.abs(this.unfold - this.unfoldT) < 1e-3)) this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  };

  window.Shamseh = Shamseh;
})();
