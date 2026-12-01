import { useMemo, useState } from 'react';
import { shipByName, thumbOf } from './ships.js';

// The ship meta report (META in data.js): a role switch over a tier board, and the picked ship's numbers against the
// rest of the board, why it sits there and what counters it. Movers since the last report and how it's ranked follow.
// With `sample` set the board is the template's placeholder read, and says so.

const STATS = [
  { key: 'scm', label: 'SCM speed', unit: 'm/s' },
  { key: 'ab', label: 'Boost', unit: 'm/s' },
  { key: 'pitch', label: 'Pitch', unit: '°/s' },
  { key: 'yaw', label: 'Yaw', unit: '°/s' },
  { key: 'roll', label: 'Roll', unit: '°/s' },
  { key: 'mass', label: 'Mass', unit: 't', scale: 1 / 1000 },
];
const RANK = { S: 0, A: 1, B: 2, C: 3 };
// The hangar opens a ship from its hash (Hangar.jsx).
const loadoutUrl = (l) => `#loadout-${l.id}`;

function trendOf(change) {
  if (!change) return null;
  if (change.from == null) return { cls: 'new', label: 'New', text: 'New this report' };
  const up = RANK[change.to] < RANK[change.from];
  return { cls: up ? 'up' : 'down', label: up ? '▲' : '▼', text: `${change.from} → ${change.to}` };
}

const fmtDate = (iso) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export default function Meta({ meta, loadouts }) {
  const [roleId, setRoleId] = useState(meta.roles[0].id);
  const role = meta.roles.find((r) => r.id === roleId);
  const firstOf = (r) => meta.tiers.map((t) => r.tiers[t.id]?.[0]).find(Boolean);
  const [picked, setPicked] = useState(() => firstOf(meta.roles[0]));
  const changes = useMemo(() => new Map(meta.changes.map((c) => [c.ship, c])), [meta]);
  const total = meta.roles.reduce((n, r) => n + Object.values(r.tiers).flat().length, 0);

  const pickRole = (r) => {
    setRoleId(r.id);
    setPicked(firstOf(r));
  };

  // Everything on this role's board, for the stat bars' scale.
  const board = Object.values(role.tiers)
    .flat()
    .map(shipByName)
    .filter(Boolean);
  const ship = shipByName(picked);
  const tierOf = (name) => meta.tiers.find((t) => role.tiers[t.id]?.includes(name))?.id;
  const note = meta.notes[picked] || {};
  const loadout = loadouts.find((l) => l.ship === picked);
  const trend = trendOf(changes.get(picked));

  return (
    <section id="meta" className="scmeta">
      <div className="scmeta__inner">
        <header className="scmeta__head">
          <div className="eyebrow-row">
            <span className="eyebrow scmeta__eyebrow">Ship meta report</span>
            {meta.sample && <span className="scmeta__badge">Template · sample tiers</span>}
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
              <dt>Ranked</dt>
              <dd>{total} ships</dd>
            </div>
          </dl>
        </header>

        <div className="scmeta__roles" role="tablist" aria-label="Role">
          {meta.roles.map((r) => (
            <button
              key={r.id}
              type="button"
              role="tab"
              aria-selected={r.id === roleId}
              className={`scmeta__role${r.id === roleId ? ' is-on' : ''}`}
              onClick={() => pickRole(r)}
            >
              {r.name}
              <span className="scmeta__count">{Object.values(r.tiers).flat().length}</span>
            </button>
          ))}
        </div>

        <div className="scmeta__board">
          <div className="scmeta__tiers" role="tabpanel" aria-label={role.name}>
            <p className="scmeta__blurb">{role.blurb}</p>
            {meta.tiers.map((t) => {
              const names = role.tiers[t.id] || [];
              return (
                <div key={t.id} className="scmeta__tier" data-tier={t.id}>
                  <div className="scmeta__tierlabel">
                    <b>{t.id}</b>
                    <small>{t.name}</small>
                  </div>
                  <ul className="scmeta__ships">
                    {names.map((name) => {
                      const s = shipByName(name);
                      const tr = trendOf(changes.get(name));
                      return (
                        <li key={name}>
                          <button
                            type="button"
                            className={`scmeta__ship${name === picked ? ' is-on' : ''}`}
                            onClick={() => setPicked(name)}
                            aria-pressed={name === picked}
                          >
                            {thumbOf(s) ? (
                              <img src={thumbOf(s)} alt="" className="scmeta__thumb" loading="lazy" />
                            ) : (
                              <span className="scmeta__thumb" />
                            )}
                            <span className="scmeta__shipname">{name}</span>
                            <span className="scmeta__maker">{s?.makerCode}</span>
                            {tr && (
                              <span className={`scmeta__trend scmeta__trend--${tr.cls}`} title={tr.text}>
                                {tr.label}
                              </span>
                            )}
                          </button>
                        </li>
                      );
                    })}
                    {!names.length && <li className="scmeta__empty">Nothing here this patch</li>}
                  </ul>
                </div>
              );
            })}
          </div>

          <aside className="scmeta__detail" aria-live="polite">
            {ship ? (
              <>
                <div className="scmeta__hero">
                  {thumbOf(ship) && <img key={ship.id} src={thumbOf(ship)} alt="" className="scmeta__heroimg" />}
                  <span className={`scmeta__tierchip scmeta__tierchip--${tierOf(picked)}`}>{tierOf(picked)}</span>
                </div>
                <span className="eyebrow scmeta__detailmaker">
                  {ship.maker} · {ship.focus}
                </span>
                <h3 className="scmeta__detailname">
                  {ship.name}
                  {trend && <span className={`scmeta__trend scmeta__trend--${trend.cls}`}>{trend.text}</span>}
                </h3>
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
                <p className="scmeta__barnote">Bars against the best on this board · RSI ship matrix</p>
                {note.why && (
                  <p className="scmeta__note">
                    <b>Why it’s here</b>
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

        <div className="scmeta__foot">
          <div className="scmeta__changes">
            <h3 className="scmeta__subhead">Movers since the last report</h3>
            <ul>
              {meta.changes.map((c) => {
                const tr = trendOf(c);
                return (
                  <li key={c.ship}>
                    <span className={`scmeta__trend scmeta__trend--${tr.cls}`}>{tr.label}</span>
                    <b>{c.ship}</b>
                    <span className="scmeta__move">
                      {c.from ?? '—'} → {c.to}
                    </span>
                    <span className="scmeta__why">{c.note}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="scmeta__method">
            <h3 className="scmeta__subhead">How it’s ranked</h3>
            <ul>
              {meta.method.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
