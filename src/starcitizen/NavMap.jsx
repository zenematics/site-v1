import { useEffect, useRef, useState } from 'react';
import { Globe, Starfield } from './NavArt.jsx';

// The piracy report's nav map (Piracy.jsx): the jump network of the three systems, and each system's orbital map with
// its piracy hot spots. Where everything sits comes from systems.js: a body's distance from the star and its bearing,
// or a Lagrange point of a planet, or a spot beside a parent. Orbits are drawn on a square-root scale so the inner
// planets don't crowd the star. Icons and labels stay one size as the map zooms (planets and moons grow a little, to
// show their surfaces); only the distances between them grow, as on an in-game nav map. A starfield drifts behind it
// all (NavArt.jsx). Picking a hot spot flies the map to it; picking a jump point travels to that system.

const RAD = Math.PI / 180;
// A bearing in the game's frame (0° its +x axis, 90° its +y) to the map, turned as the game's starmap shows a system:
// seen from above, +y to the right and +x down, a quarter turn clockwise from the usual (Pyro's Stanton Gateway
// north-east of the star and Pyro V south of it, as in game).
const TURN = -90;
const polar = (r, deg) => ({ x: r * Math.cos((deg + TURN) * RAD), y: -r * Math.sin((deg + TURN) * RAD) });
// The outermost orbit's radius in map units; the map fits OUTER + MARGIN into the frame's shorter side.
const OUTER = 400;
const MARGIN = 64;
// How far a Lagrange point's L1/L2 sits from its planet, in map units.
const LAG = 30;
const MAX_ZOOM = 4;

// A planet's or moon's radius in px at zoom k: its size at k = 1, growing by `by` per step of zoom, so a planet flown
// to (k 2.6) shows its surface; the gaps to its moons and stations grow faster, so they stay clear.
const grow = (k, by) => 1 + by * (Math.min(k, MAX_ZOOM) - 1);
const radiusOf = (b, k) => (b.kind === 'planet' ? (b.size ?? 7) * grow(k, 0.45) : b.kind === 'moon' ? 3.4 * grow(k, 0.35) : 6);

const REDUCED = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// Each body's place on a system's map, in map units with the star at 0,0 (bearings turned by `polar`).
export function layoutSystem(sys) {
  const onOrbit = sys.bodies.filter((b) => b.r != null);
  const max = Math.max(...onOrbit.map((b) => b.r));
  const R = (b) => OUTER * Math.sqrt(b.r / max);
  const at = {};
  for (const b of onOrbit) at[b.id] = { ...polar(R(b), b.a), orbit: R(b), a: b.a };
  // Bodies placed by another, resolved in passes (a station by a moon by a planet).
  for (let pass = 0; pass < 4; pass++) {
    for (const b of sys.bodies) {
      if (at[b.id]) continue;
      const p = at[b.lagrange?.[0] ?? b.by];
      if (!p) continue;
      if (b.lagrange) {
        const n = b.lagrange[1];
        at[b.id] =
          n === 1
            ? polar(p.orbit - LAG, p.a)
            : n === 2
              ? polar(p.orbit + LAG, p.a)
              : n === 3
                ? polar(p.orbit, p.a + 180)
                : polar(p.orbit, p.a + (n === 4 ? 60 : -60));
      } else if (b.kind === 'belt') {
        // A ring round its parent.
        at[b.id] = { x: p.x, y: p.y, ring: b.d ?? 16, a: b.deg ?? 90 };
      } else {
        const o = polar(b.d ?? 26, b.deg ?? 0);
        at[b.id] = { x: p.x + o.x, y: p.y + o.y };
      }
    }
  }
  return at;
}

// Where a hot spot's markers go: a belt it covers is marked along the belt at its bearing.
const markOf = (b, p) => {
  if (b.kind !== 'belt') return p;
  const ring = p.ring ?? p.orbit;
  const o = polar(ring, p.a ?? 90);
  return p.ring != null ? { x: p.x + o.x, y: p.y + o.y } : o;
};

