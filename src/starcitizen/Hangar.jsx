import { useEffect, useMemo, useRef, useState } from 'react';
import { shipByName, thumbOf } from './ships.js';
import SHOPS from './shops.json';
import { CRAFTING, PURCHASED, STOCK, entryOf } from './data.js';

// The loadouts: one ship at a time on a holo table in 3D (ship3d.js), picked from a strip grouped by the meta report's
// groups, beside its spec card. A ship draws in as a hologram in its colour (its org's, or the page's amber), a scan
// turns it solid nose to tail, then it idles, turning slowly; dragging the table turns it. Picking another runs the
// scan back and fades it as the next one draws in. Each part on the card opens where it's sold in game (shops.json,
// from UEX). `#loadout-<id>` opens a ship and scrolls here (the meta report and Cross Section link that way).

const COLORS = { 'cross-section': '#ff6a4d', blightveil: '#b9dfd9' };
const PLAIN = '#e0953d';
const ORG_NAMES = { 'cross-section': 'Cross Section', blightveil: 'BlightVeil' };
const colorOf = (l) => COLORS[l.org] ?? PLAIN;

const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => x * x * (3 - 2 * x);
// Seconds: drawing in, then the scan to solid; the old ship's un-scan and fade; how long the new one waits.
const DRAW = 0.9;
const SCAN = [0.55, 1.2];
const OUT = 0.5;
const GAP = 0.18;

