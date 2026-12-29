import { useEffect, useMemo, useRef, useState } from 'react';
import { SPELL_TIERS } from './data.js';
import { MAGIC_DISCIPLINES } from './sections.js';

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
// Unobtainable tomes (nothing in the list hands them out) are not shown anywhere on the page.
const STATUS_ORDER = Object.keys(STATUS).filter((s) => s !== 'none');
const levelRank = (lv) => (lv ? SPELL_TIERS.indexOf(lv) : SPELL_TIERS.length);
// Shops sell a tome at its base value x (3.3 - Rhetoric / 100); shown at Rhetoric 50, before perks and traits.
const price = (t) => (t.val ? Math.round(t.val * 2.8) : null);
const pennies = (n) => n.toLocaleString('en-US');
// t.f: [amount, kind], what one cast adds to Arcane Fever ('' per cast, 's' per second held, 'max' at most, on release).
const feverText = ({ f }) => (f ? `${f[1] === 'max' ? 'up to ' : ''}${f[0]}%${f[1] === 's' ? '/s' : ''}` : '');
const where = (v) => (v.place === v.town ? v.town : `${v.place}, ${v.town}`);

function Level({ lv }) {
  return lv ? <span className={`g-lv g-lv--${lv.toLowerCase()}`}>{lv}</span> : <span className="spells__desc">–</span>;
}

// "Sister Envy, Shrouded Mage (Duneville)" or "6 merchants, among them …", then fixed spots, loot and talents.
// A merchant who only stocks the tome once a locked list opens (t.q) says when: "Magister Adrian Sunwright (after his quest)".
const vendorName = (v) => (v.name === 'Shrouded Mage' || v.name === 'Traveler' ? `${v.name} (${v.place})` : v.name);
function whereLine(t, vendors) {
  const parts = [];
  const later = new Set(t.q || []);
  if (t.v.length) {
    // Always in stock (t.va: [merchant, from level]) vs only by a restock roll (a shared leveled list).
    const sure = new Map((t.va || []).map(([i, l]) => [i, l]));
    const lvl = (i) => (sure.get(i) > 1 ? `, from level ${sure.get(i)}` : '');
    const locked = t.v.filter((i) => later.has(i)).map((i) => `${vendorName(vendors[i])} (${vendors[i].later}${lvl(i)})`);
    const always = t.v.filter((i) => !later.has(i) && sure.has(i)).map((i) => `${vendorName(vendors[i])}${sure.get(i) > 1 ? ` (from level ${sure.get(i)})` : ''}`);
    const chance = t.v.filter((i) => !later.has(i) && !sure.has(i)).map((i) => vendorName(vendors[i]));
    const list = (names) => (names.length > 3 ? `${names.length} merchants, among them ${names.slice(0, 2).join(', ')}` : names.join(', '));
    if (always.length) parts.push(`always: ${list(always)}`);
    if (locked.length) parts.push(`always: ${locked.join(', ')}`);
    if (chance.length) parts.push(`by chance: ${list(chance)}`);
  }
  if (t.at.length) parts.push(t.at.length > 3 ? `${t.at.length} fixed spots, e.g. ${t.at.slice(0, 2).join(', ')}` : t.at.join(', '));
  const en = t.en || [];
  if (en.length) parts.push(en.length > 3 ? `carried by ${en.length} enemies, e.g. ${en.slice(0, 2).join(', ')}` : `carried by ${en.join(', ')}`);
  if (t.loot && !t.v.length && !en.length) parts.push('random loot');
  if (t.tal) parts.push(`Prophecy: ${t.tal[0]} tree, ${t.tal[1]}`);
  if (t.retired) parts.push('retired by EGO');
  return parts.join(' · ');
}

// For the browser's stock filter: 'always' if the merchant (or, with none picked, any merchant) always stocks it,
// 'chance' if it is sold but only through rolled lists; '' if no merchant sells it.
function stockKind(t, m) {
  const sure = new Set((t.va || []).map(([i]) => i));
  if (m !== null) return t.v.includes(m) ? (sure.has(m) ? 'always' : 'chance') : '';
  return sure.size ? 'always' : t.v.length ? 'chance' : '';
}

const DISC_URL = (id) => `${import.meta.env.BASE_URL}zenderal/guide/magic/${id}/`;
const ROMAN = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10 };

