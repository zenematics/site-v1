// Prophecy talent trees, generated from ZenProphecyUI.json in the installed list's MO2 mod
// `Zenderal - Patch Collection` (zenderal-patches src/ProphecyV3/data/SKSE/Plugins/). Nodes are in unlock
// order; `id` and `parents` are the game's node indexes; `excludes` are talents it can't be learned with. x/y are
// radial-map units (y up, start point at 0,0); `side` places the label (0 below, 1 above, 2 right, 3 left); `routes`
// bend a prerequisite line through waypoints. Art: public/uploads/guide/prophecy/ (`bg` only for trees with their own banner).
export const PROPHECY_EXTENT = 76.58;

export const PROPHECY_TREES = [
 {
  "id": "faith",
  "name": "Faith",
  "tagline": "Holy light, sacred wards and smiting.",
  "color": "#e8c46e",
  "bg": "faith.webp",
  "label": [
   0,
   65.64
  ],
  "routes": [
   {
    "from": 1,
    "to": 3,
    "via": [
     [
      0,
      56.24
     ]
    ]
   },
   {
    "from": 1,
    "to": 5,
    "via": [
     [
      0,
      56.24
     ]
    ]
   },
   {
    "from": 3,
    "to": 9,
    "via": [
     [
      0,
      56.24
     ]
    ]
   },
   {
    "from": 5,
    "to": 9,
    "via": [
     [
      0,
      56.24
     ]
    ]
   },
   {
    "from": 7,
    "to": 8,
    "via": [
     [
      0,
      58.64
     ]
    ]
   }
  ],
  "nodes": [
   {
    "id": 0,
    "name": "Consecrate Dead",
    "desc": "Grants the \"Consecrate Dead\" spell: cast it on a corpse to burn it to ash with holy light and restore 30 Health, Mana and Stamina. Undead it strikes take 15 damage and stagger.",
    "parents": [],
    "x": 0,
    "y": 50.64,
    "side": 2,
    "img": "consecratedead.webp"
   },
   {
    "id": 2,
    "name": "Inner Light",
    "desc": "Your maximum Mana is increased by 25.",
    "parents": [
     0
    ],
    "x": 0,
    "y": 48.24,
    "side": 0,
    "stat": true
   },
   {
    "id": 1,
    "name": "Devotion",
    "desc": "Your Light Magic skill is increased by 10.",
    "parents": [
     0
    ],
    "x": 0,
    "y": 53.44,
    "side": 2,
    "stat": true
   },
   {
    "id": 3,
    "name": "Righteous Path",
    "desc": "While you block with a spell or nothing in your left hand, a ward of sunlight surrounds you: you gain 25% resistance to magic and immunity to disease, and each attacker you block is struck by a beam of light that leaps between enemies for 20 damage, for 10 Mana (with less, you simply block).",
    "parents": [
     1
    ],
    "x": -2.6,
    "y": 56.24,
    "side": 0,
    "img": "righteouspath.webp"
   },
   {
    "id": 5,
    "name": "Smite",
    "desc": "Your hits with silver weapons have a 15% chance to call down a pillar of holy light on the target: 40 damage, while beams of light strike the enemies around it for 10 each. Undead take double damage. Enemies the light strikes lose half their armor and 25 points of magic resistance for 10 seconds.",
    "parents": [
     1
    ],
    "x": 2.6,
    "y": 56.24,
    "side": 2,
    "img": "smite.webp"
   },
   {
    "id": 4,
    "name": "Blessed Vigour",
    "desc": "Your maximum Health is increased by 25.",
    "parents": [
     3
    ],
    "x": -5.2,
    "y": 56.24,
    "side": 3,
    "stat": true
   },
   {
    "id": 9,
    "name": "Templar",
    "desc": "Once every 90 seconds, dropping below 25% Health makes you immune to damage for 6 seconds, then heals you for 100 Health.",
    "parents": [
     3,
     5
    ],
    "x": 0,
    "y": 58.64,
    "side": 2,
    "img": "templar.webp"
   },
   {
    "id": 6,
    "name": "Mending Grace",
    "desc": "Your Health regenerates 25 percent faster.",
    "parents": [
     5
    ],
    "x": 5.2,
    "y": 56.24,
    "side": 2,
    "stat": true
   },
   {
    "id": 10,
    "name": "Serenity",
    "desc": "Your Mana regenerates 10 percent faster.",
    "parents": [
     9
    ],
    "x": -1.9,
    "y": 58.64,
    "side": 3,
    "stat": true
   },
   {
    "id": 7,
    "name": "Warding Faith",
    "desc": "You gain 10% resistance to magic.",
    "parents": [
     9
    ],
    "x": 1.9,
    "y": 58.64,
    "side": 2,
    "stat": true
   },
   {
    "id": 8,
    "name": "Wrath of the Lightborn",
    "desc": "Grants the \"Wrath of the Lightborn\" talent (10 minutes cooldown, 25% Arcane Fever): for 60 seconds, bolts of sunlight strike enemies within 20 feet of you for 40 damage each. Undead take double damage.",
    "parents": [
     7
    ],
    "x": 0,
    "y": 61.04,
    "side": 2,
    "level": 30,
    "img": "wrathofthelightborn.webp"
   }
  ]
 },
 {
  "id": "firearms",
  "name": "Firearms",
  "tagline": "Muskets, powder and lead.",
  "color": "#cd8c50",
  "bg": "firearms.webp",
  "label": [
   39,
   60.69
  ],
  "routes": [],
  "nodes": [
   {
    "id": 11,
    "name": "Quick Reload",
    "desc": "You reload muskets 30% faster.",
    "parents": [],
    "x": 27.38,
    "y": 42.6,
    "side": 3,
    "img": "quickreload.webp"
   },
   {
    "id": 13,
    "name": "Powder Lungs",
    "desc": "Your maximum Stamina is increased by 25.",
    "parents": [
     11
    ],
    "x": 29.81,
    "y": 40.95,
    "side": 0,
    "stat": true
   },
   {
    "id": 12,
    "name": "Steady Aim",
    "desc": "Your Marksman skill is increased by 10.",
    "parents": [
     11
    ],
    "x": 28.95,
    "y": 44.92,
    "side": 3,
    "stat": true
   },
   {
    "id": 14,
    "name": "Elemental Rounds",
    "desc": "Your musket hits deal 10 extra fire damage (your pistol shots too, once you know Hair Trigger).",
    "parents": [
     12
    ],
    "x": 30.3,
    "y": 47.39,
    "side": 3,
    "img": "elementalrounds.webp"
   },
   {
    "id": 16,
    "name": "Bleeding Shot",
    "desc": "Your musket hits make living targets bleed for 50 damage over 5 seconds (your pistol shots too, once you know Hair Trigger).",
    "parents": [
     12
    ],
    "x": 32.37,
    "y": 46.46,
    "side": 2,
    "img": "bleedingshot.webp"
   },
   {
    "id": 18,
    "name": "Ricochet Rounds",
    "desc": "Your pistol shots have a 25% chance to ricochet off their target into another enemy up to 45 feet away, hitting it with the same shot.",
    "parents": [
     12
    ],
    "x": 31.38,
    "y": 43.26,
    "side": 2,
    "img": "ricochetrounds.webp"
   },
   {
    "id": 15,
    "name": "Quick Breath",
    "desc": "Your Stamina regenerates 25 percent faster.",
    "parents": [
     14
    ],
    "x": 27.94,
    "y": 47.66,
    "side": 3,
    "stat": true
   },
   {
    "id": 24,
    "name": "Run and Gun",
    "desc": "You move at full speed while aiming a musket.",
    "parents": [
     14,
     16
    ],
    "x": 31.94,
    "y": 49.9,
    "side": 3,
    "img": "runandgun.webp"
   },
   {
    "id": 19,
    "name": "Hair Trigger",
    "desc": "Your pistol shots are another 25% likelier to ricochet, and Elemental Rounds and Bleeding Shot work with your pistols too.",
    "parents": [
     18
    ],
    "x": 34.48,
    "y": 43.58,
    "side": 2,
    "img": "hairtrigger.webp"
   },
   {
    "id": 17,
    "name": "Leather Duster",
    "desc": "Your armor rating is increased by 40.",
    "parents": [
     16
    ],
    "x": 34.67,
    "y": 46.1,
    "side": 3,
    "stat": true
   },
   {
    "id": 25,
    "name": "Bandolier",
    "desc": "Your carry weight is increased by 25.",
    "parents": [
     24
    ],
    "x": 36.08,
    "y": 52.65,
    "side": 3,
    "stat": true
   },
   {
    "id": 26,
    "name": "Hardened Nerves",
    "desc": "Your maximum Health is increased by 25.",
    "parents": [
     24
    ],
    "x": 33.78,
    "y": 52.76,
    "side": 3,
    "stat": true
   },
   {
    "id": 20,
    "name": "Point Blank",
    "desc": "Your pistol hits on an enemy within 12 feet deal 50% more damage and stagger it.",
    "parents": [
     19
    ],
    "x": 36.86,
    "y": 45.34,
    "side": 2,
    "img": "pointblank.webp"
   },
   {
    "id": 21,
    "name": "Blade and Barrel",
    "desc": "A melee hit reloads your pistols at once (once every 15 seconds), and a pistol hit makes your next melee hit within 3 seconds deal 25% more damage.",
    "parents": [
     19
    ],
    "x": 36.14,
    "y": 47.77,
    "side": 2,
    "img": "bladeandbarrel.webp"
   },
   {
    "id": 27,
    "name": "Deadeye",
    "desc": "A musket shot at a target you haven't shot in the last 10 seconds is a critical strike that deals triple critical damage, and its weapon enchantments are twice as strong.",
    "parents": [
     26
    ],
    "x": 36.03,
    "y": 56.07,
    "side": 2,
    "level": 30,
    "img": "deadeye.webp"
   },
   {
    "id": 22,
    "name": "Coup de Grace",
    "desc": "Your pistol hits deal double damage to enemies that are staggered, knocked down, bleeding out or below 25% Health.",
    "parents": [
     20,
     21
    ],
    "x": 38.66,
    "y": 47.99,
    "side": 2,
    "img": "coupdegrace.webp"
   },
   {
    "id": 23,
    "name": "Fan the Hammer",
    "desc": "Grants the \"Fan the Hammer\" talent (200 seconds cooldown): for 6 seconds time slows around you, your pistols reload at once and every pistol hit ricochets into another enemy.",
    "parents": [
     22
    ],
    "x": 39.43,
    "y": 50.85,
    "side": 2,
    "level": 30,
    "img": "fanthehammer.webp"
   }
  ]
 },
 {
  "id": "artificer",
  "name": "Artificer",
  "tagline": "Traps, smoke and clockwork.",
  "color": "#bea569",
  "bg": "gadgets.webp",
  "label": [
   65.8,
   30.05
  ],
  "routes": [],
  "nodes": [
   {
    "id": 28,
    "name": "Explosive Tripwire",
    "desc": "Grants the \"Explosive Tripwire\" power: set a tripwire in front of you that stays until something trips it (5 at most; another replaces the oldest). When tripped, it snaps and knocks everyone it hits to the ground, and an enemy who trips it sets off an explosion that deals 40 damage plus 6 for each of your levels. Your gadgets run on a Gadget Battery: the tripwire, Landmines and Cryo Grenade each take 25% of it and work from 25% charge; the rest need it full. The charge is spent the moment you use a gadget and starts coming back at once, from empty in 3 minutes. Every hit you land with lightning damage puts 1% back (channelled lightning 1% a second), and every enemy you kill with it another 5%.",
    "parents": [],
    "x": 46.06,
    "y": 21.04,
    "side": 3,
    "img": "tripwire.webp"
   },
   {
    "id": 30,
    "name": "Toolbelt",
    "desc": "Your carry weight is increased by 30.",
    "parents": [
     28
    ],
    "x": 43.88,
    "y": 20.04,
    "side": 0,
    "stat": true
   },
   {
    "id": 29,
    "name": "Tinkerer",
    "desc": "Your Handicraft skill is increased by 10.",
    "parents": [
     28
    ],
    "x": 48.25,
    "y": 22.03,
    "side": 3,
    "stat": true
   },
   {
    "id": 38,
    "name": "Landmines",
    "desc": "Grants the \"Landmines\" power: for 25% of the Gadget Battery, throw a landmine wherever you aim (3 laid at most; another replaces the oldest). An enemy that comes within 9 feet of one sets it off: a blast that deals 40 damage plus 6 for each of your levels, makes everyone caught in it bleed, and throws enemies no higher than your level off their feet. Everyone caught loses 50% Magic Resistance for 120 seconds.",
    "parents": [
     29
    ],
    "x": 45.71,
    "y": 26.15,
    "side": 3,
    "img": "landmines.webp"
   },
   {
    "id": 31,
    "name": "Smokescreen",
    "desc": "Grants the \"Smokescreen\" power: on a full Gadget Battery, create a 35-foot cloud of smoke for 30 seconds and turn invisible for 10 seconds, for half the battery. Those inside the cloud are blinded and cannot see sneaking targets, and your sneak attacks against them deal 50% more damage.",
    "parents": [
     29
    ],
    "x": 49.07,
    "y": 25.05,
    "side": 3,
    "img": "smokescreen.webp"
   },
   {
    "id": 34,
    "name": "Utility Droid",
    "desc": "Grants the \"Utility Droid\" power: on a full Gadget Battery, throw out a mechanical spider that follows you, heals you, staggers enemies around it and now and then finds a Spare Part for you (at most one every 3 hours). It costs the whole battery and lasts 5 minutes, then comes apart. Using the power again calls it back to you.",
    "parents": [
     29
    ],
    "x": 51.06,
    "y": 20.68,
    "side": 2,
    "img": "utilitydroid.webp"
   },
   {
    "id": 39,
    "name": "Cryo Grenade",
    "desc": "Grants the \"Cryo Grenade\" power: for 25% of the Gadget Battery, throw a grenade of frost that primes your enemies for what follows: everyone it touches loses half their armor and 25% Shock Resistance for 120 seconds. Lesser enemies, those no higher than your level and never bosses or unique enemies, also freeze solid for 6 seconds, and your next hit on a frozen enemy shatters it. The frost itself deals only 25 damage.",
    "parents": [
     29
    ],
    "x": 49.69,
    "y": 17.42,
    "side": 0,
    "img": "cryogrenade.webp"
   },
   {
    "id": 37,
    "name": "Silent Mender",
    "desc": "Your Utility Droid never fights: it does not attack or stagger enemies, and they never detect it. It heals you twice as much, every 2 seconds. You can learn only one of Silent Mender and Juggernaut Chassis.",
    "parents": [
     34
    ],
    "excludes": [
     36
    ],
    "x": 51.06,
    "y": 18.04,
    "side": 0,
    "img": "silentmender.webp"
   },
   {
    "id": 35,
    "name": "Riveted Plating",
    "desc": "Your armor rating is increased by 40.",
    "parents": [
     34
    ],
    "x": 54.83,
    "y": 22.07,
    "side": 2,
    "stat": true
   },
   {
    "id": 32,
    "name": "Fume Mask",
    "desc": "You gain 15% resistance to poison.",
    "parents": [
     31
    ],
    "x": 52.58,
    "y": 26.98,
    "side": 1,
    "stat": true
   },
   {
    "id": 40,
    "name": "Clockwork Turret",
    "desc": "Grants the \"Clockwork Turret\" power: on a full Gadget Battery, deploy a Clockwork Turret for 30 seconds, for the whole battery. It turns and fires at your target, or the nearest enemy in combat, dealing damage equal to 30% of your Handicraft skill.",
    "parents": [
     31,
     34
    ],
    "x": 50.61,
    "y": 23.11,
    "side": 3,
    "img": "clockworkturret.webp"
   },
   {
    "id": 33,
    "name": "Chaff",
    "desc": "Your Smokescreen cloud also blinds automatons: mechanical spiders, spheres and centurions inside it can no longer see you.",
    "parents": [
     31
    ],
    "x": 48.11,
    "y": 27.14,
    "side": 1,
    "img": "chaff.webp"
   },
   {
    "id": 36,
    "name": "Juggernaut Chassis",
    "desc": "Your Utility Droid is built three times as large, with three times the Health, 150 more armor, 50% resistance to lightning and a shock cloak that strikes nearby enemies in combat. In combat it also bursts in a Shock Nova every 10 seconds while enemies are close, and hurls chain lightning at its foe every 6 seconds, each dealing 40 shock damage, and it heals you every 2 seconds: a tank that holds the front line for you. You can learn only one of Juggernaut Chassis and Silent Mender.",
    "parents": [
     34
    ],
    "excludes": [
     37
    ],
    "x": 53.06,
    "y": 18.96,
    "side": 2,
    "img": "juggernautchassis.webp"
   },
   {
    "id": 41,
    "name": "Insulated Gloves",
    "desc": "You gain 15% resistance to lightning.",
    "parents": [
     40
    ],
    "x": 52.7,
    "y": 22.64,
    "side": 2,
    "stat": true
   },
   {
    "id": 42,
    "name": "Steady Hands",
    "desc": "Your maximum Stamina is increased by 25.",
    "parents": [
     40
    ],
    "x": 51.62,
    "y": 25,
    "side": 2,
    "stat": true
   },
   {
    "id": 43,
    "name": "Overclock",
    "desc": "Your Clockwork Turret power deploys two turrets side by side, and they fire 2% faster with every shot, up to 200%.",
    "parents": [
     42
    ],
    "x": 53.7,
    "y": 24.53,
    "side": 2,
    "level": 30,
    "img": "overclock.webp"
   },
   {
    "id": 44,
    "name": "Starling Power Armor",
    "desc": "Grants the \"Starling Power Armor\" power: on a full Gadget Battery, call a gilded Starling war machine to your side for 5 minutes, for the whole battery; then it comes apart. Meanwhile it follows you and fights for you, and activating it lets you climb in and pilot it, as often as you like. Its blows strike twice as hard as a Starling Centurion's, and every blow it lands sends a shockwave of lightning through the enemies in front of it for 40 damage. Attack with either arm, hold Activate to put your weight behind every blow - the left arm then bursts in a shock nova, and lightning chains from whoever the right arm strikes - hold Shout to breathe steam or an element chosen with the Favorites key, and hold the Tween Menu key to fly. Use the power again to recall the armor, or to climb out; sneak and activate it to dismiss it.",
    "parents": [
     43
    ],
    "x": 55.89,
    "y": 25.52,
    "side": 2,
    "level": 30,
    "img": "starlingpowerarmor.webp"
   }
  ]
 },
 {
  "id": "shadow",
  "name": "Shadow",
  "tagline": "Darkness, stealth and stolen strength.",
  "color": "#828caa",
  "label": [
   72.99,
   -10.49
  ],
  "routes": [
   {
    "from": 56,
    "to": 57,
    "via": [
     [
      55.47,
      -7.98
     ]
    ]
   }
  ],
  "nodes": [
   {
    "id": 45,
    "name": "Gather Shadows",
    "desc": "Darkness gathers in you while you stand in shadow, up to 10: the darker it is, the faster. In light it slowly fades. Your Shadow talents spend Darkness instead of Mana. Grants the \"Gather Shadows\" spell (3 Darkness): for 60 seconds, your melee attacks and Shadow spells are up to 50% stronger in darkness.",
    "parents": [],
    "x": 50.12,
    "y": -7.21,
    "side": 3,
    "img": "gathershadows.webp"
   },
   {
    "id": 47,
    "name": "Dark Reservoir",
    "desc": "Your maximum Mana is increased by 25.",
    "parents": [
     45
    ],
    "x": 48.14,
    "y": -6.92,
    "side": 3,
    "stat": true
   },
   {
    "id": 46,
    "name": "Silent Step",
    "desc": "Your Sneak skill is increased by 10.",
    "parents": [
     45
    ],
    "x": 52.1,
    "y": -7.49,
    "side": 3,
    "stat": true
   },
   {
    "id": 48,
    "name": "Draining Shroud",
    "desc": "Grants the \"Draining Shroud\" spell (4 Darkness): for 60 seconds, you absorb 10 Health per second from nearby enemies once you are in combat (never while still hidden), and every 4 seconds of draining an enemy builds 1 Darkness.",
    "parents": [
     46
    ],
    "x": 53.66,
    "y": -5.09,
    "side": 3,
    "img": "drainingshroud.webp"
   },
   {
    "id": 50,
    "name": "Nightblade",
    "desc": "While your Darkness meter is full, your power attacks reach targets up to 50 feet away, dashing you to them and spending the meter. The dash does no damage of its own; kill the enemy you dashed to within 8 seconds and you regain 3 Darkness.",
    "parents": [
     46
    ],
    "x": 52.92,
    "y": -10.24,
    "side": 3,
    "img": "nightblade.webp"
   },
   {
    "id": 52,
    "name": "Shade Veil",
    "desc": "While you sneak, your body is wrapped in black and grey mist, you are 50% harder to detect, and Darkness gathers twice as fast.",
    "parents": [
     46
    ],
    "x": 53.79,
    "y": -7.73,
    "side": 0,
    "img": "shadeveil.webp"
   },
   {
    "id": 53,
    "name": "Darkness",
    "desc": "Grants the \"Darkness\" spell (2 Darkness): a bolt that leaves a pool of black mist and darkness where it strikes for 30 seconds.",
    "parents": [
     52
    ],
    "x": 54.68,
    "y": -7.86,
    "side": 1,
    "img": "darkness.webp"
   },
   {
    "id": 49,
    "name": "Soul Siphon",
    "desc": "Your Mana regenerates 10 percent faster.",
    "parents": [
     48
    ],
    "x": 57.11,
    "y": -3.56,
    "side": 1,
    "stat": true
   },
   {
    "id": 54,
    "name": "Pull Through Shadows",
    "desc": "Grants the \"Pull Through Shadows\" spell (3 Darkness): pull a target up to 150 feet away to you, lowering its armor by 100 for 10 seconds.",
    "parents": [
     48,
     50
    ],
    "x": 55.47,
    "y": -7.98,
    "side": 2,
    "img": "pullthroughshadows.webp"
   },
   {
    "id": 51,
    "name": "Umbral Edge",
    "desc": "Your One-handed skill is increased by 10.",
    "parents": [
     50
    ],
    "x": 55.8,
    "y": -12.67,
    "side": 0,
    "stat": true
   },
   {
    "id": 55,
    "name": "Whispering Mind",
    "desc": "Your Psionics skill is increased by 10.",
    "parents": [
     54
    ],
    "x": 55.74,
    "y": -6.09,
    "side": 2,
    "stat": true
   },
   {
    "id": 56,
    "name": "Unseen",
    "desc": "Your Sneak skill is increased by 10.",
    "parents": [
     54
    ],
    "x": 55.2,
    "y": -9.86,
    "side": 3,
    "stat": true
   },
   {
    "id": 57,
    "name": "Nightfall",
    "desc": "Grants the \"Nightfall\" power (a full Darkness meter): for 60 seconds, a pool of darkness follows you and every Shadow spell you know is cast on you at once.",
    "parents": [
     56
    ],
    "x": 59.82,
    "y": -8.6,
    "side": 0,
    "level": 30,
    "img": "nightfall.webp"
   },
   {
    "id": 58,
    "name": "Shadow Clone",
    "desc": "Each time a Nightblade dash lands a blow, a faceless shadow with a dagger rises beside the enemy and strikes it with you for your weapon's damage, then fights at your side for 20 seconds. Up to 3 shadows at once. A blow that kills returns half your Darkness instead; a shadow an enemy destroys returns 2.",
    "parents": [
     57
    ],
    "x": 62.2,
    "y": -8.94,
    "side": 2,
    "level": 30,
    "img": "shadowclone.webp"
   }
  ]
 },
 {
  "id": "martial-arts",
  "name": "Martial Arts",
  "tagline": "Fists, footwork and timing.",
  "color": "#6ebeaf",
  "bg": "martial-arts.webp",
  "label": [
   50.89,
   -44.1
  ],
  "routes": [],
  "nodes": [
   {
    "id": 59,
    "name": "Iron Fist",
    "desc": "Your unarmed attacks deal extra damage equal to 10% of your current Stamina. Requires both hands to be empty.",
    "parents": [],
    "x": 38.27,
    "y": -33.16,
    "side": 1,
    "img": "ironfist.webp"
   },
   {
    "id": 61,
    "name": "Iron Knuckles",
    "desc": "Your unarmed attacks deal 5 more damage.",
    "parents": [
     59
    ],
    "x": 36.61,
    "y": -31.72,
    "side": 1,
    "stat": true
   },
   {
    "id": 60,
    "name": "Conditioning",
    "desc": "Your maximum Stamina is increased by 25.",
    "parents": [
     59
    ],
    "x": 39.93,
    "y": -34.6,
    "side": 3,
    "stat": true
   },
   {
    "id": 64,
    "name": "Invoker",
    "desc": "Every 7th unarmed hit unleashes fire, frost or lightning on the enemy, at random: a fireball explosion, a freeze that holds it for 4 seconds, or chain lightning that leaps to nearby enemies. Each deals 60 damage.",
    "parents": [
     60
    ],
    "x": 45.67,
    "y": -33.48,
    "side": 2,
    "img": "invoker.webp"
   },
   {
    "id": 62,
    "name": "Hissing Dragon",
    "desc": "Choose a damage type (fire, frost, shock, poison, disease or sun): every unarmed hit you land unleashes a shockwave that deals it to everyone in front of you. Requires both hands to be empty, and does not trigger while sneaking.",
    "parents": [
     60
    ],
    "x": 43.45,
    "y": -34.21,
    "side": 2,
    "img": "hissingdragon.webp"
   },
   {
    "id": 65,
    "name": "Stunning Blows",
    "desc": "Your unarmed attacks have a 15% chance to stagger enemies, and deal 25% more damage to staggered enemies.",
    "parents": [
     60
    ],
    "x": 40.04,
    "y": -38.14,
    "side": 3,
    "img": "stunningblows.webp"
   },
   {
    "id": 63,
    "name": "Breath Control",
    "desc": "Your Stamina regenerates 25 percent faster.",
    "parents": [
     62
    ],
    "x": 44.27,
    "y": -31.74,
    "side": 1,
    "stat": true
   },
   {
    "id": 67,
    "name": "Breaking Waves",
    "desc": "Your unarmed attacks have a 15% chance to land a critical strike that deals damage equal to 40% of your current Stamina. Requires both hands to be empty.",
    "parents": [
     62,
     65
    ],
    "x": 42.5,
    "y": -36.83,
    "side": 2,
    "img": "breakingwaves.webp"
   },
   {
    "id": 66,
    "name": "Toughened Body",
    "desc": "Your armor rating is increased by 40.",
    "parents": [
     65
    ],
    "x": 37.72,
    "y": -39.3,
    "side": 0,
    "stat": true
   },
   {
    "id": 68,
    "name": "Unbroken",
    "desc": "Your maximum Health is increased by 25.",
    "parents": [
     67
    ],
    "x": 44.65,
    "y": -37.1,
    "side": 2,
    "stat": true
   },
   {
    "id": 69,
    "name": "Inner Calm",
    "desc": "You gain 10% resistance to magic.",
    "parents": [
     67
    ],
    "x": 43.08,
    "y": -38.91,
    "side": 2,
    "stat": true
   },
   {
    "id": 70,
    "name": "Flow State",
    "desc": "Dodging in combat briefly slows time to a crawl (once every 8 seconds) and releases a Shock Nova that deals 40 shock damage to nearby enemies and sends chain lightning into your foe (once every 12 seconds).",
    "parents": [
     69
    ],
    "x": 45.38,
    "y": -39.32,
    "side": 2,
    "level": 30,
    "img": "flowstate.webp"
   }
  ]
 },
 {
  "id": "glory",
  "name": "Glory",
  "tagline": "Charges, banners and hard-won grit.",
  "color": "#d75a4b",
  "bg": "glory.webp",
  "label": [
   19.68,
   -67.02
  ],
  "routes": [
   {
    "from": 72,
    "to": 74,
    "via": [
     [
      15.56,
      -52.99
     ]
    ]
   },
   {
    "from": 72,
    "to": 76,
    "via": [
     [
      15.56,
      -52.99
     ]
    ]
   },
   {
    "from": 74,
    "to": 78,
    "via": [
     [
      15.56,
      -52.99
     ]
    ]
   },
   {
    "from": 76,
    "to": 78,
    "via": [
     [
      15.56,
      -52.99
     ]
    ]
   },
   {
    "from": 80,
    "to": 81,
    "via": [
     [
      16.4,
      -55.84
     ]
    ]
   }
  ],
  "nodes": [
   {
    "id": 71,
    "name": "Seismic Stomp",
    "desc": "Grants the \"Seismic Stomp\" talent (150 seconds cooldown): stomp the ground to send out a shockwave that makes every enemy within 19 feet bleed for 50 damage over 5 seconds, while time briefly slows. Enemies of your level or lower are hurled into the air; stronger and unique enemies are staggered for 3 seconds instead.",
    "parents": [],
    "x": 14.27,
    "y": -48.59,
    "side": 3,
    "img": "seismicstomp.webp"
   },
   {
    "id": 73,
    "name": "Shield Discipline",
    "desc": "Your Blocking skill is increased by 10.",
    "parents": [
     71
    ],
    "x": 13.51,
    "y": -46,
    "side": 1,
    "stat": true
   },
   {
    "id": 72,
    "name": "Battle-Hardened",
    "desc": "Your maximum Health is increased by 25.",
    "parents": [
     71
    ],
    "x": 14.95,
    "y": -50.92,
    "side": 3,
    "stat": true
   },
   {
    "id": 74,
    "name": "Second Wind",
    "desc": "While you are at or below half Health, every hit you take restores 20 Stamina. Poison never drains your Stamina.",
    "parents": [
     72
    ],
    "x": 18.67,
    "y": -52.08,
    "side": 2,
    "img": "secondwind.webp"
   },
   {
    "id": 76,
    "name": "Dragon Scale",
    "desc": "You gain 25% resistance to fire, frost and lightning.",
    "parents": [
     72
    ],
    "x": 12.45,
    "y": -53.91,
    "side": 3,
    "img": "dragonscale.webp"
   },
   {
    "id": 75,
    "name": "Thick Hide",
    "desc": "Your armor rating is increased by 60.",
    "parents": [
     74
    ],
    "x": 21.21,
    "y": -50.21,
    "side": 1,
    "stat": true
   },
   {
    "id": 78,
    "name": "Surrounded",
    "desc": "While 3 or more enemies are near you, you regenerate 2 Stamina per second.",
    "parents": [
     74,
     76
    ],
    "x": 16.4,
    "y": -55.84,
    "side": 2,
    "img": "deathorglory.webp"
   },
   {
    "id": 77,
    "name": "War Cry",
    "desc": "Your maximum Stamina is increased by 25.",
    "parents": [
     76
    ],
    "x": 9.3,
    "y": -53.71,
    "side": 1,
    "stat": true
   },
   {
    "id": 79,
    "name": "Veteran",
    "desc": "Your One-handed and Two-handed skills are increased by 10.",
    "parents": [
     78
    ],
    "x": 18.86,
    "y": -55.12,
    "side": 2,
    "stat": true
   },
   {
    "id": 80,
    "name": "Iron Constitution",
    "desc": "Your Health regenerates 25 percent faster.",
    "parents": [
     78
    ],
    "x": 13.94,
    "y": -56.56,
    "side": 0,
    "stat": true
   },
   {
    "id": 81,
    "name": "War Banner",
    "desc": "Grants the \"War Banner\" power: plant a banner for 15 seconds. While you stand near it, you heal 20 Health per second, and enemies who come close are bound in chains, as by a Stave of Binding. Usable once every 5 minutes.",
    "parents": [
     80
    ],
    "x": 18.3,
    "y": -62.32,
    "side": 1,
    "level": 30,
    "img": "warbanner.webp"
   }
  ]
 },
 {
  "id": "rage",
  "name": "Rage",
  "tagline": "Fury, blood and the strength of the fallen.",
  "color": "#f0781e",
  "label": [
   -20.21,
   -68.83
  ],
  "routes": [],
  "nodes": [
   {
    "id": 82,
    "name": "Bloodied Fury",
    "desc": "Rage builds as you fight: every melee hit you land and every hit you take adds a stack, up to 10. Each stack makes your attacks 2% stronger. After 6 seconds without a hit, Rage fades by one stack every 3 seconds, and it is gone when combat ends.",
    "parents": [],
    "x": -14.27,
    "y": -48.59,
    "side": 2,
    "img": "bloodiedfury.webp"
   },
   {
    "id": 84,
    "name": "Iron Lungs",
    "desc": "Your maximum Stamina is increased by 25.",
    "parents": [
     82
    ],
    "x": -13.51,
    "y": -46,
    "side": 1,
    "stat": true
   },
   {
    "id": 83,
    "name": "Blood Oath",
    "desc": "Your maximum Health is increased by 25.",
    "parents": [
     82
    ],
    "x": -15.03,
    "y": -51.18,
    "side": 2,
    "stat": true
   },
   {
    "id": 85,
    "name": "Heavenfall",
    "desc": "Your sprinting power attacks with at least 8 Rage tear a burning line through the ground: 80 damage to everyone in it, 4 more per second for 10 seconds, and a stagger. Spends 8 Rage.",
    "parents": [
     83
    ],
    "x": -12.86,
    "y": -54.35,
    "side": 2,
    "img": "heavenfall.webp"
   },
   {
    "id": 89,
    "name": "Shadowbringer",
    "desc": "Your standing power attacks with at least 8 Rage raise a pillar of dark fire: 60 damage, knocking down everyone it strikes. Spends 8 Rage.",
    "parents": [
     83
    ],
    "x": -18.56,
    "y": -52.67,
    "side": 3,
    "img": "shadowbringer.webp"
   },
   {
    "id": 90,
    "name": "Scarred Hide",
    "desc": "Your armor rating is increased by 40.",
    "parents": [
     89
    ],
    "x": -20.77,
    "y": -50.62,
    "side": 3,
    "stat": true
   },
   {
    "id": 86,
    "name": "Tempered Steel",
    "desc": "Your One-handed and Two-handed skills are increased by 10.",
    "parents": [
     85
    ],
    "x": -9.89,
    "y": -53.81,
    "side": 1,
    "stat": true
   },
   {
    "id": 87,
    "name": "Shadow Carve",
    "desc": "Your forward power attacks with at least 6 Rage send a wave of darkness in a straight line: 40 damage, and 20 more to targets further away. Spends 6 Rage.",
    "parents": [
     85
    ],
    "x": -10.88,
    "y": -57.18,
    "side": 2,
    "img": "shadowcarve.webp"
   },
   {
    "id": 91,
    "name": "Bloodletter",
    "desc": "Your sideways power attacks with at least 6 Rage drain 40 Health from the target into you. Spends 6 Rage.",
    "parents": [
     89
    ],
    "x": -21.76,
    "y": -53.99,
    "side": 3,
    "img": "bloodletter.webp"
   },
   {
    "id": 88,
    "name": "Dark Deluge",
    "desc": "Your backward power attacks with at least 6 Rage pierce the target for 40 damage and lower its magic resistance by 25% for 30 seconds. Spends 6 Rage.",
    "parents": [
     85
    ],
    "x": -13.59,
    "y": -57.79,
    "side": 0,
    "img": "darkdeluge.webp"
   },
   {
    "id": 93,
    "name": "Soulrender",
    "desc": "Your sideways power attacks with at least 6 Rage drain 40 Mana and 40 Stamina from the target into you. With Bloodletter, one hit does both for one cost. Spends 6 Rage.",
    "parents": [
     89
    ],
    "x": -19.81,
    "y": -55.97,
    "side": 3,
    "img": "soulrender.webp"
   },
   {
    "id": 92,
    "name": "Bloodthirst",
    "desc": "Your Health regenerates 25 percent faster.",
    "parents": [
     91
    ],
    "x": -22.6,
    "y": -56.84,
    "side": 3,
    "stat": true
   },
   {
    "id": 94,
    "name": "Untempered",
    "desc": "Your Rage can reach 15 stacks, and fades half as fast.",
    "parents": [
     87,
     91
    ],
    "x": -17.08,
    "y": -58.17,
    "side": 0,
    "img": "untempered.webp"
   },
   {
    "id": 95,
    "name": "Unending Fury",
    "desc": "Your Stamina regenerates 25 percent faster.",
    "parents": [
     94
    ],
    "x": -17.92,
    "y": -61.02,
    "side": 3,
    "stat": true
   },
   {
    "id": 96,
    "name": "Vehemence",
    "desc": "When your Rage reaches its peak you enter Vehemence for 15 seconds: your power attacks cost no Stamina, and their Rage actions spend no Rage. When it ends, your Rage is spent.",
    "parents": [
     95
    ],
    "x": -18.83,
    "y": -64.13,
    "side": 2,
    "level": 30,
    "img": "vehemence.webp"
   }
  ]
 },
 {
  "id": "druidic",
  "name": "Druidic",
  "tagline": "Roots, totems and the wild.",
  "color": "#73b45f",
  "label": [
   -53.61,
   -46.46
  ],
  "routes": [
   {
    "from": 101,
    "to": 121,
    "via": [
     [
      -38.2,
      -42.1
     ],
     [
      -42.35,
      -44.64
     ]
    ]
   }
  ],
  "nodes": [
   {
    "id": 97,
    "name": "Druidcraft",
    "desc": "Grants the \"Druidcraft\" spell: cast it on a corpse and nature reclaims it, growing a plant you can harvest, and you heal 20 Health and gather a Goodberry.",
    "parents": [],
    "x": -38.27,
    "y": -33.16,
    "side": 2,
    "img": "druidcraft.webp"
   },
   {
    "id": 99,
    "name": "Barkskin",
    "desc": "Your armor rating is increased by 40.",
    "parents": [
     97
    ],
    "x": -36.76,
    "y": -31.85,
    "side": 1,
    "stat": true
   },
   {
    "id": 98,
    "name": "Green Wellspring",
    "desc": "Your Mana regenerates 10 percent faster.",
    "parents": [
     97
    ],
    "x": -39.78,
    "y": -34.47,
    "side": 2,
    "stat": true
   },
   {
    "id": 100,
    "name": "The Hunt",
    "desc": "Grants \"The Hunt\" power: spend 5 Goodberries to call a Gray Wolf to your side. It stays until it is killed.",
    "parents": [
     98
    ],
    "x": -39.44,
    "y": -37.62,
    "side": 2,
    "img": "thehunt.webp"
   },
   {
    "id": 104,
    "name": "Gust",
    "desc": "Grants the \"Gust\" spell (8 Mana a second): channel a stream of wind, leaves and stones that deals 5 physical damage a second; every 5 seconds it has a 50% chance to stagger the enemy. Every point of Elementalism makes your wind spells 0.5% stronger.",
    "parents": [
     98
    ],
    "x": -40.84,
    "y": -35.39,
    "side": 2,
    "img": "gust.webp"
   },
   {
    "id": 108,
    "name": "Water Totem",
    "desc": "Grants the \"Create Water Totem\" spell: a totem stands for 60 seconds, heals 5 Health and Mana per second and cures disease. An Elementalism spell.",
    "parents": [
     98
    ],
    "x": -42.41,
    "y": -33.57,
    "side": 3,
    "img": "watertotem.webp"
   },
   {
    "id": 117,
    "name": "Aspect of the Raven",
    "desc": "While you fight near your Tree Totem, two ravens come to your aid for 45 seconds, hunting the enemies who shoot or cast at you from afar.",
    "parents": [
     108
    ],
    "x": -40.47,
    "y": -32.15,
    "side": 2,
    "img": "aspectoftheraven.webp"
   },
   {
    "id": 102,
    "name": "Sap of Life",
    "desc": "Your Health regenerates 25 percent faster.",
    "parents": [
     100
    ],
    "x": -39.04,
    "y": -39.91,
    "side": 0,
    "stat": true
   },
   {
    "id": 101,
    "name": "Wolf Pack",
    "desc": "The Hunt calls two Gray Wolves instead of one.",
    "parents": [
     100
    ],
    "x": -37.26,
    "y": -38.91,
    "side": 2,
    "img": "wolfpack.webp"
   },
   {
    "id": 103,
    "name": "Bramble Growth",
    "desc": "Grants the \"Bramble Growth\" spell: aim it at the ground and a bed of brambles grows there, dealing 10 bleed and poison damage for 15 seconds to all who stand in it. A target that dies on it sprouts a Goodberry. Aimed straight at a body it only pricks.",
    "parents": [
     100
    ],
    "x": -41.86,
    "y": -39.71,
    "side": 2,
    "img": "bramblegrowth.webp"
   },
   {
    "id": 105,
    "name": "Twister",
    "desc": "Grants the \"Twister\" spell (53 Mana): a small twister tears out from you along your aim, throwing back the enemies in its path and dealing 25 physical damage.",
    "parents": [
     104
    ],
    "x": -41.9,
    "y": -36.31,
    "side": 2,
    "img": "twister.webp"
   },
   {
    "id": 110,
    "name": "Tree Totem",
    "desc": "Grants the \"Create Tree Totem\" spell: a totem stands for 60 seconds and deals 10 poison damage per second to nearby enemies in combat. An Elementalism spell.",
    "parents": [
     108
    ],
    "x": -45.93,
    "y": -33.18,
    "side": 1,
    "img": "treetotem.webp"
   },
   {
    "id": 109,
    "name": "Deep Roots",
    "desc": "Your maximum Mana is increased by 25.",
    "parents": [
     108
    ],
    "x": -43.25,
    "y": -31.39,
    "side": 1,
    "stat": true
   },
   {
    "id": 118,
    "name": "Aspect of the Serpent",
    "desc": "While you fight near your Water Totem, two rattlesnakes come to your aid for 45 seconds, biting the people and animals you fight.",
    "parents": [
     110
    ],
    "x": -48.45,
    "y": -32.72,
    "side": 3,
    "img": "aspectoftheserpent.webp"
   },
   {
    "id": 111,
    "name": "Thornhide",
    "desc": "Your armor rating is increased by 40.",
    "parents": [
     110
    ],
    "x": -47.16,
    "y": -34.51,
    "side": 3,
    "stat": true
   },
   {
    "id": 115,
    "name": "Entangle",
    "desc": "Your weapon hits and harmful spells entangle the enemy: vines wrap around it, slow it by 50% for 5 seconds and poison it for 3 damage a second over 6 seconds.",
    "parents": [
     103
    ],
    "x": -40.96,
    "y": -41.97,
    "side": 0,
    "img": "entangle.webp"
   },
   {
    "id": 106,
    "name": "Tornado",
    "desc": "Grants the \"Tornado\" spell (97 Mana): one great twister rises before you and hunts your enemies for 12 seconds, dealing 24 physical damage a second and hurling those it catches into the air. Cast a fire, frost or shock spell at it to lend it that element.",
    "parents": [
     105
    ],
    "x": -42.96,
    "y": -37.22,
    "side": 3,
    "img": "tornado.webp"
   },
   {
    "id": 113,
    "name": "Earth Totem",
    "desc": "Grants the \"Create Earth Totem\" spell: a totem stands for 60 seconds and casts tremors that deal 120 damage every 7 seconds in combat. An Elementalism spell.",
    "parents": [
     110
    ],
    "x": -45.57,
    "y": -36.04,
    "side": 3,
    "img": "earthtotem.webp"
   },
   {
    "id": 116,
    "name": "Force of Nature",
    "desc": "Grants the \"Force of Nature\" talent (200 seconds cooldown): for 60 seconds you take the form of a Horned Lord, whose power attacks steal Mana, and a raven, a snow leopard and two rattlesnakes fight at your side until they are killed or the form ends.",
    "parents": [
     103
    ],
    "x": -43.28,
    "y": -41.74,
    "side": 0,
    "img": "forceofnature.webp"
   },
   {
    "id": 112,
    "name": "Nature's Way",
    "desc": "You can have one more totem standing at a time.",
    "parents": [
     110
    ],
    "x": -46.81,
    "y": -31.56,
    "side": 1,
    "img": "naturesway.webp"
   },
   {
    "id": 120,
    "name": "Aspect of the Bear",
    "desc": "While you fight near your Earth Totem, a brown bear comes to your aid for 45 seconds, mauling the enemies who fight you up close.",
    "parents": [
     113
    ],
    "x": -49.08,
    "y": -35.65,
    "side": 3,
    "img": "aspectofthebear.webp"
   },
   {
    "id": 107,
    "name": "Storm Cloud",
    "desc": "Grants the \"Storm Cloud\" spell (124 Mana): a storm cloud gathers over you and follows you for 40 seconds; every 1.5 seconds its lightning strikes an enemy beneath it for 35 shock damage and half as much Mana.",
    "parents": [
     106
    ],
    "x": -44.01,
    "y": -38.14,
    "side": 3,
    "img": "stormcloud.webp"
   },
   {
    "id": 114,
    "name": "Heart of the Grove",
    "desc": "Your maximum Mana is increased by 25.",
    "parents": [
     103,
     113
    ],
    "x": -45.07,
    "y": -39.06,
    "side": 3,
    "stat": true
   },
   {
    "id": 119,
    "name": "Aspect of the Cat",
    "desc": "While you fight near your Earth Totem, a snow leopard comes to your aid for 45 seconds, hunting the enemies who fight you up close.",
    "parents": [
     113
    ],
    "x": -47.62,
    "y": -37.03,
    "side": 3,
    "img": "aspectofthecat.webp"
   },
   {
    "id": 121,
    "name": "Full Moon",
    "desc": "Grants the \"Full Moon\" talent (300 seconds cooldown): 3 werewolves answer your howl and fight for you for 60 seconds.",
    "parents": [
     114,
     101
    ],
    "x": -47.19,
    "y": -40.89,
    "side": 3,
    "level": 30,
    "img": "fullmoon.webp"
   }
  ]
 },
 {
  "id": "arcane-archery",
  "name": "Arcane Archery",
  "tagline": "Arrows, wards and spellcraft.",
  "color": "#6e9be6",
  "bg": "arcane-archery.webp",
  "label": [
   -69.42,
   -9.98
  ],
  "routes": [
   {
    "from": 131,
    "to": 132,
    "via": [
     [
      -55.27,
      -7.95
     ]
    ]
   }
  ],
  "nodes": [
   {
    "id": 122,
    "name": "Arcane Arsenal",
    "desc": "Grants the \"Arcane Arsenal\" power: choose Fire, Frost or Lightning, and your bow hits deal 10 extra damage of that element.",
    "parents": [],
    "x": -50.12,
    "y": -7.21,
    "side": 2,
    "img": "arcanearsenal.webp"
   },
   {
    "id": 124,
    "name": "Fletcher's Eye",
    "desc": "Your Marksman skill is increased by 10.",
    "parents": [
     122
    ],
    "x": -48.14,
    "y": -6.92,
    "side": 1,
    "stat": true
   },
   {
    "id": 123,
    "name": "Arcane Focus",
    "desc": "Your maximum Mana is increased by 25.",
    "parents": [
     122
    ],
    "x": -51.91,
    "y": -7.46,
    "side": 2,
    "stat": true
   },
   {
    "id": 125,
    "name": "No Distractions",
    "desc": "While you aim a bow, a Spell Ward (Rank II) surrounds you. It fades when you fire or lower the bow.",
    "parents": [
     123
    ],
    "x": -53.15,
    "y": -11.48,
    "side": 0,
    "img": "nodistractions.webp"
   },
   {
    "id": 127,
    "name": "Ice Shot",
    "desc": "Grants the \"Ice Shot\" talent (110 seconds cooldown): with a bow equipped, add 3 ice arrows to your quiver. They deal 25 frost damage and freeze a weak target - no higher level than you, never a unique foe - solid for 8 seconds, and your next arrow shatters it.",
    "parents": [
     123
    ],
    "x": -54.23,
    "y": -3.96,
    "side": 3,
    "img": "iceshot.webp"
   },
   {
    "id": 126,
    "name": "Mana Spring",
    "desc": "Your Mana regenerates 10 percent faster.",
    "parents": [
     125
    ],
    "x": -51.19,
    "y": -12.41,
    "side": 0,
    "stat": true
   },
   {
    "id": 129,
    "name": "Andrasta's Owl",
    "desc": "Your bow hits send a barn owl to attack the target for 10 seconds, or until it is killed; each later hit sends it after that target. Each of its strikes drains 10 Magicka from its target and gives it to you, and while it is out you regenerate 2 Magicka per second. Afterwards it needs 20 seconds to return.",
    "parents": [
     125,
     127
    ],
    "x": -55.27,
    "y": -7.95,
    "side": 3,
    "img": "sendaraven.webp"
   },
   {
    "id": 128,
    "name": "Frostbound",
    "desc": "You gain 15% resistance to frost.",
    "parents": [
     127
    ],
    "x": -52.62,
    "y": -2.51,
    "side": 1,
    "stat": true
   },
   {
    "id": 130,
    "name": "Owl's Vigil",
    "desc": "Your maximum Stamina is increased by 25.",
    "parents": [
     129
    ],
    "x": -55,
    "y": -9.83,
    "side": 2,
    "stat": true
   },
   {
    "id": 131,
    "name": "Spellward",
    "desc": "You gain 10% resistance to magic.",
    "parents": [
     129
    ],
    "x": -55.54,
    "y": -6.07,
    "side": 3,
    "stat": true
   },
   {
    "id": 132,
    "name": "Arcane Echo",
    "desc": "Grants the \"Arcane Echo\" power: use it while dual casting a spell to store that spell. Your fully drawn bow shots in combat then also release the stored spell toward your crosshair. Only works with spells cast at others.",
    "parents": [
     131
    ],
    "x": -58.64,
    "y": -8.43,
    "side": 3,
    "level": 30,
    "img": "lionsarrow.webp"
   }
  ]
 },
 {
  "id": "occult",
  "name": "Occult",
  "tagline": "Summons, sacrifice and the souls you feed.",
  "color": "#a56ed2",
  "bg": "necromancy.webp",
  "label": [
   -68.93,
   31.48
  ],
  "routes": [],
  "nodes": [
   {
    "id": 133,
    "name": "Corpse Fever",
    "desc": "You can command one more summon for every 25% Arcane Fever you have.",
    "parents": [],
    "x": -46.06,
    "y": 21.04,
    "side": 2,
    "img": "corpsefever.webp"
   },
   {
    "id": 144,
    "name": "Soulglass",
    "desc": "Grants Soulglass, a sigil stone of black glass - the Occult tree's implement, learned beside its summons. Equip it like a spell and it floats over your left hand. Tap the left cast key to fire Eldritch Blast (20 Mana, no Health, one every 2 seconds): tormented souls twist into a bolt that runs through every enemy in its path. Hold the key instead and the orb charges its heavier casts. An enemy burning with Witch Bolt takes 20 more from every Blast, the same resonance the Warlock's Eldritch Blast has. Every Soulglass spell but the Blast costs a little Health as well as Mana, and all of them grow with your Entropy. And the \"Soul Offering\" power: crush the smallest filled soul gem you carry to feed the souls. Leave them hungry and they drink from the only cup they can reach.",
    "parents": [],
    "x": -49.56,
    "y": 19.73,
    "side": 0,
    "img": "soulglass.webp"
   },
   {
    "id": 135,
    "name": "Grave Pact",
    "desc": "Your maximum Mana is increased by 25.",
    "parents": [
     133
    ],
    "x": -45.86,
    "y": 18.65,
    "side": 2,
    "stat": true
   },
   {
    "id": 134,
    "name": "Dark Studies",
    "desc": "Your Entropy skill is increased by 10.",
    "parents": [
     133
    ],
    "x": -46.29,
    "y": 23.63,
    "side": 2,
    "stat": true
   },
   {
    "id": 147,
    "name": "Cursed Bond",
    "desc": "Soulglass learns Cursed Bond, its charged cast: hold the left cast key until the bar fills and release to bind the enemy you aim at, and all those close to it, to a single heart (90 Mana, 15 Health). The pain of one is felt by the others, and Eldritch Blast drinks from the bound: half the Health a Blast takes from them is yours.",
    "parents": [
     144
    ],
    "x": -51.13,
    "y": 21.61,
    "side": 3,
    "img": "cursedbond.webp"
   },
   {
    "id": 156,
    "name": "Grave Vigour",
    "desc": "Your maximum Health is increased by 25.",
    "parents": [
     144
    ],
    "x": -51.87,
    "y": 18.53,
    "side": 0,
    "stat": true
   },
   {
    "id": 154,
    "name": "Spectral Step",
    "desc": "Soulglass learns Spectral Step: a tap while sprinting, with the orb in your left hand, and you come apart into smoke and take shape again farther ahead (15 Mana, no Health).",
    "parents": [
     147
    ],
    "x": -48.79,
    "y": 22.41,
    "side": 2,
    "img": "spectralstep.webp"
   },
   {
    "id": 136,
    "name": "Dark Effigy",
    "desc": "Grants the \"Dark Effigy\" spell (100 Magicka): raise a dark totem for 60 seconds. You and your undead summons near it heal 2 Health per second, and you and your allies near it gain 250 armor.",
    "parents": [
     134
    ],
    "x": -44.36,
    "y": 24.6,
    "side": 2,
    "img": "darkeffigy.webp"
   },
   {
    "id": 138,
    "name": "A Willing Sacrifice",
    "desc": "Grants the \"A Willing Sacrifice\" power: every summon you command explodes, dealing damage equal to half its maximum Health to each enemy within 14 feet of it. Usable once every 15 seconds.",
    "parents": [
     134
    ],
    "x": -46.54,
    "y": 26.62,
    "side": 2,
    "img": "willingsacrifice.webp"
   },
   {
    "id": 145,
    "name": "Hands of the Grave",
    "desc": "Grants Hands of the Grave, a spell for your right hand cast only while Soulglass is in your left: opens a black pit where you aim. The hands inside seize whoever steps in and drag them down.",
    "parents": [
     147
    ],
    "x": -49.72,
    "y": 23.93,
    "side": 0,
    "img": "handsofthegrave.webp"
   },
   {
    "id": 146,
    "name": "Ravenous Swarm",
    "desc": "Grants Ravenous Swarm, a spell for your right hand cast only while Soulglass is in your left: starving souls hunt your enemies on their own for 8 seconds, longer for every kill. When their victim dies, they leap to the next.",
    "parents": [
     147
    ],
    "x": -53.48,
    "y": 23.21,
    "side": 3,
    "img": "ravenousswarm.webp"
   },
   {
    "id": 137,
    "name": "Corpse Ward",
    "desc": "You gain 15% resistance to poison.",
    "parents": [
     136
    ],
    "x": -42.41,
    "y": 25.26,
    "side": 2,
    "stat": true
   },
   {
    "id": 140,
    "name": "The Dead Don't Forget",
    "desc": "A Willing Sacrifice restores 50 Magicka for every enemy it hits.",
    "parents": [
     138
    ],
    "x": -46.8,
    "y": 29.61,
    "side": 2,
    "img": "deaddontforget.webp"
   },
   {
    "id": 149,
    "name": "Marionette",
    "desc": "Grants the \"Marionette\" talent (200 seconds cooldown): something climbs onto an enemy's back and makes it fight for you. When it is done playing, the souls collect.",
    "parents": [
     145
    ],
    "x": -50.89,
    "y": 25.84,
    "side": 3,
    "img": "marionette.webp"
   },
   {
    "id": 151,
    "name": "Death Pact",
    "desc": "Grants the \"Death Pact\" talent (200 seconds cooldown): for a while, the blow that would kill you does not. The souls take someone nearby instead.",
    "parents": [
     145
    ],
    "x": -48.7,
    "y": 26.03,
    "side": 0,
    "img": "deathpact.webp"
   },
   {
    "id": 152,
    "name": "Procession of the Dead",
    "desc": "Grants the \"Procession of the Dead\" talent (200 seconds cooldown): a tide of souls rises before you and sweeps everything away. It leaves them ravenous.",
    "parents": [
     146
    ],
    "x": -53.07,
    "y": 25.45,
    "side": 3,
    "img": "processionofthedead.webp"
   },
   {
    "id": 155,
    "name": "Soul Reap",
    "desc": "Grants Soul Reap, a spell for your right hand cast only while Soulglass is in your left: tears the soul out of a weakened enemy. A soul still strong snaps back, and it hurts.",
    "parents": [
     146
    ],
    "x": -55.79,
    "y": 24.42,
    "side": 3,
    "img": "soulreap.webp"
   },
   {
    "id": 139,
    "name": "Death's Patience",
    "desc": "Your Mana regenerates 10 percent faster.",
    "parents": [
     138
    ],
    "x": -44.41,
    "y": 27.5,
    "side": 2,
    "stat": true
   },
   {
    "id": 141,
    "name": "Cold Blood",
    "desc": "You gain 15% resistance to frost.",
    "parents": [
     140
    ],
    "x": -44.99,
    "y": 30.76,
    "side": 1,
    "stat": true
   },
   {
    "id": 142,
    "name": "Bone Armour",
    "desc": "Your armor rating is increased by 40.",
    "parents": [
     140
    ],
    "x": -50.11,
    "y": 30.73,
    "side": 1,
    "stat": true
   },
   {
    "id": 159,
    "name": "Soulfed Mind",
    "desc": "Your Mana regenerates 10 percent faster.",
    "parents": [
     151
    ],
    "x": -49.27,
    "y": 27.99,
    "side": 3,
    "stat": true
   },
   {
    "id": 157,
    "name": "Whispering Well",
    "desc": "Your Mana regenerates 10 percent faster.",
    "parents": [
     152
    ],
    "x": -54.22,
    "y": 27.16,
    "side": 3,
    "stat": true
   },
   {
    "id": 158,
    "name": "Deathless Flesh",
    "desc": "Your maximum Health is increased by 25.",
    "parents": [
     155
    ],
    "x": -57.5,
    "y": 25.68,
    "side": 3,
    "stat": true
   },
   {
    "id": 143,
    "name": "Legion of the Damned",
    "desc": "Grants the \"Legion of the Damned\" talent (10 minutes cooldown, 25% Arcane Fever): raise six skeletons (two warriors, two archers and two mages) that fight at your side for 5 minutes. They do not count against your summon limit, and A Willing Sacrifice can explode them. A new Legion replaces the old one.",
    "parents": [
     142
    ],
    "x": -54.16,
    "y": 31.18,
    "side": 1,
    "level": 30,
    "img": "legiondamned.webp"
   },
   {
    "id": 153,
    "name": "The Long Night",
    "desc": "Grants the \"Long Night of Solace\" talent (10 minutes cooldown, 25% Arcane Fever): the sky goes black and burns from within with your magic. Hordes of souls break loose and fall upon anyone in their path - foe, friend or stranger. You alone are spared, and sheltered.",
    "parents": [
     149,
     159
    ],
    "x": -51.73,
    "y": 28.58,
    "side": 2,
    "level": 30,
    "img": "thelongnight.webp"
   },
   {
    "id": 148,
    "name": "Wave of Subjugation",
    "desc": "Grants Wave of Subjugation, the orb's crowning spell, for your right hand and cast only while Soulglass is in your left: hold it, and a tide of tormented souls seeks out the enemy you aim at and swallows it. The weaker the victim, the faster it is engulfed. Only lesser enemies can be held: anyone above your level, bosses, legendary enemies and the unique are refused by the souls.",
    "parents": [
     157
    ],
    "x": -55.93,
    "y": 28.42,
    "side": 3,
    "level": 30,
    "img": "waveofsubjugation.webp"
   },
   {
    "id": 150,
    "name": "Restless Legion",
    "desc": "Grants the \"Restless Legion\" talent (200 seconds cooldown): souls crawl into every corpse nearby and raise them all at once to fight for you.",
    "parents": [
     158
    ],
    "x": -59.02,
    "y": 26.95,
    "side": 3,
    "level": 30,
    "img": "restlesslegion.webp"
   }
  ]
 },
 {
  "id": "sorcery",
  "name": "Sorcery",
  "tagline": "The Arcane Bladestaff or the Sorcerer's Wand: elements, stars and raw arcane might.",
  "color": "#5ac8e6",
  "label": [
   -38.14,
   59.34
  ],
  "routes": [
   {
    "from": 181,
    "to": 166,
    "via": [
     [
      -25.32,
      39.4
     ],
     [
      -26.3,
      40.92
     ],
     [
      -27.38,
      42.6
     ],
     [
      -33.35,
      43.76
     ]
    ]
   },
   {
    "from": 182,
    "to": 168,
    "via": [
     [
      -25.32,
      39.4
     ],
     [
      -26.3,
      40.92
     ],
     [
      -27.38,
      42.6
     ],
     [
      -29.86,
      46.47
     ]
    ]
   },
   {
    "from": 183,
    "to": 172,
    "via": [
     [
      -25.32,
      39.4
     ],
     [
      -26.3,
      40.92
     ],
     [
      -27.38,
      42.6
     ],
     [
      -25.95,
      48.51
     ]
    ]
   },
   {
    "from": 184,
    "to": 179,
    "via": [
     [
      -25.32,
      39.4
     ],
     [
      -26.3,
      40.92
     ],
     [
      -27.38,
      42.6
     ],
     [
      -24.42,
      43.55
     ]
    ]
   },
   {
    "from": 180,
    "to": 162,
    "via": [
     [
      -26.3,
      40.92
     ],
     [
      -27.38,
      42.6
     ]
    ]
   },
   {
    "from": 180,
    "to": 163,
    "via": [
     [
      -26.3,
      40.92
     ],
     [
      -27.38,
      42.6
     ]
    ]
   }
  ],
  "nodes": [
   {
    "id": 160,
    "name": "Arcane Bladestaff",
    "desc": "Grants the Arcane Bladestaff and the \"Attune Bladestaff\" power. Wielded like a warhammer, the staff casts the element it is attuned to with every swing: bolts on light hits; fireballs, storms, a cloak and a summon on its seven power attacks - paid in Mana, never Stamina. Learn an attunement to give it an element.",
    "parents": [],
    "x": -27.38,
    "y": 42.6,
    "side": 3,
    "img": "arcanebladestaff.webp"
   },
   {
    "id": 180,
    "name": "Sorcerer's Wand",
    "desc": "Grants a wand, the Sorcery tree's second implement beside the Arcane Bladestaff - learn either or both. Wielded like a sword in the right hand, a spell free in the left, it casts with every strike: Flipendo on light attacks (and restores a little Mana), Stupefy on a standing power attack, a shockwave out of a sprint. Its elements are talents of their own: hold a direction while power attacking to cast that element, hold the attack to charge it.",
    "parents": [],
    "x": -25.32,
    "y": 39.4,
    "side": 3,
    "img": "sorcererswand.webp"
   },
   {
    "id": 185,
    "name": "Protego",
    "desc": "The wand learns Protego: a charged standing power attack raises a ward for five seconds that turns the spells it catches back on their casters; the charge itself staggers everyone around you, and the full charge burns them.",
    "parents": [
     180
    ],
    "x": -22.18,
    "y": 38.57,
    "side": 1,
    "img": "protego.webp"
   },
   {
    "id": 161,
    "name": "Mana Font",
    "desc": "Your maximum Mana is increased by 75.",
    "parents": [
     160,
     180
    ],
    "x": -26.3,
    "y": 40.92,
    "side": 2,
    "stat": true
   },
   {
    "id": 164,
    "name": "Flame Attunement",
    "desc": "You can attune the Arcane Bladestaff to flame (the Attune power, or the High stance): its first two light attacks cast firebolts and its power attack a fireball, repeated. The talents of the flame, one after another, open the rest of its moveset.",
    "parents": [
     160
    ],
    "x": -33.35,
    "y": 43.76,
    "side": 3,
    "img": "flameattunement.webp"
   },
   {
    "id": 167,
    "name": "Frost Attunement",
    "desc": "You can attune the Arcane Bladestaff to frost (the Attune power, or the Mid stance): its first two light attacks cast ice spikes and its power attack a heavier one, repeated. The talents of the frost, one after another, open the rest of its moveset.",
    "parents": [
     160
    ],
    "x": -29.86,
    "y": 46.47,
    "side": 2,
    "img": "frostattunement.webp"
   },
   {
    "id": 170,
    "name": "Storm Attunement",
    "desc": "You can attune the Arcane Bladestaff to storm (the Attune power, or the Low stance): its first two light attacks cast sparks and its power attack chain lightning, repeated. The talents of the storm, one after another, open the rest of its moveset.",
    "parents": [
     160
    ],
    "x": -25.95,
    "y": 48.51,
    "side": 2,
    "img": "stormattunement.webp"
   },
   {
    "id": 162,
    "name": "Misty Step",
    "desc": "With the attuned Arcane Bladestaff drawn, every dodge turns you to mist: unseen for the roll, re-formed where it lands. You can also dodge out of a sprint. With a wand drawn you dodge the wand's own way: its quick steps, roll and whirl.",
    "parents": [
     160,
     180
    ],
    "x": -24.42,
    "y": 43.55,
    "side": 2,
    "img": "mistystep.webp"
   },
   {
    "id": 181,
    "name": "Bombarda",
    "desc": "The wand learns flame (hold LEFT while power attacking): Bombarda, an exploding bolt; charged, Bombarda Maxima; fully charged, Incendio Ardere, a storm of fire on every enemy around you.",
    "parents": [
     180
    ],
    "x": -26.43,
    "y": 32.99,
    "side": 3,
    "img": "bombarda.webp"
   },
   {
    "id": 182,
    "name": "Glacius",
    "desc": "The wand learns frost (hold RIGHT while power attacking): Glacius, a bolt that slows its target by half for four seconds; charged, Glacius Maxima slows a group; fully charged, Gelida Tempore slows the world around you for six seconds.",
    "parents": [
     180
    ],
    "x": -19.03,
    "y": 37.74,
    "side": 2,
    "img": "glacius.webp"
   },
   {
    "id": 183,
    "name": "Verdimillious",
    "desc": "The wand learns storm (hold BACK while power attacking): Verdimillious, a crackling bolt; charged, Verdimillious Maxima; fully charged, Tonitrus Canere calls lightning on every enemy around you.",
    "parents": [
     180
    ],
    "x": -22.4,
    "y": 34.86,
    "side": 2,
    "img": "verdimillious.webp"
   },
   {
    "id": 184,
    "name": "Descendo",
    "desc": "The wand learns gravity (hold FORWARD while power attacking): Descendo slams an enemy with a heavy stagger - dearly paid, so it cannot be spammed; charged, Deprimo crushes a group; fully charged, Levicorpus lifts every enemy around you and throws them down - bosses stand their ground.",
    "parents": [
     180
    ],
    "x": -25.88,
    "y": 36.2,
    "side": 3,
    "img": "descendo.webp"
   },
   {
    "id": 163,
    "name": "Arcane Study",
    "desc": "Your Elementalism skill is increased by 10.",
    "parents": [
     160,
     180
    ],
    "x": -28.57,
    "y": 44.45,
    "side": 2,
    "stat": true
   },
   {
    "id": 172,
    "name": "Storm Ward",
    "desc": "You gain 15% resistance to lightning.",
    "parents": [
     170,
     183
    ],
    "x": -23.57,
    "y": 48.14,
    "side": 2,
    "stat": true
   },
   {
    "id": 166,
    "name": "Ember Ward",
    "desc": "You gain 15% resistance to fire.",
    "parents": [
     164,
     181
    ],
    "x": -34,
    "y": 41.44,
    "side": 0,
    "stat": true
   },
   {
    "id": 173,
    "name": "Breath of Flame",
    "desc": "The flame-attuned bladestaff learns its first combo: three light attacks and three power attacks in a chain. The third power attack breathes fire.",
    "parents": [
     164
    ],
    "x": -34.65,
    "y": 45.77,
    "side": 3,
    "img": "breathofflame.webp"
   },
   {
    "id": 175,
    "name": "Frostwind",
    "desc": "The frost-attuned bladestaff learns its first combo: three light attacks and three power attacks in a chain. The third power attack scatters wisps of frost.",
    "parents": [
     167
    ],
    "x": -31.16,
    "y": 48.49,
    "side": 1,
    "img": "frostwind.webp"
   },
   {
    "id": 177,
    "name": "Storm Call",
    "desc": "The storm-attuned bladestaff learns its first combo: three light attacks and three power attacks in a chain. The third power attack calls a bolt from the sky.",
    "parents": [
     170
    ],
    "x": -27.24,
    "y": 50.53,
    "side": 2,
    "img": "stormcall.webp"
   },
   {
    "id": 168,
    "name": "Rime Ward",
    "desc": "You gain 15% resistance to frost.",
    "parents": [
     167,
     182
    ],
    "x": -27.43,
    "y": 46.37,
    "side": 2,
    "stat": true
   },
   {
    "id": 179,
    "name": "Arcane Tide",
    "desc": "Your Mana regenerates 10 percent faster.",
    "parents": [
     162,
     184
    ],
    "x": -21.97,
    "y": 44.17,
    "side": 2,
    "stat": true
   },
   {
    "id": 174,
    "name": "Mantle of Flame",
    "desc": "The flame-attuned bladestaff learns its full combo of five light attacks and five power attacks: the fifth light attack casts a second, heavier bolt, the fourth power attack throws a volley of firebolts, the fifth wraps you in a cloak of flames and calls a storm of fire.",
    "parents": [
     173
    ],
    "x": -35.95,
    "y": 47.79,
    "side": 3,
    "img": "mantleofflame.webp"
   },
   {
    "id": 176,
    "name": "Winter Skin",
    "desc": "The frost-attuned bladestaff learns its full combo of five light attacks and five power attacks: the fifth light attack casts a second, heavier spike, the fourth power attack raises a frostwind, the fifth skins you in winter and calls a blizzard around you.",
    "parents": [
     175
    ],
    "x": -32.46,
    "y": 50.51,
    "side": 2,
    "img": "winterskin.webp"
   },
   {
    "id": 178,
    "name": "Lightning Cowl",
    "desc": "The storm-attuned bladestaff learns its full combo of five light attacks and five power attacks: the fifth light attack casts a second, heavier spark, the fourth power attack bursts with sparks, the fifth cowls you in lightning and calls a storm of chain lightning.",
    "parents": [
     177
    ],
    "x": -28.54,
    "y": 52.55,
    "side": 2,
    "img": "lightningcowl.webp"
   },
   {
    "id": 165,
    "name": "Wildfire",
    "desc": "Grants the \"Wildfire\" spell: a bolt of flame strikes for 40 damage and leaves a fire that chases your targets for 10 seconds, burning 12 damage each time it catches them. The bladestaff's last two power attacks open with it: Wildfire itself after the first light attack, a Fire Elemental after the third.",
    "parents": [
     174
    ],
    "x": -37.24,
    "y": 49.81,
    "side": 3,
    "level": 30,
    "img": "wildfire.webp"
   },
   {
    "id": 169,
    "name": "Frost Spires",
    "desc": "Grants the \"Frost Spires\" spell: spires of ice burst from the ground, dealing 30 damage to Health and Stamina - up to four times that the more spires strike - and staggering. The bladestaff's last two power attacks open with it: Ice Form after the first light attack, an Ice Elemental after the third.",
    "parents": [
     176
    ],
    "x": -34.19,
    "y": 53.2,
    "side": 3,
    "level": 30,
    "img": "frostspires.webp"
   },
   {
    "id": 171,
    "name": "Twin Effigies",
    "desc": "Grants the \"Twin Effigies\" spell: two copies of you, one on each side, draw your enemies' attacks for 30 seconds and hurl chain lightning at them every 6 seconds, 40 damage a bolt. Each shatters after taking a third of your Health in damage. They grow with your Psionics: at 50 they last 40 seconds and take almost half your Health, at 75 50 seconds and two thirds, at 100 a full minute and more than your whole Health. The bladestaff's last two power attacks open with it: a wall of lightning after the first light attack, the effigies after the third. Your effigies carry storm-attuned bladestaffs of their own, fight with its full moveset, and follow you between fights.",
    "parents": [
     178
    ],
    "x": -29.84,
    "y": 54.57,
    "side": 2,
    "level": 30,
    "img": "twineffigies.webp"
   }
  ]
 }
];
