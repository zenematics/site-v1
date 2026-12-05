import { useEffect, useMemo, useRef, useState } from 'react';
import { SPELL_TIERS } from './data.js';

// Every spell tome in the list and where it comes from, generated from the installed list by
// `npm run import:tomes` (scripts/import-tomes.py). Loaded on demand so the other sections don't pay for it.
const loadTomes = () => import('../../../content/zenderal/tomes.json').then((m) => m.default);

const STATUS = {
  sold: { label: 'Sold', note: 'At least one merchant stocks it.' },
  placed: { label: 'Fixed spot', note: 'Not sold, but always found in the same place.' },
  loot: { label: 'Random loot', note: 'Not sold; drops from chests and enemies at random.' },
  talent: { label: 'Prophecy talent', note: 'No tome: a Prophecy talent grants the spell.' },
  none: { label: 'Not obtainable', note: 'The tome exists, but nothing in the list hands it out.' },
};
const STATUS_ORDER = Object.keys(STATUS);
const levelRank = (lv) => (lv ? SPELL_TIERS.indexOf(lv) : SPELL_TIERS.length);
const where = (v) => (v.place === v.town ? v.town : `${v.place}, ${v.town}`);

function Level({ lv }) {
  return lv ? <span className={`g-lv g-lv--${lv.toLowerCase()}`}>{lv}</span> : <span className="spells__desc">–</span>;
}

// "Sister Envy, Shrouded Mage (Duneville)" or "6 merchants, among them …", then fixed spots, loot and talents.
function whereLine(t, vendors) {
  const parts = [];
  if (t.v.length) {
    const names = t.v.map((i) => vendors[i]).map((v) => (v.name === 'Shrouded Mage' || v.name === 'Traveler' ? `${v.name} (${v.place})` : v.name));
    parts.push(names.length > 3 ? `${names.length} merchants, among them ${names.slice(0, 2).join(', ')}` : names.join(', '));
  }
  if (t.at.length) parts.push(t.at.length > 3 ? `${t.at.length} fixed spots, e.g. ${t.at.slice(0, 2).join(', ')}` : t.at.join(', '));
  if (t.loot && !t.v.length) parts.push('random loot');
  if (t.tal) parts.push(`Prophecy: ${t.tal[0]} tree, ${t.tal[1]}`);
  if (t.retired) parts.push('retired by EGO');
  return parts.join(' · ');
}

function MerchantCard({ v, tomes, onShow }) {
  const sold = tomes.filter((t) => t.v.includes(v.id));
  const only = sold.filter((t) => t.v.length === 1).length;
  const bySource = Object.entries(sold.reduce((acc, t) => ({ ...acc, [t.p]: (acc[t.p] || 0) + 1 }), {})).sort(
    (a, b) => b[1] - a[1],
  );
  return (
    <div className="g-card g-vendor">
      <div className="g-card__head">
        <h3 className="g-card__title">{v.name}</h3>
        <span className="g-card__meta">{where(v)}</span>
      </div>
      {v.lucky && <span className="g-tag g-vendor__random">Tomes only by a lucky roll</span>}
      <ul className="g-stock__list">
        {bySource.map(([src, n]) => (
          <li key={src} className="g-stock g-stock__row">
            <span>{src}</span>
            <span className="g-count">{n}</span>
          </li>
        ))}
      </ul>
      <div className="g-vendor__foot">
        <span className="g-count">
          {sold.length} tomes{only ? `, ${only} sold nowhere else` : ''}
        </span>
        <button type="button" className="chip" onClick={() => onShow(v.id)}>
          Show their tomes
        </button>
      </div>
    </div>
  );
}

function Select({ id, label, value, onChange, children }) {
  return (
    <label className="spells__filter" htmlFor={id}>
      <span className="spells__filter-name">{label}</span>
      <select id={id} className="spells__select" value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
    </label>
  );
}

