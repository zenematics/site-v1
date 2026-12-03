// The two Anvil Arrows that fly over BlightVeil's pillars (Pillars.jsx), drawn into a canvas over the stage. Loaded
// on demand, so three.js stays out of the main bundle. The model is the hangar's (RSI's holo-viewer mesh, read by
// hull.js), solid here and lit cold from above with a rim in BlightVeil's crimson from behind. The mesh winds its
// faces clockwise, so they're turned round before anything is drawn: otherwise the outer skin is culled and what shows
// is the inside of the far wall and the interior. It has one colour, so the stock livery is painted on in the hull's
// shader from the home page's Arrow mark (arrow-mark.svg, the same mesh traced from above): seen from above, where the
// mark is gunmetal the hull is too, where it's red there's red trim, and where it's the canopy's glass the canopy
// facets are dark glass, with a faint grain over all of it. The seams between the mesh's pieces (hatches, flaps,
// vents) are drawn as fine dark lines. Each ship has an engine glow and an exhaust trail, the lead's crimson and its
// wingman's mint, drawn back along where it has just flown (flyby.js), so scrubbing the run backwards rewinds them
// too. It only draws while a pass is under way and the page asks (render(t)), and clears once when one ends.
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  DynamicDrawUsage,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Vector3,
  Vector4,
  WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { readHull } from './hull.js';
import { CAMERA, halfH, passAt, shipAt, shipLength } from './flyby.js';

const MODEL = `${import.meta.env.BASE_URL}uploads/starcitizen/ships/arrow.glb`;
// arrow.glb's nose is along -z; its main engine's nozzle, in metres from the model's middle, is on the centreline at
// the back of the hull, a little below the middle (the booms and fins run on past it).
const NOSE = -1;
const ENGINE = [0, -0.2, 4.75];
const CREASE = (32 * Math.PI) / 180;
// The livery: the home page's mark is the model from above, nose up, at `scale` px a metre with the model's middle at
// (cx, cz) on its w × h view. Its colours sort into the hull's: silver (its outline and lit bands), gunmetal (the
// centre's bands and the recesses), the red trim and the canopy glass (with its glint).
const LIVERY = `${import.meta.env.BASE_URL}uploads/starcitizen/home/arrow-mark.svg`;
const MARK = { w: 516.6, h: 760, cx: 258.2, cz: 379.9, scale: 42.29 };
const PALETTE = [
  ['silver', 0xece9e2, 0xc4bfb5, 0x8f8a81],
  ['dark', 0x6e6b66, 0x5a5753, 0x45433f, 0x2f2e2b],
  ['red', 0xb82e3c],
  ['glass', 0x1b2027, 0x526a80],
];
const PAINT = { silver: 0x767b84, dark: 0x4f545c, red: 0x7c1420, glass: 0x0a0e14, glint: 0x7fa7c9 };
// The trail: how many points, how far back along the pass each is, and its width as a fraction of the ship's length.
const SAMPLES = 24;
const STEP = 0.011;
const WIDTH = 0.045;
const TRAILS = [
  { core: 0xffe3ea, glow: 0xc8244f },
  { core: 0xf1fffc, glow: 0x7fc4b9 },
];

const TRAIL_VERT = /* glsl */ `
  attribute vec2 aUV;
  varying vec2 vUV;
  void main() {
    vUV = aUV;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
// Along (u: 0 at the engine) it fades out; across (v: -1 → 1) a soft glow round a bright core. It only adds light
// (premultiplied, alpha 0), so the page shows through it instead of being covered.
const TRAIL_FRAG = /* glsl */ `
  uniform vec3 uCore;
  uniform vec3 uGlow;
  varying vec2 vUV;
  void main() {
    float along = pow(1.0 - vUV.x, 1.7);
    float glow = exp(-vUV.y * vUV.y * 3.5);
    float core = exp(-vUV.y * vUV.y * 28.0) * (1.0 - vUV.x);
    gl_FragColor = vec4((uGlow * glow * 0.75 + uCore * core) * along, 0.0);
  }
