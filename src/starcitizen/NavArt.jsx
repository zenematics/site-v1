import { useMemo } from 'react';

// The nav map's art (NavMap.jsx): the starfield behind it, and the planets and moons as small lit globes. Everything
// random is seeded (the stars by the frame's size, a globe's surface by its id), so it looks the same on every visit.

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
const hash = (s) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
};
const n3 = (v) => Math.round(v * 1000) / 1000;

// ---------- The starfield ----------

const STAR_TINTS = ['#ffffff', '#ffffff', '#ffffff', '#e4ecff', '#cfdcff', '#fff3dc', '#ffe0c0'];
// The field is drawn PAD px past the frame on every side, drifts DRIFT of the camera's pan (so it reads as far behind
// the map) and swells a little as the camera zooms in (k to the power SWELL).
const PAD = 80;
const DRIFT = 0.1;
const SWELL = 0.1;
// The galaxy's band crosses the frame at this angle, with stars crowded about it.
const BAND = -24;

export function Starfield({ w, h, x, y, k }) {
  const field = useMemo(() => {
    const rand = rng(hash(`stars ${w}x${h}`));
    const W = w + PAD * 2;
    const H = h + PAD * 2;
    const ux = Math.cos((BAND * Math.PI) / 180);
    const uy = Math.sin((BAND * Math.PI) / 180);
    const place = (clustered) => {
      for (;;) {
        let sx;
        let sy;
        if (clustered) {
          const t = (rand() - 0.5) * Math.hypot(W, H);
          const g = (rand() + rand() + rand() - 1.5) * H * 0.13;
          sx = t * ux - g * uy;
          sy = t * uy + g * ux;
        } else {
          sx = (rand() - 0.5) * W;
          sy = (rand() - 0.5) * H;
        }
        if (Math.abs(sx) < W / 2 && Math.abs(sy) < H / 2) return [n3(sx), n3(sy)];
      }
    };
    const dust = [];
    const count = Math.round((W * H) / 1400);
    for (let i = 0; i < count; i++) {
      const [sx, sy] = place(rand() < 0.42);
      const near = rand() > 0.92;
      dust.push(
        <circle
          key={i}
          cx={sx}
          cy={sy}
          r={n3(near ? 0.8 + rand() * 0.5 : 0.3 + rand() * 0.45)}
          fill={STAR_TINTS[Math.floor(rand() * STAR_TINTS.length)]}
          opacity={n3(near ? 0.55 + rand() * 0.35 : 0.14 + rand() * 0.42)}
        />
      );
    }
    // A few bright ones that twinkle, some with a cross of light.
    const bright = [];
    const lit = Math.max(6, Math.round((W * H) / 52000));
    for (let i = 0; i < lit; i++) {
      const [sx, sy] = place(rand() < 0.3);
      const tint = STAR_TINTS[Math.floor(rand() * STAR_TINTS.length)];
      const big = rand();
      bright.push(
        <g
          key={i}
          transform={`translate(${sx} ${sy}) scale(${n3(0.7 + big * 0.6)})`}
          className="navmap__twinkle"
          style={{ '--t': `${n3(2.6 + rand() * 3.4)}s`, '--d': `${n3(-rand() * 6)}s` }}
        >
          <circle r={5} fill="url(#navmap-starglow)" />
          <circle r={1.1} fill={tint} />
          {big > 0.45 && <path d="M-6 0H6M0 -6V6" stroke={tint} strokeWidth={0.5} strokeOpacity={0.55} />}
        </g>
      );
    }
    return { dust, bright, W, H };
  }, [w, h]);

  const { W, H } = field;
  return (
    <svg
      className="navmap__stars"
      viewBox={`${-W / 2} ${-H / 2} ${W} ${H}`}
      width={W}
      height={H}
      style={{
        left: -PAD,
        top: -PAD,
        transform: `translate(${n3(-x * DRIFT)}px, ${n3(-y * DRIFT)}px) scale(${n3(k ** SWELL)})`,
      }}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="navmap-starglow">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="navmap-band">
          <stop offset="0%" stopColor="#b4c6e6" stopOpacity="0.075" />
          <stop offset="55%" stopColor="#b4c6e6" stopOpacity="0.03" />
          <stop offset="100%" stopColor="#b4c6e6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="navmap-haze">
          <stop offset="0%" stopColor="#c9906a" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#c9906a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse rx={Math.hypot(W, H) * 0.55} ry={H * 0.2} transform={`rotate(${BAND})`} fill="url(#navmap-band)" />
      <ellipse cx={W * 0.22} cy={-H * 0.12} rx={W * 0.18} ry={H * 0.1} transform={`rotate(${BAND})`} fill="url(#navmap-haze)" />
      {field.dust}
      {field.bright}
    </svg>
  );
}

