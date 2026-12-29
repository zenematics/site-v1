import { useState } from 'react';
import { ARMOR_SETS } from './data.js';
import { ARMOR_MAP } from './armormap.js';

const TYPES = ['Heavy', 'Light', 'Mage'];
const ORIGINS = ['Enderal', 'Zenderal'];
const originOf = (s) => (s.zenderal ? 'Zenderal' : 'Enderal');
const hasType = (s, t) => s.type === t || s.alt === t;

// Each set rendered as worn (Blender with PyNifly, from the meshes and textures that win in the installed list,
// arms lowered from the bind pose); one file per set, named after it.
const ART = `${import.meta.env.BASE_URL}uploads/guide/armor/`;
const slug = (name) =>
  name
    .toLowerCase()
    .replace(/'/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const ROMAN = ['I', 'II', 'III', 'IV'];

const MAP = `${import.meta.env.BASE_URL}uploads/guide/vyn-map.webp`;

// One location line. Lines with a fixed spot show a map of Vyn with it marked on hover, focus or tap.
function Where({ piece, text }) {
  const pts = ARMOR_MAP[piece]?.[text];
  if (!pts) return <span>{text}</span>;
  return (
    <span className="g-where-map" tabIndex={0}>
      {text}
      <span className="g-mapcard" role="img" aria-label={`Map of Vyn marking ${text}`}>
        <img src={MAP} alt="" loading="lazy" />
        {pts.map(([x, y], i) => (
          <i key={i} style={{ left: `${x * 100}%`, top: `${y * 100}%` }} />
        ))}
      </span>
    </span>
  );
}

// Sets with heavy and light pieces (`alt`, the light ones marked `light`) switch between them: the render
// (`<slug>-light.webp` for the light one), the type and the piece list.
function SetCard({ set }) {
  const [shown, setShown] = useState(false);
  const [light, setLight] = useState(false);
  const pieces = set.alt ? set.pieces.filter((p) => !!p.light === light) : set.pieces;
  return (
    <div className="g-card g-set">
      <div className="g-set__art">
        <img
          src={`${ART}${slug(set.name)}${light ? '-light' : ''}.webp`}
          alt={`The ${set.name} set${set.alt ? (light ? ', light version' : ', heavy version') : ''}, worn`}
          loading="lazy"
        />
        {set.alt && (
          <div className="g-set__variants" role="group" aria-label="Armor weight">
            {[false, true].map((l) => (
              <button
                key={String(l)}
                type="button"
                className={`chip${light === l ? ' is-on' : ''}`}
                aria-pressed={light === l}
                onClick={() => setLight(l)}
              >
                {l ? set.alt : set.type}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="g-card__head">
        <h3 className="g-card__title">{set.name}</h3>
        <span className="g-card__meta">
          {light ? set.alt : set.type} ·{' '}
          {set.zenderal ? (set.tree ? `${set.tree} set` : 'Zenderal set') : `level ${set.level}+`} ·{' '}
          {pieces.length} pieces
        </span>
      </div>
      {set.note && <p className="g-set__note">{set.note}</p>}

      <ol className="g-set__bonuses">
        {set.bonuses.map((b, k) => (
          <li key={b}>
            <span className="g-set__count">
              {k + 2} pieces <span className="g-set__rank">{ROMAN[k]}</span>
            </span>
            <span>{b}</span>
          </li>
        ))}
      </ol>

      <div className="g-set__pieces">
        <span className="g-label">Pieces</span>
        {shown && set.secret && <p className="g-set__note">{set.secret}</p>}
        <ul className="g-set__list">
          {pieces.map((p) => (
            <li key={p.name}>
              <span className="spells__name">{p.name}</span>
              {shown && (
                <span className="spells__desc">
                  {p.where.map((w, i) => (
                    <span key={w}>
                      {i > 0 && ' · '}
                      <Where piece={p.name} text={w} />
                    </span>
                  ))}
                </span>
              )}
            </li>
          ))}
        </ul>
        {set.extras?.length > 0 && (
          <p className="g-set__extras">
            <span className="g-label">Also in the set, not counted</span> {set.extras.join(' · ')}
          </p>
        )}
        <button type="button" className="g-reveal" aria-expanded={shown} onClick={() => setShown(!shown)}>
          {shown
            ? 'Hide locations'
            : set.crafted || set.how
              ? 'Show how to get them'
              : set.pieces.every((p) => p.where[0]?.startsWith('Dropped by'))
                ? 'Show who drops them'
                : 'Show locations'}
        </button>
      </div>
    </div>
  );
}

export default function ArmorSets() {
  const [types, setTypes] = useState([]);
  const [origin, setOrigin] = useState(null);
  const toggle = (t) => setTypes((s) => (s.includes(t) ? s.filter((x) => x !== t) : [...s, t]));
  const sets = ARMOR_SETS.filter(
    (s) => (!types.length || types.some((t) => hasType(s, t))) && (!origin || originOf(s) === origin),
  );

  return (
    <div className="g-stack">
      <div className="md">
        <p>
          Enderal's named armor sets carry a <strong>set bonus</strong> on top of their normal enchantments. Wear two
          pieces of the same set and the first bonus switches on; each extra piece adds the next one, up to four (five
          for Selna's Legacy and Inodan's Vestment). Bonuses stack, so a full set has all of them. Mixing sets is fine:
          two pieces each of two sets gives both first-tier bonuses.
        </p>
        <p>
          Zenderal adds sets of its own: one for each Prophecy tree, whose last tier makes that tree's talents
          stronger, plus the Vanguard and two quest sets. The tree sets and the Vanguard are carried by endgame bosses:
          each boss drops a whole set when it dies (the Faith and Rage sets' light versions have a boss of their own).
        </p>
        <p>
          Every set below exists in Zenderal. The level is the set's tier, roughly when it starts turning up. Most
          pieces have a fixed spot in the world, often several, and unique enemies wear some of them too. The level-50
          sets are crafted from blueprints. Locations are hidden until you ask, so nothing gets spoiled.
          Hover over or tap an underlined location to see it on the map. Places inside a building or dungeon are
          marked at the way in.
        </p>
      </div>

      <div className="spells__filter">
        <span className="spells__filter-name">Armor type</span>
        <div className="spells__chips">
          <button type="button" className={`chip${types.length ? '' : ' is-on'}`} onClick={() => setTypes([])}>
            All
          </button>
          {TYPES.map((t) => (
            <button
              key={t}
              type="button"
              className={`chip${types.includes(t) ? ' is-on' : ''}`}
              aria-pressed={types.includes(t)}
              onClick={() => toggle(t)}
            >
              {t}
              <span className="chip__count">{ARMOR_SETS.filter((s) => hasType(s, t)).length}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="spells__filter">
        <span className="spells__filter-name">Made for</span>
        <div className="spells__chips">
          <button type="button" className={`chip${origin ? '' : ' is-on'}`} onClick={() => setOrigin(null)}>
            Both
          </button>
          {ORIGINS.map((o) => (
            <button
              key={o}
              type="button"
              className={`chip${origin === o ? ' is-on' : ''}`}
              aria-pressed={origin === o}
              onClick={() => setOrigin(origin === o ? null : o)}
            >
              {o}
              <span className="chip__count">{ARMOR_SETS.filter((s) => originOf(s) === o).length}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="g-sets">
        {sets.map((s) => (
          <SetCard key={s.name} set={s} />
        ))}
      </div>
    </div>
  );
}
