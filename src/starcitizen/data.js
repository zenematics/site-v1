// Content for the Star Citizen page (/star-citizen/). Plain JS (no import.meta) so scripts/import-ships.mjs can read
// which ships it needs thumbnails for. Ship names must match RSI's ship matrix exactly (see ships.json, written by
// `npm run import:ships`); stats, sizes and makers all come from there, so nothing here repeats them.

// ---------- Ship meta report ----------
// Zen's picks for the patch, grouped by the job they do rather than ranked: each section is a tab and each group a
// row of ships. A ship is its name as RSI's ship matrix spells it (see ships.json), or { name, note } to put a line
// under it saying what it's for. `notes` adds an optional "Why" and "Counters" to a ship's detail panel, whose stat
// bars compare it against the rest of its section.
const ship = (name, note) => ({ name, note });
export const META = {
  patch: 'Alpha 4.10',
  updated: '2026-12-02',
  summary:
    'The ships to fly this patch, by the job they do: dogfighting, piracy and fleet fights. Pick one for its numbers against the rest of its section, and its loadout where there is one.',
  sections: [
    {
      id: 'dogfighting',
      name: 'Dogfighting',
      blurb: 'Fighters for winning the merge.',
      groups: [
        {
          id: 'brawler',
          name: 'Brawler',
          blurb: 'Agile fighters that win the turning fight up close.',
          ships: ['Talon', 'Arrow', 'F7A Hornet Mk II', 'Blade'],
        },
        {
          id: 'interceptor',
          name: 'Interceptor',
          blurb: 'Fast, hard-hitting hunters that run a target down.',
          ships: ['M80', 'Buccaneer', 'Meteor', 'Scorpius'],
        },
        {
          id: 'specialist',
          name: 'Specialist',
          blurb: 'Stealth, EMP and interdiction to set up the kill.',
          ships: ['Sabre Raven', 'Sabre Raven EX', 'Mantis'],
        },
      ],
    },
    {
      id: 'piracy',
      name: 'Piracy',
      blurb: 'Stop the target, shut it down, take what it carries.',
      groups: [
        {
          id: 'interdiction',
          name: 'Interdiction',
          blurb: 'Pull a target out of quantum and hold it there.',
          ships: ['Mantis', 'Sabre Raven EX', 'Cutlass Blue'],
        },
        {
          id: 'emp',
          name: 'EMP',
          blurb: 'Knock out a target’s systems so the crew can board.',
          ships: ['Sabre Raven', 'Avenger Warlock', 'Hawk'],
        },
        {
          id: 'specialist',
          name: 'Specialist',
          blurb: 'The work after the fight.',
          ships: [
            ship('Hyūn', 'For salvaging piracy hits'),
            'Prowler Utility',
            ship('SRV', 'For towing with its tractor beam'),
          ],
        },
        {
          id: 'prize',
          name: 'Prize ship',
          blurb: 'The hauler for the haul: all depend on how much cargo the job needs.',
          ships: ['Asgard', 'Constellation Mk V Centaurus', 'Ironclad'],
        },
      ],
    },
    {
      id: 'fleet',
      name: 'Fleet',
      blurb: 'Capital ships for org fleet fights.',
      groups: [
        {
          id: 'capital',
          name: 'Capital',
          blurb: 'The heavy end of a fleet fight.',
          ships: ['Idris-M', 'Perseus', 'Tiburon'],
        },
      ],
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
};

// A report entry's name and note, whether it's a plain name or { name, note }.
export const entryOf = (s) => (typeof s === 'string' ? { name: s } : s);

// ---------- Loadouts ----------
// The hangar (Hangar.jsx, ship3d.js) shows one ship at a time on its holo table, picked from the strip above it; the
// strip groups them by the meta report's roles. `model` is in public/uploads/starcitizen/ships/, converted from RSI's
// holo-viewer mesh (see scripts/ctm-to-glb.py); `nose` is the model's forward along z (+1 or -1). `org` (optional)
// tints the hologram in that org's colour and links the card to its section. `meta` is the ship's PvP meta fit for the
// patch it names (its note says how settled it is; sources are linked under the card), shown by default with a switch
// to the stock fit. Every stock slot lists the part from
// RSI's spec sheet (the pledge page's Technical specs tab). Where each part is sold comes from shops.json (`npm run import:shops`, from UEX), matched by name:
// a part's name must be UEX's, or its start or end (the Arrow's "GT-210 Gatling" is UEX's "YellowJacket GT-210
// Gatling", "MSD-322" is "MSD-322 Missile Rack"). Re-run the import after changing a part.
const slots = (rows) => rows.map(([size, qty, mount, stock]) => ({ size, qty, mount, stock }));
// A PvP meta fit's slot (in a loadout's `meta.groups`): the `part` it runs and the stock part it replaces (`was`, null
// for missiles, which the stock fit lists by rack), why, `craft` when it must be crafted (CRAFTING below), and `buy`
// to override what the purchased fit runs instead (PURCHASED below; STOCK keeps the stock part).
const fit = (size, qty, mount, part, was, why, craft, buy) => ({ size, qty, mount, part, was, why, craft, buy });
// The quality PvP builders on erkul craft at.
const QUALITY = { quality: 750 };
// Crafted, with no quality given.
const CRAFTED = {};
// A crafted power plant: a high-quality craft adds power pips (up to +3).
const PIPS = { note: 'A crafted power plant gains power pips with material quality: up to +3 on a top-quality craft.' };
// A purchased fit keeps the slot's stock part (see PURCHASED).
export const STOCK = 'stock';
export const LOADOUTS = [
  {
    id: 'arrow',
    ship: 'Arrow',
    model: 'arrow.glb',
    nose: -1,
    org: 'blightveil',
    tagline: 'How can they kill what they can’t catch?',
    text: 'Anvil’s light fighter: the most agile hull in its class, with quad missile racks and a turret to cover its tail.',
    meta: {
      patch: '4.10.3',
      note: 'No PvP pilot has published a current Arrow fit, so this is the energy build most 4.10.3 builders run: NDB repeaters to strip shields, EM missiles to finish. For a ballistic Arrow, put Mantis GT-220 Gatlings on the size 3s.',
      sources: [
        { name: 'erkul.games builds', url: 'https://erkul.games/browse?q=@29yqvheh' },
        { name: 'Rugo Gaming', url: 'https://www.youtube.com/watch?v=nHFlgx3qb_A' },
      ],
      groups: [
        {
          name: 'Weapons',
          slots: [
            fit(
              3,
              2,
              'VariPuck S3 gimbal',
              'NDB-30 Repeater',
              'CF-337 Panther Repeater',
              'Strips shields fast.',
              QUALITY
            ),
            fit(
              1,
              2,
              'Nose turret',
              'NDB-26 Repeater',
              'GT-210 Gatling',
              'Still the strongest size 1 for dropping shields.',
              CRAFTED
            ),
          ],
        },
        { name: 'Missiles', slots: [fit(2, 6, 'On the stock racks', 'Dominator II', null, 'EM-seeking.')] },
        {
          name: 'Systems',
          slots: [
            fit(1, 1, 'Shield', 'FR-66', 'AllStop', 'Military grade A: the strongest size 1 shield.', QUALITY),
            fit(1, 1, 'Power plant', 'Slipstream', 'Regulus', 'Stealth grade A, for a quieter signature.', QUALITY),
            fit(
              1,
              1,
              'Cooler',
              'SnowBlind',
              'Bracer',
              'Stealth grade A; one is enough, so the second slot stays empty.',
              CRAFTED
            ),
            fit(1, 1, 'Quantum drive', 'Spectre', 'Beacon', 'Stealth grade A.', CRAFTED),
          ],
        },
      ],
    },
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
    meta: {
      patch: '4.10.3',
      note: 'The Blade\u2019s guns and racks are locked to the hull, so only its missiles and components change. One builder\u2019s 4.10.3 fit; no PvP pilot has published a current one.',
      sources: [
        { name: 'erkul.games (Lucik)', url: 'https://erkul.games/browse?q=@azltrtw6' },
        { name: 'the Star Citizen Wiki', url: 'https://starcitizen.tools/Blade_(replica)' },
      ],
      groups: [
        {
          name: 'Weapons',
          slots: [
            fit(3, 2, 'VariPuck S3 gimbal', "'WARLORD' Cannon", "'WARLORD' Cannon", 'Locked to the hull.'),
            fit(2, 2, 'VariPuck S2 gimbal', "'WHIP' Cannon", "'WHIP' Cannon", 'Locked to the hull.'),
          ],
        },
        {
          name: 'Missiles',
          slots: [fit(1, 8, 'On the stock racks', 'TaskForce I', null, 'EM-seeking, with a 0.1 s lock.')],
        },
        {
          name: 'Systems',
          slots: [
            fit(1, 2, 'Shield', 'FR-66', 'AllStop', 'Military grade A: the strongest size 1 shield.', QUALITY),
            fit(1, 1, 'Power plant', 'QuadraCell', 'Charger', 'Military grade A, 20 power pips.', QUALITY),
            fit(1, 2, 'Cooler', 'SnowBlind', 'IcePlunge', 'Stealth grade A.', CRAFTED),
            fit(1, 1, 'Quantum drive', 'Spectre', 'Rush', 'Stealth grade A.', CRAFTED),
          ],
        },
      ],
    },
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
    org: 'blightveil',
    tagline: 'No hyperpillows. Just guns.',
    text: 'Drake’s scrapper: a stripped-down light fighter built to out-turn and out-hit ships above its weight.',
    meta: {
      patch: '4.10.3',
      note: 'BlightVeil\u2019s Buccaneer, for skilled pilots hunting enemy Meteors (19 November): all NDB repeaters, with a spinal mount in place of the size 4 gimbal. Their list doesn\u2019t name missiles; these are the common 4.10.3 erkul pick.',
      sources: [
        {
          name: 'BlightVeil\u2019s fit on SPViewer',
          url: 'https://www.spviewer.eu/performance?ship=drak_buccaneer&loadout=hT3JExX7',
        },
        { name: 'erkul.games (missiles)', url: 'https://erkul.games/browse?q=Buccaneer' },
      ],
      groups: [
        {
          name: 'Weapons',
          slots: [
            fit(
              2,
              2,
              'Spinal mount',
              'NDB-28 Repeater',
              'Revenant Gatling',
              'The spinal mount swaps the size 4 gimbal for two size 2s.',
              CRAFTED
            ),
            fit(
              3,
              2,
              'VariPuck S3 gimbal',
              'NDB-30 Repeater',
              'CF-337 Panther Repeater',
              'Strips shields fast.',
              QUALITY
            ),
            fit(1, 2, 'VariPuck S1 gimbal', 'NDB-26 Repeater', 'YellowJacket GT-210 Gatling', undefined, CRAFTED),
          ],
        },
        { name: 'Missiles', slots: [fit(2, 4, 'On the stock racks', 'Dominator II', null, 'EM-seeking.')] },
        {
          name: 'Systems',
          slots: [
            fit(1, 1, 'Power plant', 'Slipstream', 'JS-300', 'Stealth grade A.', CRAFTED, STOCK),
            fit(1, 1, 'Shield', 'FR-66', 'WEB', 'Military grade A: the strongest size 1 shield.', CRAFTED),
            fit(1, 2, 'Cooler', 'SnowBlind', 'Polar', 'Stealth grade A.', CRAFTED),
            fit(1, 1, 'Radar', 'Delphi RS-10', 'Ecouter', 'Or a military-spec radar.'),
            fit(1, 1, 'Quantum drive', 'Spectre', 'Rush', 'Stealth grade A.', CRAFTED),
            fit(1, 1, 'Flight blade', 'TSB', null, 'Or none.'),
          ],
        },
      ],
    },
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
    meta: {
      patch: '4.10.3',
      note: 'Citizen Spooner\u2019s PvP fit from 8 November: ballistic gatlings all round, since ballistics hit through shields, on military grade A components. Without the military blueprints, the same guns run on 7SA \u2018Concord\u2019 shields and a Genoa power plant, both sold in shops.',
      sources: [
        { name: 'Citizen Spooner', url: 'https://www.youtube.com/watch?v=0ZLri0ga80Y' },
        { name: 'erkul.games', url: 'https://erkul.games/browse?q=@pke7x1am' },
      ],
      groups: [
        {
          name: 'Weapons',
          slots: [
            fit(
              4,
              2,
              'VariPuck S4 gimbal',
              'AD4B Ballistic Gatling',
              'Revenant Gatling',
              '4.10 made size 4 gatlings hit about 68% harder.'
            ),
            fit(
              3,
              2,
              'Nose turret',
              'Mantis GT-220 Gatling',
              'Omnisky IX Cannon',
              '4.10 raised its damage per round from 19 to 32.'
            ),
            fit(3, 2, 'Ball turret', 'Mantis GT-220 Gatling', 'Omnisky IX Cannon'),
          ],
        },
        { name: 'Missiles', slots: [fit(4, 2, 'On MSD-414 racks', 'Raptor IV', null)] },
        {
          name: 'Systems',
          slots: [
            fit(1, 2, 'Shield', 'FR-66', 'AllStop', 'Military grade A: the strongest size 1 shield.', QUALITY),
            fit(2, 1, 'Power plant', 'JS-400', 'Maelstrom', 'Military grade A.', QUALITY),
            fit(1, 2, 'Cooler', 'Glacier', 'Bracer', 'Military grade A.', QUALITY),
            fit(1, 1, 'Quantum drive', 'VK-00', 'Eos'),
          ],
        },
      ],
    },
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
    org: 'blightveil',
    tagline: 'Speed and firepower, in RSI’s colours.',
    text: 'RSI’s medium fighter: two size 5 cannons over four size 3s and six missile racks, on a fast, aggressive hull.',
    meta: {
      patch: '4.10.3',
      note: 'BlightVeil\u2019s Meteor, their first ship for skilled pilots (19 November): NDB-30s to strip shields, the Leonids to finish, on quiet stealth parts. BlightVeil expect 4.10 and 5.0 to bring energy weapons back, and maybe a much shorter time to kill. Their list doesn\u2019t name missiles; these are erkul\u2019s top Meteor build\u2019s.',
      sources: [
        {
          name: 'BlightVeil\u2019s fit on SPViewer',
          url: 'https://www.spviewer.eu/performance?ship=rsi_meteor&loadout=LZHi77ee',
        },
        { name: 'erkul.games (missiles)', url: 'https://erkul.games/browse?q=@j0j5irrc' },
      ],
      groups: [
        {
          name: 'Weapons',
          slots: [
            fit(5, 2, 'VariPuck S5 gimbal', 'Leonids Cannon', 'Leonids Cannon', 'Locked to the hull.'),
            fit(3, 4, 'VariPuck S3 gimbal', 'NDB-30 Repeater', 'FL-33 Cannon', 'Strips shields fast.', QUALITY),
          ],
        },
        {
          name: 'Missiles',
          slots: [
            fit(
              2,
              20,
              'On 4\u00d7 MSD-442 and 2\u00d7 MSD-322 racks',
              'Dominator II',
              null,
              'EM-seeking; MSD-442s replace the stock MSD-414s.'
            ),
          ],
        },
        {
          name: 'Systems',
          slots: [
            fit(
              1,
              1,
              'Power plant',
              'Slipstream',
              'Regulus',
              'Stealth grade A, crafted for +3 power pips; a JS-300 if you can\u2019t craft one.',
              PIPS
            ),
            fit(1, 2, 'Shield', 'FR-66', 'AllStop', 'Military grade A: the strongest size 1 shield.', CRAFTED),
            fit(1, 2, 'Cooler', 'SnowBlind', 'Bracer', 'Stealth grade A.', CRAFTED),
            fit(1, 1, 'Radar', 'Delphi RS-10', 'Ecouter', 'Or a military-spec radar.'),
            fit(1, 1, 'Quantum drive', 'Spectre', 'Beacon', 'Stealth grade A.', CRAFTED),
            fit(1, 1, 'Flight blade', 'TSB', null),
          ],
        },
      ],
    },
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
    org: 'blightveil',
    tagline: 'Origin’s first heavy fighter.',
    text: 'Origin elegance with a heavy fighter’s weight: retractable weapons and missiles, and the durability to win a sustained fight.',
    meta: {
      patch: '4.10.3',
      note: 'BlightVeil\u2019s M80, their first ship for newer pilots (21 November): the stock repeaters on crafted military power and shields. For bigger targets, swap to M7A cannons on the size 5s and M6A cannons on the size 4s. BlightVeil\u2019s list doesn\u2019t name missiles; these are the ones the 4.10 erkul builds run.',
      sources: [
        { name: 'BlightVeil\u2019s recommended fits' },
        { name: 'erkul.games (missiles)', url: 'https://erkul.games/browse?q=@r38bjkft' },
      ],
      groups: [
        {
          name: 'Weapons',
          slots: [
            fit(
              5,
              2,
              'VariPuck S5 gimbal',
              'CF-557 Galdereen Repeater',
              'CF-557 Galdereen Repeater',
              'Or M7A cannons for bigger targets.'
            ),
            fit(
              4,
              2,
              'VariPuck S4 gimbal',
              'CF-447 Rhino Repeater',
              'CF-447 Rhino Repeater',
              'Or M6A cannons for bigger targets.'
            ),
          ],
        },
        {
          name: 'Missiles',
          slots: [
            fit(1, 16, 'On the stock MSD-481 racks', 'TaskForce I', null, 'EM-seeking, with a 0.1 s lock.'),
            fit(3, 4, 'On the stock MSD-423 racks', 'Thunderbolt III', null),
          ],
        },
        {
          name: 'Systems',
          slots: [
            fit(
              2,
              2,
              'Power plant',
              'JS-400',
              'DayBreak',
              'Military grade A, crafted for +3 power pips each (+1 each at least).',
              PIPS
            ),
            fit(2, 2, 'Shield', 'FR-76', "5MA 'Chimalli'", 'Military grade A.', CRAFTED),
            fit(2, 1, 'Cooler', 'NightFall', 'Frost-Star EX', 'Stealth grade A.', CRAFTED),
            fit(2, 1, 'Radar', 'Delphi RS-20', 'Chernykh', 'Or a military-spec radar.'),
            fit(2, 1, 'Quantum drive', 'Spicule', 'Torrent', undefined, CRAFTED),
          ],
        },
      ],
    },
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
    meta: {
      patch: '4.10.3',
      note: 'BlightVeil\u2019s Mantis (25 November): quiet stealth power, cooling and quantum drive behind crafted military shields. BlightVeil\u2019s list doesn\u2019t name missiles; these are from a 4.10.3 piracy build.',
      sources: [
        { name: 'BlightVeil\u2019s recommended fits' },
        { name: 'erkul.games (missiles)', url: 'https://erkul.games/browse?q=@f4g0jlr2' },
      ],
      groups: [
        {
          name: 'Weapons',
          slots: [
            fit(
              3,
              2,
              'VariPuck S3 gimbal',
              'CF-337 Panther Repeater',
              'FL-33 Cannon',
              'Or NDB-30 repeaters, or M5A cannons.'
            ),
          ],
        },
        { name: 'Missiles', slots: [fit(2, 8, 'On the stock racks', 'Dominator II', null, 'EM-seeking.')] },
        {
          name: 'Utility',
          slots: [
            fit(1, 1, 'Quantum enforcement', 'Reynie QED', 'Reynie QED', 'Fixed: a 20 km snare and a 5 km dampener.'),
          ],
        },
        {
          name: 'Systems',
          slots: [
            fit(
              1,
              1,
              'Power plant',
              'Slipstream',
              'Regulus',
              'Stealth grade A, crafted for +1 power pip at least, +3 at best.',
              PIPS
            ),
            fit(1, 2, 'Shield', 'FR-66', 'AllStop', 'Military grade A: the strongest size 1 shield.', CRAFTED),
            fit(1, 2, 'Cooler', 'SnowBlind', 'Bracer', 'Stealth grade A.', CRAFTED),
            fit(1, 1, 'Radar', 'Delphi RS-10', 'Ecouter', 'Or a military-spec radar.'),
            fit(1, 1, 'Quantum drive', 'Spectre', 'Beacon', 'Stealth grade A.', CRAFTED),
          ],
        },
      ],
    },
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
    meta: {
      patch: '4.10.3',
      note: 'Two 4.10.3 builds agree: stay quiet, strip shields with NDB-30s, then EMP. One builder crafts the guns, shields and power plant at quality 750. (The Raven EX is a different ship with four guns.)',
      sources: [
        { name: 'erkul.games (Meeps)', url: 'https://erkul.games/browse?q=@xp6xni4x' },
        { name: 'erkul.games (oxygenxx)', url: 'https://erkul.games/browse?q=@2m2japxy' },
      ],
      groups: [
        {
          name: 'Weapons',
          slots: [
            fit(
              3,
              2,
              'VariPuck S3 gimbal',
              'NDB-30 Repeater',
              'Quarreler Cannon',
              'Strips shields fast.',
              QUALITY,
              'M5A Cannon'
            ),
          ],
        },
        { name: 'Utility', slots: [fit(2, 2, 'EMP pod', 'TroMag Burst Generator', 'TroMag Burst Generator')] },
        {
          name: 'Systems',
          slots: [
            fit(
              1,
              2,
              'Shield',
              'Mirage',
              'Shimmer',
              'Stealth grade A; crafted at quality 750 it holds 2,474 HP, up from 2,244.',
              QUALITY
            ),
            fit(
              1,
              1,
              'Power plant',
              'Slipstream',
              'Charger and SonicLite',
              'Stealth grade A; one is enough, so the second slot stays empty.',
              QUALITY
            ),
            fit(1, 1, 'Cooler', 'SnowBlind', 'Bracer', 'Stealth grade A; one is enough.', CRAFTED),
            fit(1, 1, 'Quantum drive', 'Spectre', 'Drift', 'Stealth grade A.', CRAFTED),
          ],
        },
      ],
    },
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

// ---------- Non-crafted fits ----------
// Each card's "Non-crafted" fit is its crafted fit with every part you can't buy swapped for the best one shops sell:
// in the same class a grade down where one is sold (stealth B for stealth A; the best stealth shield sold is C), and
// for military parts, which no shop sells, what the sources fall back to (civilian grade A shields, industrial grade
// A power plants and coolers). Classes and grades are UEX's, shown on the card from shops.json. STOCK keeps the slot's
// stock part (UEX doesn't list radars); null leaves the slot empty (no shop sells flight blades).
export const PURCHASED = {
  'NDB-30 Repeater': 'CF-337 Panther Repeater',
  'NDB-28 Repeater': 'CF-227 Badger Repeater',
  'NDB-26 Repeater': 'CF-117 Bulldog Repeater',
  'FR-66': "7SA 'Concord'",
  'FR-76': "7MA 'Lorica'",
  Mirage: 'Shimmer',
  'JS-300': 'Breton',
  QuadraCell: 'Breton',
  'JS-400': 'Genoa',
  Slipstream: 'DeltaMax',
  Glacier: 'Ultra-Flow',
  SnowBlind: 'VaporBlock',
  NightFall: 'IceBox',
  Spectre: 'Zephyr',
  Spicule: 'Bolt',
  'VK-00': 'Atlas',
  'Delphi RS-10': STOCK,
  'Delphi RS-20': STOCK,
  TSB: null,
};

// ---------- Crafting ----------
// How crafted picks are made (a slot's `craft` in LOADOUTS: { quality } and an optional `note`). `howto` is the
// general line shown under a crafted part; `parts` adds where a part's blueprint comes from, by its name.
// From the 4.10.3 game data as read by verse-base.com and Maverick Sabre Industries' guides (November 2026).
const BY_CONTRACTS = 'Orange- and red-level \u201cProtect/Defend Objects and Escort Employees\u201d contracts.';
const BY_INTERSEC =
  'InterSec\u2019s \u201cTactical Strike Group Needed\u201d missions in Nyx (Senior Contractor rank).';
export const CRAFTING = {
  howto:
    'Craft it from its blueprint at a RediMake Item Fabricator. Material quality runs from 0 to 1000: 500 matches the shop version, and above that each material raises the stat it feeds. PvP builders craft at 750.',
  parts: {
    'FR-66': {
      blueprint:
        'no mission awards it in 4.10.3 (it came from a Foxwell event in 4.8). Without it, run a 7SA \u2018Concord\u2019 (civilian grade A, sold in shops).',
    },
    'FR-76': {
      blueprint:
        'no mission awards it in 4.10.3. Without it, run a 7MA \u2018Lorica\u2019 (civilian grade A, sold in shops).',
    },
    QuadraCell: { blueprint: 'no mission awards it in 4.10.3.' },
    Spectre: { blueprint: 'six missions can drop it.', url: 'https://verse-base.com/crafting/spectre.html' },
    Spicule: { blueprint: 'missions can drop it.', url: 'https://verse-base.com/crafting/spicule.html' },
    Mirage: { blueprint: 'three missions can drop it.', url: 'https://verse-base.com/crafting/mirage.html' },
    Slipstream: { blueprint: 'three missions can drop it.', url: 'https://verse-base.com/crafting/slipstream.html' },
    SnowBlind: { blueprint: 'twelve missions can drop it.', url: 'https://verse-base.com/crafting/snowblind.html' },
    NightFall: { blueprint: 'missions can drop it.', url: 'https://verse-base.com/crafting/nightfall.html' },
    'NDB-30 Repeater': {
      blueprint: 'no mission source is known yet.',
      url: 'https://verse-base.com/crafting/ndb-30-repeater.html',
    },
    'NDB-28 Repeater': {
      blueprint: 'no mission source is known yet.',
      url: 'https://verse-base.com/crafting/ndb-28-repeater.html',
    },
    'NDB-26 Repeater': {
      blueprint: 'no mission source is known yet.',
      url: 'https://verse-base.com/crafting/ndb-26-repeater.html',
    },
    Glacier: { blueprint: BY_CONTRACTS },
    Avalanche: { blueprint: BY_CONTRACTS },
    'JS-300': { blueprint: BY_INTERSEC },
    'JS-400': { blueprint: BY_INTERSEC },
  },
  sources: [
    { name: 'verse-base.com', url: 'https://verse-base.com/crafting.html' },
    { name: 'Maverick Sabre Industries', url: 'https://mavericksabreindustries.com/guides/crafting/' },
  ],
};

// ---------- Piracy report ----------
// The hot spots on the piracy report's nav map (Piracy.jsx, NavMap.jsx; the systems are in systems.js). Each spot is in
// one `system` and marks the places in `at` (body ids from systems.js, which are their labels' slugs; a belt is marked
// along itself) with a zone of radius `zone` px, joined in order by a route line when `route` is set (a run between
// them). `kind` is the kind of target, `short` the map label, `prize` what they carry, `steps` the play, and `crew`
// the ships to bring: ids of the meta report's piracy groups, or { name, ships, note } of the spot's own. `from`
// credits who reported it and `sources` links where it was checked (videos, guides, UEX prices).
export const PIRACY = {
  patch: 'Alpha 4.10',
  updated: '2026-12-02',
  summary:
    'Where the prizes are this patch: the hot spots in Stanton, Pyro and Nyx, what the targets carry and how to take it. Pick a system, then a red zone for the play.',
  network: {
    title: 'The jump network',
    text: 'Three systems joined by jump gateways. Stanton is UEE space, where every hit earns a CrimeStat; Pyro is lawless, and Nyx answers only to the People’s Alliance.',
    hint: 'Pick a system on the map or in the tabs. Inside one, pick a red zone for its briefing, or a jump point to travel on.',
  },
  spots: [
    // ----- Pyro -----
    {
      id: 'rab-gold',
      system: 'pyro',
      at: [
        'rab-alpha',
        'rab-bravo',
        'rab-charlie',
        'rab-delta',
        'rab-echo',
        'rab-foxtrot',
        'rab-gulf',
        'rab-helio',
        'rab-ignition',
        'rab-ion',
        'rab-jak',
        'rab-kilo',
        'rab-lamda',
        'rab-lynx',
        'rab-mat',
        'rab-november',
        'rab-over',
        'rab-point',
        'rab-quagmire',
        'rab-roth',
        'rab-sierra',
        'rab-tung',
        'rab-ultra',
        'rab-victory',
        'rab-whiskey',
        'rab-xeno',
        'rab-york',
        'rab-zeta',
        'rab-cook',
      ],
      zone: 11,
      kind: 'Gold farmers',
      name: 'Gold runs at the RAB sites',
      short: 'Gold runs',
      where: 'Pyro · the 29 remote asteroid bases (RAB)',
      prize: 'A Freelancer full of gold: around 66 SCU, about 2M aUEC.',
      what: 'Bit Zeros, a hacker gang, sell the coordinates to a gold heist: “Easy Pickings” (13,500 aUEC) or “Goods for the Getting” (33,000). Each sends the crew into a remote asteroid base, past its guards, to a Freelancer loaded with gold in the locked hangar. The bases aren’t instanced, so anyone who turns up can get at the same hangar. Twelve of the 29 are in the region round Pyro V.',
      steps: [
        'Jump between the RAB sites (search “RAB” on the starmap) and look for ships with names parked by the asteroid base.',
        'Active player names mean they’re likely running the mission.',
        'Wait for them by the hangar doors.',
        'When the Freelancer comes out, QED it or EMP it.',
        'Board it and kill the crew, then haul the prize away yourself or transfer the gold to your prize ship.',
        'If they load the gold into their own hauler in the hangar instead, it’s the hauler you hit on the way out.',
      ],
      crew: ['interdiction', 'emp', 'prize'],
      risk: 'Lawless, so no CrimeStat, but turrets cover each base’s main airlock and NPC guards are inside. Farmers bring escorts, and other crews camp the same bases for the same gold.',
      from: { label: 'Reported by Zen' },
      sources: [
        { label: 'Goods for the Getting (VerseBase)', href: 'https://verse-base.com/missionen/goods-for-the-getting.html' },
        { label: 'Bit Zeros (Star Citizen Wiki)', href: 'https://starcitizen.tools/Bit_Zeros' },
        { label: 'RAB gold, Boggs024 (Aug 2026)', href: 'https://www.youtube.com/watch?v=C4wpHBnM3Ig' },
      ],
    },
    {
      id: 'seed-run',
      system: 'pyro',
      at: ['ignis', 'pyro-iv'],
      route: true,
      kind: 'Trade run',
      name: 'The seed run',
      short: 'Seed run',
      where: 'Pyro · Ashland (Ignis) to Chawla’s Beach (Pyro IV)',
      prize: 'CK13-GID seed blend by the hold-load, plus E’tam and Neon bought at Ashland.',
      what: 'Haulers buy CK13 seeds at Ashland on Ignis for about 2,500 aUEC an SCU and sell them at Chawla’s Beach on Pyro IV for 7,000, up to 1,200 SCU at a time. The run is short and busy, and gold sells at Ashland too, so the traffic round Pyro V never stops.',
      steps: [
        'Watch Ashland’s traffic from high orbit over Ignis.',
        'Let a laden hauler climb out of the atmosphere before you commit: the ground defences fire railguns.',
        'Snare it on the short quantum hop to Pyro IV, dampen it, and board.',
        'Contract cargo isn’t worth the fight: go for haulers trading for themselves.',
      ],
      crew: ['interdiction', 'emp', 'prize'],
      risk: 'The big seed haulers fly in convoys: an Idris, a Polaris and M80s have been seen escorting them.',
      sources: [
        { label: 'DeadDriftDaveO, Ashland (Nov 2026)', href: 'https://www.youtube.com/watch?v=dSCX-RaR5Lc' },
        { label: 'DeadDriftDaveO, Ashland (Sep 2026)', href: 'https://www.youtube.com/watch?v=olH2cbf_3Lk' },
        { label: 'Prices from UEX', href: 'https://uexcorp.space' },
      ],
    },
    {
      id: 'atlasium-run',
      system: 'pyro',
      at: ['pyro-i', 'terminus'],
      route: true,
      kind: 'Trade run',
      name: 'The Atlasium run',
      short: 'Atlasium',
      where: 'Pyro · Rustville (Pyro I) to Last Landings (Terminus)',
      prize: 'Atlasium, about 72,000 aUEC an SCU to buy and 94,000 to sell: one of the richest cargoes traded in Pyro.',
      what: 'Atlasium and Neon are bought at Rustville on Pyro I and sold across the system at Last Landings on Terminus, or carried on to Levski in Nyx for more. It’s the longest quantum leg in Pyro, which gives a snare plenty of road.',
      steps: [
        'Sit a Mantis on the quantum line between Pyro I and Terminus.',
        'Pull the hauler out of quantum, hold it with the dampener, then disable and board.',
        'Or wait at Last Landings for them to arrive: it works both ways, and pirates selling there have been ambushed too.',
      ],
      crew: ['interdiction', 'emp', 'prize'],
      risk: 'Rustville fires missiles and station guns at anyone starting a fight close in. Lawless: no CrimeStat, no help.',
      sources: [
        { label: 'DeadDriftDaveO, Rustville (Oct 2026)', href: 'https://www.youtube.com/watch?v=kupMYiS1iOE' },
        { label: 'DeadDriftDaveO, Last Landings (Sep 2026)', href: 'https://www.youtube.com/watch?v=pnDBBH7CclA' },
        { label: 'Prices from UEX', href: 'https://uexcorp.space' },
      ],
    },
    {
      id: 'stanton-jump',
      system: 'pyro',
      at: ['stanton-gateway'],
      zone: 26,
      kind: 'Chokepoint',
      name: 'The Stanton jump',
      short: 'Stanton jump',
      where: 'Pyro · Stanton Gateway',
      prize: 'Whatever crosses: gold bound for Area18, Stileron ore, Neon.',
      what: 'Everything between Pyro and Stanton funnels through this one jump. A ship lining up to open the gate drops its shields for a moment as it enters nav mode, and that’s the opening.',
      steps: [
        'Wait in stealth near the gateway, out of its armistice zone and turret cover.',
        'Pick a laden hauler lining up for the jump.',
        'Hit it with distortion while its shields are down, then board.',
      ],
      crew: ['interdiction', 'specialist', 'prize'],
      risk: 'The gateway is a UEE station with an armistice zone and turrets, and on the Stanton side the same hit earns a CrimeStat.',
      sources: [
        { label: 'The Ministry, jump point piracy (May 2026)', href: 'https://www.youtube.com/watch?v=DgPSHpZKfAg' },
        { label: 'The Ministry (Apr 2026)', href: 'https://www.youtube.com/watch?v=BiPs0mmp2QA' },
      ],
    },
    // ----- Stanton -----
    {
      id: 'gold-road',
      system: 'stanton',
      at: ['pyro-gateway', 'arccorp'],
      route: true,
      kind: 'Trade run',
      name: 'The gold road',
      short: 'Gold road',
      where: 'Stanton · Pyro Gateway to Area18 (ArcCorp)',
      prize: 'Pyro’s gold on its way to market: Area18’s TDD buys 840 SCU at about 31,000 aUEC, the biggest gold buyer in the verse.',
      what: 'Gold farmed in Pyro comes through the Pyro Gateway and most of it heads for Area18. One 40M aUEC haul to Stanton has been filmed. The route is short, and it runs through UEE space.',
      steps: [
        'Let the hauler clear the gateway’s armistice zone.',
        'Snare it on the quantum line to ArcCorp, away from comm array cover if you can.',
        'Disable, board, and get the gold back across the jump before the bounty hunters arrive.',
      ],
      crew: ['interdiction', 'emp', 'prize'],
      risk: 'CrimeStat: every hit here is a crime, and from level 3 a bounty. GrimHEX buys gold, at about 26,000, if you’d rather not cross back.',
      sources: [
        { label: '40M aUEC gold haul to Stanton (Oct 2026)', href: 'https://www.youtube.com/watch?v=RshOKbdaVsc' },
        { label: 'Prices from UEX', href: 'https://uexcorp.space' },
      ],
    },
    {
      id: 'cru-l1',
      system: 'stanton',
      at: ['cru-l1'],
      kind: 'Snare line',
      name: 'CRU-L1 snare lines',
      short: 'CRU-L1',
      where: 'Stanton · CRU-L1 Ambitious Dream (Crusader L1)',
      prize: 'Haulers carrying construction materials to the refinery and trade station, and the odd Spirit C1 full of E’tam.',
      what: 'CRU-L1 is a refinery and trade stop between Crusader and the inner system, and quantum routes to it are easy to sit across. Pirates have shot the cargo spindles off a Hull B here and pulled a C1 out of Crusader’s atmosphere.',
      steps: [
        'Pick a quantum line into CRU-L1 that’s outside the station’s physics grid and away from comm array cover.',
        'Snare with a Mantis or dampen with a Sabre Raven EX.',
        'Disable with distortion and board, or shoot the spindles off a Hull B and tractor the boxes.',
      ],
      crew: ['interdiction', 'emp', { name: 'Haul', ships: ['SRV'], note: 'Its tractor beam pulls the loose boxes in.' }],
      risk: 'CrimeStat applies, and the station is an armistice zone. Keep out of comm array range and the crime may never register.',
      sources: [
        { label: 'DeadDriftDaveO, CRU-L1 (Sep 2026)', href: 'https://www.youtube.com/watch?v=hrzL-9q8Ep8' },
        { label: 'SPECTRE piracy guide', href: 'https://www.specr.eu/piracy.html' },
      ],
    },
    // ----- Nyx -----
    {
      id: 'nyx-market',
      system: 'nyx',
      at: ['pyro-gateway', 'levski', 'stanton-gateway'],
      route: true,
      kind: 'Sell run',
      name: 'Into the Nyx market',
      short: 'Nyx market',
      where: 'Nyx · Pyro Gateway, Levski and Stanton Gateway',
      prize: 'Top prices pull the best cargo here: gold at the Pyro Gateway (about 31,000), Atlasium at Levski (99,000), Quantanium at the Stanton Gateway (150,000).',
      what: 'Nyx pays the most for what Pyro and Stanton produce, so haulers carry their best cargo in through the two gateways and across the Glaciem Ring to Levski. Mongrel Horde ran an interdiction line from the Stanton Gateway to Levski when Nyx opened. This one is read from prices more than from reported hits.',
      steps: [
        'Snare the run from a gateway to Levski, clear of both armistice zones.',
        'Quantanium haulers coming in from Stanton carry the most valuable cargo of the three.',
      ],
      crew: ['interdiction', 'emp', 'prize'],
      risk: 'People’s Alliance space: their laws fine stolen goods and unauthorised interdiction, though how far they reach is unclear. Fewer reported hits than Pyro, so less is known.',
      sources: [
        { label: 'Mongrel Horde, Nyx interdiction (Dec 2025)', href: 'https://www.youtube.com/watch?v=3DFTgaK0IaU' },
        { label: 'Prices from UEX', href: 'https://uexcorp.space' },
      ],
    },
  ],
};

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
    // Shown one at a time as two Arrows fly past (Pillars.jsx), each with a clip from `clips` (its `video`).
    pillars: [
      {
        title: 'Meta, not roleplay',
        text: 'Efficient strategies, optimal tactics, effective play. Every fight is a problem to solve.',
        clip: 'dogfight',
      },
      {
        title: 'Always improving',
        text: 'Sharper flying and tighter calls, and new plans the moment a patch moves the meta.',
        clip: 'fleet',
      },
      {
        title: 'Respect in the ranks',
        text: 'Camaraderie first. Every member is treated with respect, whatever their rank.',
        clip: 'loop',
      },
      {
        title: 'The honourable villain',
        text: 'Other orgs will view your tactics with disdain. Wear it.',
        clip: 'boarding',
      },
    ],
    // Muted loops cut from the "vs Hyperion" video (public/uploads/starcitizen/blightveil/<video>.webm/.mp4/.webp).
    clips: [
      { video: 'dogfight', title: 'Dogfights', text: 'Merge, track, kill.' },
      { video: 'fleet', title: 'Fleet fights', text: 'Called targets, focused fire.' },
      { video: 'loop', title: 'Wing work', text: 'Fly as one, cover each other.' },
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
    // The job, told on a stage as two Mantises fly past (Pillars.jsx), each step with a clip from `reel`.
    steps: [
      { title: 'Interdict', text: 'The Mantis snares the target out of quantum and dampens its jump.', clip: 'hunt' },
      { title: 'Disable', text: 'Escorts strip its shields and thrusters before it can run.', clip: 'burn' },
      { title: 'Board', text: 'Breach the hull, clear the decks, take the bridge.', clip: 'close' },
      { title: 'Haul', text: 'Move the cargo, sell it on, leave before anyone answers the call.', clip: 'wreck' },
    ],
    // Muted portrait loops cut from two of the crew's Shorts, "Just a Bit of Soft Play" and "Hyundai Another Day", past
    // their title cards and before their end cards (public/uploads/starcitizen/cross-section/<video>.webm/.mp4/.webp).
    reel: [
      { video: 'hunt', title: 'Just a Bit of Soft Play', text: 'Closing on the target.' },
      { video: 'burn', title: 'Hyundai Another Day', text: 'Shields gone, hull burning.' },
      { video: 'close', title: 'Just a Bit of Soft Play', text: 'Nothing left to run with.' },
      { video: 'wreck', title: 'Hyundai Another Day', text: 'Crime committed. Another day.' },
    ],
    values: [
      { title: 'Small crew', text: 'Everyone knows everyone, and everyone has a job.' },
      { title: 'Good comms', text: 'Clear calls, short chatter, no surprises.' },
      { title: 'Better decisions', text: 'Pick the target, pick the moment, pick the exit.' },
    ],
  },
};