// ---------- Planets and moons ----------

const pt = ([x, y]) => `${n3(x)} ${n3(y)}`;

// A soft, irregular patch about cx, cy: a closed curve through the midpoints of a jittered ring of points.
function blob(rand, cx, cy, s, squash = 0.85, n = 8) {
  const ring = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = s * (0.55 + rand() * 0.55);
    ring.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * squash]);
  }
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  let d = `M${pt(mid(ring[n - 1], ring[0]))}`;
  for (let i = 0; i < n; i++) d += `Q${pt(ring[i])} ${pt(mid(ring[i], ring[(i + 1) % n]))}`;
  return `${d}Z`;
}

// A point inside the unit disc, within `reach` of the centre.
const inDisc = (rand, reach = 0.85) => {
  const a = rand() * Math.PI * 2;
  const r = Math.sqrt(rand()) * reach;
  return [Math.cos(a) * r, Math.sin(a) * r];
};

// A band across a gas giant, from y0 to y1, with wavy edges.
function band(rand, y0, y1) {
  const edge = (y, dir) => {
    const amp = 0.015 + rand() * 0.03;
    const freq = 2 + rand() * 4;
    const ph = rand() * Math.PI * 2;
    const xs = Array.from({ length: 13 }, (_, i) => -1.1 + (2.2 * i) / 12);
    if (dir < 0) xs.reverse();
    return xs.map((x) => pt([x, y + amp * Math.sin(x * freq + ph)]));
  };
  const top = edge(y0, 1);
  const bottom = edge(y1, -1);
  return `M${top.join('L')}L${bottom.join('L')}Z`;
}

const dark = (o) => ({ fill: '#000', fillOpacity: n3(o) });
const light = (o) => ({ fill: '#fff', fillOpacity: n3(o) });

