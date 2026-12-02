// Slims RSI's ship matrix down to the combat ships' stats for the Star Citizen page (src/starcitizen/ships.json), and
// downloads a store thumbnail for every ship the meta report or the loadouts name (public/uploads/starcitizen/ships/).
//   node scripts/import-ships.mjs [path/to/ship-matrix.json]
// With no path it fetches https://robertsspaceindustries.com/ship-matrix/index.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { LOADOUTS, META, entryOf } from '../src/starcitizen/data.js';

const MATRIX = 'https://robertsspaceindustries.com/ship-matrix/index';
const out = fileURLToPath(new URL('../src/starcitizen/ships.json', import.meta.url));
const thumbs = fileURLToPath(new URL('../public/uploads/starcitizen/ships/', import.meta.url));

// Roles kept even when no report names the ship, so the stat bars compare against the whole class.
const ROLES = new Set([
  'Light Fighter',
  'Medium Fighter',
  'Heavy Fighter',
  'Heavy Fighter / Bomber',
  'Stealth Fighter',
  'Interceptor',
  'Interdiction',
  'Snub Fighter',
  'Gunship',
]);

const src = process.argv[2];
const { data } = src ? JSON.parse(readFileSync(src, 'utf8')) : await (await fetch(MATRIX)).json();

// "F7C-M Super Hornet Mk II " → "f7c-m-super-hornet-mk-ii"
const slug = (name) =>
  name
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const num = (v) => (v == null || v === '' ? null : Number(v));

const named = new Set([
  ...META.sections.flatMap((sec) => sec.groups.flatMap((g) => g.ships.map((s) => entryOf(s).name))),
  ...LOADOUTS.map((l) => l.ship),
]);

const ships = data
  .filter((s) => ROLES.has(s.focus) || named.has(s.name.trim()))
  .map((s) => ({
    id: slug(s.name),
    name: s.name.trim(),
    maker: s.manufacturer.name,
    makerCode: s.manufacturer.code,
    focus: s.focus,
    size: s.size,
    status: s.production_status,
    crew: [num(s.min_crew), num(s.max_crew)],
    length: num(s.length),
    beam: num(s.beam),
    height: num(s.height),
    mass: num(s.mass),
    scm: num(s.scm_speed),
    ab: num(s.afterburner_speed),
    pitch: num(s.pitch_max),
    yaw: num(s.yaw_max),
    roll: num(s.roll_max),
    url: `https://robertsspaceindustries.com${s.url}`,
    image: s.media?.[0]?.images?.store_small,
  }));

const missing = [...named].filter((n) => !ships.some((s) => s.name === n));
if (missing.length) console.warn('Not in the ship matrix (check the spelling):', missing.join(', '));

mkdirSync(thumbs, { recursive: true });
for (const s of ships) {
  const file = `${s.id}.jpg`;
  if (named.has(s.name) && s.image && !existsSync(thumbs + file)) {
    const res = await fetch(s.image);
    if (res.ok) writeFileSync(thumbs + file, Buffer.from(await res.arrayBuffer()));
    else console.warn('No thumbnail for', s.name, res.status);
  }
  s.thumb = existsSync(thumbs + file) ? file : null;
  delete s.image;
}

writeFileSync(out, JSON.stringify(ships, null, 1) + '\n');
console.log(`${ships.length} ships → ${out}, ${ships.filter((s) => s.thumb).length} thumbnails`);
