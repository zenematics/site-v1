import { useEffect, useRef, useState } from 'react';
import NavMap from './NavMap.jsx';
import { entryOf } from './data.js';

// The piracy report (PIRACY in data.js, the systems in systems.js): a nav map of Stanton, Pyro and Nyx with the hot
// spots where pirates hunt, and a briefing beside it. The map opens on the jump network; a system tab (or a system on
// the map) drops into that system, and a hot spot (on the map or in the list) flies the map to it and opens its
// briefing: what's there, the prize, the play step by step, the crew from the meta report's piracy section, and the
// risk. `#piracy-<id>` opens a hot spot from a link.

const fmtDate = (iso) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

// A crew line: a meta report piracy group by id (its ships, linked to their loadouts where the hangar has one), or
// { name, ships, note } for one of the spot's own.
function Crew({ crew, meta, loadouts }) {
  const piracy = meta.sections.find((s) => s.id === 'piracy');
  return (
    <ul className="scpir__crew">
      {crew.map((c) => {
        const g = typeof c === 'string' ? piracy.groups.find((x) => x.id === c) : c;
        if (!g) return null;
        return (
          <li key={g.name}>
            <b>{g.name}</b>
            <span>
              {g.ships.map((raw, i) => {
                const e = entryOf(raw);
                const l = loadouts.find((x) => x.ship === e.name);
                return (
                  <span key={e.name}>
                    {i > 0 && ', '}
                    {l ? <a href={`#loadout-${l.id}`}>{e.name}</a> : e.name}
                  </span>
                );
              })}
            </span>
            {g.note && <small>{g.note}</small>}
          </li>
        );
      })}
    </ul>
  );
}

function Law({ law }) {
  return (
    <p className={`scpir__law scpir__law--${law.level}`}>
      <b>{law.short}</b>
      {law.text}
    </p>
  );
}