`;

// A soft white-hot spot fading through crimson, for the engines.
function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,245,248,1)');
  r.addColorStop(0.18, 'rgba(255,140,170,0.85)');
  r.addColorStop(0.45, 'rgba(200,36,79,0.3)');
  r.addColorStop(1, 'rgba(160,24,63,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

// The mark drawn at twice its size and sorted pixel by pixel into the livery's parts: red trim in the red channel,
// canopy glass in green, gunmetal in blue (silver is none of them, as is anything outside the mark).
async function liveryMap() {
  const img = new Image();
  img.src = LIVERY;
  await img.decode();
  const w = Math.round(MARK.w * 2);
  const h = Math.round(MARK.h * 2);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0, w, h);
  const data = g.getImageData(0, 0, w, h);
  const px = data.data;
  const swatches = PALETTE.flatMap(([part, ...hexes]) => hexes.map((x) => [part, (x >> 16) & 255, (x >> 8) & 255, x & 255]));
  const channel = { red: 0, glass: 1, dark: 2 };
  for (let i = 0; i < px.length; i += 4) {
    let part = 'silver';
    if (px[i + 3] > 128) {
      let best = Infinity;
      for (const [name, r, gr, b] of swatches) {
        const d = (px[i] - r) ** 2 + (px[i + 1] - gr) ** 2 + (px[i + 2] - b) ** 2;
        if (d < best) [best, part] = [d, name];
      }
    }
    px[i] = px[i + 1] = px[i + 2] = 0;
    px[i + 3] = 255;
    if (part in channel) px[i + channel[part]] = 255;
  }
  g.putImageData(data, 0, 0);
  const tex = new CanvasTexture(c);
  tex.flipY = false;
  return tex;
}

// The seams: edges that only one triangle of the welded mesh uses, where one of its pieces ends against another.
function seams(geometry) {
  const P = geometry.attributes.position.array;
  const I = geometry.index.array;
  const uses = new Map();
  for (let i = 0; i < I.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      const a = I[i + k];
      const b = I[i + ((k + 1) % 3)];
      const key = a < b ? a * 1e6 + b : b * 1e6 + a;
      uses.set(key, (uses.get(key) || 0) + 1);
    }
  }
  const pos = [];
  for (const [key, n] of uses) {
    if (n !== 1) continue;
    const a = Math.floor(key / 1e6);
    const b = key % 1e6;
    pos.push(P[a * 3], P[a * 3 + 1], P[a * 3 + 2], P[b * 3], P[b * 3 + 1], P[b * 3 + 2]);
  }
  const lines = new BufferGeometry();
  lines.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  return lines;
}

const LIVERY_HEAD = /* glsl */ `
  uniform sampler2D uLivery;
  uniform vec4 uMark;
  uniform vec3 uDark;
  uniform vec3 uRed;
  uniform vec3 uGlass;
  uniform vec3 uGlint;
  varying vec3 vHull;
  varying vec3 vHullNormal;
  float hullHash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
  float hullNoise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hullHash(i), hullHash(i + vec3(1, 0, 0)), f.x), mix(hullHash(i + vec3(0, 1, 0)), hullHash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hullHash(i + vec3(0, 0, 1)), hullHash(i + vec3(1, 0, 1)), f.x), mix(hullHash(i + vec3(0, 1, 1)), hullHash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
`;
// Where the fragment is on the mark, which way its face is turned, and so how much of each part it takes.
const LIVERY_COLOUR = /* glsl */ `
  vec4 livery = texture2D(uLivery, vec2(vHull.x * uMark.x + uMark.y, vHull.z * uMark.z + uMark.w));
  float facing = normalize(vHullNormal).y;
  float trim = livery.r * smoothstep(0.1, 0.35, facing);
  float glass = livery.g * smoothstep(-0.25, 0.05, facing);
  float gunmetal = livery.b * smoothstep(-0.7, -0.3, facing);
  float grain = 0.6 * hullNoise(vHull * 2.2) + 0.4 * hullNoise(vHull * 13.0);
  diffuseColor.rgb = mix(diffuseColor.rgb, uDark, gunmetal);
  diffuseColor.rgb = mix(diffuseColor.rgb, uRed, trim);
  diffuseColor.rgb = mix(diffuseColor.rgb, uGlass, glass);
  diffuseColor.rgb *= 0.9 + 0.2 * grain * (1.0 - glass);
`;

// The livery in the hull's shader: the map is read at the fragment's place on the model seen from above, red only on
// faces turned up and glass on any not turned down, and each part takes its colour, roughness and metalness from
// there. A two-scale grain mottles colour and roughness a little so the metal isn't flat.
function paintHull(material, map) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      uLivery: { value: map },
      uMark: { value: new Vector4(MARK.scale / MARK.w, MARK.cx / MARK.w, MARK.scale / MARK.h, MARK.cz / MARK.h) },
      uDark: { value: new Color(PAINT.dark) },
      uRed: { value: new Color(PAINT.red) },
      uGlass: { value: new Color(PAINT.glass) },
      uGlint: { value: new Color(PAINT.glint) },
    });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vHull;\nvarying vec3 vHullNormal;')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvHullNormal = objectNormal;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvHull = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>${LIVERY_HEAD}`)
      .replace('#include <color_fragment>', `#include <color_fragment>${LIVERY_COLOUR}`)
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor * (0.8 + 0.4 * grain), 0.55, trim);
        roughnessFactor = mix(roughnessFactor, 0.05, glass);`
      )
      .replace(
        '#include <metalnessmap_fragment>',
        `#include <metalnessmap_fragment>
        metalnessFactor = mix(metalnessFactor, 0.3, trim);
        metalnessFactor = mix(metalnessFactor, 0.2, glass);`
      )
      // The glass sheens cold blue towards its edges, as the canopy does on the mark.
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float sheen = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.5);
        totalEmissiveRadiance += glass * uGlint * (0.05 + 0.5 * sheen);`
      );
  };
}

