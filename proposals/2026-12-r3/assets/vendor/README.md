# Vendored libraries (prototype only)

Copied so the prototypes work offline when opened straight from disk. Nothing here is a tech decision.

| File | From | Version | License |
|---|---|---|---|
| `gsap.min.js`, `ScrollTrigger.min.js`, `Flip.min.js` | npm `gsap` (`dist/`) | 3.15.1 | GSAP Standard "no charge" license (gsap.com/standard-license). Free for commercial use since the 2025 Webflow change; not OSI open source. |
| `three.iife.min.js` | npm `three`, re-bundled with esbuild as an IIFE (`window.THREE`) because ES modules don't load from `file://` | 0.187.0 | MIT |

Rebuild `three.iife.min.js`:

```sh
npm i three@0.187.0 esbuild
cat > entry.js <<'JS'
export { Scene, PerspectiveCamera, WebGLRenderer, Group, Mesh, Shape, ExtrudeGeometry, MeshStandardMaterial, MeshPhysicalMaterial, AmbientLight, DirectionalLight, PointLight, Color, Vector2, BufferGeometry, Float32BufferAttribute, Points, PointsMaterial, CircleGeometry, SRGBColorSpace, ACESFilmicToneMapping, Path, PMREMGenerator } from 'three';
export { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
JS
npx esbuild entry.js --bundle --minify --format=iife --global-name=THREE --outfile=three.iife.min.js
```

Fonts in `../fonts/` come from Google Fonts (all SIL Open Font License) via `tools/fetch-fonts.mjs`: Unbounded, Inter Tight, JetBrains Mono, Vazirmatn, Bricolage Grotesque, Instrument Serif, Lalezar, Fraunces, Newsreader, Amiri, and Noto Nastaliq Urdu (subset to the few words the prototypes set in Nastaliq).