// The camera: centre (map units) and zoom. Eases towards its target each frame; reduced motion jumps.
function useCamera() {
  const [target, setTarget] = useState({ x: 0, y: 0, k: 1 });
  const [cam, setCam] = useState(target);
  const cur = useRef(target);
  useEffect(() => {
    if (REDUCED) {
      cur.current = target;
      setCam(target);
      return;
    }
    let raf = 0;
    let last = performance.now();
    const step = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const c = cur.current;
      const e = 1 - Math.exp(-dt * 6);
      const n = { x: c.x + (target.x - c.x) * e, y: c.y + (target.y - c.y) * e, k: c.k * (target.k / c.k) ** e };
      const done = Math.hypot(n.x - target.x, n.y - target.y) < 0.2 && Math.abs(n.k / target.k - 1) < 0.002;
      cur.current = done ? target : n;
      setCam(cur.current);
      if (!done) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  // Dragging moves the camera straight away.
  const jump = (c) => {
    cur.current = c;
    setCam(c);
    setTarget(c);
  };
  return { cam, target, setTarget, jump };
}

// The frame's size in px, for the viewBox (centred on 0,0) and the map-to-px scale.
function useSize(ref) {
  const [size, setSize] = useState({ w: 900, h: 640 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      if (width && height) setSize({ w: Math.round(width), h: Math.round(height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// The camera that frames a set of points.
function frame(points) {
  if (!points.length) return { x: 0, y: 0, k: 1 };
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const x = (Math.min(...xs) + Math.max(...xs)) / 2;
  const y = (Math.min(...ys) + Math.max(...ys)) / 2;
  const spread = Math.max(...points.map((p) => Math.hypot(p.x - x, p.y - y))) + 60;
  return { x, y, k: clamp(((OUTER + MARGIN) * 0.62) / spread, 1, 2.8) };
}

// `r` and `light` (the bearing to the star, in degrees) are for planets and moons, drawn as lit globes.
function BodyIcon({ b, sys, r, light }) {
  switch (b.kind) {
    case 'planet':
    case 'moon':
      return (
        <Globe
          id={`navmap-${sys.id}-${b.id}`}
          r={r}
          tint={b.tint ?? (b.kind === 'planet' ? sys.tint : '#8d887f')}
          look={b.look ?? (b.kind === 'planet' ? 'rock' : 'moon')}
          air={b.air}
          light={light}
        />
      );
    case 'station':
      return (
        <rect
          x={-4}
          y={-4}
          width={8}
          height={8}
          transform="rotate(45)"
          className={`navmap__station${b.cz ? ' is-cz' : ''}`}
        />
      );
    case 'base':
      return <path d="M0 -6 L5.5 4 L-5.5 4 Z" className="navmap__base" />;
    case 'comm':
      return <circle r={2.4} className="navmap__comm" />;
    case 'jump':
      return (
        <g className="navmap__jumpicon">
          <circle r={9} />
          <circle r={4} />
        </g>
      );
    default:
      return <circle r={3} />;
  }
}

export default function NavMap({ systems, lanes, spots, view, onView, spotId, onSpot }) {
  const box = useRef(null);
  const { w, h } = useSize(box);
  const { cam, target, setTarget, jump } = useCamera();
  const [hover, setHover] = useState(null);
  // The system on the map: the one picked, or the last one while the jump network fades back in.
  const [shown, setShown] = useState(view === 'net' ? systems[0].id : view);
  useEffect(() => {
    if (view !== 'net') setShown(view);
  }, [view]);
  const sys = systems.find((s) => s.id === shown);
  const at = layoutSystem(sys);
  const byId = Object.fromEntries(sys.bodies.map((b) => [b.id, b]));
  const sysSpots = spots.filter((s) => s.system === sys.id);
  const spot = spots.find((s) => s.id === spotId);
  const marksOf = (s) => s.at.filter((id) => at[id]).map((id) => markOf(byId[id], at[id]));

  // Fly to the picked hot spot, or back out to the whole system.
  useEffect(() => {
    setHover(null);
    if (view === 'net' || !spot || spot.system !== view) setTarget({ x: 0, y: 0, k: 1 });
    else setTarget(frame(marksOf(spot)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, spotId]);

  const f = Math.min(w, h) / (2 * (OUTER + MARGIN));
  const px = (p) => ({ x: (p.x - cam.x) * cam.k * f, y: (p.y - cam.y) * cam.k * f });
  const near = cam.k >= 1.7;

  // Dragging pans (mouse and pen only, so touch still scrolls the page; the zoom buttons work everywhere).
  const drag = useRef(null);
  const onDown = (e) => {
    if (e.pointerType === 'touch' || view === 'net' || e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, cam, moved: false };
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    if (!d.moved) e.currentTarget.setPointerCapture?.(e.pointerId);
    d.moved = true;
    const lim = OUTER + MARGIN;
    jump({ ...d.cam, x: clamp(d.cam.x - dx / (d.cam.k * f), -lim, lim), y: clamp(d.cam.y - dy / (d.cam.k * f), -lim, lim) });
  };
  const onUp = () => {
    // A drag that moved swallows the click that follows it.
    if (drag.current?.moved) {
      const stop = (ev) => ev.stopPropagation();
      addEventListener('click', stop, { capture: true, once: true });
      setTimeout(() => removeEventListener('click', stop, { capture: true }), 0);
    }
    drag.current = null;
  };
  const zoom = (by) => setTarget((t) => ({ ...t, k: clamp(t.k * by, 1, MAX_ZOOM) }));

  // A body's hover card: what it is and where.
  const tip = hover && at[hover] && byId[hover] ? { b: byId[hover], p: px(at[hover]) } : null;

  // The jump network, in the same px frame: systems where `net` puts them.
  const netF = Math.min(w, h) / 2 / 360;
  const netAt = (s) => ({ x: s.net[0] * netF, y: s.net[1] * netF });
  const shownNet = netAt(sys);

  // Each body's screen position and label. Hot spots' names go first: above the spot's topmost place, or below its
  // lowest when that covers fewer icons and names, kept inside the frame. Then the bodies' labels, in
  // order of importance (planets, jump points, belts, then stations, moons, asteroid bases), each on the side away from
  // the star unless that side would cover a label, icon or hot spot name already placed, then the other side, then
  // above or below it, and left off (until hovered) when none is clear. Planets, jump points, the star's own belts and
  // `major` stations are always named; moons and stations once zoomed in, asteroid bases further in, comm arrays only
  // when hovered or in the picked hot spot.
  const PRI = { planet: 0, jump: 1, belt: 2, station: 3, moon: 4, base: 5, comm: 6 };
  const taken = [];
  const meets = (r, t) => r.x0 < t.x1 && r.x1 > t.x0 && r.y0 < t.y1 && r.y1 > t.y0;
  const hits = (r) => taken.some((t) => meets(r, t));
  // A label that would run off the frame's edge (on phones, where the map fills the width).
  const out = (r) => r.x0 < 6 - w / 2 || r.x1 > w / 2 - 6;
  const bodies = sys.bodies
    .filter((b) => at[b.id])
    .map((b) => {
      const p = at[b.id];
      const m = px(b.kind === 'belt' ? markOf(b, p) : p);
      const jumpTo = b.kind === 'jump' && b.to ? systems.find((s) => s.id === b.to) : null;
      const inSpot = spot && spot.at.includes(b.id);
      const always = b.kind === 'planet' || b.kind === 'jump' || (b.kind === 'belt' && !b.by);
      const zoomed = b.kind === 'comm' ? false : b.kind === 'base' ? cam.k >= 2.4 : near;
      const r = radiusOf(b, cam.k);
      return {
        b,
        m,
        r,
        jumpTo,
        forced: always || hover === b.id,
        // Placed straight after the forced ones: `major` stations and the picked hot spot's places.
        first: b.major || inSpot,
        wants: always || b.major || zoomed || inSpot || hover === b.id,
        label: jumpTo ? `${b.name} ›` : b.name,
        icon: b.kind === 'belt' ? null : { x0: m.x - r, x1: m.x + r, y0: m.y - r, y1: m.y + r },
      };
    });
  const icons = bodies.filter((it) => it.icon).map((it) => it.icon);
  const star = px({ x: 0, y: 0 });
  icons.push({ x0: star.x - 12, x1: star.x + 12, y0: star.y - 12, y1: star.y + 12 });
  const spotAt = {};
  for (const s of sysSpots) {
    const marks = marksOf(s).map(px);
    if (!marks.length) continue;
    const zone = s.zone ?? 24;
    const top = marks.reduce((a, m) => (m.y < a.y ? m : a), marks[0]);
    const low = marks.reduce((a, m) => (m.y > a.y ? m : a), marks[0]);
    const w2 = (`00 ${s.short ?? s.name}`.length * 11 * 0.8) / 2;
    const fit = (x) => Math.max(6 - w / 2 + w2, Math.min(w / 2 - 6 - w2, x));
    const box = (o) => ({ x0: o.x - w2, x1: o.x + w2, y0: o.y - 9, y1: o.y + 4 });
    const options = [
      { x: fit(top.x), y: top.y - zone - 12 },
      { x: fit(low.x), y: low.y + zone + 18 },
    ];
    // What a place would cover: names count double, and the frame's top or bottom edge most of all.
    const cost = (o) => {
      const r = box(o);
      const edge = r.y0 < 6 - h / 2 || r.y1 > h / 2 - 6 ? 10 : 0;
      return edge + icons.filter((t) => meets(r, t)).length + 2 * taken.filter((t) => meets(r, t)).length;
    };
    const pick = cost(options[1]) < cost(options[0]) ? options[1] : options[0];
    spotAt[s.id] = pick;
    taken.push(box(pick));
  }
  taken.push(...icons);
  const rank = (it) => (it.forced ? 0 : it.first ? 1 : 2);
  for (const it of [...bodies].sort((a, z) => rank(a) - rank(z) || PRI[a.b.kind] - PRI[z.b.kind])) {
    if (!it.wants) continue;
    const fs = it.b.kind === 'planet' ? 12 : 10;
    const w = it.label.length * fs * 0.8;
    const off = Math.max(9, it.r + 5);
    // Above or below: its middle this far from the icon's.
    const vy = Math.max(9, it.r + 4) + fs / 2;
    const box = (side) =>
      side === 'right'
        ? { x0: it.m.x + off, x1: it.m.x + off + w, y0: it.m.y - fs / 2 - 1, y1: it.m.y + fs / 2 + 1 }
        : side === 'left'
          ? { x0: it.m.x - off - w, x1: it.m.x - off, y0: it.m.y - fs / 2 - 1, y1: it.m.y + fs / 2 + 1 }
          : { x0: it.m.x - w / 2, x1: it.m.x + w / 2, y0: it.m.y + (side === 'above' ? -vy : vy) - fs / 2 - 1, y1: it.m.y + (side === 'above' ? -vy : vy) + fs / 2 + 1 };
    const sides = [...(it.m.x < star.x - 4 ? ['left', 'right'] : ['right', 'left']), ...(it.m.y < star.y ? ['above', 'below'] : ['below', 'above'])];
    const side =
      sides.find((s) => !hits(box(s)) && !out(box(s))) ??
      (it.forced ? (sides.find((s) => !out(box(s))) ?? sides[0]) : null);
    if (side) {
      it.side = side;
      it.vy = vy;
      taken.push(box(side));
    }
  }
  // Drawn minor ones first, so planets sit on top.
  bodies.sort((a, z) => (a.b.kind === 'planet') - (z.b.kind === 'planet'));

  // The bearing from a point on screen to the star, for lighting the globes.
  const lightAt = (m) => (Math.atan2(star.y - m.y, star.x - m.x) * 180) / Math.PI;

  const isNet = view === 'net';
  const go = (id) => {
    onSpot(null);
    onView(id);
  };

  return (
    <div
      ref={box}
      className={`navmap${isNet ? ' is-net' : ''}${drag.current?.moved ? ' is-dragging' : ''}`}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <Starfield w={w} h={h} x={cam.x * f} y={cam.y * f} k={cam.k} />
      <svg
        className="navmap__svg"
        viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`}
        width={w}
        height={h}
        role="group"
        aria-label={isNet ? 'Jump network' : `${sys.name} system map`}
      >
        {/* A glow per star, in its colour, and the shading on planets and moons: lit on the side turned to +x (each
            globe turns it to face the star), with a terminator into a dark night side. */}
        <defs>
          <radialGradient id="navmap-shade" cx="62%" cy="50%" r="78%" fx="70%" fy="46%">
            <stop offset="0%" stopColor="#fff6e6" stopOpacity="0.3" />
            <stop offset="28%" stopColor="#fff" stopOpacity="0" />
            <stop offset="58%" stopColor="#000" stopOpacity="0.3" />
            <stop offset="76%" stopColor="#000" stopOpacity="0.78" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.92" />
          </radialGradient>
          {systems.map((s) => (
            <radialGradient key={s.id} id={`navmap-star-${s.id}`} r="50%">
              <stop offset="0%" stopColor="#fff" />
              <stop offset="28%" stopColor={s.star.color} />
              <stop offset="100%" stopColor={s.star.color} stopOpacity="0" />
            </radialGradient>
          ))}
        </defs>

        {/* ---------- The jump network ---------- */}
        <g
          className={`navmap__net${isNet ? '' : ' is-away'}`}
          style={{ transformOrigin: `${shownNet.x}px ${shownNet.y}px` }}
          aria-hidden={!isNet}
        >
          {[1, 2, 3].map((i) => (
            <circle key={i} r={i * 110 * netF} className="navmap__grid" />
          ))}
          {lanes.map(([a, b]) => {
            const p = netAt(systems.find((s) => s.id === a));
            const q = netAt(systems.find((s) => s.id === b));
            return <line key={a + b} x1={p.x} y1={p.y} x2={q.x} y2={q.y} className="navmap__lane" />;
          })}
          {systems.map((s) => {
            const p = netAt(s);
            const n = spots.filter((x) => x.system === s.id).length;
            return (
              <g
                key={s.id}
                transform={`translate(${p.x} ${p.y})`}
                className="navmap__sys"
                style={{ '--star': s.star.color }}
                role="button"
                tabIndex={isNet ? 0 : -1}
                aria-label={`${s.name}: ${n} hot spot${n === 1 ? '' : 's'}`}
                onClick={() => go(s.id)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), go(s.id))}
              >
                <circle r={46} className="navmap__hit" />
                <circle r={40} fill={`url(#navmap-star-${s.id})`} className="navmap__glow" />
                <circle r={9} className="navmap__core" />
                <circle r={22} className="navmap__sysring" />
                <text y={62} className="navmap__sysname">
                  {s.name}
                </text>
                <text y={80} className="navmap__syslaw">
                  {s.law.short}
                </text>
                {n > 0 && (
                  <g transform="translate(22 -24)" className="navmap__count">
                    <circle r={11} />
                    <text dy="0.35em">{n}</text>
                  </g>
                )}
              </g>
            );
          })}
        </g>

        {/* ---------- One system ---------- */}
        <g key={sys.id} className={`navmap__system${isNet ? ' is-away' : ''}`} style={{ '--star': sys.star.color }}>
          {[0.25, 0.5, 0.75, 1].map((r) => (
            <circle key={r} r={(OUTER + 34) * r * cam.k * f} cx={-cam.x * cam.k * f} cy={-cam.y * cam.k * f} className="navmap__grid" />
          ))}
          {sys.bodies
            .filter((b) => b.kind === 'planet' && at[b.id]?.orbit != null)
            .map((b) => (
              <circle
                key={b.id}
                r={at[b.id].orbit * cam.k * f}
                cx={-cam.x * cam.k * f}
                cy={-cam.y * cam.k * f}
                className="navmap__orbit"
              />
            ))}
          {sys.bodies
            .filter((b) => b.kind === 'belt')
            .map((b) => {
              const p = at[b.id];
              const c = p.ring != null ? px(p) : px({ x: 0, y: 0 });
              const r = (p.ring ?? p.orbit) * cam.k * f;
              const hot = spot && spot.at.includes(b.id);
              return (
                <circle
                  key={b.id}
                  cx={c.x}
                  cy={c.y}
                  r={r}
                  className={`navmap__belt${hot ? ' is-hot' : ''}`}
                  style={p.ring != null ? { strokeWidth: Math.max(2, 4 * cam.k) } : undefined}
                />
              );
            })}

          {/* Hot spots: a zone round each place, joined in order when the job moves between them. */}
          {sysSpots.map((s, i) => {
            const marks = marksOf(s).map(px);
            if (!marks.length) return null;
            const on = s.id === spotId;
            const dim = spotId && !on;
            const name = spotAt[s.id];
            return (
              <g
                key={s.id}
                className={`navmap__spot${on ? ' is-on' : ''}${dim ? ' is-dim' : ''}`}
                role="button"
                tabIndex={isNet ? -1 : 0}
                aria-label={`Hot spot: ${s.name}`}
                aria-pressed={on}
                onClick={() => onSpot(on ? null : s.id)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSpot(on ? null : s.id))}
              >
                {s.route && marks.length > 1 && (
                  <polyline points={marks.map((m) => `${m.x},${m.y}`).join(' ')} className="navmap__route" />
                )}
                {marks.map((m, j) => (
                  <g key={j} transform={`translate(${m.x} ${m.y})`}>
                    <circle r={s.zone ?? 24} className="navmap__zone" />
                    <circle r={s.zone ?? 24} className="navmap__pulse" style={{ animationDelay: `${(i * 0.6 + j * 0.25) % 2.4}s` }} />
                  </g>
                ))}
                <g transform={`translate(${name.x} ${name.y})`} className="navmap__spotlabel">
                  <text>
                    <tspan className="navmap__spotnum">{String(i + 1).padStart(2, '0')}</tspan> {s.short ?? s.name}
                  </text>
                </g>
              </g>
            );
          })}

          {/* The star. */}
          {(() => {
            const p = px({ x: 0, y: 0 });
            return (
              <g transform={`translate(${p.x} ${p.y})`} className="navmap__star">
                <circle r={34} fill={`url(#navmap-star-${sys.id})`} />
                <circle r={8} className="navmap__core" />
                <text y={-22} className="navmap__label navmap__label--star">
                  {sys.star.name}
                </text>
              </g>
            );
          })()}

          {/* Bodies, minor ones first so planets draw on top. */}
          {bodies.map(({ b, m, r, label, side, vy, jumpTo }) => {
            const p = at[b.id];
            const isBelt = b.kind === 'belt';
            const inSpot = spot && spot.at.includes(b.id);
            const off = Math.max(9, r + 5);
            return (
              <g
                key={b.id}
                transform={`translate(${m.x} ${m.y})`}
                className={`navmap__body navmap__body--${b.kind}${hover === b.id ? ' is-hover' : ''}${inSpot ? ' is-spot' : ''}${b.major ? ' is-major' : ''}`}
                onPointerEnter={() => setHover(b.id)}
                onPointerLeave={() => setHover((x) => (x === b.id ? null : x))}
                {...(jumpTo
                  ? {
                      role: 'button',
                      tabIndex: isNet ? -1 : 0,
                      'aria-label': `Jump to ${jumpTo.name}`,
                      onClick: () => go(jumpTo.id),
                      onKeyDown: (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), go(jumpTo.id)),
                    }
                  : b.kind === 'planet'
                    ? { onClick: () => setTarget({ x: p.x, y: p.y, k: Math.max(target.k, 2.6) }) }
                    : {})}
              >
                <circle r={isBelt ? 10 : Math.max(14, r + 4)} className="navmap__hit" />
                {!isBelt && <BodyIcon b={b} sys={sys} r={r} light={lightAt(m)} />}
                {side && (
                  <text
                    x={side === 'left' ? -off : side === 'right' ? off : 0}
                    y={side === 'above' ? -vy : side === 'below' ? vy : 0}
                    dy="0.35em"
                    textAnchor={side === 'left' ? 'end' : side === 'right' ? 'start' : 'middle'}
                    className={`navmap__label navmap__label--${b.kind}`}
                  >
                    {label}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      {tip && !isNet && (
        <div className="navmap__tip" style={{ left: w / 2 + tip.p.x, top: h / 2 + tip.p.y }}>
          <b>{tip.b.name}</b>
          <span>{tip.b.note ?? KIND[tip.b.kind]}</span>
        </div>
      )}

      {!isNet && (
        <div className="navmap__tools">
          <button type="button" onClick={() => zoom(1.5)} aria-label="Zoom in" disabled={target.k >= MAX_ZOOM}>
            +
          </button>
          <button type="button" onClick={() => zoom(1 / 1.5)} aria-label="Zoom out" disabled={target.k <= 1}>
            −
          </button>
          <button
            type="button"
            onClick={() => (spot ? onSpot(null) : setTarget({ x: 0, y: 0, k: 1 }))}
            aria-label="Show the whole system"
            className="navmap__fit"
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M1 5V1h4M11 1h4v4M15 11v4h-4M5 15H1v-4" />
            </svg>
          </button>
        </div>
      )}

      <ul className="navmap__legend" aria-hidden="true">
        {isNet ? (
          <>
            <li>
              <i className="navmap__key navmap__key--lane" />
              Jump lane
            </li>
            <li>
              <i className="navmap__key navmap__key--spot" />
              Hot spots
            </li>
          </>
        ) : (
          <>
            <li>
              <i className="navmap__key navmap__key--planet" />
              Planet
            </li>
            <li>
              <i className="navmap__key navmap__key--station" />
              Station
            </li>
            <li>
              <i className="navmap__key navmap__key--base" />
              Asteroid base
            </li>
            <li>
              <i className="navmap__key navmap__key--jump" />
              Jump point
            </li>
            <li>
              <i className="navmap__key navmap__key--spot" />
              Hot spot
            </li>
          </>
        )}
      </ul>
      <p className="navmap__scale" aria-hidden="true">
        {isNet ? 'Pick a system' : 'Not to scale · distances on a root scale'}
      </p>
    </div>
  );
}

const KIND = {
  planet: 'Planet',
  moon: 'Moon',
  station: 'Station',
  base: 'Asteroid base',
  comm: 'Comm array',
  belt: 'Asteroid belt',
  jump: 'Jump point',
};
