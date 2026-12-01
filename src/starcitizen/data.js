// Content for the Star Citizen page (/star-citizen/). Plain JS (no import.meta) so scripts/import-ships.mjs can read
// which ships it needs thumbnails for. Ship names must match RSI's ship matrix exactly (see ships.json, written by
// `npm run import:ships`); stats, sizes and makers all come from there, so nothing here repeats them.

// ---------- Ship meta report ----------
// A template: set `sample: false` once the tiers are a real read of the patch, and the "Template" badge goes.
// Tiers rank ships for PvP within their role: S sets the meta, A competes with it, B is situational, C is outclassed.
// `notes` is optional per ship (`why` it sits there, what `counters` it); `changes` lists the movers since the last
// report (`from: null` for a newcomer). The stat bars in the detail panel are computed from ships.json.
export const META = {
  sample: true,
  patch: 'Alpha 4.x',
  updated: '2026-12-01',
  summary:
    'Where every combat ship stands for PvP this patch, role by role. Pick a role, then a ship for its numbers against the rest of its class and why it sits where it does.',
  tiers: [
    { id: 'S', name: 'Sets the meta' },
    { id: 'A', name: 'Competes' },
    { id: 'B', name: 'Situational' },
    { id: 'C', name: 'Outclassed' },
  ],
  roles: [
    {
      id: 'light',
      name: 'Light fighters',
      blurb: 'Small, agile single-seaters: first in, hardest to pin down.',
      tiers: {
        S: ['Arrow', 'Gladius'],
        A: ['Talon', 'Blade', 'Khartu-al'],
        B: ['Hawk', 'Buccaneer', 'L-21 Wolf'],
        C: ['Aurora Mk I LN', 'Mustang Delta'],
      },
    },
    {
      id: 'medium',
      name: 'Medium fighters',
      blurb: 'The workhorses: enough shield to trade, enough speed to choose the fight.',
      tiers: {
        S: ['F7C-M Super Hornet Mk II', 'Glaive'],
        A: ['Sabre', 'Scythe', 'F7A Hornet Mk II'],
        B: ['S-65 Stingray', 'Meteor', 'Marauder'],
        C: ['F7C Hornet Mk I'],
      },
    },
    {
      id: 'heavy',
      name: 'Heavy fighters',
      blurb: 'Big guns and big shields, at the cost of turn rate.',
      tiers: {
        S: ['F8C Lightning', 'Scorpius'],
        A: ['Ares Ion', 'Ares Inferno', 'Hurricane', 'Vanguard Warden'],
        B: ['Stinger', 'Guardian', 'M80'],
        C: ['Shiv'],
      },
    },
    {
      id: 'interdiction',
      name: 'Interdiction',
      blurb: 'Snares and dampeners: the ships that decide whether a target gets away.',
      tiers: {
        S: ['Mantis'],
        A: ['Cutlass Blue', 'Guardian QI'],
        B: ['Sabre Raven', 'Avenger Warlock'],
        C: [],
      },
    },
  ],
  notes: {
    Arrow: {
      why: 'The most agile ship in its class: hard to track, quick to disengage.',
      counters: 'Gimballed repeaters and flak at close range; it folds once it is caught.',
    },
    Mantis: {
      why: 'Its quantum snare pulls targets out of travel and its dampener stops them jumping away.',
      counters: 'Escorts and fast fighters that kill it before the boarders arrive.',
    },
  },
  changes: [
    { ship: 'Arrow', from: 'A', to: 'S', note: 'Handling buff' },
    { ship: 'Glaive', from: 'A', to: 'S', note: 'Shield rework' },
    { ship: 'Hawk', from: 'A', to: 'B', note: 'Lost its edge to the Talon' },
    { ship: 'Guardian QI', from: null, to: 'A', note: 'New interdictor' },
  ],
  method: [
    'Ranked for 1v1 and small-group PvP, stock hull with a meta loadout.',
    'Tested on the live server the week of the report.',
    'Price and availability are ignored: only how it flies and fights.',
  ],
};

