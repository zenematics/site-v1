// The chase's fight (CREWS.chase.fight in flyby3d.js), on the pass FLIGHTS.chase.boom names: the Mantis's guns fire
// bursts of red bolts at the Cutlass; the first hits flare on its shield, the rest spark on its hull, and then its
// nacelle on the side facing the camera blows. A flash and an orange light catch both ships, a fireball swells and
// sparks fly, and the nacelle tears off and tumbles away behind the Cutlass on fire while the Cutlass flies on with a
// burning stump and one engine. Like the ships, all of it is worked out from how far through the pass the page is,
// so scrolling back puts the nacelle back on. The Cutlass's mesh is split in two when it loads (`split`): the nacelle
// (every triangle `cut` picks) and the rest.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Group, Matrix4, Mesh, PointLight, Quaternion, Sprite, SpriteMaterial, Vector3 } from 'three';

// Seeded, so every visit fires the same shots.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp01 = (x) => Math.min(1, Math.max(0, x));

// A non-indexed geometry (three triangles' worth of vertices each, as toCreasedNormals gives) split by `cut`, tested
// on each triangle's middle: [the rest, the piece cut off].
export function split(geometry, cut) {
  const pos = geometry.attributes.position.array;
  const nor = geometry.attributes.normal.array;
  const keep = [[], []];
  for (let t = 0; t < pos.length / 9; t++) {
    const c = [0, 1, 2].map((k) => (pos[t * 9 + k] + pos[t * 9 + 3 + k] + pos[t * 9 + 6 + k]) / 3);
    keep[cut(...c) ? 1 : 0].push(t);
  }
  return keep.map((list) => {
    const p = new Float32Array(list.length * 9);
    const n = new Float32Array(list.length * 9);
    list.forEach((t, i) => {
      p.set(pos.subarray(t * 9, t * 9 + 9), i * 9);
      n.set(nor.subarray(t * 9, t * 9 + 9), i * 9);
    });
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(p, 3));
    g.setAttribute('normal', new BufferAttribute(n, 3));
    return g;
  });
}

// Seam lines (pairs of points) split the same way, by each line's middle.
export function splitLines(lines, cut) {
  const pos = lines.attributes.position.array;
  const keep = [[], []];
  for (let l = 0; l < pos.length / 6; l++) {
    const c = [0, 1, 2].map((k) => (pos[l * 6 + k] + pos[l * 6 + 3 + k]) / 2);
    keep[cut(...c) ? 1 : 0].push(...pos.subarray(l * 6, l * 6 + 6));
  }
  return keep.map((list) => {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(list), 3));
    return g;
  });
}

