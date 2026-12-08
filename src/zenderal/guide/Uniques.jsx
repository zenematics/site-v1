import { useEffect, useRef, useState } from 'react';
import { UNIQUES, UNIQUE_PAIR } from './data.js';

const UP = import.meta.env.BASE_URL + 'uploads/';
const MAP = `${UP}guide/vyn-map.webp`;
const ZOOM = 2.4;

const fromHash = () => {
  const id = decodeURIComponent(location.hash.slice(1));
  return UNIQUES.some((u) => u.id === id) ? id : UNIQUES[0].id;
};

// The stand: one three.js view (uniques3d.js, loaded on first use) showing the picked weapon.
function Stand({ weapon, step }) {
  const box = useRef(null);
  const stand = useRef(null);
  const [ready, setReady] = useState(false);
  const [state, setState] = useState('loading');

  useEffect(() => {
    let gone = false;
    import('./uniques3d.js')
      .then(({ mount }) => {
        if (gone) return;
        stand.current = mount(box.current);
        setReady(true);
      })
      .catch(() => setState('failed'));
    return () => {
      gone = true;
      stand.current?.dispose();
      stand.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    let gone = false;
    setState('loading');
    stand.current
      .show(UP + weapon.model, { flip: weapon.flip, tilt: weapon.tilt, flames: weapon.flames })
      .then(() => !gone && setState('shown'))
      .catch(() => !gone && setState('failed'));
    return () => {
      gone = true;
    };
  }, [weapon, ready]);

  return (
    <div className={`uq__view${state === 'shown' ? ' is-shown' : ''}`} ref={box}>
      {state !== 'shown' && <span className="uq__wait">{state === 'failed' ? 'The 3D view could not load.' : 'Loading…'}</span>}
      <span className="uq__hint" aria-hidden="true">
        Drag to turn
      </span>
      <button type="button" className="uq__step uq__step--prev" aria-label="Previous weapon" onClick={() => step(-1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
      </button>
      <button type="button" className="uq__step uq__step--next" aria-label="Next weapon" onClick={() => step(1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
      </button>
    </div>
  );
}

// Where it is: the place, how to get it, and Vyn's map zoomed in on the way in (or the whole map).
function Spot({ weapon }) {
  const [whole, setWhole] = useState(false);
  const pt = weapon.pt;
  const k = whole ? 1 : ZOOM;
  const off = pt ? pt.map((p) => Math.min(Math.max(p * k - 0.5, 0), k - 1)) : [0, 0];
  return (
    <div className="uq__spot">
      {weapon.where && <strong className="uq__where">{weapon.where}</strong>}
      <p>{weapon.how}</p>
      {pt && (
        <>
          <div
            className="uq__map"
            role="img"
            aria-label={`Map of Vyn marking ${weapon.where}`}
            style={{
              backgroundImage: `url(${MAP})`,
              backgroundSize: `${k * 100}%`,
              backgroundPosition: k > 1 ? `${(off[0] / (k - 1)) * 100}% ${(off[1] / (k - 1)) * 100}%` : 'center',
            }}
          >
            <i style={{ left: `${(pt[0] * k - off[0]) * 100}%`, top: `${(pt[1] * k - off[1]) * 100}%` }} />
          </div>
          <div className="uq__maprow">
            <span>{weapon.mark || (weapon.how.startsWith('Outdoors') ? 'Marked where it lies.' : 'Marked at the way in.')}</span>
            <button type="button" className="uq__mapzoom" onClick={() => setWhole(!whole)}>
              {whole ? 'Zoom in' : 'Whole map'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function Info({ weapon }) {
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [weapon]);
  const pair = weapon.pair && UNIQUES.find((u) => u.id === weapon.pair);
  return (
    <div className="g-card uq__info">
      <div className="g-card__head">
        <h3 className="g-card__title">{weapon.name}</h3>
        <span className="g-card__meta">
          {weapon.type}
          {weapon.material && ` · ${weapon.material}`}
        </span>
      </div>
      <dl className="uq__stats">
        {Object.entries(weapon.stats).map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <ul className="uq__lines">
        {weapon.lines.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
      {pair && (
        <p className="uq__pair">
          <span className="g-label">Paired with {pair.name}</span> {UNIQUE_PAIR}
        </p>
      )}
      {weapon.video && (
        <video className="uq__video" controls muted playsInline preload="none" poster={`${UP}guide/uniques/${weapon.video}.webp`}>
          <source src={`${UP}guide/uniques/${weapon.video}.webm`} type="video/webm" />
          <source src={`${UP}guide/uniques/${weapon.video}.mp4`} type="video/mp4" />
        </video>
      )}
      <div className="uq__find">
        <button type="button" className="g-reveal" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Hide the location' : weapon.where ? 'Show where to find it' : 'Show how to get it'}
        </button>
        {open && <Spot weapon={weapon} />}
      </div>
      <p className="uq__credits">Model: {weapon.credits}</p>
    </div>
  );
}

export default function Uniques() {
  const [id, setId] = useState(fromHash);
  const weapon = UNIQUES.find((u) => u.id === id);

  useEffect(() => {
    const on = () => setId(fromHash());
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  const pick = (next) => {
    setId(next);
    history.replaceState(null, '', `#${next}`);
  };
  const tabs = useRef([]);
  const at = UNIQUES.findIndex((u) => u.id === id);
  const step = (d, focus = false) => {
    const i = (at + d + UNIQUES.length) % UNIQUES.length;
    pick(UNIQUES[i].id);
    if (focus) tabs.current[i]?.focus();
  };
  // Arrow keys move along the tabs (and Home / End jump to the ends), as a tab list should.
  const onKey = (e) => {
    const moves = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    if (e.key in moves) step(moves[e.key], true);
    else if (e.key === 'Home') step(-at, true);
    else if (e.key === 'End') step(UNIQUES.length - 1 - at, true);
    else return;
    e.preventDefault();
  };

  return (
    <div className="g-stack">
      <div className="md">
        <p>
          Zenderal adds unique weapons of its own, each with an effect you won't find on anything else. Pick one to turn
          it over in 3D; drag to look at it from any side. Where each one lies is hidden until you ask, with the spot
          marked on the map of Vyn (places inside a building or dungeon are marked at the way in).
        </p>
      </div>

      <div className="uq">
        <div className="uq__picker" role="tablist" aria-label="Unique weapons" onKeyDown={onKey}>
          {UNIQUES.map((u, i) => (
            <button
              key={u.id}
              ref={(el) => (tabs.current[i] = el)}
              tabIndex={u.id === id ? 0 : -1}
              type="button"
              role="tab"
              aria-selected={u.id === id}
              className={`uq__pick${u.id === id ? ' is-on' : ''}`}
              onClick={() => pick(u.id)}
            >
              <span className="uq__pickname">{u.name}</span>
              <span className="uq__picktype">{u.type}</span>
            </button>
          ))}
        </div>
        <div className="uq__stage">
          <Stand weapon={weapon} step={step} />
          <Info weapon={weapon} />
        </div>
      </div>
    </div>
  );
}