// group (place, scale, pitch) > turn (yaw) > bank (roll about the nose) > holder (turns the model nose-right) >
// engine (the nozzle, for the glow and the trail).
function rig() {
  const group = new Group();
  const turn = new Group();
  const bank = new Group();
  const holder = new Group();
  const engine = new Object3D();
  holder.rotation.y = NOSE > 0 ? Math.PI / 2 : -Math.PI / 2;
  engine.position.set(...ENGINE);
  holder.add(engine);
  bank.add(holder);
  turn.add(bank);
  group.add(turn);
  return { group, turn, bank, holder, engine };
}

function place(r, q, aspect, scale) {
  const hh = halfH(q.z);
  r.group.position.set(q.fx * 2 * hh * aspect, -q.fy * 2 * hh, q.z);
  r.group.scale.setScalar(scale);
  r.group.rotation.x = q.pitch;
  r.turn.rotation.y = q.yaw;
  r.bank.rotation.x = q.roll;
  r.group.updateMatrixWorld(true);
}

export function mount(box) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setClearColor(0x000000, 0);
  box.appendChild(renderer.domElement);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.5;
  const key = new DirectionalLight(0xeef1ff, 2.8);
  key.position.set(1, 3, 3);
  const rim = new DirectionalLight(0xc8244f, 5);
  rim.position.set(-1.5, 1.2, -3);
  const fill = new DirectionalLight(0xb9dfd9, 0.6);
  fill.position.set(0, -3, 1);
  scene.add(key, rim, fill, new AmbientLight(0xffffff, 0.12));

  const camera = new PerspectiveCamera(CAMERA.fov, 1, 0.1, 200);
  camera.position.set(0, 0, CAMERA.z);

  const glowMap = glowTexture();
  const ships = TRAILS.map((c) => {
    const r = rig();
    const glow = new Sprite(
      new SpriteMaterial({ map: glowMap, color: new Color(c.glow).lerp(new Color(0xffffff), 0.35), blending: AdditiveBlending, depthWrite: false, transparent: true })
    );
    // The trail's strip: two points across for each sample, u along it and v across.
    const pos = new Float32Array(SAMPLES * 2 * 3);
    const uv = new Float32Array(SAMPLES * 2 * 2);
    const index = [];
    for (let k = 0; k < SAMPLES; k++) {
      const u = k / (SAMPLES - 1);
      uv.set([u, -1, u, 1], k * 4);
      if (k < SAMPLES - 1) {
        const a = k * 2;
        index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(pos, 3).setUsage(DynamicDrawUsage));
    geometry.setAttribute('aUV', new BufferAttribute(uv, 2));
    geometry.setIndex(index);
    const trail = new Mesh(
      geometry,
      new ShaderMaterial({
        uniforms: { uCore: { value: new Color(c.core) }, uGlow: { value: new Color(c.glow) } },
        vertexShader: TRAIL_VERT,
        fragmentShader: TRAIL_FRAG,
        transparent: true,
        premultipliedAlpha: true,
        depthWrite: false,
        blending: AdditiveBlending,
        side: DoubleSide,
      })
    );
    trail.frustumCulled = false;
    trail.renderOrder = 2;
    glow.renderOrder = 3;
    scene.add(r.group, trail, glow);
    r.group.visible = false;
    return { ...r, glow, trail, pos };
  });
  // Placed at earlier points of the pass to find where the engine was.
  const probe = rig();

  let width = 0;
  let height = 0;
  let length = 1;
  let ready = false;
  let drawn = false;
  let last = 0;
  const here = new Vector3();
  const path = Array.from({ length: SAMPLES }, () => new Vector3());
  const dir = new Vector3();
  const view = new Vector3();
  const side = new Vector3();

  function render(t) {
    last = t;
    if (!ready || !width) return;
    const pass = passAt(t);
    if (!pass) {
      if (drawn) renderer.clear();
      drawn = false;
      return;
    }
    const aspect = width / height;
    const L = shipLength(aspect);
    const scale = L / length;
    ships.forEach((ship, i) => {
      place(ship, shipAt(pass.p, i, pass.s, aspect), aspect, scale);
      ship.group.visible = true;
      ship.engine.getWorldPosition(here);
      ship.glow.position.copy(here);
      ship.glow.scale.setScalar(L * 0.26);
      // Where the engine was, back along the pass.
      for (let k = 0; k < SAMPLES; k++) {
        if (k === 0) path[0].copy(here);
        else {
          place(probe, shipAt(pass.p, i, pass.s - k * STEP, aspect), aspect, scale);
          probe.engine.getWorldPosition(path[k]);
        }
      }
      // Each point spread across the trail's direction, facing the camera, widening as it trails off.
      for (let k = 0; k < SAMPLES; k++) {
        const a = path[Math.max(0, k - 1)];
        const b = path[Math.min(SAMPLES - 1, k + 1)];
        dir.subVectors(a, b);
        view.subVectors(camera.position, path[k]);
        side.crossVectors(dir, view).normalize().multiplyScalar(L * WIDTH * (0.45 + 0.9 * (k / (SAMPLES - 1))));
        const c = path[k];
        ship.pos.set([c.x - side.x, c.y - side.y, c.z - side.z, c.x + side.x, c.y + side.y, c.z + side.z], k * 6);
      }
      ship.trail.geometry.attributes.position.needsUpdate = true;
    });
    renderer.render(scene, camera);
    drawn = true;
  }

  function resize() {
    const r = box.getBoundingClientRect();
    width = r.width;
    height = r.height;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    drawn = true;
    render(last);
  }
  const sized = new ResizeObserver(resize);
  sized.observe(box);
  resize();

  let disposed = false;
  const hullMaterial = new MeshStandardMaterial({
    color: PAINT.silver,
    metalness: 0.7,
    roughness: 0.36,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const seamMaterial = new LineBasicMaterial({ color: 0x101114, transparent: true, opacity: 0.5 });
  let livery = null;
  Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(MODEL), liveryMap()]).then(([gltf, map]) => {
    livery = map;
    if (disposed) return map.dispose();
    paintHull(hullMaterial, map);
    const { geometry, bounds } = readHull(gltf);
    length = bounds.max.z - bounds.min.z;
    const index = geometry.index.array;
    for (let i = 0; i < index.length; i += 3) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]];
    const smooth = toCreasedNormals(geometry, CREASE);
    const lines = seams(geometry);
    geometry.dispose();
    for (const ship of ships) ship.holder.add(new Mesh(smooth, hullMaterial), new LineSegments(lines, seamMaterial));
    ready = true;
    render(last);
  });

  return {
    render,
    dispose() {
      disposed = true;
      sized.disconnect();
      scene.traverse((o) => {
        o.geometry?.dispose();
        for (const m of [].concat(o.material ?? [])) m.dispose();
      });
      glowMap.dispose();
      livery?.dispose();
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
