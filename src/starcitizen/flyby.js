// The ships that fly over an org's stage (Pillars.jsx), as plain numbers: the page wipes the beats in behind them from
// these even before three.js (flyby3d.js) has drawn anything. Everything runs off the run's progress t (0 → 1). A
// ship's place is a fraction of the view at its own depth (fx from the middle, right positive; fy from the middle,
// down positive) and that depth z in world units, so where it shows on screen doesn't depend on how near it is; the
// camera sits at CAMERA.z on the z axis, looking down it.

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

// An Arrow's length in world units: about half the view's height on a wide screen, a little over a quarter on a
// phone. A flight's `size` scales it.
export const shipLength = (aspect) => 2 * halfH(0) * clamp(0.2 + 0.17 * aspect, 0.26, 0.52);

// The flights, by the `flight` Pillars is given. Each: `size`, the length its measured ship (flyby3d.js) is drawn at,
// as a fraction of shipLength; `reach`, how far anything of it (a hull, a field) reaches from a ship's middle, as a
// fraction of that length, so a ship counts as off screen only once all of it is; `follow`, the ship the wipe and the
// stage's light trail (0 the lead); `wake`, how far behind that ship's middle the wipe runs, as a fraction of the
// screen's width; and `at`, its ships' places.
export const FLIGHTS = {
  // BlightVeil: two Arrows, the wingman behind the lead, above it and a little further off (`wing`, for each pass).
  arrow: {
    size: 1,
    reach: 0.5,
    follow: 0,
    wake: 0.06,
    wing: [
      { fx: -0.17, fy: -0.13, z: -2 },
      { fx: 0.19, fy: -0.12, z: -1.6 },
    ],
    at: pair,
  },
  // Cross Section: a Cutlass running with a Mantis on its tail, smaller so the two fit. The Mantis flies the Cutlass's
  // own line `lag` behind it, through every jink, its QED field reaching out round it. On the second pass it shoots
  // one of the Cutlass's nacelles off (`boom`: the pass and when; flyby3d.js draws it), and the Cutlass flies on
  // wallowing and listing to the side it lost.
  chase: {
    size: 0.6,
    reach: 0.95,
    follow: 1,
    wake: 0.05,
    lag: 0.24,
    boom: { p: 1, s: 0.44 },
    at: chase,
  },
};

// How far from the middle (as a fraction of the view's width at depth z) a ship of flight f is clear of the screen.
const clear = (z, aspect, f) => 0.5 + (f.reach * f.size * shipLength(aspect)) / (2 * halfH(z) * aspect) + 0.05;

// Ship i (0 the lead, 1 the other) of flight kind on pass p at s: 0 as the lead's nose comes on screen, 1 as the
// last ship's tail goes off. Outside 0 → 1 it carries straight on (its trail is drawn from where it was). Yaw 0 is
// nose right, in profile; negative turns the nose towards the viewer when heading right (π + a positive turn when
// heading left). Pitch tips its top towards the viewer; roll banks it about its nose.
export const shipAt = (kind, p, i, s, aspect) => FLIGHTS[kind].at(p, i, s, aspect, FLIGHTS[kind]);

// The Arrows: the lead crosses from just off one side until its wingman is just off the other.
function pair(p, i, s, aspect, f) {
  let q;
  if (p === 0) {
    const z0 = -3;
    const z1 = 1;
    q = {
      fx: lerp(-clear(z0, aspect, f), clear(z1, aspect, f) - f.wing[0].fx, s),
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
      fx: lerp(clear(z0, aspect, f), -clear(z1, aspect, f) - f.wing[1].fx, s),
      fy: -0.08 + 0.2 * s + 0.04 * Math.sin(Math.PI * s),
      z: lerp(z0, z1, s),
      yaw: Math.PI + lerp(0.6, -0.15, s),
      pitch: 0.3,
      roll: lerp(-0.75, -0.1, s),
    };
  }
  if (i) {
    const w = f.wing[p];
    q = { ...q, fx: q.fx + w.fx, fy: q.fy + w.fy, z: q.z + w.z };
  }
  return q;
}

// The chase: one line (u: 0 just off one side, 1 just off the other) that the Cutlass runs ahead on and the Mantis
// takes `lag` later, so at s 0 the Cutlass is coming on and at 1 the Mantis is going off. The Cutlass jinks up and
// down as it runs, banking into each, and the Mantis follows it through them.
function chase(p, i, s, aspect, f) {
  const u = s * (1 + f.lag) - i * f.lag;
  const jink = Math.sin(2 * Math.PI * (1.3 * u + 0.1));
  if (p === 0) {
    const z0 = -2.5;
    const z1 = 1;
    return {
      fx: lerp(-clear(z0, aspect, f), clear(z1, aspect, f), u),
      fy: 0.1 - 0.17 * u - 0.04 * Math.sin(Math.PI * u) + 0.035 * jink,
      z: lerp(z0, z1, u),
      yaw: lerp(-0.5, 0.15, u),
      pitch: 0.34,
      roll: lerp(0.25, -0.3, u) + 0.45 * jink,
    };
  }
  const z0 = 4;
  const z1 = -4;
  // Once its nacelle is gone the Cutlass lists towards the stump and wallows (the Mantis keeps to the line).
  const ub = f.boom.s * (1 + f.lag);
  const hurt = i === 0 ? Math.min(1, Math.max(0, (u - ub) / 0.12)) : 0;
  const wallow = Math.sin(2 * Math.PI * 2.4 * (u - ub));
  return {
    fx: lerp(clear(z0, aspect, f), -clear(z1, aspect, f), u),
    fy: -0.07 + 0.19 * u + 0.04 * Math.sin(Math.PI * u) + 0.03 * jink * (1 - hurt) + 0.025 * hurt * (u - ub),
    z: lerp(z0, z1, u),
    yaw: Math.PI + lerp(0.55, -0.15, u) + hurt * 0.12 * wallow,
    pitch: 0.3,
    roll: lerp(-0.6, -0.1, u) - 0.4 * jink * (1 - hurt) + hurt * (0.45 + 0.3 * wallow),
  };
}

// The pass under way at t, if any, and how far through it is.
export function passAt(t) {
  for (let p = 0; p < PASSES.length; p++) {
    const { from, to } = PASSES[p];
    if (t >= from && t <= to) return { p, s: (t - from) / (to - from), dir: PASSES[p].dir };
  }
  return null;
}

// The ship the wipe and the stage's light follow.
export const followAt = (kind, p, s, aspect) => shipAt(kind, p, FLIGHTS[kind].follow, s, aspect);

// Where the wipe is on pass p at s, as a fraction of the screen's width from its left edge: just behind the followed
// ship's middle, so what's new shows in its wake.
export const wipeAt = (kind, p, s, aspect) => 0.5 + followAt(kind, p, s, aspect).fx - PASSES[p].dir * FLIGHTS[kind].wake;
