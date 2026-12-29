// The piracy report's nav map (NavMap.jsx): the three systems and what the map draws in each.
//
// Positions are the game's own: systems.json (`npm run import:systems`, from the Star Citizen Wiki API's object
// positions for the live build) gives every object's x/y in Gm by its in-game name, and each body below names the
// object it is (`pos`, defaulting to its `name`). From that:
// - most bodies are drawn at their distance from the star (`r`, on the map's square-root scale) and bearing (`a`, 0° is
//   the game's +x axis, 90° its +y; the map turns them as the game's starmap does, +y to the right and +x down);
// - a body within half a Gm of a planet or moon (moons, orbital stations, comm arrays, Pyro V's asteroid bases) is
//   drawn beside it on its real bearing (`by`, `deg`), spread out on a local scale (`d`, map units), since the real
//   gaps are too small to see. Moons always hang off their planet.
// Belts are placed by hand (`r` in Gm, `a` where their label sits, or `by` and `d` for a ring round a body).
// `kind` is star, planet, moon, station, base (asteroid bases), comm (comm arrays), belt or jump (`to` is the system
// it reaches; none when the gate is shut). `cz` marks a contested zone, and `major` names a station at every zoom. `note` is the body's hover card line; `name`
// is its label. `net` is where a system sits on the jump network map, in map units (±360).
// Planets and moons are drawn as small lit globes (NavArt.jsx): `tint` is the body's colour, `look` its surface (gas,
// rock, ice, lush, city, or cratered moon, the default for moons) and `air` gives it an atmosphere's glow. Moons take
// theirs from MOON.
import POS from './systems.json';

const deg = (x, y) => ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
const slug = (s) =>
  s
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// Moons' colours and looks: [tint, look]; cratered rock unless `ice`.
const MOON = {
  Arial: ['#b8674a'],
  Aberdeen: ['#c9a65e'],
  Magda: ['#8f877a'],
  Ita: ['#7f8b7c'],
  Cellin: ['#9b9a8c'],
  Daymar: ['#c99560'],
  Yela: ['#d3dce4', 'ice'],
  Lyria: ['#c0d4e2', 'ice'],
  Wala: ['#a2917c'],
  Calliope: ['#d6e0e8', 'ice'],
  Clio: ['#c8d8e2', 'ice'],
  Euterpe: ['#e2e7ec', 'ice'],
  Ignis: ['#a8583e'],
  Vatra: ['#9c826c'],
  Adir: ['#908b82'],
  Fairo: ['#b38c5c'],
  Fuego: ['#b4633c'],
  Vuur: ['#8c7c72'],
};

// A body's id is its label's slug (CRU-L1 → cru-l1); hot spots in data.js name bodies by it.
const b = (name, kind, extra = {}) => ({
  id: slug(name),
  name,
  kind,
  ...(kind === 'moon' && MOON[name] ? { tint: MOON[name][0], look: MOON[name][1] } : {}),
  ...extra,
});

// Places a system's bodies from systems.json (see the top of the file).
function place(sysId, list) {
  const objs = POS.systems[sysId];
  const bodies = list
    .map((x) => ({ ...x, xy: x.r == null && x.by == null ? objs[x.pos ?? x.name] : null }))
    .filter((x) => {
      if (x.r != null || x.by != null || x.xy) return true;
      console.warn(`systems.js: ${sysId} has no position for “${x.pos ?? x.name}” (re-run import:systems?)`);
      return false;
    });
  const planets = bodies.filter((x) => x.kind === 'planet' && !x.local);
  const anchors = bodies.filter((x) => x.kind === 'planet' || x.kind === 'moon');
  for (const x of bodies) {
    if (!x.xy) continue;
    const [px, py] = x.xy;
    let near = null;
    let best = Infinity;
    for (const p of x.kind === 'moon' || x.local ? planets : anchors) {
      if (p === x || !p.xy) continue;
      const d = Math.hypot(px - p.xy[0], py - p.xy[1]);
      if (d < best) {
        best = d;
        near = p;
      }
    }
    if ((x.kind !== 'planet' || x.local) && near && (best < 0.5 || x.kind === 'moon')) {
      const mm = best * 1000;
      x.by = near.id;
      x.deg = deg(px - near.xy[0], py - near.xy[1]);
      x.d = x.kind === 'comm' ? 9 : mm < 20 ? 13 + mm * 0.4 : 12 + 1.6 * Math.sqrt(mm);
    } else {
      x.r = Math.hypot(px, py);
      x.a = deg(px, py);
    }
  }
  return bodies.map(({ xy, local, pos, ...x }) => x);
}

