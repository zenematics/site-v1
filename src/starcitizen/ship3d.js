// The hangar's ships in 3D (Hangar.jsx), loaded on demand so three.js stays out of the main bundle. The models are
// RSI's holo-viewer meshes (public/uploads/starcitizen/ships/*.glb, positions only, metres, nose along ±z), so the
// look is built here: each ship draws in as a hologram (its edges in its colour over a faint fresnel shell), then a
// scan sweeps from nose to tail turning it solid, a pale hull with the same edges as dark panel lines. The page drives
// every ship's pose; the hologram's scanlines and a slight hover keep it alive while it's on screen. A ship's model is
// only fetched once it's asked for (load, or a pose that draws it), so a hangar of many ships costs one at a time.
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AmbientLight,
  Box3,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  EdgesGeometry,
  FrontSide,
  Group,
  LineSegments,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  NormalBlending,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeVertices, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const DIR = `${import.meta.env.BASE_URL}uploads/starcitizen/ships/`;
// Edges sharper than this become lines; faces meeting at less than CREASE are smoothed.
const EDGE_DEG = 34;
const CREASE = MathUtils.degToRad(32);
// The ship's bounding radius at scale 1, as fractions of the box's half-width and half-height (whichever is smaller).
const FIT_W = 0.82;
const FIT_H = 1.3;

// How far along the ship (metres from the middle, towards the nose) a fragment is: the holo and the solid hull split
// the ship at uCut, and the lines only show nose-wards of uDraw.
const ALONG = /* glsl */ `
  uniform float uNose;
  varying float vAlong;
`;

const HOLO_VERT = /* glsl */ `
  ${ALONG}
  varying vec3 vN;
  varying vec3 vView;
  varying float vY;
  void main() {
    vAlong = position.z * uNose;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = -mv.xyz;
    vN = normalize(normalMatrix * normal);
    vY = (modelMatrix * vec4(position, 1.0)).y;
    gl_Position = projectionMatrix * mv;
  }
`;
const HOLO_FRAG = /* glsl */ `
  ${ALONG}
  uniform vec3 uColor;
  uniform float uCut;
  uniform float uDraw;
  uniform float uFade;
  uniform float uTime;
  varying vec3 vN;
  varying vec3 vView;
  varying float vY;
  void main() {
    if (vAlong >= uCut || vAlong <= uDraw) discard;
    float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vView))), 2.2);
    float lines = 0.55 + 0.45 * sin(vY * 140.0 - uTime * 3.0);
    // A bright band where the scan is turning it solid, and one where it's drawing in.
    float band = exp(-abs(vAlong - uCut) * 9.0) + 0.6 * exp(-abs(vAlong - uDraw) * 9.0);
    float a = uFade * ((0.04 + 0.5 * fres) * lines + 0.8 * band);
    gl_FragColor = vec4(uColor, a);
  }
`;

const LINE_VERT = /* glsl */ `
  ${ALONG}
  void main() {
    vAlong = position.z * uNose;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const LINE_FRAG = /* glsl */ `
  ${ALONG}
  uniform vec3 uColor;
  uniform vec3 uPanel;
  uniform float uCut;
  uniform float uDraw;
  uniform float uFade;
  // Two materials share this: uSide 0 draws the holo side's edges, glowing in the ship's colour (additively, so they
  // build up where they cross); uSide 1 the solid side's, as dark panel lines on the hull.
  uniform float uSide;
  void main() {
    if (vAlong <= uDraw) discard;
    bool solid = vAlong >= uCut;
    if (solid != (uSide > 0.5)) discard;
    float band = exp(-abs(vAlong - uCut) * 6.0) + exp(-abs(vAlong - uDraw) * 6.0);
    gl_FragColor = solid ? vec4(uPanel, uFade * 0.4) : vec4(uColor, uFade * (0.3 + 0.9 * band));
  }