export default function Piracy({ report, systems, lanes, meta, loadouts }) {
  const [view, setView] = useState('net');
  const [spotId, setSpotId] = useState(null);
  const spots = report.spots;
  const spot = spots.find((s) => s.id === spotId);
  const sys = systems.find((s) => s.id === view);
  const numOf = (s) => spots.filter((x) => x.system === s.system).indexOf(s) + 1;
  // The briefing is the map's height and scrolls inside, so a new one starts from its top.
  const brief = useRef(null);
  useEffect(() => {
    if (brief.current) brief.current.scrollTop = 0;
  }, [view, spotId]);

  const pickSpot = (id) => {
    setSpotId(id);
    if (id) {
      setView(spots.find((s) => s.id === id).system);
      history.replaceState(null, '', `#piracy-${id}`);
    }
  };

  // `#piracy-<id>` (on arrival, or a link on the page) opens that hot spot.
  useEffect(() => {
    const open = () => {
      const id = /^#piracy-(.+)$/.exec(location.hash)?.[1];
      const s = id && spots.find((x) => x.id === id);
      if (!s) return;
      setView(s.system);
      setSpotId(s.id);
      document.getElementById('piracy')?.scrollIntoView();
    };
    open();
    addEventListener('hashchange', open);
    return () => removeEventListener('hashchange', open);
  }, [spots]);

  return (
    <section id="piracy" className="scpir">
      <div className="scpir__inner">
        <header className="scpir__head">
          <span className="eyebrow scpir__eyebrow">Piracy report</span>
          <h2 className="scpir__title">
            Hunting grounds <span className="scpir__patch">{report.patch}</span>
          </h2>
          <p className="scpir__summary">{report.summary}</p>
          <dl className="scpir__facts">
            <div>
              <dt>Systems</dt>
              <dd>{systems.length}</dd>
            </div>
            <div>
              <dt>Hot spots</dt>
              <dd>{spots.length}</dd>
            </div>
            <div>
              <dt>Updated</dt>
              <dd>{fmtDate(report.updated)}</dd>
            </div>
          </dl>
        </header>

        <div className="scpir__tabs" role="tablist" aria-label="Map">
          {[{ id: 'net', name: 'Jump network' }, ...systems].map((s) => {
            const n = s.id === 'net' ? spots.length : spots.filter((x) => x.system === s.id).length;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={view === s.id}
                className={`scpir__tab${view === s.id ? ' is-on' : ''}`}
                onClick={() => {
                  setSpotId(null);
                  setView(s.id);
                }}
              >
                {s.name}
                <span className="scpir__count">{n}</span>
              </button>
            );
          })}
        </div>

        <div className="scpir__board">
          <div className="scpir__map">
            <NavMap
              systems={systems}
              lanes={lanes}
              spots={spots}
              view={view}
              onView={(id) => {
                setSpotId(null);
                setView(id);
              }}
              spotId={spotId}
              onSpot={pickSpot}
            />
          </div>

          <aside className="scpir__brief" aria-live="polite" ref={brief}>
            {spot ? (
              <article className="scpir__spot" key={spot.id}>
                <button type="button" className="scpir__back" onClick={() => setSpotId(null)}>
                  ← {systems.find((s) => s.id === spot.system).name} hot spots
                </button>
                <span className="scpir__kind">
                  <i>{String(numOf(spot)).padStart(2, '0')}</i>
                  {spot.kind}
                </span>
                <h3 className="scpir__spotname">{spot.name}</h3>
                <p className="scpir__where">{spot.where}</p>
                {spot.prize && (
                  <p className="scpir__prize">
                    <b>The prize</b>
                    {spot.prize}
                  </p>
                )}
                <p className="scpir__what">{spot.what}</p>
                {spot.steps && (
                  <>
                    <h4 className="scpir__sub">The play</h4>
                    <ol className="scpir__steps">
                      {spot.steps.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ol>
                  </>
                )}
                {spot.crew && (
                  <>
                    <h4 className="scpir__sub">Bring</h4>
                    <Crew crew={spot.crew} meta={meta} loadouts={loadouts} />
                  </>
                )}
                {spot.risk && (
                  <p className="scpir__risk">
                    <b>Risk</b>
                    {spot.risk}
                  </p>
                )}
                {(spot.from || spot.sources) && (
                  <div className="scpir__from">
                    {spot.from && <b>{spot.from.label}</b>}
                    {spot.sources && (
                      <ul>
                        {spot.sources.map((s) => (
                          <li key={s.href + s.label}>
                            <a href={s.href} target="_blank" rel="noopener noreferrer">
                              {s.label} ↗
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </article>
            ) : sys ? (
              <div className="scpir__sysbrief" key={sys.id}>
                <span className="eyebrow scpir__syseyebrow" style={{ color: sys.star.color }}>
                  {sys.star.kind}
                </span>
                <h3 className="scpir__sysname">{sys.name}</h3>
                <p className="scpir__systext">{sys.brief}</p>
                <Law law={sys.law} />
                <h4 className="scpir__sub">Hot spots</h4>
                <ul className="scpir__list">
                  {spots
                    .filter((s) => s.system === sys.id)
                    .map((s, i) => (
                      <li key={s.id}>
                        <button type="button" className="scpir__item" onClick={() => pickSpot(s.id)}>
                          <i>{String(i + 1).padStart(2, '0')}</i>
                          <span>
                            <small>{s.kind}</small>
                            <b>{s.name}</b>
                          </span>
                        </button>
                      </li>
                    ))}
                </ul>
                {spots.every((s) => s.system !== sys.id) && <p className="scpir__none">No hot spots logged here yet.</p>}
                <h4 className="scpir__sub">Jump points</h4>
                <div className="scpir__jumps">
                  {sys.bodies
                    .filter((b) => b.kind === 'jump' && b.to)
                    .map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        className="scpir__jump"
                        onClick={() => {
                          setSpotId(null);
                          setView(b.to);
                        }}
                      >
                        {systems.find((s) => s.id === b.to)?.name ?? b.name} ›
                      </button>
                    ))}
                </div>
              </div>
            ) : (
              <div className="scpir__netbrief">
                <h3 className="scpir__sysname">{report.network.title}</h3>
                <p className="scpir__systext">{report.network.text}</p>
                <ul className="scpir__systems">
                  {systems.map((s) => {
                    const n = spots.filter((x) => x.system === s.id).length;
                    return (
                      <li key={s.id}>
                        <button
                          type="button"
                          className="scpir__sysbtn"
                          style={{ '--star': s.star.color }}
                          onClick={() => setView(s.id)}
                        >
                          <i aria-hidden="true" />
                          <span>
                            <b>{s.name}</b>
                            <small>{s.law.short}</small>
                          </span>
                          <em>
                            {n} hot spot{n === 1 ? '' : 's'}
                          </em>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <p className="scpir__hint">{report.network.hint}</p>
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