// Lagrange rest stops: "HUR-L1 Green Glade Station" → HUR-L1, with its name on the hover card.
const restStops = (code, names) =>
  names.map(([n, title]) =>
    b(`${code}-L${n}`, 'station', { pos: `${code}-L${n} ${title} Station`, note: `${title} Station · rest stop` })
  );
const comms = (ids) =>
  ids.map((id) =>
    b(`ST${id}`, 'comm', {
      pos: `Comm Array ST${id}`,
      note: 'Comm array: while it’s down, crimes in its area aren’t reported',
    })
  );

const STANTON = {
  id: 'stanton',
  name: 'Stanton',
  star: { name: 'Stanton', kind: 'G-type star · UEE space', color: '#f6d77a' },
  tint: '#9fc6e0',
  net: [-155, -105],
  law: {
    level: 'secure',
    short: 'UEE · CrimeStat',
    text: 'Attacking a lawful ship earns a CrimeStat (1 to 5, with a bounty from 3), but a crime only registers while the comm array covering it is up, and arrays can be knocked out. Stations, cities and gateways are armistice zones.',
  },
  brief:
    'The UEE’s corporate system: four planets, each with its city and stations, and the busiest trade lanes in the verse. Fat targets, but every hit here earns a CrimeStat.',
  bodies: place('stanton', [
    b('Hurston', 'planet', { tint: '#c9a46b', look: 'rock', air: true, note: 'Stanton I · Lorville, Everus Harbor' }),
    b('Crusader', 'planet', { size: 9, tint: '#d9b98a', look: 'gas', air: true, note: 'Stanton II · gas giant · Orison, Seraphim Station' }),
    b('ArcCorp', 'planet', { tint: '#d07a5a', look: 'city', air: true, note: 'Stanton III · Area18, Baijini Point' }),
    b('microTech', 'planet', { tint: '#cfe3f0', look: 'ice', air: true, note: 'Stanton IV · New Babbage, Port Tressler' }),
    ...['Arial', 'Aberdeen', 'Magda', 'Ita'].map((n) => b(n, 'moon', { note: 'Moon of Hurston' })),
    ...['Cellin', 'Daymar'].map((n) => b(n, 'moon', { note: 'Moon of Crusader' })),
    b('Yela', 'moon', { note: 'Moon of Crusader · GrimHEX in its asteroid ring' }),
    ...['Lyria', 'Wala'].map((n) => b(n, 'moon', { note: 'Moon of ArcCorp' })),
    ...['Calliope', 'Clio', 'Euterpe'].map((n) => b(n, 'moon', { note: 'Moon of microTech' })),
    b('Everus Harbor', 'station', { note: 'Hurston’s orbital station' }),
    b('Seraphim Station', 'station', { note: 'Crusader’s orbital station' }),
    b('Baijini Point', 'station', { note: 'ArcCorp’s orbital station' }),
    b('Port Tressler', 'station', { note: 'microTech’s orbital station' }),
    b('GrimHEX', 'station', { pos: 'Grim HEX', major: true, note: 'Outlaw station in Yela’s asteroid ring' }),
    b('Kareah', 'station', { pos: 'Security Post Kareah', note: 'Security Post Kareah, over Cellin' }),
    ...restStops('HUR', [
      [1, 'Green Glade'],
      [2, 'Faithful Dream'],
      [3, 'Thundering Express'],
      [4, 'Melodic Fields'],
      [5, 'High Course'],
    ]),
    ...restStops('CRU', [
      [1, 'Ambitious Dream'],
      [4, 'Shallow Fields'],
      [5, 'Beautiful Glen'],
    ]),
    ...restStops('ARC', [
      [1, 'Wide Forest'],
      [2, 'Lively Pathway'],
      [3, 'Modern Express'],
      [4, 'Faint Glen'],
      [5, 'Yellow Core'],
    ]),
    ...restStops('MIC', [
      [1, 'Shallow Frontier'],
      [2, 'Long Forest'],
      [3, 'Endless Odyssey'],
      [4, 'Red Crossroads'],
      [5, 'Modern Icarus'],
    ]),
    ...comms(['1-02', '1-13', '1-48', '1-61', '1-92', '2-28', '2-47', '2-55', '2-76', '3-18', '3-35', '3-90']),
    ...comms(['4-22', '4-31', '4-59', '4-64']),
    b('Aaron Halo', 'belt', { r: 20.3, a: 115, note: 'Asteroid belt between Crusader and ArcCorp' }),
    b('Yela ring', 'belt', { by: 'yela', d: 8, note: 'Yela’s asteroid ring' }),
    b('Pyro Gateway', 'jump', { to: 'pyro', note: 'Gateway station and jump point to Pyro' }),
    b('Nyx Gateway', 'jump', { to: 'nyx', note: 'Gateway station and jump point to Nyx (far above the plane)' }),
    b('Terra Gateway', 'jump', { note: 'Gateway station; the jump to Terra is shut' }),
  ]),
};