function Chips({ label, options, value, onChange, render = (o) => o, count }) {
  return (
    <div className="spells__filter">
      <span className="spells__filter-name">{label}</span>
      <div className="spells__chips">
        <button type="button" className={`chip${value ? '' : ' is-on'}`} aria-pressed={!value} onClick={() => onChange('')}>
          All
        </button>
        {options.map((o) => (
          <button
            key={o}
            type="button"
            className={`chip${o === value ? ' is-on' : ''}`}
            aria-pressed={o === value}
            onClick={() => onChange(o === value ? '' : o)}
          >
            {render(o)}
            {count && <span className="chip__count">{count(o)}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Magic() {
  const [data, setData] = useState(null);
  const [town, setTown] = useState('');
  const [q, setQ] = useState('');
  const [level, setLevel] = useState('');
  const [status, setStatus] = useState('');
  const [source, setSource] = useState('');
  const [school, setSchool] = useState('');
  const [merchant, setMerchant] = useState('');
  const [only, setOnly] = useState(false);
  const [place, setPlace] = useState('');
  const browser = useRef(null);

  useEffect(() => {
    loadTomes().then((d) => setData({ ...d, vendors: d.vendors.map((v, id) => ({ ...v, id })) }));
  }, []);

  const towns = useMemo(() => (data ? [...new Set(data.vendors.map((v) => v.town))] : []), [data]);
  const sources = useMemo(() => (data ? [...new Set(data.tomes.map((t) => t.p))].sort() : []), [data]);
  const schools = useMemo(() => (data ? [...new Set(data.tomes.map((t) => t.s).filter(Boolean))].sort() : []), [data]);
  const places = useMemo(() => {
    if (!data) return [];
    const n = {};
    data.tomes.forEach((t) => t.at.forEach((a) => (n[a] = (n[a] || 0) + 1)));
    return Object.entries(n).sort((a, b) => a[0].localeCompare(b[0]));
  }, [data]);

  const query = q.trim().toLowerCase();
  const m = merchant === '' ? null : Number(merchant);
  const list = useMemo(() => {
    if (!data) return [];
    return data.tomes
      .filter(
        (t) =>
          (!query || t.n.toLowerCase().includes(query)) &&
          (!level || t.lv === level) &&
          (!status || t.st === status) &&
          (!source || t.p === source) &&
          (!school || t.s === school) &&
          (m === null || (t.v.includes(m) && (!only || t.v.length === 1))) &&
          (!place || t.at.includes(place)),
      )
      .sort((a, b) => levelRank(a.lv) - levelRank(b.lv) || a.n.localeCompare(b.n));
  }, [data, query, level, status, source, school, m, only, place]);

  const showMerchant = (id) => {
    setMerchant(String(id));
    setOnly(false);
    setQ('');
    setLevel('');
    setStatus('');
    setSource('');
    setSchool('');
    setPlace('');
    jump();
  };
  function jump() {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    browser.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  if (!data) return <p className="spells__empty">Loading tomes…</p>;

  const total = data.tomes.length;
  const count = (key) => (val) => data.tomes.filter((t) => t[key] === val).length;
  const shownVendors = data.vendors.filter((v) => !town || v.town === town);

  return (
    <div className="g-stack">
      <div className="md">
        <p>
          Every spell in Zenderal is learned from a <strong>spell tome</strong>. Each tome has a level from Novice to
          Master, and Forgotten Stories adds a sixth, <strong>Mystical</strong>. Below are the merchants that sell tomes,
          then all {total} spells with every place their tome turns up.
        </p>
        <p>
          <a
            href="#all-tomes"
            onClick={(e) => {
              e.preventDefault();
              jump();
            }}
          >
            Search all {total} spells →
          </a>
        </p>
        <ul>
          <li>
            Merchants restock every few in-game days. Higher-level tomes only appear once you have reached their level,
            and some stock is a random pick from a list, so a tome may not be on the shelf every visit.
          </li>
          <li>
            Spells a <strong>Prophecy talent</strong> grants have no tome you can buy or find: you learn them from the
            talent.
          </li>
        </ul>
      </div>

      <section className="g-stack">
        <h3 className="doc-h3">Merchants</h3>
        <Chips
          label="Town"
          options={towns}
          value={town}
          onChange={setTown}
          count={(t) => data.vendors.filter((v) => v.town === t).length}
        />
        <div className="g-sets">
          {shownVendors.map((v) => (
            <MerchantCard key={v.id} v={v} tomes={data.tomes} onShow={showMerchant} />
          ))}
        </div>
      </section>

      <section id="all-tomes" className="g-stack g-tomes-browser" ref={browser}>
        <h3 className="doc-h3">All tomes</h3>
        <label className="spells__filter" htmlFor="tome-search">
          <span className="spells__filter-name">Find a spell</span>
          <input
            id="tome-search"
            type="search"
            className="spells__search"
            placeholder="Spell name, e.g. Fireball"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <Chips
          label="Level"
          options={SPELL_TIERS}
          value={level}
          onChange={setLevel}
          count={count('lv')}
          render={(o) => <span className={`g-lv-dot g-lv--${o.toLowerCase()}`}>{o}</span>}
        />
        <Chips
          label="How to get it"
          options={STATUS_ORDER}
          value={status}
          onChange={setStatus}
          count={count('st')}
          render={(o) => STATUS[o].label}
        />
        <div className="g-filters">
          <Select id="tome-source" label="Source" value={source} onChange={setSource}>
            <option value="">All sources</option>
            {sources.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
          <Select id="tome-school" label="School" value={school} onChange={setSchool}>
            <option value="">All schools</option>
            {schools.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
          <Select id="tome-merchant" label="Merchant" value={merchant} onChange={setMerchant}>
            <option value="">Any merchant</option>
            {data.vendors.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} ({where(v)})
              </option>
            ))}
          </Select>
          <Select id="tome-place" label="Found at" value={place} onChange={setPlace}>
            <option value="">Anywhere</option>
            {places.map(([p, n]) => (
              <option key={p} value={p}>
                {p} ({n})
              </option>
            ))}
          </Select>
        </div>
        <label className={`g-check${m === null ? ' is-off' : ''}`} htmlFor="tome-only">
          <input id="tome-only" type="checkbox" checked={only && m !== null} disabled={m === null} onChange={(e) => setOnly(e.target.checked)} />
          Only tomes no other merchant sells
        </label>

        <p className="g-count" role="status">
          {list.length} of {total} spells{status ? ` · ${STATUS[status].note}` : ''}
        </p>
        {list.length === 0 ? (
          <p className="spells__empty">No spell matches these filters.</p>
        ) : (
          <div className="spells__scroll">
            <table className="spells__table g-tomes">
              <thead>
                <tr>
                  <th>Spell</th>
                  <th>Level</th>
                  <th>School</th>
                  <th className="spells__num">Mana</th>
                  <th>How to get it</th>
                </tr>
              </thead>
              <tbody>
                {list.map((t, i) => {
                  const line = whereLine(t, data.vendors);
                  return (
                    <tr key={`${t.n}/${t.p}/${i}`}>
                      <td>
                        <span className="spells__name">{t.n}</span>
                        <span className="spells__desc">
                          {t.p}
                          {line ? ` · ${line}` : ''}
                        </span>
                      </td>
                      <td>
                        <Level lv={t.lv} />
                      </td>
                      <td>{t.s || '–'}</td>
                      <td className="spells__num">{t.c ?? ''}</td>
                      <td>
                        <span className={`g-status g-status--${t.st}`}>{STATUS[t.st].label}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="g-note">
          {data.preview
            ? `${data.preview} (${data.generated}).`
            : `Read from the list's installed plugins (${data.profile} profile, ${data.generated}).`}{' '}
          A merchant here can stock the tome; a fixed spot is a tome lying in that place or in a chest there.
        </p>
      </section>
    </div>
  );
}
