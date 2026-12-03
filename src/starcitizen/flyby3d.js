// The ships that fly over an org's stage (Pillars.jsx), drawn into a canvas over it (CREWS, by flight: two Anvil
// Arrows for BlightVeil; for Cross Section an RSI Mantis chasing a Drake Cutlass Black with its Quantum Enforcement
// Device's field up). Loaded on demand, so three.js stays out of the main bundle. The models are the hangar's (RSI's
// holo-viewer meshes, read by hull.js), solid here and lit cold from above with a rim in the org's colour from behind.
// The meshes wind their faces clockwise, so they're turned round before anything is drawn: otherwise the outer skin
// is culled and what shows is the inside of the far wall and the interior. A mesh has one colour, so the Arrow's stock
// livery is painted on in the hull's shader from the home page's Arrow mark (arrow-mark.svg, the same mesh traced from
// above): seen from above, where the mark is gunmetal the hull is too, where it's red there's red trim, and where it's
// the canopy's glass the canopy facets are dark glass. Every hull gets a faint grain, and the seams between the mesh's
// pieces (hatches, flaps, vents) are drawn as fine dark lines. Each engine has a glow and an exhaust trail in its
// ship's colours, drawn back along where it has just flown (flyby.js), so scrubbing the run backwards rewinds them too.
// The Mantis's field is a sphere of red light round it (Cross Section's red), brightest at its edge, crawling with
// filaments, with pulses going out from it over the Cutlass, which it lights from behind; the field moves with the scroll as the
// ships do. It only draws while a pass is under way and the page asks (render(t)), and clears once when one ends.
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DataTexture,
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
  PointLight,
  Scene,
  ShaderMaterial,
  SphereGeometry,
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
import { fight as makeFight, split, splitLines } from './flybyFight.js';
import { readHull } from './hull.js';
import { CAMERA, FLIGHTS, halfH, passAt, shipAt, shipLength } from './flyby.js';

const UPLOADS = `${import.meta.env.BASE_URL}uploads/starcitizen/`;
const CREASE = (32 * Math.PI) / 180;

// Each ship: its model (nose along `nose` z), its engines' nozzles in metres from the model's middle, the paint
// (hull, and for a livery its gunmetal, red trim, glass and the glass's glint), and its engine glow's colours from its
// white-hot middle out. `glow` and `trail` size the glow and the trail's width as fractions of the ship's length.
const SHIPS = {
  // The Arrow's main nozzle is on the centreline at the back of the hull, a little below the middle (the booms and
  // fins run on past it). Its livery is the home page's mark: the model from above, nose up, at `scale` px a metre
  // with the model's middle at (cx, cz) on its w × h view. The mark's colours sort into the hull's: silver (its
  // outline and lit bands), gunmetal (the centre's bands and the recesses), the red trim and the canopy glass.
  arrow: {
    model: 'arrow',
    nose: -1,
    engines: [[0, -0.2, 4.75]],
    livery: {
      src: `${UPLOADS}home/arrow-mark.svg`,
      mark: { w: 516.6, h: 760, cx: 258.2, cz: 379.9, scale: 42.29 },
      palette: [
        ['silver', 0xece9e2, 0xc4bfb5, 0x8f8a81],
        ['dark', 0x6e6b66, 0x5a5753, 0x45433f, 0x2f2e2b],
        ['red', 0xb82e3c],
        ['glass', 0x1b2027, 0x526a80],
      ],
    },
    paint: { hull: 0x767b84, dark: 0x4f545c, red: 0x7c1420, glass: 0x0a0e14, glint: 0x7fa7c9 },
    flame: ['rgba(255,245,248,1)', 'rgba(255,140,170,0.85)', 'rgba(200,36,79,0.3)', 'rgba(160,24,63,0)'],
    glow: 0.26,
    trail: 0.045,
  },
  // The Mantis's main engines are the two pods either side of the hull, their nozzles at the back of each. It flies
  // in a plain dark gunmetal.
  mantis: {
    model: 'mantis',
    nose: -1,
    engines: [
      [-6.4, 1.2, 12.6],
      [6.4, 1.2, 12.6],
    ],
    paint: { hull: 0x5d6168 },
    flame: ['rgba(255,246,238,1)', 'rgba(255,150,120,0.85)', 'rgba(224,38,46,0.3)', 'rgba(170,24,30,0)'],
    glow: 0.17,
    trail: 0.032,
  },
  // The Cutlass Black's thrust comes from the two big nacelles out on its wings, their nozzles at the back of each,
  // above the hull's middle. It's black, as its name says, so a little darker than the Mantis.
  cutlass: {
    model: 'cutlass-black',
    nose: -1,
    engines: [
      [-10.6, 3.2, 15.4],
      [10.6, 3.2, 15.4],
    ],
    paint: { hull: 0x45484e },
    flame: ['rgba(255,250,240,1)', 'rgba(255,222,160,0.85)', 'rgba(201,168,90,0.3)', 'rgba(150,110,50,0)'],
    glow: 0.15,
    trail: 0.03,
  },
};