const PYRO = {
  id: 'pyro',
  name: 'Pyro',
  star: { name: 'Pyro', kind: 'K-type flare star · unclaimed', color: '#ff8a4c' },
  tint: '#c98a6b',
  net: [165, -175],
  law: {
    level: 'lawless',
    short: 'Lawless',
    text: 'No UEE law and no CrimeStat, only your standing with the gangs that hold the stations: Headhunters, Citizens for Prosperity, Rough & Ready and XenoThreat. The two gateways are UEE armistice stations.',
  },
  brief:
    'A dying system under a flare star: six planets, outlaw stations and the contested zones. Everything here is fair game, which cuts both ways.',
  bodies: place('pyro', [
    b('Pyro I', 'planet', { tint: '#b56a4a', note: 'Pyro I' }),
    b('Monox', 'planet', { tint: '#c9b38a', air: true, note: 'Pyro II' }),
    b('Bloom', 'planet', { tint: '#8fa36b', look: 'lush', air: true, note: 'Pyro III · Orbituary in orbit' }),
    b('Pyro IV', 'planet', { local: true, size: 5, tint: '#a68b73', note: 'Pyro IV · orbits Pyro V' }),
    b('Pyro V', 'planet', { size: 9, tint: '#d08a5a', look: 'gas', air: true, note: 'Gas giant · six moons' }),
    b('Terminus', 'planet', { tint: '#9a9aa8', air: true, note: 'Pyro VI · Ruin Station in orbit' }),
    ...['Ignis', 'Vatra', 'Adir', 'Fairo', 'Fuego', 'Vuur'].map((n) => b(n, 'moon', { note: 'Moon of Pyro V' })),
    b('Checkmate', 'station', { cz: true, major: true, note: 'Contested zone · at Monox’s L4' }),
    b('Orbituary', 'station', { cz: true, major: true, note: 'Contested zone · over Bloom' }),
    b('Ruin Station', 'station', { cz: true, major: true, note: 'Contested zone · over Terminus' }),
    b('Starlight', 'station', { pos: 'Starlight Service Station', note: 'Starlight Service Station · Bloom’s L1' }),
    b('Patch City', 'station', { note: 'Station at Bloom’s L3' }),
    b('Gaslight', 'station', { note: 'Station at Pyro V’s L2' }),
    b('Rod’s Fuel', 'station', { pos: "Rod's Fuel 'N Supplies", note: 'Rod’s Fuel ’N Supplies · Pyro V’s L4' }),
    b('Rat’s Nest', 'station', { pos: "Rat's Nest", note: 'Station at Pyro V’s L5' }),
    b('Endgame', 'station', { note: 'Station at Terminus’s L3' }),
    b('Dudley & Daughters', 'station', { note: 'Station at Terminus’s L4' }),
    b('Megumi Refueling', 'station', { note: 'Refuelling station at Terminus’s L5' }),
    b('Executive Hangar', 'station', {
      pos: 'PYAM-EXHANG-0-1',
      cz: true,
      note: 'PYAM-EXHANG-0-1 · where contested-zone keycards open the hangar',
    }),
    b('SUPVISR-3-4', 'station', { pos: 'PYAM-SUPVISR-3-4', cz: true, note: 'Supervisor station · Bloom’s L4' }),
    b('SUPVISR-3-5', 'station', { pos: 'PYAM-SUPVISR-3-5', cz: true, note: 'Supervisor station · Bloom’s L5' }),
    ...[
      'ALPHA',
      'BRAVO',
      'CHARLIE',
      'DELTA',
      'ECHO',
      'FOXTROT',
      'GULF',
      'HELIO',
      'IGNITION',
      'ION',
      'JAK',
      'KILO',
      'LAMDA',
      'LYNX',
      'MAT',
      'NOVEMBER',
      'OVER',
      'POINT',
      'QUAGMIRE',
      'ROTH',
      'SIERRA',
      'TUNG',
      'ULTRA',
      'VICTORY',
      'WHISKEY',
      'XENO',
      'YORK',
      'ZETA',
      'COOK',
    ].map((n) => b(`RAB-${n}`, 'base', { note: 'Asteroid base' })),
    b('Stanton Gateway', 'jump', { to: 'stanton', note: 'Gateway station and jump point to Stanton' }),
    b('Nyx Gateway', 'jump', { to: 'nyx', note: 'Gateway station and jump point to Nyx' }),
  ]),
};