// cfg: CREWS.chase.fight. kit: what it borrows from flyby3d.js: the scene, the flight's ships (rigs with `holder`,
// `flares`, `length`), the boom (`p`, `s`), the lag, `poseAt(i, p, s)` (ship i's holder's world matrix at pass p's s,
// on a probe rig), `glowTexture`, `trailMesh(colours, samples)`, `fillStrip(pos, path, n, width, widen)` and
// `shell(colour, edge, arcs)` (a unit sphere of the QED field's light).
export function fight(cfg, kit) {
  const { scene, ships, boom, poseAt, glowTexture, trailMesh, fillStrip } = kit;
  const gunner = ships[cfg.gunner];
  const target = ships[cfg.target];
  const textures = [];
  const tex = (stops) => {
    const t = glowTexture(stops);
    textures.push(t);
    return t;
  };
  const fireTex = tex(['rgba(255,250,235,1)', 'rgba(255,196,90,0.9)', 'rgba(230,80,30,0.45)', 'rgba(120,20,10,0)']);
  const flashTex = tex(['rgba(255,255,255,1)', 'rgba(255,240,220,0.8)', 'rgba(255,170,120,0.25)', 'rgba(255,120,80,0)']);
  const sparkTex = tex(['rgba(255,255,240,1)', 'rgba(255,220,150,0.9)', 'rgba(255,120,40,0.3)', 'rgba(200,60,20,0)']);
  const hitTex = tex(['rgba(255,255,255,1)', 'rgba(255,200,190,0.85)', 'rgba(224,38,46,0.35)', 'rgba(170,24,30,0)']);
  const sprite = (map, order = 4) => {
    const s = new Sprite(new SpriteMaterial({ map, blending: AdditiveBlending, depthWrite: false, transparent: true }));
    s.renderOrder = order;
    s.visible = false;
    scene.add(s);
    return s;
  };

  // The shots: `bursts` of four, the guns taking turns, each aimed at a point on the Cutlass (metres on its model):
  // anywhere on its back half while the shield holds, then at the nacelle.
  const r = rng(7);
  const shots = cfg.bursts.flatMap((at) =>
    [0, 1, 2, 3].map((k) => {
      const s = at + k * cfg.spacing;
      const shield = s + cfg.flight < cfg.shieldDown;
      const n = cfg.nacelle.centre;
      const aim = shield
        ? [(r() - 0.5) * 18, (r() - 0.5) * 6, 2 + r() * 12]
        : [n[0] + (r() - 0.5) * 3, n[1] + (r() - 0.5) * 3, n[2] + (r() - 0.5) * 8];
      return { s, gun: cfg.muzzles[k % 2], aim, shield };
    })
  );
  const bolts = shots.map(() => {
    const t = trailMesh(cfg.bolt, 2);
    t.trail.visible = false;
    scene.add(t.trail);
    return t;
  });
  const hits = shots.map((shot) => sprite(shot.shield ? flashTex : hitTex, 5));

  // The shield: a shell round the Cutlass (the field's shader in flyby3d.js), lit by each hit while it holds.
  const shield = kit.shell(cfg.shieldColour, 4.5, 0.7);
  target.holder.add(shield);
  shield.visible = false;

  // The blast: a flash, a fireball of three puffs, sparks flying out, and an orange light.
  const flash = sprite(flashTex, 6);
  const puffs = [0, 1, 2].map(() => sprite(fireTex, 5));
  const puffAt = [0, 1, 2].map(() => new Vector3((r() - 0.5) * 0.12, (r() - 0.5) * 0.12, (r() - 0.5) * 0.12));
  const sparks = Array.from({ length: 18 }, () => sprite(sparkTex, 6));
  const sparkDir = sparks.map(() => new Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(0.6 + r()));
  const light = new PointLight(0xff8a3a, 0, 0, 2);
  scene.add(light);

  // The nacelle torn off (its mesh, given once the model's in), burning at its broken end with a trail of fire, and
  // the Cutlass's stump burning too.
  const debris = new Group();
  debris.matrixAutoUpdate = false;
  debris.visible = false;
  scene.add(debris);
  let attached = null;
  const debrisFire = sprite(fireTex, 4);
  const debrisTrail = trailMesh(cfg.fire, 14);
  debrisTrail.trail.visible = false;
  scene.add(debrisTrail.trail);
  const stumpFire = sprite(fireTex, 4);
  const stumpTrail = trailMesh(cfg.fire, 10);
  stumpTrail.trail.visible = false;
  scene.add(stumpTrail.trail);

  const m = new Matrix4();
  const local = new Matrix4();
  const spin = new Quaternion();
  const axis = new Vector3(...cfg.tumble.axis).normalize();
  const centre = new Vector3(...cfg.nacelle.centre);
  const root = new Vector3(...cfg.nacelle.root);
  // The stump's fire sits a little out from the hull, so the hull doesn't hide it.
  const stump = root.clone().lerp(centre, 0.4);
  const v = new Vector3();
  const w = new Vector3();
  const blast = new Vector3();
  const head = new Vector3();
  const path = Array.from({ length: 14 }, () => new Vector3());
  const white = new Color(0xffffff);
  const ember = new Color(0xff6a2a);

  // Where the nacelle is e (pass progress) after it blows: on the Cutlass's own line but falling behind it
  // (`tumble.keep` of its speed), pushed out to its side and back, and turning about its middle.
  function debrisAt(p, e, out) {
    const lag = 1 + kit.lag;
    const ub = boom.s * lag;
    const ud = ub + cfg.tumble.keep * e * lag;
    out.copy(poseAt(cfg.target, p, ud / lag));
    const [px, py, pz] = cfg.tumble.push;
    spin.setFromAxisAngle(axis, cfg.tumble.spin * e);
    local.makeTranslation(centre.x + px * e, centre.y + py * e, centre.z + pz * e);
    local.multiply(m.makeRotationFromQuaternion(spin));
    local.multiply(m.makeTranslation(-centre.x, -centre.y, -centre.z));
    return out.multiply(local);
  }
  const debrisMatrix = new Matrix4();
  const pastMatrix = new Matrix4();

  function hide() {
    for (const b of bolts) b.trail.visible = false;
    for (const h of hits) h.visible = false;
    shield.visible = false;
    flash.visible = false;
    for (const s of [...puffs, ...sparks, debrisFire, stumpFire]) s.visible = false;
    debris.visible = false;
    debrisTrail.trail.visible = false;
    stumpTrail.trail.visible = false;
    light.intensity = 0;
  }

  return {
    // The nacelle's meshes (one on the Cutlass, one for when it's torn off), and the Cutlass's bounds, which its
    // shield wraps.
    attach(onShip, torn, bounds) {
      attached = onShip;
      debris.add(torn);
      bounds.getSize(v);
      shield.scale.set(v.x * 0.6, v.y * 0.9, v.z * 0.58);
    },
    // Whether the Cutlass's engine j is still firing on pass p at s.
    firing(j, p, s) {
      return j !== cfg.nacelle.engine || p < boom.p || (p === boom.p && s < boom.s);
    },
    // Pass p at s; `size` is the Cutlass's drawn length in world units, for the effects' sizes.
    update(p, s, size) {
      const broken = p > boom.p || (p === boom.p && s >= boom.s);
      if (attached) attached.visible = !broken;
      if (p !== boom.p) {
        hide();
        stumpFire.visible = broken;
        if (broken) stumpFire.position.copy(stump).applyMatrix4(target.holder.matrixWorld);
        return;
      }

      // Bolts in flight: from the gun where the Mantis was when it fired to where it's aimed on the Cutlass when it
      // lands, each a short streak with its head on that line.
      let glow = 0;
      shots.forEach((shot, k) => {
        const a = (s - shot.s) / cfg.flight;
        const bolt = bolts[k];
        bolt.trail.visible = a > 0 && a < 1;
        if (bolt.trail.visible) {
          v.set(...shot.gun).applyMatrix4(poseAt(cfg.gunner, p, shot.s));
          w.set(...shot.aim).applyMatrix4(poseAt(cfg.target, p, shot.s + cfg.flight));
          head.lerpVectors(v, w, a);
          const run = Math.min(head.distanceTo(v), size * cfg.boltLength);
          path[0].copy(head);
          path[1].subVectors(w, v).normalize().multiplyScalar(-run).add(head);
          fillStrip(bolt.pos, path, 2, size * cfg.boltWidth, false);
          bolt.trail.geometry.attributes.position.needsUpdate = true;
        }
        // Its hit: a burst where it lands, carried along with the Cutlass.
        const since = s - shot.s - cfg.flight;
        const hit = hits[k];
        hit.visible = since >= 0 && since < cfg.hitFor && shot.s + cfg.flight < boom.s;
        if (hit.visible) {
          const fade = 1 - since / cfg.hitFor;
          hit.position.set(...shot.aim).applyMatrix4(target.holder.matrixWorld);
          hit.scale.setScalar(size * (shot.shield ? 0.16 : 0.15) * (0.6 + 0.6 * fade));
          hit.material.opacity = fade;
        }
        if (shot.shield && since >= 0) glow += Math.exp(-since / 0.02);
      });
      shield.visible = glow > 0.02 && !broken;
      if (shield.visible) shield.material.uniforms.uStrength.value = Math.min(1, glow) * 0.55;
      shield.material.uniforms.uT.value = s * 40;

      if (!broken) {
        flash.visible = false;
        for (const x of [...puffs, ...sparks, debrisFire, stumpFire]) x.visible = false;
        debris.visible = false;
        debrisTrail.trail.visible = false;
        stumpTrail.trail.visible = false;
        light.intensity = 0;
        return;
      }

      // The blast, from where the nacelle met the hull when it blew.
      const e = s - boom.s;
      blast.copy(root).applyMatrix4(poseAt(cfg.target, p, boom.s));
      flash.visible = e < 0.035;
      if (flash.visible) {
        flash.position.copy(blast);
        flash.scale.setScalar(size * (0.9 + 1.6 * e / 0.035));
        flash.material.opacity = 1 - e / 0.035;
      }
      light.position.copy(blast);
      light.intensity = 60 * size * size * Math.exp(-e / 0.05);

      // The nacelle, tumbling away; the fireball rides with it.
      debrisAt(p, e, debrisMatrix);
      debris.matrix.copy(debrisMatrix);
      debris.matrixWorldNeedsUpdate = true;
      debris.visible = true;
      const end = w.copy(root).applyMatrix4(debrisMatrix);
      puffs.forEach((puff, k) => {
        const age = e - k * 0.012;
        puff.visible = age > 0 && age < 0.18;
        if (!puff.visible) return;
        const f = age / 0.18;
        puff.position.copy(puffAt[k]).multiplyScalar(size).add(end);
        puff.scale.setScalar(size * (0.3 + 0.75 * Math.sqrt(f)));
        puff.material.color.copy(white).lerp(ember, Math.min(1, f * 1.6));
        puff.material.opacity = (1 - f) ** 1.5;
      });
      sparks.forEach((spark, k) => {
        const f = e / 0.22;
        spark.visible = f < 1;
        if (!spark.visible) return;
        spark.position.copy(sparkDir[k]).multiplyScalar(size * 2.4 * e * (1.4 - 0.4 * f)).add(blast);
        spark.scale.setScalar(size * 0.045 * (1 - f));
        spark.material.opacity = 1 - f;
      });

      // Fire at the nacelle's broken end, and a trail of it back along where it's been.
      const flicker = 0.85 + 0.15 * Math.sin(s * 520) * Math.sin(s * 173);
      debrisFire.visible = true;
      debrisFire.position.copy(end);
      debrisFire.scale.setScalar(size * 0.2 * flicker * (0.7 + 0.5 * Math.exp(-e / 0.1)));
      for (let k = 0; k < path.length; k++) path[k].copy(root).applyMatrix4(debrisAt(p, Math.max(0, e - k * 0.006), pastMatrix));
      debrisTrail.trail.visible = e > 0.01;
      fillStrip(debrisTrail.pos, path, path.length, size * 0.045, true);
      debrisTrail.trail.geometry.attributes.position.needsUpdate = true;

      // The stump, burning, with a short trail of fire behind it.
      stumpFire.visible = true;
      stumpFire.position.copy(stump).applyMatrix4(target.holder.matrixWorld);
      stumpFire.scale.setScalar(size * 0.16 * flicker);
      for (let k = 0; k < 10; k++) path[k].copy(stump).applyMatrix4(poseAt(cfg.target, p, Math.max(boom.s, s - k * 0.006)));
      stumpTrail.trail.visible = e > 0.01;
      fillStrip(stumpTrail.pos, path, 10, size * 0.022, true);
      stumpTrail.trail.geometry.attributes.position.needsUpdate = true;
    },
    dispose() {
      textures.forEach((t) => t.dispose());
    },
  };
}
