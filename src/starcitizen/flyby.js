// The two Arrows that fly over BlightVeil's pillars (Pillars.jsx), as plain numbers: the page wipes the pillars in
// behind the lead ship from these even before three.js (flyby3d.js) has drawn anything. Everything runs off the run's
// progress t (0 → 1). A ship's place is a fraction of the view at its own depth (fx from the middle, right positive;
// fy from the middle, down positive) and that depth z in world units, so where it shows on screen doesn't depend on
// how near it is; the camera sits at CAMERA.z on the z axis, looking down it.

export const CAMERA = { z: 10, fov: 30 };
const TAN = Math.tan((CAMERA.fov * Math.PI) / 360);
// Half the view's height at depth z.
export const halfH = (z) => (CAMERA.z - z) * TAN;

// Left to right first, then back the other way, nearer, swinging past the camera and away.
export const PASSES = [
  { from: 0.04, to: 0.24, dir: 1 },
  { from: 0.5, to: 0.68, dir: -1 },
];

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, s) => a + (b - a) * s;

// A ship's length in world units: about half the view's height on a wide screen, a little over a quarter on a phone.
export const shipLength = (aspect) => 2 * halfH(0) * clamp(0.2 + 0.17 * aspect, 0.26, 0.52);

// The wingman, from the lead: behind it, above it, a little further off.
const WING = [
  { fx: -0.17, fy: -0.13, z: -2 },
  { fx: 0.19, fy: -0.12, z: -1.6 },
];

// How far from the middle (as a fraction of the view's width at depth z) a ship is clear of the screen.
const clear = (z, aspect) => 0.5 + (0.5 * shipLength(aspect)) / (2 * halfH(z) * aspect) + 0.05;

// Ship i (0 the lead, 1 its wingman) on pass p at s: 0 as the lead's nose comes on screen, 1 as the wingman's tail
// goes off. Outside 0 → 1 it carries straight on (its trail is drawn from where it was). Yaw 0 is nose right, in
// profile; negative turns the nose towards the viewer when heading right (π + a positive turn when heading left).
// Pitch tips its top towards the viewer; roll banks it about its nose.
export function shipAt(p, i, s, aspect) {
  let q;
  if (p === 0) {
    const z0 = -3;
    const z1 = 1;
    q = {
      fx: lerp(-clear(z0, aspect), clear(z1, aspect) - WING[0].fx, s),
      fy: 0.12 - 0.2 * s - 0.05 * Math.sin(Math.PI * s),
      z: lerp(z0, z1, s),
      yaw: lerp(-0.55, 0.2, s),
      pitch: 0.36,
      roll: lerp(0.3, -0.35, s),
    };
  } else {
    const z0 = 4.2;
    const z1 = -4;
    q = {
      fx: lerp(clear(z0, aspect), -clear(z1, aspect) - WING[1].fx, s),
      fy: -0.08 + 0.2 * s + 0.04 * Math.sin(Math.PI * s),
      z: lerp(z0, z1, s),
      yaw: Math.PI + lerp(0.6, -0.15, s),
      pitch: 0.3,
      roll: lerp(-0.75, -0.1, s),
    };
  }
  if (i) {
    const w = WING[p];
    q = { ...q, fx: q.fx + w.fx, fy: q.fy + w.fy, z: q.z + w.z };
  }
  return q;
}

// The pass under way at t, if any, and how far through it is.
export function passAt(t) {
  for (let p = 0; p < PASSES.length; p++) {
    const { from, to } = PASSES[p];
    if (t >= from && t <= to) return { p, s: (t - from) / (to - from), dir: PASSES[p].dir };
  }
  return null;
}

// Where the wipe behind the lead is on pass p at s, as a fraction of the screen's width from its left edge: just
// behind the lead's middle, so what's new shows in its wake.
export const wipeAt = (p, s, aspect) => 0.5 + shipAt(p, 0, s, aspect).fx - PASSES[p].dir * 0.06;