// ---------- Loadouts ----------
// The hangar (Hangar.jsx, ship3d.js) shows one ship at a time on its holo table, picked from the strip above it; the
// strip groups them by the meta report's roles. `model` is in public/uploads/starcitizen/ships/, converted from RSI's
// holo-viewer mesh (see scripts/ctm-to-glb.py); `nose` is the model's forward along z (+1 or -1). `org` (optional)
// tints the hologram in that org's colour and links the card to its section. Every slot lists the stock part from
// RSI's spec sheet (the pledge page's Technical specs tab); add `pick` (and an optional `why`) to show a swap as
// stock → pick. Where each part is sold comes from shops.json (`npm run import:shops`, from UEX), matched by name:
// a part's name must be UEX's, or its start or end (the Arrow's "GT-210 Gatling" is UEX's "YellowJacket GT-210
// Gatling", "MSD-322" is "MSD-322 Missile Rack"). Re-run the import after changing a part.
const slots = (rows) => rows.map(([size, qty, mount, stock]) => ({ size, qty, mount, stock }));
export const LOADOUTS = [
  {
    id: 'arrow',
    ship: 'Arrow',
    model: 'arrow.glb',
    nose: -1,
    org: 'blightveil',
    tagline: 'How can they kill what they can’t catch?',
    text: 'Anvil’s light fighter: the most agile hull in its class, with quad missile racks and a turret to cover its tail.',
    groups: [
      {
        name: 'Weapons',
        slots: slots([
          [3, 2, 'VariPuck S3 gimbal', 'CF-337 Panther Repeater'],
          [1, 1, 'Turret', 'GT-210 Gatling'],
        ]),
      },
      {
        name: 'Missiles',
        slots: slots([
          [2, 2, 'Missile rack', 'MSD-212'],
          [3, 2, 'Missile rack', 'MSD-322'],
        ]),
      },
      {
        name: 'Systems',
        slots: slots([
          [1, 1, 'Power plant', 'Regulus'],
          [1, 2, 'Cooler', 'Bracer'],
          [1, 1, 'Shield', 'AllStop'],
          [1, 1, 'Quantum drive', 'Beacon'],
        ]),
      },
    ],
  },
  {
    id: 'blade',
    ship: 'Blade',
    model: 'blade.glb',
    nose: 1,
    tagline: 'First wave, first blood.',
    text: 'Esperia’s replica of the Vanduul light fighter: a scout and first-wave striker, built light and fast around Vanduul guns.',
    groups: [
      {
        name: 'Weapons',
        slots: slots([
          [3, 2, 'VariPuck S3 gimbal', "'WARLORD' Cannon"],
          [2, 2, 'VariPuck S2 gimbal', "'WHIP' Cannon"],
        ]),
      },
      { name: 'Missiles', slots: slots([[3, 2, 'Missile rack', 'Vanduul S3 Quad Missile Rack']]) },
      {
        name: 'Systems',
        slots: slots([
          [1, 1, 'Power plant', 'Charger'],
          [1, 2, 'Cooler', 'IcePlunge'],
          [1, 2, 'Shield', 'AllStop'],
          [1, 1, 'Quantum drive', 'Rush'],
        ]),
      },
    ],
  },
  {
    id: 'buccaneer',
    ship: 'Buccaneer',
    model: 'buccaneer.glb',
    nose: -1,
    tagline: 'No hyperpillows. Just guns.',
    text: 'Drake’s scrapper: a stripped-down light fighter built to out-turn and out-hit ships above its weight.',
    groups: [
      {
        name: 'Weapons',
        slots: slots([
          [4, 1, 'VariPuck S4 gimbal', 'Revenant Gatling'],
          [3, 2, 'VariPuck S3 gimbal', 'CF-337 Panther Repeater'],
          [1, 2, 'VariPuck S1 gimbal', 'YellowJacket GT-210 Gatling'],
        ]),
      },
      { name: 'Missiles', slots: slots([[3, 2, 'Missile rack', 'MSD-322']]) },
      {
        name: 'Systems',
        slots: slots([
          [1, 1, 'Power plant', 'JS-300'],
          [1, 2, 'Cooler', 'Polar'],
          [1, 1, 'Shield', 'WEB'],
          [1, 1, 'Quantum drive', 'Rush'],
        ]),
      },
    ],
  },
  {
    id: 'f7a-mk2',
    ship: 'F7A Hornet Mk II',
    model: 'f7a-mk2.glb',
    nose: -1,
    tagline: 'The Navy’s front line.',
    text: 'The UEE Navy’s carrier-based fighter: twin Gatlings, a nose turret and a ball turret, on a hull that takes its share of hits.',
    groups: [
      {
        name: 'Weapons',
        slots: slots([
          [4, 2, 'VariPuck S4 gimbal', 'Revenant Gatling'],
          [3, 1, 'Nose turret', 'Omnisky IX Cannon'],
          [3, 1, 'Ball turret', 'Omnisky IX Cannon'],
        ]),
      },
      { name: 'Missiles', slots: slots([[4, 2, 'Missile rack', 'MSD-442']]) },
      {
        name: 'Systems',
        slots: slots([
          [2, 1, 'Power plant', 'Maelstrom'],
          [1, 2, 'Cooler', 'Bracer'],
          [1, 2, 'Shield', 'AllStop'],
          [1, 1, 'Quantum drive', 'Eos'],
        ]),
      },
    ],
  },
  {
    id: 'meteor',
    ship: 'Meteor',
    model: 'meteor.glb',
    nose: -1,
    tagline: 'Speed and firepower, in RSI’s colours.',
    text: 'RSI’s medium fighter: two size 5 cannons over four size 3s and six missile racks, on a fast, aggressive hull.',
    groups: [
      {
        name: 'Weapons',
        slots: slots([
          [5, 2, 'VariPuck S5 gimbal', 'Leonids Cannon'],
          [3, 4, 'VariPuck S3 gimbal', 'FL-33 Cannon'],
        ]),
      },
      {
        name: 'Missiles',
        slots: slots([
          [4, 4, 'Missile rack', 'MSD-414'],
          [3, 2, 'Missile rack', 'MSD-322'],
        ]),
      },
      {
        name: 'Systems',
        slots: slots([
          [1, 1, 'Power plant', 'Regulus'],
          [1, 2, 'Cooler', 'Bracer'],
          [1, 2, 'Shield', 'AllStop'],
          [1, 1, 'Quantum drive', 'Beacon'],
        ]),
      },
    ],
  },
  {
    id: 'm80',
    ship: 'M80',
    model: 'm80.glb',
    nose: -1,
    tagline: 'Origin’s first heavy fighter.',
    text: 'Origin elegance with a heavy fighter’s weight: retractable weapons and missiles, and the durability to win a sustained fight.',
    groups: [
      {
        name: 'Weapons',
        slots: slots([
          [5, 2, 'VariPuck S5 gimbal', 'CF-557 Galdereen Repeater'],
          [4, 2, 'VariPuck S4 gimbal', 'CF-447 Rhino Repeater'],
        ]),
      },
      {
        name: 'Missiles',
        slots: slots([
          [4, 2, 'Missile rack', 'MSD-423'],
          [4, 2, 'Missile rack', 'MSD-481'],
        ]),
      },
      {
        name: 'Systems',
        slots: slots([
          [2, 2, 'Power plant', 'DayBreak'],
          [2, 1, 'Cooler', 'Frost-Star EX'],
          [2, 2, 'Shield', "5MA 'Chimalli'"],
          [2, 1, 'Quantum drive', 'Torrent'],
        ]),
      },
    ],
  },
  {
    id: 'mantis',
    ship: 'Mantis',
    model: 'mantis.glb',
    nose: -1,
    org: 'cross-section',
    tagline: 'Pull them out of quantum. Hold them there.',
    text: 'RSI’s quantum enforcement ship: a snare that rips targets out of travel and a dampener that stops them jumping clear while the crew closes in.',
    groups: [
      { name: 'Weapons', slots: slots([[3, 2, 'VariPuck S3 gimbal', 'FL-33 Cannon']]) },
      { name: 'Missiles', slots: slots([[3, 4, 'Missile rack', 'MSD-322']]) },
      { name: 'Utility', slots: slots([[1, 1, 'Quantum enforcement', 'Reynie QED']]) },
      {
        name: 'Systems',
        slots: slots([
          [1, 1, 'Power plant', 'Regulus'],
          [1, 2, 'Cooler', 'Bracer'],
          [1, 2, 'Shield', 'AllStop'],
          [1, 1, 'Quantum drive', 'Beacon'],
        ]),
      },
    ],
  },
  {
    id: 'sabre-raven',
    ship: 'Sabre Raven',
    model: 'sabre-raven.glb',
    nose: -1,
    tagline: 'Whisper-quiet. Then lights out.',
    text: 'Aegis’s stealthiest Sabre: a smaller signature, twin cannons, and a pair of EMP pods that shut a target’s systems down without a shot.',
    groups: [
      { name: 'Weapons', slots: slots([[3, 2, 'VariPuck S3 gimbal', 'Quarreler Cannon']]) },
      { name: 'Utility', slots: slots([[2, 2, 'EMP pod', 'TroMag Burst Generator']]) },
      {
        name: 'Systems',
        slots: slots([
          [1, 1, 'Power plant', 'Charger'],
          [1, 1, 'Power plant', 'SonicLite'],
          [1, 2, 'Cooler', 'Bracer'],
          [1, 2, 'Shield', 'Shimmer'],
          [1, 1, 'Quantum drive', 'Drift'],
        ]),
      },
    ],
  },
];

