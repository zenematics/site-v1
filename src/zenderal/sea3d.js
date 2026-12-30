// The Sea of Eventualities behind the expanded-magic section (Grimoire.jsx), loaded on demand so three.js stays out of
// the main bundle. In Enderal's lore every reality that isn't ours is an "eventuality", and a mage's spell pulls one
// through. The mage's cave fills the screen, then the camera backs out and sinks: the cave breaks down to one shard
// among hundreds, each a glimpse of another reality. Shards with a spell's name on them then surface out of the deep.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  MathUtils,
  Mesh,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from 'three';

const UPLOADS = `${import.meta.env.BASE_URL}uploads/zenderal/`;
// The shard pictures: a column per school, in SCHOOLS' order (scripts/build-eventualities.py).
const ATLAS = `${UPLOADS}eventualities.webp`;
const COLS = 5;
const ROWS = 4;
const HOME = `${UPLOADS}screenshots/backgrounds/mage.webp`;

const FOV = 50;
const TAN = Math.tan(MathUtils.degToRad(FOV / 2));
// Our reality's shard: the picture's size in the scene, and where on it (from its middle) the mage stands.
const HOME_H = 10;
const HOME_W = (HOME_H * 2560) / 1098;
const MAGE = [0.035 * HOME_W, 0];
// How far the camera ends up from it once the dive is over and once every pack has joined, and how high on the screen it
// is left hanging (-1 to 1).
const DIVE = 78;
const END = 112;
const HANG = 0.66;
const SHARDS = 620;
const DUST = 900;

const ramp = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (x) => x * x * (3 - 2 * x);

