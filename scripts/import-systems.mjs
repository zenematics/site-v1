// npm run import:systems [path] — where everything sits in Stanton, Pyro and Nyx, for the piracy report's nav map.
//
// Reads the Star Citizen Wiki API's object positions (https://api.star-citizen.wiki/api/locations/positions: the game
// files' world coordinates for the live build, in metres, star-centred) from `path`, or fetches them, and writes
// src/starcitizen/systems.json: each system's nav-level objects (stars, planets, moons, stations, gateways, asteroid
// bases, clusters) by their in-game name, as [x, y] in Gm, plus the jump links between systems. Surface outposts and
// objects the game hides (mission instances) are left out. systems.js picks what the map draws from it by name, so
// re-run this when a patch moves things, then check systems.js's names still match (it warns in the console).
import { readFile, writeFile } from 'node:fs/promises';

const SRC = 'https://api.star-citizen.wiki/api/locations/positions';
const OUT = new URL('../src/starcitizen/systems.json', import.meta.url);
const SYSTEMS = ['stanton', 'pyro', 'nyx'];
const TYPES = new Set([
  'Star',
  'Planet',
  'Moon',
  'Manmade',
  'Manmade_VisibleOnInteraction',
  'Asteroid_ValidQT',
  'LandingZone',
  'JumpPoint',
]);

const path = process.argv[2];
const raw = path
  ? JSON.parse(await readFile(path, 'utf8'))
  : await fetch(SRC, { headers: { accept: 'application/json' } }).then((r) => {
      if (!r.ok) throw new Error(`${SRC}: ${r.status}`);
      return r.json();
    });

const gm = (m) => Math.round(m / 1e5) / 1e4; // metres to Gm, to the 0.1 Mm
const out = { source: SRC, fetched: new Date().toISOString().slice(0, 10), systems: {}, links: [] };
for (const s of SYSTEMS) out.systems[s] = {};
let kept = 0;
for (const o of raw.data) {
  if (!SYSTEMS.includes(o.system) || o.hidden || !TYPES.has(o.type)) continue;
  const objs = out.systems[o.system];
  if (objs[o.name]) {
    console.warn(`Duplicate name in ${o.system}: ${o.name} (keeping the first)`);
    continue;
  }
  objs[o.name] = [gm(o.x), gm(o.y)];
  kept++;
}
// The jump links, as pairs of system ids (each link is listed once per direction).
const pairs = new Set();
for (const c of raw.connections ?? []) {
  if (!SYSTEMS.includes(c.entry_system) || !SYSTEMS.includes(c.exit_system)) continue;
  pairs.add([c.entry_system, c.exit_system].sort().join('|'));
}
out.links = [...pairs].sort().map((p) => p.split('|'));

await writeFile(OUT, `${JSON.stringify(out, null, 1)}\n`);
console.log(`systems.json: ${kept} objects, ${out.links.length} jump links`);