// Each flight's ships (`ship` in SHIPS) in flyby.js's order, with their trails' colours (`core` and `glow`), how far
// back along the pass each trail's points are (`step`, STEP if not given) and the Mantis's field (`field`); the org's rim and fill lights; and the ship whose length is the flight's `size` (`measure`),
// which sets the scale they're all drawn at, so a pair of different ships keep their real sizes.
const QED = { colour: 0xff3a30, radius: 0.8, pulses: 3 };
const CREWS = {
  arrow: {
    measure: 'arrow',
    rim: 0xc8244f,
    fill: 0xb9dfd9,
    ships: [
      { ship: 'arrow', core: 0xffe3ea, glow: 0xc8244f },
      { ship: 'arrow', core: 0xf1fffc, glow: 0x7fc4b9 },
    ],
  },
  // The Cutlass runs with brass trails, short enough to end before the Mantis flying in them; the Mantis burns Cross
  // Section's red behind it.
  chase: {
    measure: 'mantis',
    rim: 0xe0262e,
    fill: 0xb8a15c,
    ships: [
      { ship: 'cutlass', core: 0xfff4d8, glow: 0xc9a85a, step: 0.0075 },
      { ship: 'mantis', core: 0xffe4dc, glow: 0xe0262e, field: QED },
    ],
    // On the boom's pass (FLIGHTS.chase.boom) the Mantis (ship 1) opens up on the Cutlass (ship 0): `bursts` of four
    // bolts from its two front guns (`muzzles`, metres on its model), `spacing` apart and each `flight` long (in pass
    // progress); hits landing before `shieldDown` flare on the Cutlass's shield, the rest spark on the hull and then
    // its port nacelle (the one towards the camera on that pass: every triangle `cut` picks, `engine` its nozzle)
    // blows and tumbles away (`tumble`: about `axis` at `spin` radians a pass, `keep` of the Cutlass's speed, pushed
    // by `push` metres a pass). flybyFight.js draws it.
    fight: {
      gunner: 1,
      target: 0,
      bursts: [0.2, 0.26, 0.32, 0.37],
      spacing: 0.011,
      flight: 0.035,
      shieldDown: 0.33,
      nacelle: { cut: (x, y, z) => x < -8.3 && z > 2, centre: [-10.6, 2.1, 9.3], root: [-8.1, 2.1, 9.3], engine: 0 },
      muzzles: [
        [-5.5, 0.2, -10.5],
        [5.5, 0.2, -10.5],
      ],
      bolt: { core: 0xff8a7a, glow: 0xff1a20 },
      boltLength: 0.42,
      boltWidth: 0.03,
      hitFor: 0.03,
      shieldColour: 0xffe2b8,
      fire: { core: 0xfff0d0, glow: 0xff6a2a },
      tumble: { axis: [0.3, 1, 0.5], spin: 7, keep: 0.72, push: [-30, -8, 10] },
    },
  },
};

// The trail: how many points, and how far back along the pass each is (unless its ship says).
const SAMPLES = 24;
const STEP = 0.011;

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

