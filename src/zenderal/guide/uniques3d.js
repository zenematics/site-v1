// The Mythic Unique Weapons page's weapon stand: one three.js view that shows whichever weapon is picked (GLBs under
// public/uploads/, see UNIQUES in data.js), loaded on demand by Uniques.jsx so three.js stays out of the main bundle.
// A model is laid with its longest side across the view and its broad side to the camera, whatever axes its NIF
// used, then turns slowly; dragging turns it by hand (and it waits a moment before turning on its own again).
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AmbientLight,
  Box3,
  CanvasTexture,
  Color,
  DirectionalLight,
  Group,
  MathUtils,
  Matrix4,
  PMREMGenerator,
  PerspectiveCamera,
  PointLight,
  Scene,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const SPIN = 0.25; // radians a second while idle
const IDLE = 2500; // ms after a drag before it turns on its own again
const TILT = 0.5; // how far a drag can tip it towards or away from the viewer

// Flames licking up from a part of a weapon (Caldera's head at full heat, as its CalderaFlames.nif shows in game): sprites
// born inside the part's box that rise in the view's up, swell, then shrink and redden as they burn out, with an
// orange light flickering at the part.
const FLAMES = 90;
const HOT = new Color(0xffd27a);
const MID = new Color(0xff8a2a);
const COOL = new Color(0xa3220c);

function flameTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  // a tongue: round and bright at the foot, drawn out and fading to a point at the top
  g.translate(32, 44);
  g.scale(1, 2.2);
  const r = g.createRadialGradient(0, 0, 0, 0, 0, 20);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.3, 'rgba(255,255,255,0.6)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.beginPath();
  g.arc(0, 0, 20, 0, Math.PI * 2);
  g.fill();
  return new CanvasTexture(c);
}

function makeFlames(scene) {
  const tex = flameTexture();
  const group = new Group();
  const light = new PointLight(0xff7a2a, 0, 0, 1.6);
  group.add(light);
  const list = [];
  for (let i = 0; i < FLAMES; i++) {
    const sprite = new Sprite(
      new SpriteMaterial({ map: tex, color: HOT.clone(), blending: AdditiveBlending, depthWrite: false, transparent: true }),
    );
    group.add(sprite);
    list.push({ sprite, age: Math.random(), life: 0.6 + Math.random() * 0.6, at: new Vector3(), sway: Math.random() * 6 });
  }
  scene.add(group);
  const box = new Box3();
  const ext = new Vector3();
  const p = new Vector3();
  let part = null;
  let local = null;
  // born over the part's top face as it stands now (it turns), a little in from its edges
  function spawn(f) {
    box.copy(local).applyMatrix4(part.matrixWorld);
    box.getSize(ext);
    f.at.set(
      box.min.x + ext.x * (0.1 + 0.8 * Math.random()),
      box.max.y - ext.y * 0.12 * Math.random(),
      box.min.z + ext.z * (0.1 + 0.8 * Math.random()),
    );
    f.age = 0;
    f.life = 0.45 + Math.random() * 0.5;
  }
  return {
    attach(mesh) {
      part = mesh;
      group.visible = !!mesh;
      if (!mesh) return;
      mesh.geometry.computeBoundingBox();
      local = mesh.geometry.boundingBox;
      mesh.updateWorldMatrix(true, false);
      for (const f of list) {
        spawn(f);
        f.age = Math.random() * f.life;
      }
    },
    step(dt, t) {
      if (!part) return;
      part.updateWorldMatrix(true, false);
      box.copy(local).applyMatrix4(part.matrixWorld);
      const size = box.getSize(ext).length();
      box.getCenter(light.position);
      light.intensity = size * size * (1.2 + 0.35 * Math.sin(t * 13) + 0.25 * Math.sin(t * 29));
      for (const f of list) {
        f.age += dt;
        if (f.age >= f.life) spawn(f);
        const k = f.age / f.life;
        const rise = size * 0.55 * k * f.life;
        const w = size * 0.09 * Math.sin(Math.PI * Math.min(1, 0.15 + k)) + size * 0.01;
        f.sprite.position.set(f.at.x + Math.sin(t * 5 + f.sway) * size * 0.02 * k, f.at.y + rise + w * 0.6, f.at.z);
        f.sprite.scale.set(w, w * 2.2, 1);
        const m = f.sprite.material;
        if (k < 0.4) m.color.lerpColors(HOT, MID, k / 0.4);
        else m.color.lerpColors(MID, COOL, (k - 0.4) / 0.6);
        m.opacity = 0.7 * (1 - k * k);
      }
    },
  };
}