function rng(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

// Every shard is a fan about its middle. aEdge runs 0 at the middle → 1 at the rim; the drifting ones turn in the
// shader about aAxis (aSpin: speed, phase) at aCenter.
const VERT = /* glsl */ `
  attribute vec3 aCenter;
  attribute vec3 aAxis;
  attribute vec2 aSpin;
  attribute vec3 aTint;
  attribute float aEdge;
  attribute float aFacet;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vTint;
  varying vec3 vN;
  varying vec3 vView;
  varying float vEdge;
  varying float vFacet;
  vec3 turn(vec3 v, vec3 k, float a) {
    return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a));
  }
  void main() {
    float a = aSpin.x * uTime + aSpin.y;
    vec3 p = turn(position, aAxis, a) + aCenter;
    p.y += sin(uTime * 0.3 + aSpin.y * 3.0) * 0.4 * step(0.0001, abs(aSpin.x));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vUv = uv;
    vTint = aTint;
    vEdge = aEdge;
    vFacet = aFacet;
    vN = normalize(mat3(modelViewMatrix) * turn(vec3(0.0, 0.0, 1.0), aAxis, a));
    vView = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;
const FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uAlpha;
  uniform float uGrade;  // how far the picture is pulled to its school's colour
  uniform float uBright;
  uniform float uSat;
  uniform float uRim;
  uniform float uFog;
  uniform float uNear;  // shards nearer than this fade out
  varying vec2 vUv;
  varying vec3 vTint;
  varying vec3 vN;
  varying vec3 vView;
  varying float vEdge;
  varying float vFacet;
  void main() {
    float dist = length(vView);
    vec3 view = vView / dist;
    vec3 n = normalize(vN);
    if (dot(n, view) > 0.0) n = -n;
    // The picture slides a little with the angle, as if it sat behind the glass.
    vec3 pic = texture2D(uMap, vUv + n.xy * 0.006 * uRim).rgb;
    float lum = dot(pic, vec3(0.299, 0.587, 0.114));
    pic = mix(vec3(lum), pic, uSat);
    pic = mix(pic, vTint * (lum * 1.7 + 0.03), uGrade) * uBright * mix(1.0, vFacet, uRim);
    float px = (1.0 - vEdge) / max(fwidth(vEdge), 0.0001);
    float line = 1.0 - smoothstep(0.6, 1.8, px);
    float bevel = smoothstep(0.8, 1.0, vEdge);
    float glint = pow(max(dot(reflect(view, n), normalize(vec3(0.3, 0.75, 0.6))), 0.0), 18.0);
    vec3 col = pic + uRim * (vTint * (line * 0.75 + bevel * 0.16) + mix(vTint, vec3(1.0), 0.5) * glint * 0.4);
    float fog = exp(-pow(dist / uFog, 2.0));
    col = mix(vec3(0.027, 0.036, 0.055), col, fog);
    float alpha = uAlpha * mix(1.0, smoothstep(uNear * 0.6, uNear, dist), uRim) * smoothstep(0.0, 0.12, fog);
    // Faded out, it mustn't still hide what's behind it.
    if (alpha < 0.02) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

// A jagged outline: [angle, radius] round a unit circle, wider than tall by `wide`.
function outline(rand, wide) {
  const n = 6 + Math.floor(rand() * 4);
  return Array.from({ length: n }, (_, i) => {
    const a = ((i + (rand() - 0.5) * 0.7) / n) * 2 * Math.PI;
    const r = 0.72 + rand() * 0.28;
    return [Math.cos(a) * r * wide, Math.sin(a) * r];
  });
}

// Collects shards into one geometry.
// `tall` is how much of the picture's height it shows, for ones stretched wide after.
function builder() {
  const out = { position: [], uv: [], aCenter: [], aAxis: [], aSpin: [], aTint: [], aEdge: [], aFacet: [] };
  return {
    add(rand, { size, wide, tall = 1, school, tint, center = [0, 0, 0], axis = [0, 1, 0], spin = [0, 0] }) {
      const pts = outline(rand, wide);
      const row = Math.floor(rand() * ROWS);
      const uv = ([x, y]) => [(school + 0.5 + (x / wide) * 0.47) / COLS, 1 - (row + 0.5 - y * 0.47 * tall) / ROWS];
      pts.forEach((p, i) => {
        const q = pts[(i + 1) % pts.length];
        const facet = 0.8 + rand() * 0.4;
        [[0, 0], p, q].forEach((v, k) => {
          out.position.push(v[0] * size, v[1] * size, 0);
          out.uv.push(...uv(v));
          out.aCenter.push(...center);
          out.aAxis.push(...axis);
          out.aSpin.push(...spin);
          out.aTint.push(tint.r, tint.g, tint.b);
          out.aEdge.push(k ? 1 : 0);
          out.aFacet.push(facet);
        });
      });
    },
    build() {
      const g = new BufferGeometry();
      const size = { position: 3, uv: 2, aCenter: 3, aAxis: 3, aSpin: 2, aTint: 3, aEdge: 1, aFacet: 1 };
      for (const k in out) g.setAttribute(k, new BufferAttribute(new Float32Array(out[k]), size[k]));
      return g;
    },
  };
}

// The colour as written, not converted to linear: the shaders work in sRGB throughout.
const srgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
};

// Mounts the sea into `box`. `colors` are the schools' colours and `names` the named shards, [{ school }] (an index into
// colors). Calls onReady once its pictures are in. Returns:
//   place(rects, W, H, skirt): each name's box in the pin's px, or null for one that isn't shown; also sizes the canvas
//   draw({ dive, drift, arrive, blast, time }): dive and drift 0 → 1 move the camera, arrive[i] 0 → 1 brings a named shard
//     up from the deep, blast 0 → 1 throws them outwards; returns each name's offset from its place in px
export function mount(box, { colors, names }, onReady) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  box.appendChild(renderer.domElement);
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 400);
  const tints = colors.map(srgb);
  const rand = rng(4211);

  let waiting = 2;
  const loader = new TextureLoader();
  const load = (url) => {
    const t = loader.load(url, () => {
      if (!--waiting) onReady();
    });
    t.minFilter = LinearMipmapLinearFilter;
    t.magFilter = LinearFilter;
    t.anisotropy = 4;
    return t;
  };
  const atlas = load(ATLAS);
  const homeMap = load(HOME);
  const time = { value: 0 };
  const material = (map, extra) =>
    new ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      side: DoubleSide,
      transparent: true,
      uniforms: {
        uMap: { value: map },
        uTime: time,
        uAlpha: { value: 1 },
        uGrade: { value: 0.35 },
        uBright: { value: 0.85 },
        uSat: { value: 0.75 },
        uRim: { value: 1 },
        uFog: { value: 62 },
        uNear: { value: 7 },
        ...extra,
      },
    });

  // The drifting shards, scattered down the length of the dive, clear of the camera's own path.
  const pathY = (d) => -HANG * TAN * d;
  const drifting = builder();
  const axis = new Vector3();
  const spot = (clear) => {
    // Thicker near our own shard, so the sea fills in as soon as the cave's edges show.
    const z = rand() ** 1.5 * (END + 12) - 20;
    const a = rand() * 2 * Math.PI;
    const r = clear + rand() ** 1.1 * 62;
    return [Math.cos(a) * r * 1.35, pathY(Math.max(z, 0)) * 0.9 + Math.sin(a) * r, z];
  };
  for (let i = 0; i < SHARDS; i++) {
    const school = Math.floor(rand() * COLS);
    const size = 0.7 + rand() ** 2.5 * 4.6;
    axis.set(rand() - 0.5, rand() - 0.5, (rand() - 0.5) * 0.5).normalize();
    drifting.add(rand, {
      size,
      wide: 0.8 + rand() * 0.9,
      school,
      tint: tints[school],
      center: spot(3.5 + size),
      axis: axis.toArray(),
      spin: [(rand() < 0.5 ? -1 : 1) * (0.04 + rand() * 0.14), rand() * 6.28],
    });
  }
  const field = new Mesh(drifting.build(), material(atlas));
  field.frustumCulled = false;
  scene.add(field);

  // Dust, for depth between the shards.
  const dustGeo = new BufferGeometry();
  dustGeo.setAttribute('position', new BufferAttribute(new Float32Array(Array.from({ length: DUST }, () => spot(1)).flat()), 3));
  const dust = new Points(
    dustGeo,
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: { uScale: { value: 1 } },
      vertexShader: /* glsl */ `
        uniform float uScale;
        varying float vA;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          float d = -mv.z;
          vA = exp(-pow(d / 70.0, 2.0)) * smoothstep(1.0, 6.0, d);
          gl_PointSize = clamp(uScale * 0.12 / d, 1.0, 9.0);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying float vA;
        void main() {
          float r = length(gl_PointCoord - 0.5) * 2.0;
          gl_FragColor = vec4(vec3(0.72, 0.8, 0.9) * (1.0 - smoothstep(0.2, 1.0, r)) * vA * 0.55, 1.0);
        }`,
    }),
  );
  dust.frustumCulled = false;
  scene.add(dust);

  // Our reality: the whole picture at first, its outline drawn in to a jagged shard round the mage as the dive starts.
  const corners = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([x, y]) => Math.atan2((y * HOME_H) / 2 - MAGE[1], (x * HOME_W) / 2 - MAGE[0]));
  const angles = [...Array.from({ length: 15 }, (_, i) => ((i + (rand() - 0.5) * 0.6) / 15) * 2 * Math.PI - Math.PI), ...corners].sort((a, b) => a - b);
  const homeRim = angles.map((a) => {
    const c = Math.cos(a);
    const s = Math.sin(a);
    const full = Math.min(((c > 0 ? 1 : -1) * HOME_W / 2 - MAGE[0]) / (c || 1e-6), ((s > 0 ? 1 : -1) * HOME_H / 2 - MAGE[1]) / (s || 1e-6));
    return { c, s, full, shard: Math.min(full, 3.9 + rand() * 1.4) };
  });
  const homeGeo = new BufferGeometry();
  const homeVerts = homeRim.length * 3;
  const homePos = new BufferAttribute(new Float32Array(homeVerts * 3), 3);
  const homeUv = new BufferAttribute(new Float32Array(homeVerts * 2), 2);
  const fill = (values) => new Float32Array(Array.from({ length: homeVerts }, () => values).flat());
  homeGeo.setAttribute('position', homePos);
  homeGeo.setAttribute('uv', homeUv);
  homeGeo.setAttribute('aCenter', new BufferAttribute(fill([0, 0, 0]), 3));
  homeGeo.setAttribute('aAxis', new BufferAttribute(fill([0, 1, 0]), 3));
  homeGeo.setAttribute('aSpin', new BufferAttribute(fill([0, 0]), 2));
  homeGeo.setAttribute('aTint', new BufferAttribute(fill([0.93, 0.8, 0.58]), 3));
  homeGeo.setAttribute('aEdge', new BufferAttribute(new Float32Array(homeRim.flatMap(() => [0, 1, 1])), 1));
  homeGeo.setAttribute('aFacet', new BufferAttribute(new Float32Array(homeRim.flatMap(() => Array(3).fill(0.88 + rand() * 0.24))), 1));
  const home = new Mesh(homeGeo, material(homeMap, { uGrade: { value: 0 }, uFog: { value: 260 } }));
  home.frustumCulled = false;
  home.position.set(MAGE[0], MAGE[1], 0);
  scene.add(home);
  const shapeHome = (k) => {
    const at = ({ c, s, full, shard }) => {
      const r = full + (shard - full) * k;
      return [c * r, s * r];
    };
    homeRim.forEach((v, i) => {
      [[0, 0], at(v), at(homeRim[(i + 1) % homeRim.length])].forEach(([x, y], j) => {
        homePos.setXYZ(i * 3 + j, x, y, 0);
        homeUv.setXY(i * 3 + j, (x + MAGE[0]) / HOME_W + 0.5, (y + MAGE[1]) / HOME_H + 0.5);
      });
    });
    homePos.needsUpdate = homeUv.needsUpdate = true;
  };

  // The named shards ride with the camera, so each comes to rest under its name.
  const rider = new Group();
  scene.add(rider);
  const named = names.map(({ school }) => {
    const one = builder();
    one.add(rand, { size: 1, wide: 1, tall: 0.5, school, tint: tints[school] });
    const mesh = new Mesh(one.build(), material(atlas, { uBright: { value: 0.5 }, uGrade: { value: 0.5 }, uFog: { value: 48 } }));
    // Always over the drifting ones.
    mesh.material.depthTest = mesh.material.depthWrite = false;
    mesh.renderOrder = 1;
    mesh.frustumCulled = false;
    mesh.visible = false;
    rider.add(mesh);
    return { mesh, rest: null, depth: 15 + rand() * 9, tilt: [rand() - 0.5, rand() - 0.5, rand() - 0.5], phase: rand() * 6.28 };
  });

  let W = 1;
  let H = 1;
  let near = 1;
  let startX = 0;
  let startY = 0;
  function place(rects, w, h, skirt) {
    W = w;
    H = h;
    renderer.setSize(W, H + skirt, false);
    camera.aspect = W / H;
    // The strip below the pin on phones (--skirt) is extra view under the frame, not a taller frame.
    if (skirt) camera.setViewOffset(W, H, 0, 0, W, H + skirt);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    dust.material.uniforms.uScale.value = (H / (2 * TAN)) * renderer.getPixelRatio();
    // From here the picture covers the frame, skirt included, its top at the frame's and the mage in the middle.
    const view = Math.min((HOME_H * H) / (H + skirt), HOME_W / camera.aspect);
    near = view / (2 * TAN);
    startX = Math.min(MAGE[0], (HOME_W - view * camera.aspect) / 2);
    startY = skirt ? (HOME_H - view) / 2 : 0;
    rects.forEach((r, i) => {
      named[i].rest = r && { x: r.x + r.w / 2, y: r.y + r.h / 2, w: r.w, h: r.h };
    });
  }

  const p = new Vector3();
  function draw({ dive, drift, arrive, blast, time: now }) {
    time.value = now;
    // Even in proportion, so the cave shrinks at a steady pace.
    const away = near * (DIVE / near) ** ease(dive);
    const d = away + (END - DIVE) * drift;
    const sink = ease(ramp(dive, 0.15, 1));
    camera.position.set(Math.sin(now * 0.13) * 0.8 * sink, pathY(d) * sink + Math.sin(now * 0.17) * 0.5 * sink, d);

    const k = ease(ramp(dive, 0.02, 0.4));
    shapeHome(k);
    const u = home.material.uniforms;
    u.uRim.value = ramp(k, 0, 0.3);
    u.uBright.value = 0.7 + 0.6 * k;
    u.uSat.value = 0.6 + 0.3 * k;
    camera.position.x += startX + (MAGE[0] - startX) * k;
    camera.position.y += startY * (1 - k);
    rider.position.copy(camera.position);
    home.rotation.set(0.12 * k * Math.sin(now * 0.4), 0.4 * k * Math.sin(now * 0.31), 0.1 * k * Math.sin(now * 0.23));
    // The rest of the sea isn't there until the cave's edges come into view.
    field.visible = dust.visible = dive > 0.01;
    // Once the names surface, the drifting shards keep behind them.
    field.material.uniforms.uNear.value = 7 + 27 * ease(ramp(dive, 0.7, 1));

    const offsets = named.map(({ mesh, rest, depth, tilt, phase }, i) => {
      const a = arrive[i];
      mesh.visible = !!rest && a > 0;
      if (!mesh.visible) return null;
      const e = 1 - (1 - a) ** 3;
      const unit = (2 * depth * TAN) / H;
      const x = (rest.x - W / 2) * unit;
      const y = (H / 2 - rest.y) * unit;
      const out = 1 + blast * 1.6;
      const bob = Math.sin(now * 0.5 + phase) * 5 * unit;
      const deep = depth + (1 - e) * 60;
      mesh.position.set(x * out * (0.6 + 0.4 * e) + bob * 0.6, y * out * (0.6 + 0.4 * e) + bob, -deep);
      const loose = 1 - e;
      mesh.rotation.set(
        tilt[0] * (0.5 + loose * 7 + blast * 3) + Math.sin(now * 0.37 + phase) * 0.14,
        tilt[1] * (0.7 + loose * 9 + blast * 3) + Math.sin(now * 0.29 + phase * 2) * 0.2,
        tilt[2] * (0.3 + loose * 3),
      );
      mesh.scale.set((rest.w * 0.74 + 26) * unit, (rest.h * 1.1 + 20) * unit, 1);
      mesh.material.uniforms.uAlpha.value = Math.min(1, a * 3);
      p.copy(mesh.position);
      const s = (H / (2 * TAN)) / -p.z;
      return [W / 2 + p.x * s - rest.x, H / 2 - p.y * s - rest.y];
    });
    renderer.render(scene, camera);
    return offsets;
  }

  return {
    place,
    draw,
    dispose() {
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      atlas.dispose();
      homeMap.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
