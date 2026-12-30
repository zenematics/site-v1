import { useEffect, useMemo, useRef, useState } from 'react';

// The overview's expanded-magic section, set in Enderal's Sea of Eventualities (sea3d.js). It opens on a mage in a cave
// with a line of lore, then the camera backs out until the cave is one shard among hundreds of other realities. The spell
// count starts at the base game's and climbs as each spell pack's shards surface around it, a spell's name on each. It
// ends on a shot: a bullet hole cracks the middle and widens to show the firearms section, pinned under it. Without WebGL
// the names fade in over the cave instead.

// The Magic guide's spells (tomes.json), so both show the same total: every spell a player can get, from a tome or a
// Prophecy talent. Loaded on mount, in its own chunk, so the rest of the page doesn't wait for it.
const loadSpells = () =>
  import('../../content/zenderal/tomes.json').then((m) =>
    m.default.tomes.filter((t) => t.st !== 'none').map((t) => ({ name: t.n, school: t.s, source: packOf(t.p) })),
  );
const GUIDE = `${import.meta.env.BASE_URL}zenderal/guide/magic/`;

const BACKDROP = `${import.meta.env.BASE_URL}uploads/zenderal/screenshots/backgrounds/mage.webp`;
// Base Enderal and EGO count as the starting point; the packs light up in this order.
const BASE = ['Enderal', 'EGO'];
const PACKS = ['KataPUMB', 'Apocalypse', 'Triumvirate', 'More packs'];
// Kata's two packs count as one, and the small ones (Kittytails, Shatterveil, Ondusi's Key...) together.
function packOf(p) {
  if (p.startsWith('Kata ')) return 'KataPUMB';
  return BASE.includes(p) || PACKS.includes(p) ? p : 'More packs';
}
// Screens at the start of the run spent pinned under the combat section as its last swing cuts it away (EXIT in Sword.jsx).
const UNDER = 1;
// Screens at the end of the run for the shot: a bullet hole cracks the middle and widens to show firearms, pinned under
// it by then (.zmagic + .zmusket, UNDER in Musket.jsx).
const SHOT = 2;
// Parts of the run between those: the dive out of the cave, the counter fading in, then the packs.
const DIVE = [0.07, 0.42];
const CENTER_IN = [0.34, 0.43];
const PACKS_IN = [0.42, 0.86];
// Order matters: a school's place is its column in the shards' atlas (scripts/build-eventualities.py).
const SCHOOLS = [
  { id: 'Elementalism', color: '#e0896a' },
  { id: 'Light Magic', color: '#e8c46e' },
  { id: 'Mentalism', color: '#b7a6e0' },
  { id: 'Entropy', color: '#8fbf7f' },
  { id: 'Psionics', color: '#7fa7c9' },
];
const colorOf = (school) => SCHOOLS.find((s) => s.id === school)?.color ?? '#c9c5bd';

// A seeded random, so the names land in the same places on every visit.
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A name's box as fractions of the pin, from its spot, anchor and an average letter width (`em`, as a fraction of
// the pin's width per pixel of font size) and line height (`line`, a fraction of its height).
function box(x, y, anchor, name, size, em, line) {
  const w = name.length * size * em;
  const x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
  return { x0, x1: x0 + w, y0: y - line / 2, y1: y + line / 2 };
}
const hit = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

// The bullet hole and its cracks, seeded so they're the same on every visit. The hole is a jagged ring of points 0.8
// to 1 from its middle (a unit circle, scaled to its radius); each crack is a jagged line out from the middle, in
// fractions of the distance to the farthest corner.
const shotRand = rng(31);
const HOLE = Array.from({ length: 30 }, (_, i) => {
  const a = (i / 30) * 2 * Math.PI + (shotRand() - 0.5) * 0.15;
  const r = 0.8 + shotRand() * 0.2;
  return [r * Math.cos(a), r * Math.sin(a)];
});
const HOLE_PATH = `M${HOLE.map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join('L')}Z`;
// The pin with the hole cut out of it, centred at cx, cy with radius r: a clip path rather than a mask, which would
// re-rasterise its image at every new size.
const holeClip = (W, H, cx, cy, r) =>
  `path(evenodd, 'M0 0H${W}V${H}H0Z M${HOLE.map(([x, y]) => `${(cx + x * r).toFixed(1)} ${(cy + y * r).toFixed(1)}`).join('L')}Z')`;
