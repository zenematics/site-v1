import { useState } from 'react';
import { entryOf } from './data.js';
import { shipByName, thumbOf } from './ships.js';

// The ship meta report (META in data.js): Zen's picks grouped by the job they do, not ranked. A tab per section
// (dogfighting, piracy, fleet), a row per group of ships, and the picked ship's numbers against the rest of its
// section, with any note on what it's for and a link to its loadout when the hangar has one.

const STATS = [
  { key: 'scm', label: 'SCM speed', unit: 'm/s' },
  { key: 'ab', label: 'Boost', unit: 'm/s' },
  { key: 'pitch', label: 'Pitch', unit: '°/s' },
  { key: 'yaw', label: 'Yaw', unit: '°/s' },
  { key: 'roll', label: 'Roll', unit: '°/s' },
  { key: 'mass', label: 'Mass', unit: 't', scale: 1 / 1000 },
];
// The hangar opens a ship from its hash (Hangar.jsx).
const loadoutUrl = (l) => `#loadout-${l.id}`;

const fmtDate = (iso) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

// A section's ships as { name, note, group }, in order.
const entriesOf = (section) =>
  section.groups.flatMap((g) => g.ships.map((s) => ({ ...entryOf(s), group: g })));

export default function Meta({ meta, loadouts }) {
  const [sectionId, setSectionId] = useState(meta.sections[0].id);
  const section = meta.sections.find((s) => s.id === sectionId);
  const entries = entriesOf(section);
  const [picked, setPicked] = useState(() => entriesOf(meta.sections[0])[0].name);
  const total = new Set(meta.sections.flatMap((s) => entriesOf(s).map((e) => e.name))).size;

  const pickSection = (s) => {
    setSectionId(s.id);
    setPicked(entriesOf(s)[0].name);
  };

  // Everything in this section, for the stat bars' scale.
  const board = entries.map((e) => shipByName(e.name)).filter(Boolean);
  const entry = entries.find((e) => e.name === picked) ?? entries[0];
  const ship = shipByName(entry.name);
  const note = meta.notes[entry.name] || {};
  const loadout = loadouts.find((l) => l.ship === entry.name);

  return (
    <section id="meta" className="scmeta">
      <div className="scmeta__inner">
        <header className="scmeta__head">
          <div className="eyebrow-row">
            <span className="eyebrow scmeta__eyebrow">Ship meta report</span>
          </div>
          <h2 className="scmeta__title">
            The meta <span className="scmeta__patch">{meta.patch}</span>
          </h2>
          <p className="scmeta__summary">{meta.summary}</p>
          <dl className="scmeta__facts">
            <div>
              <dt>Patch</dt>
              <dd>{meta.patch}</dd>
            </div>
            <div>
              <dt>Updated</dt>
              <dd>{fmtDate(meta.updated)}</dd>
            </div>
            <div>
              <dt>Ships</dt>
              <dd>{total}</dd>
            </div>
          </dl>
        </header>

        <div className="scmeta__roles" role="tablist" aria-label="Section">
          {meta.sections.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={s.id === sectionId}
              className={`scmeta__role${s.id === sectionId ? ' is-on' : ''}`}
              onClick={() => pickSection(s)}
            >
              {s.name}
              <span className="scmeta__count">{entriesOf(s).length}</span>
            </button>
          ))}
        </div>

        <div className="scmeta__board">
          <div className="scmeta__groups" role="tabpanel" aria-label={section.name}>
            <p className="scmeta__blurb">{section.blurb}</p>
            {section.groups.map((g) => (
              <div key={g.id} className="scmeta__group">
                <div className="scmeta__grouplabel">
                  <b>{g.name}</b>
                  <small>{g.blurb}</small>
                </div>
                <ul className="scmeta__ships">
                  {g.ships.map((raw) => {
                    const e = entryOf(raw);
                    const s = shipByName(e.name);
                    return (
                      <li key={e.name}>
                        <button
                          type="button"
                          className={`scmeta__ship${e.name === entry.name ? ' is-on' : ''}`}
                          onClick={() => setPicked(e.name)}
                          aria-pressed={e.name === entry.name}
                        >
                          {thumbOf(s) ? (
                            <img src={thumbOf(s)} alt="" className="scmeta__thumb" loading="lazy" />
                          ) : (
                            <span className="scmeta__thumb" />
                          )}
                          <span className="scmeta__shipname">{e.name}</span>
                          <span className="scmeta__maker">{e.note ?? s?.makerCode}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          <aside className="scmeta__detail" aria-live="polite">
            {ship ? (
              <>
                <div className="scmeta__hero">
                  {thumbOf(ship) && <img key={ship.id} src={thumbOf(ship)} alt="" className="scmeta__heroimg" />}
                  <span className="scmeta__chip">{entry.group.name}</span>
                </div>
                <span className="eyebrow scmeta__detailmaker">
                  {ship.maker} · {ship.focus}
                </span>
                <h3 className="scmeta__detailname">{ship.name}</h3>
                {entry.note && <p className="scmeta__use">{entry.note}.</p>}
                <ul className="scmeta__bars">
                  {STATS.map((st) => {
                    const v = ship[st.key];
                    const max = Math.max(...board.map((b) => b[st.key] || 0));
                    const best = v != null && v === max && st.key !== 'mass';
                    return (
                      <li key={st.key} className={`scmeta__bar${best ? ' is-best' : ''}`}>
                        <span className="scmeta__barlabel">{st.label}</span>
                        <span className="scmeta__track">
                          <span className="scmeta__fill" style={{ width: `${v && max ? (100 * v) / max : 0}%` }} />
                        </span>
                        <span className="scmeta__barvalue">
                          {v == null ? '—' : Math.round(v * (st.scale || 1)).toLocaleString('en-GB')}
                          <small>{st.unit}</small>
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <p className="scmeta__barnote">Bars against the best in {section.name.toLowerCase()} · RSI ship matrix</p>
                {note.why && (
                  <p className="scmeta__note">
                    <b>Why</b>
                    {note.why}
                  </p>
                )}
                {note.counters && (
                  <p className="scmeta__note">
                    <b>Counters</b>
                    {note.counters}
                  </p>
                )}
                <div className="scmeta__links">
                  {loadout && (
                    <a href={loadoutUrl(loadout)} className="scmeta__link scmeta__link--solid">
                      See the loadout
                    </a>
                  )}
                  <a href={ship.url} target="_blank" rel="noopener noreferrer" className="scmeta__link">
                    RSI spec sheet ↗
                  </a>
                </div>
              </>
            ) : (
              <p className="scmeta__note">Pick a ship.</p>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