const FIELD_VERT = /* glsl */ `
  varying vec3 vP;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vP = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;
// The field's skin: brightest where it's seen edge on (uEdge sharpens that), with filaments where two drifting noise
// fields cross their middle value, faint across its face and bright towards its edge. Light only, like the trails.
const FIELD_FRAG = /* glsl */ `
  uniform vec3 uColour;
  uniform float uT;
  uniform float uEdge;
  uniform float uArcs;
  uniform float uStrength;
  varying vec3 vP;
  varying vec3 vN;
  varying vec3 vV;
  float fieldHash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
  float fieldNoise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(fieldHash(i), fieldHash(i + vec3(1, 0, 0)), f.x), mix(fieldHash(i + vec3(0, 1, 0)), fieldHash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(fieldHash(i + vec3(0, 0, 1)), fieldHash(i + vec3(1, 0, 1)), f.x), mix(fieldHash(i + vec3(0, 1, 1)), fieldHash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
  void main() {
    float rim = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uEdge);
    float a = fieldNoise(vP * 4.0 + vec3(0.0, uT, 0.0));
    float b = fieldNoise(vP * 6.5 - vec3(uT * 0.7, 0.0, uT * 0.4));
    float arcs = pow(1.0 - abs(a - 0.5) * 2.0, 30.0) + 0.6 * pow(1.0 - abs(b - 0.5) * 2.0, 44.0);
    float light = rim * 0.6 + uArcs * arcs * (0.12 + 0.6 * rim) + 0.018;
    gl_FragColor = vec4(uColour * light * uStrength, 0.0);
  }
`;

// A shell of the field's light: a unit sphere, scaled by whoever uses it.
const SPHERE = new SphereGeometry(1, 64, 40);
function fieldShell(colour, edge, arcs) {
  const m = new Mesh(
    SPHERE,
    new ShaderMaterial({
      uniforms: {
        uColour: { value: new Color(colour) },
        uT: { value: 0 },
        uEdge: { value: edge },
        uArcs: { value: arcs },
        uStrength: { value: 1 },
      },
      vertexShader: FIELD_VERT,
      fragmentShader: FIELD_FRAG,
      transparent: true,
      premultipliedAlpha: true,
      depthWrite: false,
      blending: AdditiveBlending,
    })
  );
  m.renderOrder = 1;
  return m;
}

// A Mantis's QED field, in its rig's group (so in the model's metres): the standing field, and shells that pulse out
// from its skin, `pulses` to a pass each, fading as they go; a light at its middle catches the ship ahead.
function qedField(f) {
  const shell = (edge, arcs) => fieldShell(f.colour, edge, arcs);
  const field = shell(2.4, 1);
  const pulses = [shell(5, 0.35), shell(5, 0.35)];
  const light = new PointLight(f.colour, 0, 0, 2);
  const group = new Group();
  group.add(field, ...pulses, light);
  let radius = 1;
  return {
    group,
    // The field's radius, once the ship's length (in metres) is known.
    fit(length) {
      radius = f.radius * length;
    },
    // Pass p at s; `size` is the ship's drawn length, for the light's reach.
    update(p, s, size) {
      const t = p * 3 + s;
      field.scale.setScalar(radius);
      field.material.uniforms.uT.value = t * 6;
      field.material.uniforms.uStrength.value = 0.8 + 0.1 * Math.sin(t * 47);
      pulses.forEach((m, j) => {
        const k = (s * f.pulses + j / pulses.length) % 1;
        m.scale.setScalar(radius * (1 + 1.8 * k));
        m.material.uniforms.uT.value = t * 6 + j * 7;
        m.material.uniforms.uStrength.value = 0.6 * (1 - k) ** 2 * Math.min(1, k * 6);
      });
      light.intensity = 3 * size * size;
    },
  };
}

// A soft white-hot spot fading out through the ship's flame colours, for the engines.
function glowTexture(flame) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  [0, 0.18, 0.45, 1].forEach((at, i) => r.addColorStop(at, flame[i]));
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

// A livery's mark drawn at twice its size and sorted pixel by pixel into its parts: red trim in the red channel,
// canopy glass in green, gunmetal in blue (silver is none of them, as is anything outside the mark). A ship without a
// livery gets one black pixel: no part anywhere.
async function liveryMap(livery) {
  if (!livery) {
    const tex = new DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
    tex.needsUpdate = true;
    return tex;
  }
  const { mark } = livery;
  const img = new Image();
  img.src = livery.src;
  await img.decode();
  const w = Math.round(mark.w * 2);
  const h = Math.round(mark.h * 2);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0, w, h);
  const data = g.getImageData(0, 0, w, h);
  const px = data.data;
  const swatches = livery.palette.flatMap(([part, ...hexes]) => hexes.map((x) => [part, (x >> 16) & 255, (x >> 8) & 255, x & 255]));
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
function paintHull(material, map, ship) {
  const mark = ship.livery?.mark;
  const paint = ship.paint;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      uLivery: { value: map },
      uMark: { value: mark ? new Vector4(mark.scale / mark.w, mark.cx / mark.w, mark.scale / mark.h, mark.cz / mark.h) : new Vector4() },
      uDark: { value: new Color(paint.dark ?? paint.hull) },
      uRed: { value: new Color(paint.red ?? paint.hull) },
      uGlass: { value: new Color(paint.glass ?? paint.hull) },
      uGlint: { value: new Color(paint.glint ?? 0) },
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
// engines (the nozzles, for the glows and the trails).
function rig(ship) {
  const group = new Group();
  const turn = new Group();
  const bank = new Group();
  const holder = new Group();
  holder.rotation.y = ship.nose > 0 ? Math.PI / 2 : -Math.PI / 2;
  const engines = ship.engines.map((at) => {
    const engine = new Object3D();
    engine.position.set(...at);
    holder.add(engine);
    return engine;
  });
  bank.add(holder);
  turn.add(bank);
  group.add(turn);
  return { group, turn, bank, holder, engines };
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

// A trail's strip: two points across for each sample, u along it and v across.
function trailMesh(c, samples = SAMPLES) {
  const pos = new Float32Array(samples * 2 * 3);
  const uv = new Float32Array(samples * 2 * 2);
  const index = [];
  for (let k = 0; k < samples; k++) {
    const u = k / (samples - 1);
    uv.set([u, -1, u, 1], k * 4);
    if (k < samples - 1) {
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
  return { trail, pos };
}

export function mount(box, kind = 'arrow') {
  const CREW = CREWS[kind];
  const FLIGHT = FLIGHTS[kind];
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
  const rim = new DirectionalLight(CREW.rim, 5);
  rim.position.set(-1.5, 1.2, -3);
  const fill = new DirectionalLight(CREW.fill, 0.6);
  fill.position.set(0, -3, 1);
  scene.add(key, rim, fill, new AmbientLight(0xffffff, 0.12));

  const camera = new PerspectiveCamera(CAMERA.fov, 1, 0.1, 200);
  camera.position.set(0, 0, CAMERA.z);

  // A glow texture for each kind of ship.
  const glows = new Map();
  const glowOf = (name) => {
    if (!glows.has(name)) glows.set(name, glowTexture(SHIPS[name].flame));
    return glows.get(name);
  };
  // The flight's ships, each with a glow and a trail per engine, a rig placed at earlier points of the pass to find
  // where its engines were, and those points.
  const ships = CREW.ships.map((c) => {
    const SHIP = SHIPS[c.ship];
    const r = rig(SHIP);
    const flares = r.engines.map((engine) => {
      const glow = new Sprite(
        new SpriteMaterial({ map: glowOf(c.ship), color: new Color(c.glow).lerp(new Color(0xffffff), 0.35), blending: AdditiveBlending, depthWrite: false, transparent: true })
      );
      glow.renderOrder = 3;
      const { trail, pos } = trailMesh(c);
      scene.add(trail, glow);
      return { engine, glow, trail, pos };
    });
    const field = c.field ? qedField(c.field) : null;
    if (field) r.group.add(field.group);
    scene.add(r.group);
    r.group.visible = false;
    const paths = SHIP.engines.map(() => Array.from({ length: SAMPLES }, () => new Vector3()));
    return { ...r, name: c.ship, SHIP, step: c.step ?? STEP, flares, field, probe: rig(SHIP), paths, length: 1 };
  });

  let width = 0;
  let height = 0;
  let measured = 1;
  let ready = false;
  let drawn = false;
  let last = 0;
  const here = new Vector3();
  const dir = new Vector3();
  const view = new Vector3();
  const side = new Vector3();
  let aspect = 1;
  let scale = 1;

  // A strip through n points of path, each spread across the path's direction facing the camera, `width` either
  // side, widening as it trails off if `widen`.
  function fillStrip(pos, path, n, width, widen) {
    for (let k = 0; k < n; k++) {
      dir.subVectors(path[Math.max(0, k - 1)], path[Math.min(n - 1, k + 1)]);
      view.subVectors(camera.position, path[k]);
      side.crossVectors(dir, view).normalize().multiplyScalar(width * (widen ? 0.45 + (0.9 * k) / (n - 1) : 1));
      const c = path[k];
      pos.set([c.x - side.x, c.y - side.y, c.z - side.z, c.x + side.x, c.y + side.y, c.z + side.z], k * 6);
    }
  }

  // The chase's fight, if the flight has one.
  const fight = CREW.fight
    ? makeFight(CREW.fight, {
        scene,
        ships,
        boom: FLIGHT.boom,
        lag: FLIGHT.lag,
        poseAt(i, p, s) {
          const probe = ships[i].probe;
          place(probe, shipAt(kind, p, i, s, aspect), aspect, scale);
          return probe.holder.matrixWorld;
        },
        glowTexture,
        trailMesh,
        fillStrip,
        shell: fieldShell,
      })
    : null;

  function render(t) {
    last = t;
    if (!ready || !width) return;
    const pass = passAt(t);
    if (!pass) {
      if (drawn) renderer.clear();
      drawn = false;
      return;
    }
    aspect = width / height;
    scale = (shipLength(aspect) * FLIGHT.size) / measured;
    ships.forEach((ship, i) => {
      place(ship, shipAt(kind, pass.p, i, pass.s, aspect), aspect, scale);
      ship.group.visible = true;
      const size = ship.length * scale;
      // Where each engine was, back along the pass.
      for (let k = 1; k < SAMPLES; k++) {
        place(ship.probe, shipAt(kind, pass.p, i, pass.s - k * ship.step, aspect), aspect, scale);
        ship.probe.engines.forEach((e, j) => e.getWorldPosition(ship.paths[j][k]));
      }
      ship.flares.forEach((f, j) => {
        const path = ship.paths[j];
        f.engine.getWorldPosition(here);
        path[0].copy(here);
        f.glow.position.copy(here);
        f.glow.scale.setScalar(size * ship.SHIP.glow);
        fillStrip(f.pos, path, SAMPLES, size * ship.SHIP.trail, true);
        f.trail.geometry.attributes.position.needsUpdate = true;
        // An engine shot off stops burning.
        f.glow.visible = f.trail.visible = !fight || i !== CREW.fight.target || fight.firing(j, pass.p, pass.s);
      });
      ship.field?.update(pass.p, pass.s, size);
    });
    fight?.update(pass.p, pass.s, ships[CREW.fight.target].length * scale);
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
  const seamMaterial = new LineBasicMaterial({ color: 0x101114, transparent: true, opacity: 0.5 });
  // Each kind of ship once: its model and livery, then its hull.
  const names = [...new Set(CREW.ships.map((c) => c.ship))];
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const liveries = [];
  Promise.all(names.map((name) => Promise.all([loader.loadAsync(`${UPLOADS}ships/${SHIPS[name].model}.glb`), liveryMap(SHIPS[name].livery)]))).then(
    (loaded) => {
      liveries.push(...loaded.map(([, map]) => map));
      if (disposed) return liveries.forEach((map) => map.dispose());
      const hulls = {};
      loaded.forEach(([gltf, map], n) => {
        const SHIP = SHIPS[names[n]];
        const material = new MeshStandardMaterial({
          color: SHIP.paint.hull,
          metalness: 0.7,
          roughness: 0.36,
          polygonOffset: true,
          polygonOffsetFactor: 1,
          polygonOffsetUnits: 1,
        });
        paintHull(material, map, SHIP);
        const { geometry, bounds } = readHull(gltf);
        const index = geometry.index.array;
        for (let i = 0; i < index.length; i += 3) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]];
        const smooth = toCreasedNormals(geometry, CREASE);
        const lines = seams(geometry);
        geometry.dispose();
        hulls[names[n]] = { smooth, lines, material, bounds, length: bounds.max.z - bounds.min.z };
      });
      ships.forEach((ship, i) => {
        const h = hulls[ship.name];
        ship.length = h.length;
        ship.field?.fit(h.length);
        // The fight's target in two: the hull, and the nacelle that's shot off (on the ship, and a copy to tumble).
        if (fight && i === CREW.fight.target) {
          const { cut } = CREW.fight.nacelle;
          const [hull, nacelle] = split(h.smooth, cut);
          const [hullLines, nacelleLines] = splitLines(h.lines, cut);
          ship.holder.add(new Mesh(hull, h.material), new LineSegments(hullLines, seamMaterial));
          const piece = () => {
            const g = new Group();
            g.add(new Mesh(nacelle, h.material), new LineSegments(nacelleLines, seamMaterial));
            return g;
          };
          const onShip = piece();
          ship.holder.add(onShip);
          fight.attach(onShip, piece(), h.bounds);
          return;
        }
        ship.holder.add(new Mesh(h.smooth, h.material), new LineSegments(h.lines, seamMaterial));
      });
      measured = hulls[CREW.measure].length;
      ready = true;
      render(last);
    }
  );

  return {
    render,
    dispose() {
      disposed = true;
      sized.disconnect();
      scene.traverse((o) => {
        o.geometry?.dispose();
        for (const m of [].concat(o.material ?? [])) m.dispose();
      });
      glows.forEach((tex) => tex.dispose());
      fight?.dispose();
      liveries.forEach((map) => map.dispose());
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