const CRACKS = Array.from({ length: 11 }, (_, i) => {
  let a = (i / 11) * 2 * Math.PI + (shotRand() - 0.5) * 0.4;
  const len = 0.3 + shotRand() * 0.5;
  const pts = [[0, 0]];
  for (let k = 1; k <= 6; k++) {
    a += (shotRand() - 0.5) * 0.5;
    pts.push([((len * k) / 6) * Math.cos(a), ((len * k) / 6) * Math.sin(a)]);
  }
  return pts.map(([x, y]) => `${x.toFixed(3)},${y.toFixed(3)}`).join(' ');
});
// The counter, pack steps, note and link, at desktop size and on phones. Phones too short for names round it hide them (zenderal.css).
const CENTER = { x0: 0.25, x1: 0.75, y0: 0.18, y1: 0.89 };
const PHONE_MID = { x0: 0, x1: 1, y0: 0.27, y1: 0.79 };

// How many of each source's names to show, if they fit: the packs' are the point, so the base game's don't crowd them out.
const SHOWN = { Enderal: 4, EGO: 2, KataPUMB: 7, Apocalypse: 8, Triumvirate: 4, 'More packs': 4 };
// "Fire Rune (Rank II)" shows as "Fire Rune".
const plain = (name) => name.replace(/\s*\(Rank [^)]*\)/, '');

// A few names per source, placed clear of the counter in the middle and of each other on a desktop-sized
// pin. Positions are fractions of the pin; names near the sides run inwards from their spot so they stay on screen.
// Phones are narrow, so a second pass picks the names that fit there without touching (`phone`).
function scatter(spells) {
  const rand = rng(7);
  const placed = [];
  for (const source of [...BASE, ...PACKS]) {
    const pool = [...new Set(spells.filter((s) => s.source === source && s.school).map((s) => plain(s.name)))].filter(
      (name) => !placed.some((p) => p.name === name),
    );
    const want = SHOWN[source];
    const names = [];
    while (names.length < want && pool.length) names.push(...pool.splice(Math.floor(rand() * pool.length), 1));
    names.forEach((name, i) => {
      const size = 11 + Math.round(rand() * 6);
      for (let tries = 0; tries < 300; tries++) {
        const x = 0.05 + rand() * 0.9;
        const y = 0.14 + rand() * 0.78;
        const anchor = x < 0.3 ? 'start' : x > 0.7 ? 'end' : 'middle';
        const b = box(x, y, anchor, name, size, 0.00055, 0.085);
        if (b.x0 < 0.02 || b.x1 > 0.98 || hit(b, CENTER) || placed.some((p) => hit(b, p.box))) continue;
        const spell = spells.find((s) => plain(s.name) === name && s.source === source);
        placed.push({
          school: SCHOOLS.findIndex((s) => s.id === spell.school),
          name, source, x, y, anchor, size, box: b, color: colorOf(spell.school),
          alpha: 0.75 + rand() * 0.25,
          delay: names.length > 1 ? (i / (names.length - 1)) * 0.65 : 0,
        });
        break;
      }
    });
  }
  const phone = [];
  for (const p of placed) {
    const b = box(p.x, p.y, p.anchor, p.name, 11, 0.0018, 0.055);
    if (b.x0 < 0.02 || b.x1 > 0.98 || hit(b, PHONE_MID) || phone.some((q) => hit(b, q))) continue;
    phone.push(b);
    p.phone = true;
  }
  return placed;
}