`;

// Mounts the ships into `box` (all in one scene, each in its own group). `ships` is [{ model, nose, color }]. Calls
// `onReady(i)` as each model comes in; returns { load(i), set(i, pose), dispose }. A pose is { draw, solid } (0 → 1: the edges
// drawing in nose to tail, then the scan turning it solid), { yaw, pitch, roll } (radians; yaw 0 is in profile, nose
// right, and negative turns the nose towards the viewer), { x, y } (fractions of the box's width/height from its
// middle, y down), `scale` (1 fits the box) and `fade` (0 → 1, the whole ship).
export function mount(box, ships, onReady) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  box.appendChild(renderer.domElement);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  // A cool key from above, a fill from below in the hangar's amber, and a rim from behind that takes each ship's
  // colour while it's on the table.
  const key = new DirectionalLight(0xeef3ff, 2.6);
  key.position.set(1.5, 3, 2.5);
  const fill = new DirectionalLight(0xe0953d, 0.5);
  fill.position.set(-2, -2.5, 1.5);
  const rim = new DirectionalLight(0xffffff, 3);
  rim.position.set(-2, 1, -3);
  scene.add(key, fill, rim, new AmbientLight(0xffffff, 0.15));

  const camera = new PerspectiveCamera(28, 1, 0.1, 100);
  camera.position.set(0, 0, 6);
  let half = { w: 1, h: 1 };

  // Each ship: group (place, scale, and the pitch that tips its top towards the viewer) > turn (yaw) > bank (roll,
  // about the nose) > holder (turns the model nose-right).
  const state = ships.map((s) => ({
    ...s,
    pose: { draw: 0, solid: 0, yaw: 0, pitch: 0, roll: 0, x: 0, y: 0, scale: 1, fade: 1 },
    group: new Group(),
    turn: new Group(),
    bank: new Group(),
    holder: new Group(),
    uniforms: null,
    span: [0, 0],
    radius: 1,
    color: new Color(s.color),
  }));
  for (const s of state) {
    s.bank.add(s.holder);
    s.turn.add(s.bank);
    s.group.add(s.turn);
    s.group.visible = false;
    scene.add(s.group);
  }

  function resize() {
    const { width, height } = box.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    // The world's half-extent at the origin's depth.
    const h = camera.position.z * Math.tan(MathUtils.degToRad(camera.fov / 2));
    half = { w: h * camera.aspect, h };
  }

  let frame = 0;
  let visible = true;
  const t0 = performance.now();
  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (!visible) return;
    const time = (now - t0) / 1000;
    let lit = null;
    let most = 0;
    for (const s of state) {
      const p = s.pose;
      const on = !!s.uniforms && p.fade > 0.001 && p.draw > 0.001;
      s.group.visible = on;
      if (!on) continue;
      const fit = Math.min(FIT_W * half.w, FIT_H * half.h) / s.radius;
      s.group.scale.setScalar(fit * p.scale);
      // A slow hover so it never sits dead still.
      s.group.position.set(p.x * 2 * half.w, -p.y * 2 * half.h + Math.sin(time * 0.9) * 0.012 * half.h, 0);
      s.group.rotation.x = p.pitch;
      s.turn.rotation.y = p.yaw + Math.sin(time * 0.4) * 0.015;
      s.bank.rotation.x = p.roll;
      const [lo, hi] = s.span;
      const u = s.uniforms;
      // The scan runs a little past both ends so the bands clear the hull.
      u.uDraw.value = MathUtils.lerp(hi + 0.4, lo - 0.6, p.draw);
      u.uCut.value = MathUtils.lerp(hi + 0.4, lo - 0.6, p.solid);
      u.uFade.value = p.fade;
      u.uTime.value = time;
      const weight = p.fade * p.draw;
      if (weight > most) {
        most = weight;
        lit = s;
      }
    }
    if (lit) rim.color.copy(lit.color);
    renderer.render(scene, camera);
  }

  const seen = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
  seen.observe(box);
  const sized = new ResizeObserver(resize);
  sized.observe(box);
  resize();

  let disposed = false;
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  function load(i) {
    const s = state[i];
    if (!s || s.loading) return;
    s.loading = true;
    loader.load(DIR + s.model, (gltf) => {
      if (disposed) return;
      gltf.scene.updateMatrixWorld(true);
      let mesh = null;
      gltf.scene.traverse((o) => {
        if (o.isMesh && !mesh) mesh = o;
      });
      // The positions are quantized (normalised int16, with the scale on the node), so they're read back as floats
      // in metres before anything is computed from them.
      const q = mesh.geometry.attributes.position;
      const pos = new Float32Array(q.count * 3);
      for (let i = 0; i < q.count; i++) {
        pos[i * 3] = q.getX(i);
        pos[i * 3 + 1] = q.getY(i);
        pos[i * 3 + 2] = q.getZ(i);
      }
      let geometry = new BufferGeometry();
      geometry.setAttribute('position', new BufferAttribute(pos, 3));
      geometry.setIndex(mesh.geometry.index);
      geometry.applyMatrix4(mesh.matrixWorld);
      geometry = mergeVertices(geometry);
      const bounds = new Box3().setFromBufferAttribute(geometry.attributes.position);
      const centre = bounds.getCenter(new Vector3());
      geometry.translate(-centre.x, -centre.y, -centre.z);
      bounds.translate(centre.negate());
      s.radius = bounds.getBoundingSphere({ center: new Vector3(), radius: 0 }).radius;
      // Along the nose: the tail end and the nose end.
      s.span = s.nose > 0 ? [bounds.min.z, bounds.max.z] : [-bounds.max.z, -bounds.min.z];

      const smooth = toCreasedNormals(geometry, CREASE);
      const uniforms = {
        uNose: { value: s.nose },
        uCut: { value: 1e3 },
        uDraw: { value: 1e3 },
        uFade: { value: 1 },
        uTime: { value: 0 },
        uColor: { value: s.color },
        uPanel: { value: new Color(0x1c2027) },
      };
      s.uniforms = uniforms;

      // The solid hull, nose-wards of the scan; pushed back a touch so the panel lines sit on it.
      const hull = new MeshStandardMaterial({
        color: 0x868c95,
        metalness: 0.62,
        roughness: 0.44,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      });
      hull.onBeforeCompile = (shader) => {
        shader.uniforms.uNose = uniforms.uNose;
        shader.uniforms.uCut = uniforms.uCut;
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', `#include <common>\n${ALONG}`)
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAlong = position.z * uNose;');
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', `#include <common>\nvarying float vAlong;\nuniform float uCut;`)
          .replace('void main() {', 'void main() {\n  if (vAlong < uCut) discard;');
      };
      s.hull = new Mesh(smooth, hull);

      const holo = new Mesh(
        smooth,
        new ShaderMaterial({
          uniforms,
          vertexShader: HOLO_VERT,
          fragmentShader: HOLO_FRAG,
          transparent: true,
          depthWrite: false,
          blending: AdditiveBlending,
          side: FrontSide,
        })
      );
      const edgeGeometry = new EdgesGeometry(geometry, EDGE_DEG);
      const lines = (side, blending) =>
        new LineSegments(
          edgeGeometry,
          new ShaderMaterial({
            uniforms: { ...uniforms, uSide: { value: side } },
            vertexShader: LINE_VERT,
            fragmentShader: LINE_FRAG,
            transparent: true,
            depthWrite: false,
            blending,
          })
        );
      const panels = lines(1, NormalBlending);
      const edges = lines(0, AdditiveBlending);
      panels.renderOrder = 1;
      edges.renderOrder = 2;
      holo.renderOrder = 3;
      geometry.dispose();

      // Nose to the right at yaw 0.
      s.holder.rotation.y = s.nose > 0 ? Math.PI / 2 : -Math.PI / 2;
      s.holder.add(s.hull, panels, edges, holo);
      onReady?.(i);
    });
  }
  frame = requestAnimationFrame(tick);

  return {
    load,
    set(i, next) {
      Object.assign(state[i].pose, next);
      if (next.draw > 0) load(i);
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      seen.disconnect();
      sized.disconnect();
      scene.traverse((o) => {
        o.geometry?.dispose();
        for (const m of [].concat(o.material ?? [])) m.dispose();
      });
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