function useReduced() {
  const [reduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  return reduced;
}

const fmt = (n) => (n == null ? '—' : n.toLocaleString('en-GB'));

// How to craft a part the fit wants crafted: the quality to aim for, where its blueprint comes from (if known) and
// where to craft it (CRAFTING in data.js).
function Craft({ part, craft }) {
  const bp = CRAFTING.parts[part];
  return (
    <div className="schangar__craft">
      <b>Craft it{craft.quality ? ` at quality ${craft.quality}+` : ''}.</b>{' '}
      {craft.note ? `${craft.note} ${CRAFTING.howto}` : CRAFTING.howto}
      {bp?.blueprint && (
        <span>
          {' '}
          Blueprint: {bp.blueprint}
          {bp.url && (
            <>
              {' '}
              <a href={bp.url} target="_blank" rel="noopener noreferrer">
                Where it drops ↗
              </a>
            </>
          )}
        </span>
      )}
      <small className="schangar__craftsrc">
        Crafting from{' '}
        {CRAFTING.sources.map((src, i) => (
          <span key={src.url}>
            {i > 0 && ' and '}
            <a href={src.url} target="_blank" rel="noopener noreferrer">
              {src.name}
            </a>
          </span>
        ))}
        .
      </small>
    </div>
  );
}

// Where a part is sold: the shops grouped by system, cheapest first in each.
function Shops({ part, craft, inMeta }) {
  const info = SHOPS.parts[part];
  const crafted = craft && <Craft part={part} craft={craft} />;
  if (!info?.shops.length) {
    return (
      <div className="schangar__shops">
        {crafted}
        <p className="schangar__shopsnone">
          {craft
            ? 'Not sold in any shop UEX has on record.'
            : inMeta
              ? 'Not sold in any shop UEX has on record: it comes from loot, mission rewards or crafting.'
              : 'Not sold in any shop UEX has on record: it comes fitted to the ship, so keep the stock one or swap it out.'}
        </p>
      </div>
    );
  }
  const systems = [];
  for (const s of info.shops) {
    let g = systems.find((x) => x.name === s[0]);
    if (!g) systems.push((g = { name: s[0], rows: [] }));
    g.rows.push(s);
  }
  return (
    <div className="schangar__shops">
      {crafted}
      {info.uex !== part && <p className="schangar__shopsname">Sold as {info.uex}</p>}
      {systems.map((g) => (
        <div key={g.name} className="schangar__sys">
          <h5 className="schangar__sysname">
            {g.name}
            <span>
              {g.rows.length} {g.rows.length === 1 ? 'shop' : 'shops'}
            </span>
          </h5>
          <ul className="schangar__shoplist">
            {g.rows.map(([, body, place, store, price]) => (
              <li key={`${place}${store}`} className="schangar__shop">
                <span className="schangar__place">
                  {place}
                  {body && <small>{body}</small>}
                </span>
                <span className="schangar__store">{store}</span>
                <span className={`schangar__price${price === info.from ? ' is-low' : ''}`}>{fmt(price)}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

// The card's three fits: the crafted PvP meta fit (meta.groups), the same fit bought (each part no shop sells swapped
// for PURCHASED's pick, or the stock part, or dropped), and RSI's stock fit (groups).
const FITS = [
  ['crafted', 'Crafted'],
  ['purchased', 'Non-crafted'],
  ['stock', 'Stock'],
];
const PURCHASED_NOTE =
  'Everything here is sold in shops. Crafted stealth parts give way to the best stealth parts on sale, a grade down; military parts aren’t sold at all, so they give way to civilian grade A shields and industrial grade A power plants and coolers; and the NDB repeaters give way to CF repeaters.';

// A crafted fit's slot as bought: `instead` names the crafted part it stands in for. null: nothing to buy.
function bought(s) {
  const alt = s.buy !== undefined ? s.buy : PURCHASED[s.part];
  if (alt === undefined) return { ...s, craft: undefined };
  if (alt === null) return null;
  if (alt === STOCK)
    return { ...s, part: s.was ?? s.part, instead: s.part, kept: true, craft: undefined, why: undefined };
  return { ...s, part: alt, instead: s.part, craft: undefined, why: undefined };
}
const boughtGroups = (groups) =>
  groups.map((g) => ({ ...g, slots: g.slots.map(bought).filter(Boolean) })).filter((g) => g.slots.length);

// "Stealth A", from UEX, for a component.
const gradeOf = (part) => SHOPS.parts[part]?.grade;

// `start` is the fit it opens on (the hidden sizers in the bay show each one).
function Card({ loadout, start }) {
  const ship = shipByName(loadout.ship);
  const [open, setOpen] = useState(null);
  const meta = loadout.meta;
  const [fit, setFit] = useState(start ?? (meta ? 'crafted' : 'stock'));
  const inMeta = fit !== 'stock';
  const groups = fit === 'crafted' ? meta.groups : fit === 'purchased' ? boughtGroups(meta.groups) : loadout.groups;
  const stats = [
    ['SCM', ship && `${fmt(ship.scm)} m/s`],
    ['Boost', ship && `${fmt(ship.ab)} m/s`],
    ['Mass', ship && `${fmt(Math.round(ship.mass / 1000))} t`],
    ['Length', ship && `${fmt(ship.length)} m`],
  ];
  let row = 0;
  return (
    <article className="schangar__card" style={{ '--c': colorOf(loadout) }}>
      <header className="schangar__cardhead">
        <span className="eyebrow schangar__maker">
          {ship?.maker} · {ship?.focus}
        </span>
        <h3 className="schangar__ship">{loadout.ship}</h3>
        <p className="schangar__tagline">{loadout.tagline}</p>
        <p className="schangar__blurb">{loadout.text}</p>
      </header>
      <dl className="schangar__stats">
        {stats.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {meta && (
        <div className="schangar__fit">
          <div className="schangar__fitswitch" role="group" aria-label="Fit">
            {FITS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={fit === id ? 'is-on' : ''}
                aria-pressed={fit === id}
                onClick={() => setFit(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="schangar__fitpatch">Alpha {meta.patch}</span>
        </div>
      )}
      {fit === 'crafted' && meta.note && <p className="schangar__fitnote">{meta.note}</p>}
      {fit === 'purchased' && <p className="schangar__fitnote">{PURCHASED_NOTE}</p>}
      <p className="schangar__hint">
        Tap a part for {fit === 'crafted' ? 'how to craft it or where to buy it' : 'where to buy it'}.
      </p>
      {groups.map((g) => (
        <div key={g.name} className="schangar__group">
          <h4 className="schangar__groupname">{g.name}</h4>
          <ul className="schangar__slots">
            {g.slots.map((s) => {
              const part = inMeta ? s.part : s.stock;
              const craft = fit === 'crafted' && s.craft;
              const grade = gradeOf(part);
              const key = `${fit}${g.name}${s.mount}${part}`;
              const on = open === key;
              const info = SHOPS.parts[part];
              const from = info?.from;
              // The mount, then what this part replaces or stands in for.
              let detail = '';
              if (fit === 'crafted') detail = s.was && s.was !== s.part ? ` · was ${s.was}` : s.was ? ' · stock' : '';
              if (fit === 'purchased' && s.instead) {
                const ig = gradeOf(s.instead);
                detail = s.kept
                  ? ` · the stock part, in place of ${s.instead}`
                  : ` · in place of ${s.instead}${ig ? ` (${ig}, crafted)` : ''}`;
              }
              // Bought: the cheapest shop, and how many more sell it.
              const cheapest = fit === 'purchased' && info?.shops.find((x) => x[4] === from);
              return (
                <li key={key} className={`schangar__slot${on ? ' is-open' : ''}`} style={{ '--row': row++ }}>
                  <button
                    type="button"
                    className="schangar__slotbtn"
                    aria-expanded={on}
                    onClick={() => setOpen(on ? null : key)}
                  >
                    <span className="schangar__size">S{s.size}</span>
                    <span className="schangar__part">
                      <span
                        className={inMeta && (s.instead || (s.was && s.was !== s.part)) ? 'schangar__pick' : undefined}
                      >
                        {part}
                        {grade && <em className="schangar__grade">{grade}</em>}
                        {craft && <em className="schangar__crafted">Crafted</em>}
                      </span>
                      <small className="schangar__mount">
                        {s.mount}
                        {detail}
                      </small>
                      {fit === 'crafted' && s.why && <small className="schangar__why">{s.why}</small>}
                      {cheapest && (
                        <small className="schangar__buyat">
                          Buy at {cheapest[2]} ({cheapest[3]})
                          {info.shops.length > 1 ? ` and ${info.shops.length - 1} more` : ''}
                        </small>
                      )}
                    </span>
                    <span className="schangar__from">
                      {from != null ? (
                        <>
                          <small>from</small>
                          {fmt(from)}
                        </>
                      ) : (
                        <small>{craft ? 'Craft' : inMeta && s.was !== s.part ? 'Not sold' : 'Stock only'}</small>
                      )}
                    </span>
                    <span className="schangar__qty">×{s.qty}</span>
                  </button>
                  {on && <Shops part={part} craft={craft} inMeta={inMeta} />}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <footer className="schangar__cardfoot">
        <p className="schangar__credit">
          {inMeta && (
            <>
              Fit from{' '}
              {meta.sources.map((src, i) => (
                <span key={src.name}>
                  {i > 0 && (i === meta.sources.length - 1 ? ' and ' : ', ')}
                  {src.url ? (
                    <a href={src.url} target="_blank" rel="noopener noreferrer">
                      {src.name}
                    </a>
                  ) : (
                    src.name
                  )}
                </span>
              ))}
              .{' '}
            </>
          )}
          Prices (aUEC), classes and grades from{' '}
          <a href={SHOPS.url} target="_blank" rel="noopener noreferrer">
            {SHOPS.source}
          </a>
          ’s community reports, {SHOPS.updated}. Stock parts from{' '}
          <a href={ship?.url} target="_blank" rel="noopener noreferrer">
            RSI’s spec sheet
          </a>
          .
        </p>
        {loadout.org && (
          <a href={`#${loadout.org}`} className="schangar__org">
            Flown by {ORG_NAMES[loadout.org]} <span aria-hidden="true">→</span>
          </a>
        )}
      </footer>
    </article>
  );
}

// The readout under the table: how the ship flies (RSI's ship matrix) next to the other loadouts. Turn rates are the
// card's missing numbers; each bar runs against the best of the loadouts, with a faint tick for each of the others,
// and the rank beside it. Under it, the hull's size and where the meta report files the ship.
const FLIGHT = [
  { key: 'scm', label: 'SCM', unit: 'm/s' },
  { key: 'ab', label: 'Boost', unit: 'm/s' },
  { key: 'pitch', label: 'Pitch', unit: '°/s' },
  { key: 'yaw', label: 'Yaw', unit: '°/s' },
  { key: 'roll', label: 'Roll', unit: '°/s' },
];
const ordinal = (n) => {
  const t = n % 100 >= 11 && n % 100 <= 13 ? 0 : n % 10;
  return `${n}${t === 1 ? 'st' : t === 2 ? 'nd' : t === 3 ? 'rd' : 'th'}`;
};

function Readout({ loadout, loadouts, meta }) {
  const ship = shipByName(loadout.ship);
  if (!ship) return null;
  const board = loadouts.map((l) => ({ name: l.ship, ship: shipByName(l.ship) })).filter((b) => b.ship);
  const roles = meta.sections.flatMap((sec) =>
    sec.groups.filter((g) => g.ships.some((s) => entryOf(s).name === loadout.ship)).map((g) => `${g.name} · ${sec.name}`)
  );
  return (
    <div className="schangar__readout">
      <div className="schangar__readhead">
        <span className="eyebrow schangar__readtitle">Flight</span>
        <span className="schangar__readnote">Against the {board.length} loadouts</span>
      </div>
      <ul className="schangar__meters">
        {FLIGHT.map((f) => {
          const v = ship[f.key];
          const max = Math.max(...board.map((b) => b.ship[f.key] || 0));
          if (v == null || !max) return null;
          const above = board.filter((b) => b.ship[f.key] > v).length;
          const tied = board.filter((b) => b.ship[f.key] === v).length > 1;
          const rank = `${tied ? '=' : ''}${ordinal(above + 1)}`;
          const best = board.find((b) => b.ship[f.key] === max).name;
          return (
            <li
              key={f.key}
              className={`schangar__meter${above === 0 ? ' is-best' : ''}`}
              title={`${f.label}: ${fmt(v)} ${f.unit}, ${rank} of ${board.length}${above ? ` (best: ${best}, ${fmt(max)} ${f.unit})` : ''}`}
            >
              <span className="schangar__meterlabel">{f.label}</span>
              <span className="schangar__track" aria-hidden="true">
                <span className="schangar__fill" style={{ width: `${(100 * v) / max}%` }} />
                {board.map((b) => (
                  <i key={b.name} style={{ left: `${(100 * b.ship[f.key]) / max}%` }} />
                ))}
              </span>
              <span className="schangar__metervalue">
                {fmt(v)}
                <small>{f.unit}</small>
              </span>
              <span className="schangar__rank">
                {rank}
                <span className="sr-only"> of {board.length}</span>
              </span>
            </li>
          );
        })}
      </ul>
      <dl className="schangar__hull">
        <div>
          <dt>Size</dt>
          <dd>
            {fmt(ship.length)} × {fmt(ship.beam)} × {fmt(ship.height)} m<small>L × W × H</small>
          </dd>
        </div>
        {roles.length > 0 && (
          <div>
            <dt>Meta report</dt>
            <dd>
              {roles.map((r) => (
                <span key={r}>{r}</span>
              ))}
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}

export default function Hangar({ loadouts, meta }) {
  const reduced = useReduced();
  const root = useRef(null);
  const bay = useRef(null);
  const view = useRef(null);
  const [current, setCurrent] = useState(0);
  const [live, setLive] = useState(false);
  const [loading, setLoading] = useState(true);
  const want = useRef(0);
  const n = loadouts.length;
  const loadout = loadouts[current];

  // The strip: the loadouts under the meta report's groups, in report order; a ship in two groups (the Mantis is a
  // dogfighting specialist and a piracy interdictor) sits in the first, and one the report doesn't list goes last.
  const groups = useMemo(() => {
    const all = [
      ...meta.sections.flatMap((sec) =>
        sec.groups.map((g) => ({ id: `${sec.id}-${g.id}`, name: g.name, ships: g.ships.map((s) => entryOf(s).name) }))
      ),
      { id: 'other', name: 'Other', ships: [] },
    ];
    const groupOf = (l) => all.find((g) => g.ships.includes(l.ship))?.id ?? 'other';
    return all
      .map((g) => ({ ...g, items: loadouts.map((l, i) => ({ l, i })).filter(({ l }) => groupOf(l) === g.id) }))
      .filter((g) => g.items.length);
  }, [loadouts, meta]);

  // Picking keeps the address in step (without a history entry), so a ship can be linked.
  const pick = (i) => {
    want.current = i;
    setCurrent(i);
    history.replaceState(null, '', `#loadout-${loadouts[i].id}`);
  };

  // `#loadout-<id>` (on arrival, or a link on the page) opens that ship and brings the section up. Links are caught
  // on click too: picking a ship already put its hash in the address, and following the same hash fires nothing.
  useEffect(() => {
    const open = (hash) => {
      const id = /^#loadout-(.+)$/.exec(hash)?.[1];
      const i = loadouts.findIndex((l) => l.id === id);
      if (i < 0) return false;
      want.current = i;
      setCurrent(i);
      root.current.scrollIntoView();
      return true;
    };
    const onHash = () => open(location.hash);
    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="#loadout-"]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (open(a.hash)) {
        e.preventDefault();
        history.replaceState(null, '', a.hash);
      }
    };
    onHash();
    addEventListener('hashchange', onHash);
    document.addEventListener('click', onClick);
    return () => {
      removeEventListener('hashchange', onHash);
      document.removeEventListener('click', onClick);
    };
  }, [loadouts]);

  useEffect(() => {
    const box = view.current;
    const stage = box.querySelector('.schangar__stage');
    let cancelled = false;
    let three = null;
    let frame = 0;
    let inView = false;
    const ready = new Set();
    const t0 = performance.now();
    const now = () => (performance.now() - t0) / 1000;
    // The ship on the table (`on`, entered at `since`, once it's loaded and the section is in view) and the one
    // leaving it (`off`, from `offAt`, with how solid it was).
    let on = -1;
    let since = 0;
    let off = -1;
    let offAt = 0;
    let offSolid = 1;
    // Dragging turns the ship (yaw) and tips it (pitch); it keeps the turn when let go.
    const drag = { yaw: 0, pitch: 0, x: 0, y: 0, id: null };

    const enter = (i, t) => {
      if (on >= 0 && on !== i) {
        off = on;
        offAt = t;
        offSolid = reduced ? 1 : ease(clamp((t - since - SCAN[0]) / SCAN[1]));
      }
      on = i;
      since = t + (off >= 0 && !reduced ? GAP : 0);
      setLoading(false);
    };

    const poseOf = (i, t) => {
      const sway = reduced ? 0 : Math.sin(t * 0.32) * 0.28;
      const base = { yaw: -0.65 + sway + drag.yaw, pitch: 0.3 + drag.pitch, roll: 0, x: 0, y: 0.02, scale: 1 };
      if (i === on) {
        const e = t - since;
        if (reduced) return { ...base, draw: 1, solid: 1, fade: 1 };
        const spin = 1 - ease(clamp(e / 1.8));
        return {
          ...base,
          draw: ease(clamp(e / DRAW)),
          solid: ease(clamp((e - SCAN[0]) / SCAN[1])),
          fade: 1,
          yaw: base.yaw - 0.9 * spin,
          roll: -0.22 * spin,
          scale: 1 - 0.06 * spin,
        };
      }
      if (i === off) {
        const x = reduced ? 1 : clamp((t - offAt) / OUT);
        return {
          ...base,
          draw: 1,
          solid: offSolid * (1 - ease(clamp(x * 1.6))),
          fade: 1 - ease(x),
          x: 0.05 * ease(x),
          scale: 1 - 0.08 * ease(x),
        };
      }
      return { draw: 0, fade: 0 };
    };

    const loop = () => {
      frame = 0;
      if (!three) return;
      const t = now();
      const w = want.current;
      // Ask for the wanted ship; it takes the table once it's in and the section has been seen.
      if (w !== on && inView) {
        three.load(w);
        if (ready.has(w)) enter(w, t);
        else setLoading(true);
      }
      if (off >= 0 && t - offAt > OUT) off = -1;
      for (let i = 0; i < n; i++) three.set(i, poseOf(i, t));
      if (inView) frame = requestAnimationFrame(loop);
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(loop);
    };

    // Mount once the section is near; start the show once it's actually on screen.
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || three) return;
        near.disconnect();
        import('./ship3d.js')
          .then(({ mount }) => {
            if (cancelled) return;
            three = mount(
              stage,
              loadouts.map((l) => ({ model: l.model, nose: l.nose, color: colorOf(l) })),
              (i) => {
                ready.add(i);
                setLive(true);
                kick();
              }
            );
            three.load(want.current);
            kick();
          })
          .catch(() => {});
      },
      { rootMargin: '60% 0px' }
    );
    near.observe(box);
    const seen = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting;
        if (inView) kick();
      },
      { threshold: 0.3 }
    );
    seen.observe(box);
    // Kicks the loop when the pick changes (the loop stops itself off screen).
    const onPick = () => kick();
    box.addEventListener('pick', onPick);

    const down = (e) => {
      if (e.button !== 0 || e.target.closest('button')) return;
      drag.id = e.pointerId;
      drag.x = e.clientX;
      drag.y = e.clientY;
      box.setPointerCapture(e.pointerId);
      box.classList.add('is-dragging');
    };
    const move = (e) => {
      if (e.pointerId !== drag.id) return;
      drag.yaw += (e.clientX - drag.x) * 0.008;
      drag.pitch = Math.max(-0.45, Math.min(0.45, drag.pitch + (e.clientY - drag.y) * 0.004));
      drag.x = e.clientX;
      drag.y = e.clientY;
      kick();
    };
    const up = (e) => {
      if (e.pointerId !== drag.id) return;
      drag.id = null;
      box.classList.remove('is-dragging');
    };
    box.addEventListener('pointerdown', down);
    box.addEventListener('pointermove', move);
    box.addEventListener('pointerup', up);
    box.addEventListener('pointercancel', up);

    return () => {
      cancelled = true;
      near.disconnect();
      seen.disconnect();
      cancelAnimationFrame(frame);
      box.removeEventListener('pick', onPick);
      box.removeEventListener('pointerdown', down);
      box.removeEventListener('pointermove', move);
      box.removeEventListener('pointerup', up);
      box.removeEventListener('pointercancel', up);
      three?.dispose();
    };
  }, [loadouts, n, reduced]);

  // The view fills the table's box down to the readout as the bay stands with no part open (the sizers' height), and
  // keeps that height when an open part's shops stretch the card, sticking instead.
  useEffect(() => {
    const el = bay.current;
    const sizers = el.querySelector('.schangar__sizers');
    const box = el.querySelector('.schangar__viewbox');
    const readout = el.querySelector('.schangar__readout');
    const set = () => {
      if (!sizers.offsetHeight) return el.style.removeProperty('--hold');
      const cs = getComputedStyle(box);
      const edges = parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
      el.style.setProperty('--hold', `${sizers.offsetHeight - edges - (readout?.offsetHeight ?? 0)}px`);
    };
    const sized = new ResizeObserver(set);
    sized.observe(sizers);
    if (readout) sized.observe(readout);
    return () => sized.disconnect();
  }, []);

  // Wake the table's loop when the pick changes, and bring its button into the strip when the strip scrolls
  // sideways (phones).
  useEffect(() => {
    view.current?.dispatchEvent(new Event('pick'));
    const strip = root.current.querySelector('.schangar__picker');
    const btn = strip.querySelector('.schangar__pickbtn.is-on');
    if (!btn || strip.scrollWidth <= strip.clientWidth) return;
    const s = strip.getBoundingClientRect();
    const b = btn.getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(strip).paddingLeft) || 0;
    if (b.left < s.left + pad || b.right > s.right - pad) {
      strip.scrollBy({ left: b.left - s.left - pad, behavior: reduced ? 'auto' : 'smooth' });
    }
  }, [current, reduced]);

  return (
    <section ref={root} id="loadouts" className="schangar">
      <div className="schangar__inner">
        <header className="schangar__head">
          <span className="eyebrow schangar__eyebrow">PvP fits</span>
          <h2 className="schangar__title">Ship Loadouts</h2>
          <p className="schangar__text">
            {n} combat ships with PvP meta fits for Alpha 4.10, crafted parts marked, and RSI’s stock fits a tap away.
            Pick one, drag it round, and open any part for where to buy or craft it.
          </p>
        </header>

        <nav className="schangar__picker" aria-label="Ships">
          {groups.map((g) => (
            <div key={g.id} className="schangar__role">
              <span className="schangar__rolename">{g.name}</span>
              <div className="schangar__ships">
                {g.items.map(({ l, i }) => {
                  const thumb = thumbOf(shipByName(l.ship));
                  return (
                    <button
                      key={l.id}
                      type="button"
                      className={`schangar__pickbtn${i === current ? ' is-on' : ''}`}
                      style={{ '--c': colorOf(l) }}
                      aria-pressed={i === current}
                      onClick={() => pick(i)}
                    >
                      {thumb && <img src={thumb} alt="" loading="lazy" width="96" height="54" />}
                      <span>{l.ship}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div ref={bay} className="schangar__bay" style={{ '--c': colorOf(loadout) }}>
          {/* The table's box runs the card's full height, so the two line up: the view fills it down to the flight
              readout and sticks while the card is read, when the card runs longer than the screen. */}
          <div className="schangar__viewbox">
            <div className="schangar__holo">
              <div ref={view} className={`schangar__view${live ? ' is-live' : ''}`}>
                <div className="schangar__grid" aria-hidden="true" />
                <div className="schangar__table" aria-hidden="true" />
                <p key={loadout.id} className="schangar__name" style={{ '--len': loadout.ship.length }} aria-hidden="true">
                  {loadout.ship}
                </p>
                <div className="schangar__stage" aria-hidden="true" />
                <span className={`schangar__loading${loading ? ' is-on' : ''}`} aria-hidden="true">
                  Loading hologram
                </span>
                <span className="schangar__drag" aria-hidden="true">
                  Drag to turn
                </span>
                <div className="schangar__steps">
                  <button
                    type="button"
                    className="schangar__arrow"
                    aria-label="Previous ship"
                    onClick={() => pick((current + n - 1) % n)}
                  >
                    ‹
                  </button>
                  <span className="schangar__count">
                    {String(current + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    className="schangar__arrow"
                    aria-label="Next ship"
                    onClick={() => pick((current + 1) % n)}
                  >
                    ›
                  </button>
                </div>
              </div>
            </div>
            <Readout loadout={loadout} loadouts={loadouts} meta={meta} />
          </div>
          {/* Every ship's card in each of its fits, hidden in the same cell: the tallest sets the bay's height, so the
              boxes keep their size whichever ship or fit is showing (an open part's shops can still stretch it). */}
          <div className="schangar__cards">
            <div className="schangar__sizers" aria-hidden="true" inert>
              {loadouts.flatMap((l) =>
                (l.meta ? FITS.map(([id]) => id) : ['stock']).map((f) => <Card key={`${l.id}-${f}`} loadout={l} start={f} />)
              )}
            </div>
            <Card key={loadout.id} loadout={loadout} />
          </div>
        </div>
      </div>
    </section>
  );
}