export default function Grimoire() {
  const [spells, setSpells] = useState(null);
  const seaBox = useRef(null);
  useEffect(() => {
    loadSpells().then(setSpells);
  }, []);

  const count = (ids) => (spells ? spells.filter((s) => ids.includes(s.source)).length : 0);
  const names = useMemo(() => (spells ? scatter(spells) : []), [spells]);
  const steps = useMemo(
    () => [{ id: 'base', ids: BASE, label: 'Enderal & EGO' }, ...PACKS.map((id) => ({ id, ids: [id], label: id }))],
    [],
  );

  // The scroll run (.zmagic__run::after): the dive, then each pack surfaces in its own slice of it. --p on a pack's names and chip
  // runs 0 → 1 over its slice; the counter adds the pack's spells as it goes.
  useEffect(() => {
    if (!spells) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const run = document.querySelector('.zmagic__run');
    const pin = run.querySelector('.zmagic__pin');
    const counter = pin.querySelector('.zmagic__count');
    const groups = PACKS.map((id) => [...pin.querySelectorAll(`[data-pack="${id}"]`)]);
    const baseNames = pin.querySelectorAll('.zmagic__name:not([data-pack])');
    const sizes = PACKS.map((id) => count([id]));
    const base = count(BASE);
    const shotEl = pin.querySelector('.zmagic__shot');
    const cracks = shotEl.querySelector('.zmagic__cracks');
    const rim = shotEl.querySelector('.zmagic__burn');
    const flash = shotEl.querySelector('.zmagic__flash');
    const ramp = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
    const ease = (x) => x * x * (3 - 2 * x);
    const seaEl = seaBox.current;
    const nameEls = [...pin.querySelectorAll('.zmagic__name')];
    let frame = 0;
    let sea = null;
    let ready = false;
    let cancelled = false;
    let onScreen = false;
    let shown = null; // the run's progress as drawn, easing towards the scroll's
    // The shot, s 0 → 1 over its screens: a flash and a small hole at the middle, cracks running out from it and a
    // shudder, then the hole widens (in proportion, so it keeps an even pace) until it passes the farthest corner,
    // its rim burning, and firearms shows through it. The pin goes once it has.
    const shoot = (s) => {
      if (s <= 0) {
        pin.style.clipPath = pin.style.transform = pin.style.visibility = '';
        shotEl.style.visibility = 'hidden';
        return;
      }
      if (s >= 1) {
        pin.style.visibility = shotEl.style.visibility = 'hidden';
        return;
      }
      const W = pin.clientWidth;
      const H = pin.clientHeight;
      const cx = W / 2;
      const cy = H / 2;
      const D = Math.hypot(cx, cy);
      // The backdrop hanging below the pin on phones (--skirt in zenderal.css): the hole widens past it too.
      const skirt = parseFloat(getComputedStyle(pin).getPropertyValue('--skirt')) || 0;
      const r0 = 0.03 * Math.min(W, H);
      const r1 = (Math.hypot(cx, cy + skirt) / 0.8) * 1.05;
      const R = s < 0.3 ? r0 * ease(ramp(s, 0, 0.03)) : r0 * (r1 / r0) ** ease(ramp(s, 0.3, 1));
      pin.style.visibility = '';
      pin.style.clipPath = holeClip(W, H + skirt, cx, cy, R);
      const shake = 7 * (1 - ramp(s, 0.01, 0.12));
      pin.style.transform = shake > 0 ? `translate(${(shake * Math.sin(s * 900)).toFixed(1)}px, ${(shake * Math.cos(s * 1300)).toFixed(1)}px)` : '';
      shotEl.style.visibility = 'visible';
      shotEl.setAttribute('viewBox', `0 0 ${W} ${H}`);
      // Scaled strokes, so the dash that draws them out follows each crack's length; 1.2px wide on screen.
      cracks.setAttribute('transform', `translate(${cx} ${cy}) scale(${D})`);
      cracks.setAttribute('stroke-width', (1.2 / D).toFixed(5));
      cracks.style.strokeDashoffset = (1 - ease(ramp(s, 0.01, 0.22))).toFixed(3);
      cracks.style.opacity = (1 - ramp(s, 0.6, 0.9)).toFixed(3);
      rim.setAttribute('transform', `translate(${cx} ${cy}) scale(${R.toFixed(2)})`);
      rim.style.opacity = (ramp(s, 0, 0.03) * (1 - ramp(s, 0.85, 1))).toFixed(3);
      flash.setAttribute('cx', cx);
      flash.setAttribute('cy', cy);
      flash.setAttribute('r', 0.3 * Math.min(W, H));
      flash.style.opacity = (ramp(s, 0, 0.02) * (1 - ramp(s, 0.02, 0.14))).toFixed(3);
    };
    // The names' places in the pin, for the shards under them; ones a phone hides have none.
    const place = () => {
      if (!sea) return;
      const skirt = parseFloat(getComputedStyle(pin).getPropertyValue('--skirt')) || 0;
      for (const el of nameEls) el.style.transform = '';
      const o = pin.getBoundingClientRect();
      const rects = nameEls.map((el) => {
        const b = el.getBoundingClientRect();
        return b.width ? { x: b.left - o.left, y: b.top - o.top, w: b.width, h: b.height } : null;
      });
      sea.place(rects, pin.clientWidth, pin.clientHeight, skirt);
    };
    const draw = (now) => {
      const vh = innerHeight;
      const span = run.offsetHeight - pin.offsetHeight - (UNDER + SHOT) * vh;
      const at = -run.getBoundingClientRect().top - UNDER * vh;
      const goal = reduce ? 1 : ramp(at, 0, span);
      shown = shown === null || reduce ? goal : shown + (goal - shown) * 0.14;
      if (Math.abs(goal - shown) < 0.0002) shown = goal;
      const t = shown;
      const s = reduce ? 0 : ramp(at - span, 0, SHOT * vh);
      if (!reduce) shoot(s);
      pin.style.setProperty('--t', t.toFixed(4));
      pin.style.setProperty('--in', ease(ramp(t, ...CENTER_IN)).toFixed(3));
      pin.style.setProperty('--lore', reduce ? 0 : (1 - ease(ramp(t, DIVE[0], DIVE[0] + 0.09))).toFixed(3));
      let total = base;
      const [from, to] = PACKS_IN;
      const slice = (to - from) / PACKS.length;
      const part = { base: ramp(t, CENTER_IN[0], CENTER_IN[1] + 0.03) };
      PACKS.forEach((id, i) => {
        const p = ease(ramp(t, from + i * slice, from + (i + 1) * slice));
        part[id] = p;
        for (const el of groups[i]) el.style.setProperty('--p', p.toFixed(3));
        total += sizes[i] * p;
      });
      for (const el of baseNames) el.style.setProperty('--p', part.base.toFixed(3));
      counter.textContent = Math.round(total);
      if (!ready || s >= 1) return;
      const offsets = sea.draw({
        dive: ramp(t, ...DIVE),
        drift: ramp(t, DIVE[1], 1),
        arrive: names.map((n) => ramp(part[BASE.includes(n.source) ? 'base' : n.source], n.delay, n.delay + 0.35)),
        blast: ease(ramp(s, 0.25, 0.95)),
        time: reduce ? 0 : now / 1000,
      });
      offsets.forEach((o, i) => {
        if (o) nameEls[i].style.transform = `translate(${o[0].toFixed(1)}px, ${o[1].toFixed(1)}px)`;
      });
    };
    // The sea never holds still, so it draws every frame while the section is on screen.
    const loop = (now) => {
      draw(now);
      frame = onScreen && !reduce ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(loop);
    };
    const onResize = () => {
      place();
      kick();
    };
    const seen = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      kick();
    });
    seen.observe(run);
    import('./sea3d.js')
      .then(({ mount }) => {
        if (cancelled) return;
        sea = mount(seaEl, { colors: SCHOOLS.map((s) => s.color), names }, () => {
          if (cancelled) return;
          ready = true;
          draw(performance.now());
          pin.classList.add('is-sea');
        });
        place();
        // The names' widths change once Futura is in.
        document.fonts.ready.then(() => !cancelled && onResize());
      })
      .catch(() => {});
    draw(performance.now());
    addEventListener('resize', onResize);
    return () => {
      cancelled = true;
      seen.disconnect();
      removeEventListener('resize', onResize);
      cancelAnimationFrame(frame);
      sea?.dispose();
      pin.classList.remove('is-sea');
    };
  }, [spells]);

  return (
    <section className="zmagic">
      <div className="zmagic__run">
        <div className="zmagic__pin">
          <img src={BACKDROP} alt="" className="zmagic__backdrop" />
          <div ref={seaBox} className="zmagic__sea" aria-hidden="true" />
          <div className="zmagic__shade" />
          <div className="zmagic__lore">
            <span className="docs__label">The Sea of Eventualities</span>
            <p className="zmagic__line">Every spell comes from another reality</p>
            <p className="zmagic__sub">
              Everything that can happen does, somewhere. To cast a fire bolt, a mage looks into the Sea for a reality
              where they are burning, and pulls the flames into ours.
            </p>
          </div>
          <div className="zmagic__names" aria-hidden="true">
            {names.map((n) => (
              <span
                key={`${n.source}:${n.name}`}
                data-pack={BASE.includes(n.source) ? undefined : n.source}
                className={`zmagic__name zmagic__name--${n.anchor}${n.phone ? '' : ' zmagic__name--wide'}`}
                style={{
                  left: `${(n.x * 100).toFixed(2)}%`,
                  top: `${(n.y * 100).toFixed(2)}%`,
                  '--c': n.color,
                  fontSize: n.size,
                  '--a': n.alpha.toFixed(2),
                  '--d': n.delay.toFixed(2),
                }}
              >
                {n.name}
              </span>
            ))}
          </div>
          <div className="zmagic__center">
            <span className="docs__label">Expanded magic</span>
            <span className="zmagic__count">{spells ? count(BASE) : ''}</span>
            <p className="zmagic__sub">spells to learn, across five schools</p>
            <ul className="zmagic__steps">
              {steps.map((s) => (
                <li key={s.id} data-pack={s.id === 'base' ? undefined : s.id} className={`zmagic__step${s.id === 'base' ? ' is-base' : ''}`}>
                  <span className="zmagic__step-n">{s.id === 'base' ? count(s.ids) : `+${count(s.ids)}`}</span>
                  <span className="zmagic__step-label">{s.label}</span>
                </li>
              ))}
            </ul>
            <p className="zmagic__note">
              Every school has one master merchant, and three of them only sell their strongest tomes after a quest of
              their own. Healing and lasting buffs raise your Arcane Fever, so power has its price.
            </p>
            <a className="zmagic__link" href={GUIDE}>
              Find every spell →
            </a>
          </div>
          {/* The shot that ends the section: its flash, the cracks and the hole's burning rim (placed by the run). */}
          <svg className="zmagic__shot" aria-hidden="true">
            <defs>
              <radialGradient id="zmagic-flash">
                <stop offset="0" stopColor="#fffaf0" />
                <stop offset="0.25" stopColor="#ffdc96" stopOpacity="0.8" />
                <stop offset="1" stopColor="#d66e28" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g className="zmagic__cracks">
              {CRACKS.map((pts) => (
                <polyline key={pts} points={pts} pathLength="1" />
              ))}
            </g>
            {/* The rim's glow is wider, fainter strokes under it rather than a blur filter, which costs too much
                redrawn every frame at this size. */}
            <g className="zmagic__burn">
              <path className="zmagic__rim zmagic__rim--outer" d={HOLE_PATH} />
              <path className="zmagic__rim zmagic__rim--glow" d={HOLE_PATH} />
              <path className="zmagic__rim" d={HOLE_PATH} />
            </g>
            <circle className="zmagic__flash" fill="url(#zmagic-flash)" />
          </svg>
        </div>
      </div>
    </section>
  );
}
