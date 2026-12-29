// The gameplay guide's sections. Kept apart from data.js (no Vite-only code) so
// scripts/gen-guide-pages.mjs can import it.

// Each section is its own page at /zenderal/guide/<id>/; `npm run gen:guide` writes their
// HTML (title and link-preview tags from `title` and `desc`). `desc` also fills the
// guide overview's cards and the page header, and `img` (under public/uploads/) is its card art;
// cards without one show the emblem as a placeholder. `bg` (in
// zenderal/screenshots/backgrounds/, or a path under uploads/) and `bgPos` set the page's header shot (default: the Jespar shot). `video` adds a looping clip over that shot (`<name>.webm`/`.mp4` in the same folder).
export const SECTIONS = [
  { id: 'races', title: 'Races', group: 'Character', img: 'zenderal/screenshots/backgrounds/races-collage.webp', bg: 'races-collage.webp', bgPos: 'center 15%', desc: 'The five cultures, their starting stats, regeneration and cultural bonuses.' },
  { id: 'affinities', title: 'Affinities', group: 'Character', img: 'zenderal/screenshots/backgrounds/affinities.webp', bg: 'affinities.webp', bgPos: 'center max(-2.7vw, 100%)', desc: 'What each affinity does and which skill trees unlock it.' },
  { id: 'perks', title: 'Perk Trees', group: 'Character', img: 'zenderal/screenshots/backgrounds/perks.webp', bg: 'perks.webp', desc: 'Every skill tree as its constellation, with each perk and its requirements.' },
  { id: 'prophecy', title: 'Prophecy Talents', group: 'Character', img: 'guide/prophecy/trees/radial-map.webp', bg: 'guide/prophecy/trees/radial-map.webp', bgPos: 'center 50%', desc: 'Eleven talent trees, each built around a playstyle, with a build planner.' },
  { id: 'traits', title: 'Traits', group: 'Character', img: 'zenderal/screenshots/backgrounds/traits.webp', bg: 'traits.webp', desc: 'An upside and a downside each, chosen at the start and built around.' },
  { id: 'books', title: 'Learning Books', group: 'Character', img: 'zenderal/screenshots/backgrounds/reading.webp', bg: 'reading.webp', bgPos: 'center 45%', desc: 'How Learning and Crafting Points are spent, and what each book tier caps.' },
  { id: 'combat', title: 'For Honor Reforged', group: 'Combat', img: 'zenderal/screenshots/backgrounds/castle.webp', bg: 'castle.webp', desc: 'For Honor Reforged melee: timing, positioning, poise and status effects.' },
  { id: 'firearms', title: 'Firearms', group: 'Combat', img: 'zenderal/screenshots/backgrounds/musket.webp', bg: 'musket.webp', desc: 'Pistols and rifles: damage, how Archery scales them, and their recipes.' },
  { id: 'magic', title: 'Magic & Spell Packs', group: 'Combat', img: 'zenderal/screenshots/backgrounds/mage-cast-lightning.webp', bg: 'mage-cast-lightning.webp', bgPos: 'center 38%', desc: 'The spell packs, every tome-taught spell and the vendors that sell them.' },
  { id: 'basics', title: 'Basic Mechanics', group: 'Gear', img: 'zenderal/screenshots/backgrounds/warrior.webp', bg: 'warrior.webp', desc: 'Stamina, food, Arcane Fever, levelling and bounties: what to know in your first hours.' },
  { id: 'armor-sets', title: 'Unique Armor', subtitle: 'Set Bonuses', group: 'Gear', img: 'zenderal/screenshots/backgrounds/armor.webp', bg: 'armor.webp', bgPos: 'center 25%', desc: 'Heavy, light and mage sets, their pieces and their set bonuses.' },
  { id: 'uniques', title: 'Mythic Unique Weapons', group: 'Gear', img: 'guide/uniques/card.webp', bg: 'guide/uniques/card.webp', desc: 'The unique weapons Zenderal adds: their effects, a 3D model of each, and where to find them.' },
  { id: 'keybindings', title: 'Keybindings', group: 'Controls', img: 'zenderal/screenshots/backgrounds/keybindings.webp', bg: 'keybindings.webp', video: 'keybindings-loop', desc: 'The keyboard and mouse layout, on a map you can hover or tap.' },
  { id: 'controller', title: 'Controller Support', group: 'Controls', img: 'zenderal/screenshots/backgrounds/controller.webp', bg: 'controller.webp', video: 'controller-loop', desc: 'Turn on the Controller Layout mod and play on a controller, with the full button layout.' },
  { id: 'together', title: 'Zenderal Together', group: 'Co-op', img: 'zenderal/screenshots/backgrounds/ark-with-jespar.webp', bg: 'ark-with-jespar.webp', desc: 'Play with friends: host a server, join over Radmin VPN, and what to know first.' },
];

// Old section ids (and the folded-in Spells page), so links made before the rename still land.
export const SECTION_ALIASES = { race: 'races', armor: 'armor-sets', keys: 'keybindings', spells: 'magic' };

export const SECTION_GROUPS = ['Character', 'Combat', 'Gear', 'Controls', 'Co-op'];

// The five disciplines of magic: one page each under the Magic section, /zenderal/guide/magic/<id>/
// (written by `npm run gen:guide`). `school` is the tome data's discipline name; the text follows Enderal's
// own Disciplines of Magic books (zenderal-patches arch-docs/enderal/magic-schools.md).
export const MAGIC_DISCIPLINES = [
  { id: 'elementalism', school: 'Elementalism', title: 'Elementalism', standing: 'Legal',
    desc: 'Fire, frost, lightning and earth, drawn from the surroundings rather than the mage. The most widespread discipline and the most offensive.' },
  { id: 'light-magic', school: 'Light Magic', title: 'Light Magic', standing: 'Thaumaturgy',
    desc: 'Healing, wards and holy light against the undead. The most prestigious art, and the one that raises Arcane Fever the most.' },
  { id: 'mentalism', school: 'Mentalism', title: 'Mentalism', standing: 'Thaumaturgy',
    desc: 'Hardened air, telekinesis and impulse: barriers, pushes, pulls and movement. Hard to master, since every effect must be held.' },
  { id: 'entropy', school: 'Entropy', title: 'Entropy', standing: 'Sinistra, forbidden',
    desc: 'Life and death: Lost Ones raised from the dead, conjured creatures and necromancy. A capital offence, and it draws on the caster’s own life.' },
  { id: 'psionics', school: 'Psionics', title: 'Psionics', standing: 'Sinistra, forbidden',
    desc: 'Other minds: fear, calm, illusions and copies that the victim cannot tell from the real thing.' },
];