const NYX = {
  id: 'nyx',
  name: 'Nyx',
  star: { name: 'Nyx', kind: 'F-type star · unclaimed', color: '#cfe0ff' },
  tint: '#9fb0c9',
  net: [55, 125],
  law: {
    level: 'loose',
    short: 'People’s Alliance',
    text: 'No UEE law. The People’s Alliance runs Levski and its service stations, and its laws fine stolen goods and unauthorised interdiction; how much of that reaches out to the belts is unclear.',
  },
  brief:
    'Frontier space: Levski on the asteroid Delamar in the Glaciem Ring, and the People’s Alliance service stations and QV breaker stations out on the Keeger Belt. The planets are on the map but can’t be reached yet.',
  bodies: place('nyx', [
    b('Nyx I', 'planet', { tint: '#a9b4c4', note: 'Not reachable yet' }),
    b('Nyx II', 'planet', { tint: '#8f9fb8', note: 'Not reachable yet' }),
    b('Nyx III', 'planet', { tint: '#b8a98f', note: 'Not reachable yet' }),
    b('Glaciem Ring', 'belt', { r: 15, a: 100, note: 'The asteroid ring Delamar and Levski sit in' }),
    b('Keeger Belt', 'belt', { r: 48, a: 100, note: 'Outer belt: the People’s Alliance and QV stations' }),
    b('Levski', 'station', { major: true, note: 'People’s Alliance city on the asteroid Delamar' }),
    ...['Alpha', 'Bravo', 'Charlie'].map((n) =>
      b(`Glaciem ${n}`, 'station', { pos: `Transit Point Glaciem ${n}`, note: 'Transit point on the Glaciem Ring' })
    ),
    ...['Alpha', 'Delta', 'Lambda', 'Theta'].map((n) =>
      b(`PSS ${n}`, 'station', { pos: `People's Service Station ${n}`, note: `People’s Service Station ${n}` })
    ),
    ...['127', '204', '320', '425', '546'].map((n) =>
      b(`BRK-${n}`, 'station', { pos: `QV Breaker Station BRK-${n}`, note: 'QV breaker station' })
    ),
    b('Pyro Gateway', 'jump', { to: 'pyro', note: 'Gateway station and jump point to Pyro' }),
    b('Stanton Gateway', 'jump', { to: 'stanton', note: 'Gateway station and jump point to Stanton' }),
  ]),
};

export const SYSTEMS = [STANTON, PYRO, NYX];

// The jump lanes on the network map. systems.json lists Nyx–Pyro and Pyro–Stanton; the Stanton–Nyx gateway (live
// since 4.4) still uses a placeholder jump object the API doesn't link, so it's added here.
export const LANES = [...POS.links, ['nyx', 'stanton']];