// "Summon Lost One (Rank III): Mage" -> line "Summon Lost One", rank 3, "Mage". Shatterveil's tiered names
// ("Adept Twin Effigies") join their base spell's line in groupLines.
// EGO's tuned Spell Package summons sit in the Summon Spirit line as Ranks I, II and VII (zenderal-patches
// Magic Patches tools/18).
const LINE_ALIAS = {
  'Summon Ghostly Horse': { line: 'Summon Spirit', rank: 1, label: 'I', variant: 'Ghostly Horse' },
  'Summon Ghostly Spider': { line: 'Summon Spirit', rank: 2, label: 'II', variant: 'Ghostly Spider' },
  'Summon Ghostly Vatyr': { line: 'Summon Spirit', rank: 7, label: 'VII', variant: 'Ghostly Vatyr' },
};
function parseName(n) {
  if (LINE_ALIAS[n]) return LINE_ALIAS[n];
  const m = n.match(/^(.*?) \(Rank ([IVX]+)\)(?:\s*[:\-–]\s*(.+))?$/);
  return m ? { line: m[1], rank: ROMAN[m[2]] ?? 0, label: m[2], variant: m[3] || '' } : { line: n, rank: 0, label: '', variant: '' };
}

// One entry per spell line: its ranks across every pack that ships one, best way to get it first.
function groupLines(tomes, school) {
  const own = tomes.filter((t) => t.s === school);
  const names = new Set(own.map((t) => parseName(t.n).line));
  const lines = new Map();
  for (const t of own) {
    let p = parseName(t.n);
    const tier = !p.label && t.n.match(/^(Apprentice|Adept|Expert|Master) (.+)$/);
    if (tier && names.has(tier[2])) p = { line: tier[2], rank: SPELL_TIERS.indexOf(tier[1]) + 1, label: tier[1], variant: '' };
    // A discipline page lists what a player can pick up: sold, in a fixed spot or random loot. Prophecy talents and
    // tomes nothing hands out stay off it.
    const live = ['sold', 'placed', 'loot'].includes(t.st) && !t.retired;
    if (!lines.has(p.line)) lines.set(p.line, { line: p.line, ranks: [] });
    lines.get(p.line).ranks.push({ ...t, ...p, live });
  }
  return [...lines.values()].filter((l) => l.ranks.some((r) => r.live)).map((l) => {
    l.ranks.sort((a, b) => a.rank - b.rank || levelRank(a.lv) - levelRank(b.lv) || a.p.localeCompare(b.p));
    l.ranks = l.ranks.filter((r) => r.live);
    l.low = Math.min(...l.ranks.map((r) => levelRank(r.lv)));
    l.sources = [...new Set(l.ranks.map((r) => r.p))];
    return l;
  });
}

function DisciplineCards({ tomes }) {
  return (
    <div className="g-disc-grid">
      {MAGIC_DISCIPLINES.map((d) => {
        const lines = groupLines(tomes, d.school);
        return (
          <a key={d.id} href={DISC_URL(d.id)} className="zcard g-disc">
            <span className="zcard__page">{d.standing}</span>
            <h3 className="zcard__title">{d.title}</h3>
            <p className="zcard__text">{d.desc}</p>
            <span className="g-count">
              {lines.length} spells, {lines.reduce((n, l) => n + l.ranks.length, 0)} tomes
            </span>
            <span className="zcard__go" aria-hidden="true">→</span>
          </a>
        );
      })}
    </div>
  );
}