// Each look draws its surface on a unit disc, as dark and light washes over the body's tint.
const SURFACES = {
  gas(rand) {
    const out = [];
    let y = -1.05;
    let i = 0;
    while (y < 1.05) {
      const hgt = 0.06 + rand() * 0.22;
      const tone = i % 2 ? dark(0.07 + rand() * 0.2) : light(0.05 + rand() * 0.16);
      out.push(<path key={`b${i}`} d={band(rand, y, y + hgt)} {...tone} />);
      if (rand() > 0.55) out.push(<path key={`l${i}`} d={band(rand, y + hgt - 0.02, y + hgt + 0.015)} {...dark(0.22)} />);
      y += hgt;
      i++;
    }
    // A storm in one of the bands.
    const sx = (rand() - 0.5) * 0.9;
    const sy = (rand() - 0.5) * 1.1;
    out.push(<ellipse key="storm" cx={n3(sx)} cy={n3(sy)} rx={0.2} ry={0.1} {...light(0.3)} />);
    out.push(<ellipse key="eye" cx={n3(sx + 0.02)} cy={n3(sy)} rx={0.11} ry={0.05} {...dark(0.22)} />);
    return <g transform={`rotate(${n3((rand() - 0.5) * 18)})`}>{out}</g>;
  },
  rock(rand) {
    const out = [];
    const n = 6 + Math.floor(rand() * 4);
    for (let i = 0; i < n; i++) {
      const [cx, cy] = inDisc(rand, 0.95);
      const tone = rand() > 0.4 ? dark(0.12 + rand() * 0.22) : light(0.08 + rand() * 0.14);
      out.push(<path key={i} d={blob(rand, cx, cy, 0.18 + rand() * 0.3)} {...tone} />);
    }
    return out;
  },
  moon(rand) {
    const out = [];
    for (let i = 0; i < 4; i++) {
      const [cx, cy] = inDisc(rand, 0.8);
      out.push(<path key={`m${i}`} d={blob(rand, cx, cy, 0.2 + rand() * 0.25)} {...dark(0.1 + rand() * 0.16)} />);
    }
    for (let i = 0; i < 6; i++) {
      const [cx, cy] = inDisc(rand, 0.85);
      const r = 0.06 + rand() * 0.13;
      out.push(<circle key={`c${i}`} cx={n3(cx)} cy={n3(cy)} r={n3(r)} {...dark(0.24)} />);
      out.push(<circle key={`h${i}`} cx={n3(cx - r * 0.25)} cy={n3(cy - r * 0.25)} r={n3(r * 0.7)} {...light(0.1)} />);
    }
    return out;
  },
  ice(rand) {
    const out = [];
    for (let i = 0; i < 7; i++) {
      const [cx, cy] = inDisc(rand, 0.9);
      out.push(
        <ellipse
          key={i}
          cx={n3(cx)}
          cy={n3(cy)}
          rx={n3(0.25 + rand() * 0.45)}
          ry={n3(0.03 + rand() * 0.06)}
          transform={`rotate(${n3((rand() - 0.5) * 50)} ${n3(cx)} ${n3(cy)})`}
          {...(i % 3 ? light(0.22) : { fill: '#3d6c94', fillOpacity: 0.2 })}
        />
      );
    }
    out.push(<ellipse key="n" cy={-0.94} rx={0.75} ry={0.32} {...light(0.55)} />);
    out.push(<ellipse key="s" cy={0.97} rx={0.55} ry={0.22} {...light(0.45)} />);
    return out;
  },
  lush(rand) {
    const out = [];
    for (let i = 0; i < 6; i++) {
      const [cx, cy] = inDisc(rand, 0.9);
      out.push(<path key={`g${i}`} d={blob(rand, cx, cy, 0.2 + rand() * 0.3)} {...dark(0.18 + rand() * 0.18)} />);
    }
    for (let i = 0; i < 6; i++) {
      const [cx, cy] = inDisc(rand, 0.95);
      out.push(<path key={`c${i}`} d={blob(rand, cx, cy, 0.18 + rand() * 0.22, 0.35)} {...light(0.22 + rand() * 0.2)} />);
    }
    return out;
  },
  city(rand) {
    const out = SURFACES.rock(rand);
    // The sprawl: a fine grid of blocks.
    for (let i = 0; i < 40; i++) {
      const [cx, cy] = inDisc(rand, 0.95);
      const s = 0.05 + rand() * 0.08;
      out.push(<rect key={`r${i}`} x={n3(cx)} y={n3(cy)} width={n3(s)} height={n3(s * (0.5 + rand()))} {...dark(0.2 + rand() * 0.15)} />);
    }
    return out;
  },
};

// A city world's lights, on the night side: the disc's -x half, before it's turned to face the star.
function cityLights(rand) {
  const out = [];
  for (let i = 0; i < 46; i++) {
    const [cx, cy] = inDisc(rand, 0.97);
    if (cx > -0.12) continue;
    out.push(<circle key={i} cx={n3(cx)} cy={n3(cy)} r={n3(0.02 + rand() * 0.035)} fill="#ffc76e" fillOpacity={n3(0.5 + rand() * 0.5)} />);
  }
  return out;
}

// A planet or moon, `r` px across, lit from `light` degrees (screen space, towards the star). `look` picks the surface;
// `air` gives it an atmosphere's glow. The shading (navmap-shade, in NavMap's defs) is turned to face the star.
export function Globe({ id, r, tint, look, air, light }) {
  const art = useMemo(() => {
    const rand = rng(hash(id));
    return { surface: (SURFACES[look] ?? SURFACES.rock)(rand), lights: look === 'city' ? cityLights(rand) : null };
  }, [id, look]);
  return (
    <g className="navmap__globe" transform={`scale(${n3(r)})`}>
      <defs>
        <clipPath id={`${id}-clip`}>
          <circle r={1} />
        </clipPath>
        {air && (
          <radialGradient id={`${id}-air`}>
            <stop offset="72%" stopColor={tint} stopOpacity="0" />
            <stop offset="77%" stopColor={tint} stopOpacity="0.55" />
            <stop offset="86%" stopColor={tint} stopOpacity="0.16" />
            <stop offset="100%" stopColor={tint} stopOpacity="0" />
          </radialGradient>
        )}
      </defs>
      {air && <circle r={1.3} fill={`url(#${id}-air)`} />}
      <circle r={1} fill={tint} />
      <g clipPath={`url(#${id}-clip)`}>
        {art.surface}
        <circle r={1} fill="url(#navmap-shade)" transform={`rotate(${n3(light)})`} />
        {art.lights && <g transform={`rotate(${n3(light)})`}>{art.lights}</g>}
      </g>
    </g>
  );
}