// ---------- Orgs ----------
// From each org's RSI page (charter and description) and the assets they supplied.
export const ORGS = {
  blightveil: {
    name: 'BlightVeil',
    sid: 'BVL',
    focus: 'PvP',
    motto: 'By any means, we prosper',
    lead: 'A competitive PvP org that plays to win. BlightVeil are meta-players, not roleplayers: the strongest fits, the sharpest tactics, and a crew that values your time.',
    discord: 'https://discord.gg/blightveil',
    rsi: 'https://robertsspaceindustries.com/orgs/BVL',
    reel: 'BlightVeil vs Hyperion',
    pillars: [
      { title: 'Meta, not roleplay', text: 'Efficient strategies, optimal tactics, effective play. Every fight is a problem to solve.' },
      { title: 'Always improving', text: 'Sharper flying and tighter calls, and new plans the moment a patch moves the meta.' },
      { title: 'Respect in the ranks', text: 'Camaraderie first. Every member is treated with respect, whatever their rank.' },
      { title: 'The honourable villain', text: 'Other orgs will view your tactics with disdain. Wear it.' },
    ],
    clips: [
      { video: 'dogfight', title: 'Dogfights', text: 'Merge, track, kill.' },
      { video: 'fleet', title: 'Fleet fights', text: 'Called targets, focused fire.' },
      { video: 'boarding', title: 'Boarding', text: 'Breach, clear, take the ship.' },
    ],
    // On the tournament stage: a YouTube stream, embedded from `start` (seconds) and only loaded when it's played.
    tournament: {
      title: 'Fight or Flight 2956',
      round: 'Top 8',
      host: 'ATMO esports',
      text: 'BlightVeil in the top 8 of ATMO esports’ Star Citizen dogfighting tournament, from the moment the fight starts.',
      youtube: 'Ax_yNxI4ZUI',
      start: 345,
    },
    asks: ['Pull your own weight', 'Work as part of a group', 'Adapt when the meta shifts', 'Keep to the code of conduct'],
  },
  crossSection: {
    name: 'Cross Section',
    sid: 'CROSSSEC',
    focus: 'Piracy',
    lead: 'A small, tight crew built on good comms and better decisions. Cross Section runs piracy alongside industry, finding the opening where others only see risk.',
    kicker: 'Sometimes that means profit. Sometimes it means pressure. Often it’s both.',
    links: 'https://linktr.ee/CrossSec',
    discord: 'https://discord.gg/CrossSection',
    rsi: 'https://robertsspaceindustries.com/orgs/CROSSSEC',
    // Shorts from the crew's YouTube channel (linked from their Linktree, as is the TikTok), played in place: each
    // shows a poster (its thumbnail, saved as public/uploads/starcitizen/cross-section/clips/<id>.webp) until it's
    // played, then the no-cookie YouTube player.
    clips: {
      channel: { name: 'iDEAL NEiL', url: 'https://www.youtube.com/@iDEAL-NEiL/shorts' },
      tiktok: 'https://www.tiktok.com/@crosssec',
      list: [
        { youtube: 's0GnRXknGqY', title: 'Pirates vs Polaris' },
        { youtube: '9tUmsAydNEI', title: 'Bagging Rights' },
        { youtube: '6fYP61NZrHw', title: 'Knock Knock Boom' },
        { youtube: 'fcGmMDoipBQ', title: 'Parole Denied' },
        { youtube: 'p8OAzO-0Yzc', title: 'Snare & Loathing' },
        { youtube: 'EJ471ADtIgw', title: 'Boarding Complete' },
      ],
    },
    steps: [
      { title: 'Interdict', text: 'The Mantis snares the target out of quantum and dampens its jump.' },
      { title: 'Disable', text: 'Escorts strip its shields and thrusters before it can run.' },
      { title: 'Board', text: 'Breach the hull, clear the decks, take the bridge.' },
      { title: 'Haul', text: 'Move the cargo, sell it on, leave before anyone answers the call.' },
    ],
    values: [
      { title: 'Small crew', text: 'Everyone knows everyone, and everyone has a job.' },
      { title: 'Good comms', text: 'Clear calls, short chatter, no surprises.' },
      { title: 'Better decisions', text: 'Pick the target, pick the moment, pick the exit.' },
    ],
  },
};