// Mounts the stand into `box`. Returns { show(url, { flip }) (a promise that settles once it's on screen), dispose }.
export function mount(box, { still = false } = {}) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.domElement.style.touchAction = 'pan-y';
  box.appendChild(renderer.domElement);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.7;
  // The site's lights: a warm key from above right, a gold rim from behind and a cool fill.
  const key = new DirectionalLight(0xffe2b8, 2.6);
  key.position.set(2, 3, 3);
  const rim = new DirectionalLight(0xc9ab76, 3.5);
  rim.position.set(-3, 1.5, -2.5);
  const fill = new DirectionalLight(0x8fa3c0, 0.7);
  fill.position.set(-3, -1, 2);
  scene.add(key, rim, fill, new AmbientLight(0xffffff, 0.25));
  const flames = makeFlames(scene);

  const camera = new PerspectiveCamera(26, 1, 0.01, 1000);
  const turn = new Group(); // yaw (spin and drag)
  const tip = new Group(); // pitch (drag)
  tip.add(turn);
  scene.add(tip);

  const cache = new Map();
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  let current = null;
  let size = new Vector3(1, 1, 1);
  let want = '';

  function fit() {
    const { width, height } = box.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    // Its length spans 84% of the width (or its height 80% of the height, whichever is tighter) as it turns.
    const half = Math.tan(MathUtils.degToRad(camera.fov / 2));
    const byW = size.x / 2 / (half * camera.aspect * 0.84);
    const byH = Math.max(size.y, size.z * 0.5) / 2 / (half * 0.8);
    camera.position.set(0, 0, Math.max(byW, byH) + size.z);
    camera.lookAt(0, 0, 0);
    dirty = true;
  }

  // Lays a loaded scene with its longest side along x, the next along y, the thinnest towards the camera, centred.
  function stand(model) {
    const holder = new Group();
    holder.add(model);
    const b = new Box3().setFromObject(model);
    const ext = b.getSize(new Vector3());
    const axes = [
      [ext.x, new Vector3(1, 0, 0)],
      [ext.y, new Vector3(0, 1, 0)],
      [ext.z, new Vector3(0, 0, 1)],
    ].sort((a, b2) => b2[0] - a[0]);
    const x = axes[0][1];
    const y = axes[1][1];
    const z = new Vector3().crossVectors(x, y);
    // rows of the rotation are the model's axes that become the view's x, y, z
    const m = new Matrix4().set(x.x, x.y, x.z, 0, y.x, y.y, y.z, 0, z.x, z.y, z.z, 0, 0, 0, 0, 1);
    holder.quaternion.setFromRotationMatrix(m);
    const c = b.getCenter(new Vector3()).applyMatrix4(m);
    holder.position.copy(c).negate();
    const wrap = new Group();
    wrap.add(holder);
    wrap.userData.size = new Vector3(axes[0][0], axes[1][0], axes[2][0]);
    return wrap;
  }

  function load(url) {
    if (!cache.has(url)) {
      cache.set(
        url,
        new Promise((resolve, reject) => loader.load(url, (g) => resolve(stand(g.scene)), undefined, reject)),
      );
    }
    return cache.get(url);
  }

  // `flip` rolls it half a turn about its length, for meshes whose top the axes alone can't tell; `tilt` (radians)
  // then turns it in the view's plane; `flames` names the part flames rise from.
  async function show(url, { flip = false, tilt = 0, flames: fire = null } = {}) {
    want = url;
    const model = await load(url);
    if (disposed || want !== url) return;
    if (current) turn.remove(current);
    current = model;
    model.rotation.order = 'ZYX';
    model.rotation.set(flip ? Math.PI : 0, 0, tilt);
    turn.add(model);
    let part = null;
    if (fire) model.traverse((o) => !part && o.isMesh && o.name.includes(fire) && (part = o));
    flames.attach(part);
    model.userData.fire = !!part;
    size = model.userData.size;
    yaw = still ? 0.35 : -0.5;
    pitch = 0;
    fit();
  }

  // Turning: idle spin, or the drag.
  let yaw = 0;
  let pitch = 0;
  let last = performance.now();
  let held = -Infinity;
  let drag = null;
  const el = renderer.domElement;
  el.style.cursor = 'grab';
  el.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, yaw, pitch, id: e.pointerId };
    el.setPointerCapture(e.pointerId);
    el.style.cursor = 'grabbing';
  });
  el.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const w = box.clientWidth || 1;
    yaw = drag.yaw + ((e.clientX - drag.x) / w) * Math.PI * 2;
    pitch = MathUtils.clamp(drag.pitch + ((e.clientY - drag.y) / w) * Math.PI, -TILT, TILT);
    held = performance.now();
    dirty = true;
  });
  const end = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null;
    held = performance.now();
    el.style.cursor = 'grab';
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || still;
  let dirty = true;
  let visible = true;
  let frame = 0;
  function tick(now) {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (!visible || !current) return;
    if (!calm && !drag && now - held > IDLE) {
      yaw += SPIN * dt;
      // the tip eases back to level
      pitch *= Math.pow(0.1, dt);
      dirty = true;
    }
    turn.rotation.y = yaw;
    tip.rotation.x = pitch;
    // flames burn on even when the reader has asked for less motion: they stay put, only flickering in place
    flames.step(calm ? dt * 0.25 : dt, now / 1000);
    if (!dirty && !current.userData.fire) return;
    dirty = false;
    renderer.render(scene, camera);
  }
  frame = requestAnimationFrame(tick);

  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    dirty = true;
  });
  seen.observe(box);
  const sized = new ResizeObserver(fit);
  sized.observe(box);

  let disposed = false;
  return {
    show,
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      seen.disconnect();
      sized.disconnect();
      pmrem.dispose();
      renderer.dispose();
      el.remove();
    },
  };
}