// One spell: collapsed, its name and what it does (the lowest rank's text, as the spell menu shows it); opened, every
// rank with its level, Mana cost, where its tome comes from and its own numbers.
function SpellLine({ l, vendors }) {
  const ranks = l.ranks;
  const levels = [...new Set(ranks.map((r) => r.lv).filter(Boolean))];
  const sources = [...new Set(ranks.map((r) => r.p))];
  const costs = ranks.map((r) => r.c).filter((c) => c != null);
  const mana = costs.length ? (Math.min(...costs) === Math.max(...costs) ? `${costs[0]}` : `${Math.min(...costs)}–${Math.max(...costs)}`) : '';
  const fevers = [...new Set(ranks.map(feverText))];
  const lead = ranks[0].d;
  return (
    <details className="g-line">
      <summary className="g-line__sum">
        <span className="g-line__head">
          <span className="g-line__title">{l.line}</span>
          <span className="g-card__meta">
            {ranks.length > 1 ? `${ranks.length} ranks · ` : ''}
            {levels.length > 1 ? `${levels[0]} to ${levels[levels.length - 1]}` : levels[0] || ''}
            {mana ? ` · ${mana} Mana` : ''}
            {fevers.length === 1 && fevers[0] ? ` · ${fevers[0]} Arcane Fever` : ''}
            {' · '}
            {sources.join(', ')}
          </span>
        </span>
        {lead && <span className="g-line__desc">{lead}</span>}
        <span className="g-line__more" aria-hidden="true">
          {ranks.length > 1 ? 'Ranks, Mana and where to find them' : 'Mana and where to find it'}
        </span>
      </summary>
      <ol className="g-ranks">
        {ranks.map((r, i) => {
          const line = whereLine(r, vendors);
          return (
            <li key={`${r.n}/${r.p}/${i}`} className="g-rank">
              <span className="g-rank__num">{r.label || '–'}</span>
              <Level lv={r.lv} />
              <span className="g-rank__name">
                {r.variant || r.n}
                {r.d && r.d !== lead && <span className="g-rank__desc">{r.d}</span>}
                <span className="spells__desc">
                  {r.p}
                  {line ? ` · ${line}` : ''}
                </span>
              </span>
              <span className="g-rank__side">
                <span className="spells__num g-rank__mana">
                  {r.c ?? ''}
                  {r.c != null && <span className="g-rank__unit"> Mana</span>}
                </span>
                {r.f && (
                  <span className="spells__num g-rank__fever">
                    {feverText(r)}
                    <span className="g-rank__unit"> Fever</span>
                  </span>
                )}
                {price(r) && (
                  <span className="spells__num g-rank__mana">
                    {pennies(price(r))}
                    <span className="g-rank__unit"> pennies</span>
                  </span>
                )}
                <span className={`g-status g-status--${r.st}`}>{STATUS[r.st].label}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </details>
  );
}

function DisciplinePage({ data, d }) {
  const [q, setQ] = useState('');
  const [source, setSource] = useState('');
  const [status, setStatus] = useState('');
  const lines = useMemo(() => groupLines(data.tomes, d.school), [data, d]);
  const sources = useMemo(() => [...new Set(lines.flatMap((l) => l.sources))].sort(), [lines]);
  const query = q.trim().toLowerCase();
  const shown = lines
    .filter(
      (l) =>
        (!query || l.line.toLowerCase().includes(query) || l.ranks.some((r) => r.n.toLowerCase().includes(query))) &&
        (!source || l.sources.includes(source)) &&
        (!status || l.ranks.some((r) => r.st === status)),
    )
    .sort((a, b) => a.low - b.low || a.line.localeCompare(b.line));
  const others = MAGIC_DISCIPLINES.filter((x) => x.id !== d.id);
  return (
    <div className="g-stack">
      <div className="md">
        <p>
          Every {d.title} spell you can learn from a tome in Zenderal, one entry per spell: a spell with ranks lists
          them together, lowest rank first, with the level, Mana cost and where each rank&apos;s tome comes from. The
          same spell can have ranks from more than one pack. Spells only a Prophecy talent grants are in the{' '}
          <a href={`${import.meta.env.BASE_URL}zenderal/guide/prophecy/`}>Prophecy guide</a>.
        </p>
        <p className="g-disc-nav">
          {others.map((x) => (
            <a key={x.id} href={DISC_URL(x.id)}>
              {x.title}
            </a>
          ))}
          <a href={`${import.meta.env.BASE_URL}zenderal/guide/magic/#all-tomes`}>All tomes →</a>
        </p>
      </div>
      <label className="spells__filter" htmlFor="disc-search">
        <span className="spells__filter-name">Find a spell</span>
        <input
          id="disc-search"
          type="search"
          className="spells__search"
          placeholder="Spell name"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </label>
      <Chips
        label="How to get it"
        options={['sold', 'placed', 'loot']}
        value={status}
        onChange={setStatus}
        render={(o) => STATUS[o].label}
      />
      <div className="g-filters">
        <Select id="disc-source" label="Source" value={source} onChange={setSource}>
          <option value="">All sources</option>
          {sources.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
      </div>
      <p className="g-count" role="status">
        {shown.length} {shown.length === 1 ? 'spell' : 'spells'}, {shown.reduce((n, l) => n + l.ranks.length, 0)} tomes
      </p>
      {shown.length === 0 ? (
        <p className="spells__empty">No spell matches these filters.</p>
      ) : (
        <div className="g-lines">
          {shown.map((l) => (
            <SpellLine key={l.line} l={l} vendors={data.vendors} />
          ))}
        </div>
      )}
      <p className="g-note">
        {data.preview
          ? `${data.preview} (${data.generated}).`
          : `Read from the list's installed plugins (${data.profile} profile, ${data.generated}).`}{' '}
        A spell&apos;s discipline is that of its strongest effect. Prices are at Rhetoric 50, before perks and traits.
      </p>
    </div>
  );
}

function MerchantCard({ v, tomes, onShow }) {
  const sold = tomes.filter((t) => t.v.includes(v.id));
  const only = sold.filter((t) => t.v.length === 1).length;
  const sure = sold.filter((t) => (t.va || []).some(([i]) => i === v.id)).length;
  const held = sold.filter((t) => (t.q || []).includes(v.id));
  const later = held.length;
  const heldTier = held.every((t) => t.lv === held[0]?.lv) && held.length ? `${held[0].lv} ` : '';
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
      {later > 0 && (
        <span className="g-tag g-vendor__random">
          {later} {heldTier}tomes only {v.later}
        </span>
      )}
      <ul className="g-stock__list g-stock__list--kind">
        <li className="g-stock g-stock__row">
          <span>Always in stock</span>
          <span className="g-count">{sure}</span>
        </li>
        <li className="g-stock g-stock__row">
          <span>By chance (shared lists, rolled each restock)</span>
          <span className="g-count">{sold.length - sure}</span>
        </li>
      </ul>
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

export default function Magic({ sub }) {
  const [data, setData] = useState(null);
  const [town, setTown] = useState('');
  const [q, setQ] = useState('');
  const [level, setLevel] = useState('');
  const [status, setStatus] = useState('');
  const [source, setSource] = useState('');
  const [school, setSchool] = useState('');
  const [merchant, setMerchant] = useState('');
  const [only, setOnly] = useState(false);
  const [stock, setStock] = useState('');
  const [fever, setFever] = useState('');
  const [place, setPlace] = useState('');
  const browser = useRef(null);

  useEffect(() => {
    loadTomes().then((d) =>
      setData({ ...d, tomes: d.tomes.filter((t) => t.st !== 'none'), vendors: d.vendors.map((v, id) => ({ ...v, id })) }),
    );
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
          (!stock || stockKind(t, m) === stock) &&
          (!fever || Boolean(t.f) === (fever === 'yes')) &&
          (!place || t.at.includes(place)),
      )
      .sort((a, b) => levelRank(a.lv) - levelRank(b.lv) || a.n.localeCompare(b.n));
  }, [data, query, level, status, source, school, m, only, stock, fever, place]);

  const showMerchant = (id) => {
    setMerchant(String(id));
    setOnly(false);
    setStock('');
    setFever('');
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
  const disc = MAGIC_DISCIPLINES.find((x) => x.id === sub);
  if (disc) return <DisciplinePage data={data} d={disc} />;

  const total = data.tomes.length;
  const tierPrice = (lv) => {
    const p = data.tomes.filter((t) => t.lv === lv && t.val).map(price);
    return pennies(Math.round(p.reduce((a, b) => a + b, 0) / p.length / 50) * 50);
  };
  const triumvirateHeld = !data.tomes.some((t) => t.p === 'Triumvirate' && t.st === 'sold');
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
            Merchants restock every few in-game days. A tome marked <strong>always</strong> is on that merchant&apos;s
            shelf at every restock once you reach its level (the school masters keep a full list of their school).
            One marked <strong>by chance</strong> comes from a list several merchants share, which rolls a handful of
            tomes each restock, so it may not be there on a given visit.
          </li>
          <li>
            <strong>Master tomes</strong> have one seller per discipline. Magister Sunwright (Light Magic), Talia
            Flamedrink (Elementalism) and Isra Candlewick (Entropy) only sell theirs once you&apos;ve finished their
            quest; Gabrielle Emberlord sells Mentalism and Sister Envy Psionics.
          </li>
          <li>
            Tomes get expensive with level: at Rhetoric 50 an Adept tome averages {tierPrice('Adept')} pennies, an Expert
            one {tierPrice('Expert')} and a Master one {tierPrice('Master')}.
          </li>
          <li>
            <strong>Arcane Fever:</strong> healing spells and lasting buffs, such as Divine Shield or Blessing of Life,
            raise it with every cast, the same at every rank. Penalties start at 40% and 100% kills you. It doesn&apos;t
            wear off by itself; ambrosia brings it down.
          </li>
          {triumvirateHeld && (
            <li>
              No merchant sells <strong>Triumvirate</strong> tomes for now: some of its spells are becoming Prophecy
              talents, and the rest go back on sale after that.
            </li>
          )}
          <li>
            Spells a <strong>Prophecy talent</strong> grants have no tome you can buy or find: you learn them from the
            talent.
          </li>
        </ul>
      </div>

      <section className="g-stack">
        <h3 className="doc-h3">Disciplines</h3>
        <DisciplineCards tomes={data.tomes} />
      </section>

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
          <Select id="tome-stock" label="In stock" value={stock} onChange={setStock}>
            <option value="">Always or by chance</option>
            <option value="always">Always{m !== null ? ' (this merchant)' : ''}</option>
            <option value="chance">Only by chance{m !== null ? ' (this merchant)' : ''}</option>
          </Select>
          <Select id="tome-fever" label="Arcane Fever" value={fever} onChange={setFever}>
            <option value="">Any</option>
            <option value="yes">Raises it</option>
            <option value="no">Doesn&apos;t raise it</option>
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
                  <th className="spells__num">Fever</th>
                  <th className="spells__num">Price</th>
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
                      <td className="spells__num g-tomes__fever">{feverText(t)}</td>
                      <td className="spells__num">{price(t) ? pennies(price(t)) : ''}</td>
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
          Prices are in pennies at Rhetoric 50, before perks and traits. A merchant here can stock the tome; a fixed spot is a tome lying in that place or in a chest there.
        </p>
      </section>
    </div>
  );
}
