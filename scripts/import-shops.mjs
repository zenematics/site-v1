// Where each loadout part is sold in game, for the hangar's cards (src/starcitizen/shops.json): every shop that sells
// it, with its system, planet or moon, station/city/outpost, store and price in aUEC, and a component's class and grade
// ("Stealth A"). From UEX Corp's community-reported prices and item data (https://uexcorp.space; their API is free to
// use in any project, credited on the page). Covers the stock fits, the crafted meta fits and the purchased
// alternatives (PURCHASED in data.js).
//   node scripts/import-shops.mjs [dir]
// With no dir it fetches items_prices_all, terminals and the components' items_attributes from UEX's API; with one, it
// reads items_prices_all.json, terminals.json and attr-<category>.json from it (saved responses of those endpoints).
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOADOUTS, PURCHASED } from '../src/starcitizen/data.js';

const API = 'https://api.uexcorp.space/2.0/';
const out = fileURLToPath(new URL('../src/starcitizen/shops.json', import.meta.url));
// UEX's categories for ship parts: coolers, power plants, quantum drives, shields, guns, missile racks, missiles,
// turrets. Other categories hold same-named things (a "Beacon" undersuit, a "Torrent" mining module).
const CATEGORIES = new Set([19, 21, 22, 23, 32, 33, 34, 35]);
const SYSTEMS = ['Stanton', 'Pyro', 'Nyx'];
// Components with a class and grade: coolers, power plants, quantum drives, shields.
const GRADED = [19, 21, 22, 23];

const dir = process.argv[2];
const load = async (name) =>
  dir ? JSON.parse(readFileSync(join(dir, `${name}.json`), 'utf8')) : await (await fetch(API + name)).json();
const [{ data: prices }, { data: terminals }, ...attrs] = await Promise.all([
  load('items_prices_all'),
  load('terminals'),
  ...GRADED.map((c) => (dir ? load(`attr-${c}`) : load(`items_attributes?id_category=${c}`))),
]);
const terminal = new Map(terminals.map((t) => [t.id, t]));

// Curly quotes and case don't count: "‘WARLORD’ Cannon" is "'WARLORD' Cannon".
const norm = (s) => s.replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();
const forSale = prices.filter((p) => CATEGORIES.has(p.id_category) && p.price_buy > 0);
// Class and grade by name, sold or not (craft-only parts have them too).
const graded = new Map();
for (const { data } of attrs) {
  for (const a of data) {
    const g = graded.get(norm(a.item_name)) ?? {};
    if (a.attribute_name === 'Class' || a.attribute_name === 'Grade') g[a.attribute_name] = a.value;
    graded.set(norm(a.item_name), g);
  }
}
const gradeOf = (part) => {
  const g = graded.get(norm(part));
  return g?.Class && g?.Grade ? `${g.Class} ${g.Grade}` : null;
};
const names = [...new Set(forSale.map((p) => p.item_name))];

// UEX's name for a part: the same name, or one that starts or ends with it ("MSD-322" → "MSD-322 Missile Rack",
// "GT-210 Gatling" → "YellowJacket GT-210 Gatling"), as long as only one does.
function uexName(part) {
  const n = norm(part);
  const exact = names.find((x) => norm(x) === n);
  if (exact) return exact;
  const near = names.filter((x) => norm(x).startsWith(`${n} `) || norm(x).endsWith(` ${n}`));
  return near.length === 1 ? near[0] : null;
}

// "Ship Weapons - HUR-L4" → "Ship Weapons"; "CenterMass - IO North Tower - Area 18" → "CenterMass".
const storeOf = (t) => t.name.split(' - ')[0].trim();
// Names as players say them: the jump gateways lose the system they're in (the list is grouped by system).
const ALIASES = { 'Green Imperial Housing Exchange': 'GrimHEX' };
function shopOf(p) {
  const t = terminal.get(p.id_terminal);
  if (!t || !t.is_available_live || !t.is_visible) return null;
  const raw = t.space_station_name || t.city_name || t.outpost_name || t.orbit_name;
  const place = ALIASES[raw] ?? raw.replace(/ \([^)]*\)$/, '');
  // The planet or moon it's at or orbits (Levski's is the orbit, Delamar); none for a gateway in open space.
  const body = t.moon_name || t.planet_name || (/gateway/i.test(t.orbit_name ?? '') ? null : t.orbit_name);
  return [t.star_system_name, body, place, storeOf(t), p.price_buy];
}
const order = (system) => (SYSTEMS.includes(system) ? SYSTEMS.indexOf(system) : SYSTEMS.length);

const parts = {};
const missing = [];
// Every part a card can list: the stock fit's, the crafted meta fit's, and what the purchased fit buys instead.
const every = [
  ...LOADOUTS.flatMap((l) =>
    [...l.groups, ...(l.meta?.groups ?? [])].flatMap((g) => g.slots.flatMap((s) => [s.stock, s.part, s.buy]))
  ),
  ...Object.values(PURCHASED).filter((p) => p && p !== 'stock'),
].filter((p) => p && p !== 'stock');
for (const part of every) {
  if (parts[part]) continue;
  const uex = uexName(part);
  const shops = uex
    ? forSale
        .filter((p) => p.item_name === uex)
        .map(shopOf)
        .filter(Boolean)
        .sort((a, b) => order(a[0]) - order(b[0]) || a[4] - b[4] || a[2].localeCompare(b[2]))
    : [];
  if (!shops.length) missing.push(part);
  parts[part] = {
    uex,
    grade: gradeOf(part),
    from: shops.length ? Math.min(...shops.map((s) => s[4])) : null,
    shops,
  };
}

writeFileSync(
  out,
  `${JSON.stringify({ source: 'UEX Corp', url: 'https://uexcorp.space', updated: new Date().toISOString().slice(0, 10), parts })}\n`
);
console.log(
  `${Object.keys(parts).length} parts, ${Object.values(parts).reduce((n, p) => n + p.shops.length, 0)} listings → ${out}`
);
if (missing.length) console.log(`Not sold in any shop (or not on UEX): ${missing.join(', ')}`);
