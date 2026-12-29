"""Where every spell tome in the installed Zenderal list comes from, for the guide's Magic section.

Reads the enabled plugins of the installed MO2 profile (binary, read-only) and writes content/zenderal/tomes.json:
every book that teaches a spell (its own "teaches" field, or a Mystical tome's `spellToTeach` script property), with
  - the merchants that can stock it: a vendor faction's chest holding the tome directly or through leveled lists,
  - its fixed spots: the cell of each placed copy, and placed chests (at most 3 copies of the chest) holding it directly,
  - whether it can only be found as random loot (a placed container or an NPC's inventory reaches it through lists),
  - the Prophecy talent that uses its spell (TALENTS below, from zenderal-patches' src/Prophecy/tools/01-build-trees.py),
  - the spell's level (its half-cost perk's tier; "Mystical" for Mystical tomes), school and Mana cost,
  - the Arcane Fever one cast adds and the tome's base value (shops multiply it by 3.3 - Rhetoric / 100).
Kata's Magic Package hands out its tomes by script on a new game; the injections still live in Kata Fixes' copy of that
script are counted as the leveled lists they target.

Inputs:
  zenderal-patches (sibling checkout): .claude/config/tools.json (modlistRoot, modlistProfile),
      arch-docs/magic/data/spells.json (school, cost, tier), src/KataFixes/Scripts/source/ (the Kata injections)
  the installed list: <modlistRoot>/profiles/<profile>/{plugins,modlist}.txt, mods/, Stock game/Data

  py -3 scripts/import-tomes.py [path/to/zenderal-patches] [profile]
"""
import collections
import datetime
import glob
import json
import os
import re
import struct
import sys
import zlib

sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))


def parse_args(argv):
    """Positional: [zenderal-patches] [profile]. Preview options, for a zenderal-patches branch not yet deployed:
      --override <built.esp>   use this file instead of the installed plugin of the same name (repeatable)
      --load-before <A> <B>    load plugin A just before plugin B (a load-order change the branch needs)
      --preview <text>         shown on the page instead of the installed-list note
      --spells <spells.json>   a fresher MagicExtract than the one committed in zenderal-patches"""
    pos, over, before, note, spells, i = [], [], [], '', '', 0
    while i < len(argv):
        a = argv[i]
        if a == '--override':
            over.append(os.path.abspath(argv[i + 1]))
            i += 2
        elif a == '--load-before':
            before.append((argv[i + 1], argv[i + 2]))
            i += 3
        elif a == '--preview':
            note = argv[i + 1]
            i += 2
        elif a == '--spells':
            spells = os.path.abspath(argv[i + 1])
            i += 2
        else:
            pos.append(a)
            i += 1
    return pos, over, before, note, spells


ARGS, OVERRIDES, LOAD_BEFORE, PREVIEW, SPELLS_ARG = parse_args(sys.argv[1:])
PATCHES = os.path.abspath(ARGS[0] if ARGS else os.path.join(HERE, '..', '..', '..', 'zenderal-patches'))
TOOLS = json.load(open(os.path.join(PATCHES, '.claude', 'config', 'tools.json'), encoding='utf-8-sig'))
ROOT = TOOLS['modlistRoot']
PROFILE = os.path.join(ROOT, 'profiles', ARGS[1] if len(ARGS) > 1 else TOOLS.get('modlistProfile', 'Ultra'))
MODS = os.path.join(ROOT, 'mods')
DATA = TOOLS.get('gameDataDir') or os.path.join(ROOT, 'Stock game', 'Data')
SPELLS = SPELLS_ARG or os.path.join(PATCHES, 'arch-docs', 'magic', 'data', 'spells.json')
KATA_SCRIPT = os.path.join(PATCHES, 'src', 'KataFixes', 'Scripts', 'source', 'kata_enderal_spellpackageaddtollists.psc')
OUT = os.path.join(HERE, '..', 'content', 'zenderal', 'tomes.json')
BASE = ('Skyrim.esm', 'Update.esm', 'Enderal - Forgotten Stories.esm')
GROUPS = {b'BOOK', b'LVLI', b'CONT', b'FLST', b'FACT', b'NPC_', b'CELL', b'WRLD', b'SPEL', b'MGEF', b'GLOB'}
MYSTICAL_SCRIPT = '_00E_FS_MysticalSpellBookSC'

# The plugin that first defines a spell -> the source shown on the site.
SOURCES = {'Skyrim.esm': 'Enderal', 'Enderal - Forgotten Stories.esm': 'Enderal', 'Enderal SE - Gameplay Overhaul.esp': 'EGO',
           'KataPUMBSpellPack.esp': 'Kata Spell Package', 'EGO - KataPUMB Spell Package.esp': 'Kata Spell Package',
           'KataPUMB_SpellPackage.esp': 'Kata Magic Package', 'Apocalypse - Magic of Skyrim.esp': 'Apocalypse',
           'Triumvirate - Mage Archetypes.esp': 'Triumvirate', 'Shatterveil.esp': 'Shatterveil',
           'KittyClass_DarkWarrior.esp': "Kittytails: A Dark Warrior's Tale", 'KittySpellPack01.esl': 'Kittytails: Obscure Magic',
           'KittySpellPack02.esl': 'Kittytails: Elemental Mastery', 'Aero.esl': 'Kittytails: Abyssal Wind',
           'Supernova.esl': 'Kittytails: Constellation', 'xxOpenSpells.esp': "Ondusi's Key", 'GargoylesInEnderal.esp': 'Gargoyles in Enderal',
           'mihailirongolem.esp': "Mihail's Iron Golem"}

# Vendor chest EditorID -> (merchant, place, town). A chest not listed falls back to its NPC's name and cell.
MERCHANTS = {
    '_00E_Merchant_CCFunkentanz': ('Gabrielle Emberlord', 'Emberlord and Fireflash', 'Ark'),
    '_00E_Merchant_CCMilbert': ('Milbert Foxhand', 'Foreign Quarter', 'Ark'),
    '_00E_Merchant_CCSteinschlag': ('Ora Stonehand', 'Marketplace', 'Ark'),
    '_00E_Merchant_CCStarWarehouse': ('Fitzai Galabagadananka', "Fitzai's Puzzle Box", 'Ark'),
    '_00E_Merchant_CCMarius': ('Librarian Marius', 'Library', 'Ark'),
    '_00E_Merchant_CCGaboff': ('Gabor Gaboff', "Gaboff's Premium Wares", 'Ark'),
    '_00E_Merchant_CCBlacksmithArkGuard': ('Court Blacksmith', 'Barracks', 'Ark'),
    '_SFL_Merchant_Sunwright': ('Magister Adrian Sunwright', "The Sunfire's Light", 'Sun Temple'),
    '_TWW_Merchant_Talia': ('Talia Flamedrink', 'Alchemist & Magic', 'Sun Temple'),
    '_THM_Merchant_Isra': ('Isra Candlewick', 'The Hollow Man', 'Undercity'),
    '_00E_Merchant_UC_Barnabas': ('Barnabas', 'Barnabas the Mechanic', 'Undercity'),
    '_00E_Merchant_FS_Wildmage_UndercityBarracks1': ('Shrouded Mage', 'Barracks', 'Undercity'),
    '_00E_Merchant_UCHehler02': ('Fence', 'The False Dog', 'Undercity'),
    '_00E_Merchant_FS_UndercityBashHole': ('Waif at the Bash Hole', 'Bash Hole', 'Undercity'),
    'Kata_RogsVendor_Merchant_Chest': ('Rog', 'Bash Hole', 'Undercity'),
    '_00E_Merchant_FlusshaimTarhutieContainer': ('Tarhutie Leklerk', 'Riverville', 'Riverville'),
    '_00E_Merchant_FlusshaimKurroContainer': ('Kurro Mongerson', 'General store', 'Riverville'),
    '_00E_Merchant_FlusshaimAdreyoContainer': ('Vexin', 'Riverville', 'Riverville'),
    'ZP_Apoc_Merchant_Wildmage_RivervilleChest': ('Shrouded Mage', 'The Drunken Bee', 'Riverville'),
    '_00E_Merchant_STTurious': ('Torius Flamedrink', 'Alchemist & Magic', 'Sun Temple'),
    '_00E_Merchant_DunenhaimKarymeaContainer': ('Karymea Kerlas', 'Duneville', 'Duneville'),
    '_00E_Merchant_FS_Wildmage_Duneville': ('Shrouded Mage', 'Duneville', 'Duneville'),
    '_00E_Merchant_DuenenhaimWeapons': ('Akatyr Scheenhair', 'Duneville', 'Duneville'),
    '_00E_Merchant_FS_Wildmage_FrostcliffTavern': ('Shrouded Mage', 'Frostcliff Tavern', 'Frostcliff Tavern'),
    '_00E_Merchant_Rhalata_SisterEnvyContainer': ('Sister Envy', 'Strange Place', 'Rhalâta'),
    '_00E_Merchant_EshraThreeRiverWatch': ('Eshra Mirâya', 'Three River Watch', 'On the road'),
    '_00E_Merchant_FS_NQ07_Aurora': ('Aurora Leklerk', 'Her camp', 'On the road'),
    '_00E_Merchant_Nordwind_Traveller_01': ('Traveler', 'Northwind Mountains camps', 'On the road'),
    '_00E_Merchant_Heartland_Traveller_02': ('Traveler', 'Heartland', 'On the road'),
}
# Vendor factions whose chest the plugin never places (it is linked at runtime): chest EditorID -> faction EditorID.
UNPLACED_VENDOR_CHESTS = {'_SFL_Merchant_Sunwright': '_SFL_SunwrightVendorFaction',
                          '_TWW_Merchant_Talia': '_TWW_TaliaVendorFaction', '_THM_Merchant_Isra': '_THM_IsraVendorFaction'}
# Merchants whose chests only stock tomes through a general loot roll, not a spell list (Kurro left it once his hook
# Kurro_CustomMerchandise sold tomes: Apocalypse's, then Zenderal's ZP_Kurro_Tomes).
LUCKY = {'_00E_Merchant_Heartland_Traveller_02'}
# What opens a merchant's locked list (a none-chance global at 100), shown with the tomes it holds back.
UNLOCKS = {'_SFL_Merchant_Sunwright': 'after his quest', '_TWW_Merchant_Talia': 'after her quest', '_THM_Merchant_Isra': 'after her quest'}

# Spells a Prophecy talent grants or uses (zenderal-patches src/Prophecy/tools/01-build-trees.py: SHADOW_GRANTS,
# DRUID_GRANTS, the Sorcery and Rage trees). Prophecy keeps their tomes out of every list.
TALENTS = {
    'TVR_Shadow_I000_Spell_GatherShadows': ('Shadow', 'Gather Shadows'), 'TVR_Shadow_D075_Spell_DrainingShroud': ('Shadow', 'Draining Shroud'),
    'TVR_Shadow_A075_Spell_PullThroughShadows': ('Shadow', 'Pull Through Shadows'), 'TVR_Shadow_I100_Spell_Nightfall': ('Shadow', 'Nightfall'),
    'TVR_Shadow_D050_Spell_Nightblade': ('Shadow', 'Nightblade'), 'TVR_Shadow_I025_Spell_Darkness': ('Shadow', 'Darkness'),
    'TVR_Druid_A000_Spell_Druidcraft': ('Druidic', 'Druidcraft'), 'TVR_Druid_R075_Spell_BrambleGrowth': ('Druidic', 'Bramble Growth'),
    'TVR_Druid_A025_Spell_ForceOfNature': ('Druidic', 'Force of Nature'), 'TVR_Shaman_C000_Spell_CreateWaterTotem': ('Druidic', 'Water Totem'),
    'TVR_Shaman_C025_Spell_CreateTreeTotem': ('Druidic', 'Tree Totem'), 'TVR_Shaman_C075_Spell_CreateEarthTotem': ('Druidic', 'Earth Totem'),
    '_AV_PLAYER_WindBallSpawnTornado_75': ('Druidic', 'Twister'), '_K02_DiamondWallSpell': ('Sorcery', 'Frost Spires'),
    '_K02_FlareStormSpell': ('Sorcery', 'Wildfire'), '_K01_CelestialVortex': ('Sorcery', 'Gravity Well'),
    '_K01_PsijicWaterGlobe': ('Sorcery', 'Drowning Orb'),
    'shvl_ShatterstepSpell': ('Sorcery', 'Blink Step'), 'shvl_TwinDecoysApprenticeSpell': ('Sorcery', 'Twin Effigies'),
    'shvl_TwinDecoysAdeptSpell': ('Sorcery', 'Twin Effigies'), 'shvl_TwinDecoysExpertSpell': ('Sorcery', 'Twin Effigies'),
    'shvl_TwinDecoysMasterSpell': ('Sorcery', 'Twin Effigies')}
RAGE = {'Heavenfall', 'Shadow Carve', 'Dark Deluge', 'Shadowbringer', 'Bloodletter', 'Soulrender'}   # A Dark Warrior's Tale's class actions
# Arcane Fever effects: a cast adds the effect's magnitude (EGO's perk-gated copies are weaker and exclude each other, so
# the highest counts); the concentration ones add theirs every second.
FEVER = {'11A4B6:Skyrim.esm', '001E51:Enderal SE - Gameplay Overhaul.esp', '0083D0:Enderal SE - Gameplay Overhaul.esp',
         '0083D2:Enderal SE - Gameplay Overhaul.esp', '02F112:Enderal - Forgotten Stories.esm', '0083D1:Enderal SE - Gameplay Overhaul.esp'}
FEVER_PER_SECOND = {'106EA4:Skyrim.esm', '0083D3:Enderal SE - Gameplay Overhaul.esp'}
# Spells whose fever sits in spells their script casts when the cast ends: EditorID -> prefix of those spells' EditorIDs.
FEVER_BY_SCRIPT = {'WB_Res_Heal5_Spell_BreathOfArkay': 'WB_Res_Heal5_Spell_BreathOfArkay_Level'}
# Storage cells, not places a player goes: SureAI's test cell, the Phasmalist inventory cell, the showcase dungeon.
HIDDEN_CELLS = ('[Testen]', '[PhasmalistContainerCell]', 'PresentationDungeon')
TIERS = ('Novice', 'Apprentice', 'Adept', 'Expert', 'Master')
# A magic effect's skill (actor value index in its DATA) -> the discipline Enderal shows.
SKILL_SCHOOL = {18: 'Mentalism', 19: 'Entropy', 20: 'Elementalism', 21: 'Psionics', 22: 'Light Magic'}
# Skyrim.esm's half-cost perks -> (discipline, tier): a spell's perk gives its level.
HALF_COST = {}
for _school, _ids in (('Mentalism', '0F2CA6 0C44B7 0C44B8 0C44B9 0C44BA'), ('Entropy', '0F2CA7 0C44BB 0C44BC 0C44BD 0C44BE'),
                      ('Elementalism', '0F2CA8 0C44BF 0C44C0 0C44C1 0C44C2'), ('Psionics', '0F2CA9 0C44C3 0C44C4 0C44C5 0C44C6'),
                      ('Light Magic', '0F2CAA 0C44C7 0C44C8 0C44C9 0C44CA')):
    for _tier, _id in zip(TIERS, _ids.split()):
        HALF_COST[_id + ':Skyrim.esm'] = (_school, _tier)


# ------------------------------------------------------------------------------------------------ plugin reading
def plugin_paths():
    mods = [l[1:].strip() for l in open(os.path.join(PROFILE, 'modlist.txt'), encoding='utf-8') if l.startswith('+')]
    loc = {f.lower(): os.path.join(DATA, f) for f in os.listdir(DATA) if f.lower().endswith(('.esm', '.esp', '.esl'))}
    for m in reversed(mods):           # modlist.txt is highest priority first: later assignments win
        d = os.path.join(MODS, m)
        if os.path.isdir(d):
            for f in os.listdir(d):
                if f.lower().endswith(('.esm', '.esp', '.esl')):
                    loc[f.lower()] = os.path.join(d, f)
    order = list(BASE)
    for l in open(os.path.join(PROFILE, 'plugins.txt'), encoding='utf-8'):
        l = l.strip()
        if l.startswith('*') and l[1:] not in order:
            order.append(l[1:])
    for a, b in LOAD_BEFORE:
        assert a in order and b in order, (a, b)
        order.remove(a)
        order.insert(order.index(b), a)
    for f in OVERRIDES:
        name = os.path.basename(f)
        assert name.lower() in loc, f'--override {name}: not an installed plugin'
        loc[name.lower()] = f
    missing = [p for p in order if p.lower() not in loc]
    if missing:
        print('warning: enabled plugins not found:', missing)
    return [(p, loc[p.lower()]) for p in order if p.lower() in loc]


def load_strings(name, kind='strings'):
    """A localized plugin's string table: .strings (names) is zero-terminated, .dlstrings (descriptions) is
    length-prefixed."""
    p = os.path.join(DATA, 'Strings', os.path.splitext(name)[0].lower() + '_english.' + kind)
    if not os.path.exists(p):
        return {}
    d = open(p, 'rb').read()
    n = struct.unpack_from('<I', d, 0)[0]
    base, s = 8 + n * 8, {}
    for i in range(n):
        sid, off = struct.unpack_from('<II', d, 8 + i * 8)
        if kind == 'strings':
            s[sid] = d[base + off:d.index(b'\x00', base + off)].decode('cp1252', 'replace')
        else:
            ln = struct.unpack_from('<I', d, base + off)[0]
            s[sid] = d[base + off + 4:base + off + 4 + ln].rstrip(b'\x00').decode('cp1252', 'replace')
    return s


def subrecords(b):
    pos, big = 0, None
    while pos + 6 <= len(b):
        t, sz = b[pos:pos + 4], struct.unpack_from('<H', b, pos + 4)[0]
        pos += 6
        if t == b'XXXX':
            big = struct.unpack_from('<I', b, pos)[0]
            pos += sz
            continue
        if big is not None:
            sz, big = big, None
        yield t, b[pos:pos + sz]
        pos += sz


def zs(b):
    return b.split(b'\x00', 1)[0].decode('cp1252', 'replace')


def vmad_object_property(v, script, prop):
    """FormID of `prop` (an object property) on `script` in a VMAD, or None. Stops at the first unknown type."""
    try:
        ver, fmt, count = struct.unpack_from('<hhH', v, 0)
        p = 6

        def wstr():
            nonlocal p
            n = struct.unpack_from('<H', v, p)[0]
            s = v[p + 2:p + 2 + n].decode('cp1252', 'replace')
            p += 2 + n
            return s
        for _ in range(count):
            name = wstr()
            if ver >= 4:
                p += 1
            nprops = struct.unpack_from('<H', v, p)[0]
            p += 2
            for _ in range(nprops):
                pname = wstr()
                ptype = v[p]
                p += 2 if ver >= 4 else 1
                if ptype == 1:
                    fid = struct.unpack_from('<I', v, p + (4 if fmt == 2 else 0))[0]
                    p += 8
                    if name == script and pname == prop:
                        return fid
                elif ptype == 2:
                    wstr()
                elif ptype in (3, 4):
                    p += 4
                elif ptype == 5:
                    p += 1
                elif ptype in (11, 12, 13, 14, 15):
                    n = struct.unpack_from('<I', v, p)[0]
                    p += 4
                    for _ in range(n):
                        if ptype == 11:
                            p += 8
                        elif ptype == 12:
                            wstr()
                        elif ptype in (13, 14):
                            p += 4
                        else:
                            p += 1
                else:
                    return None
    except (struct.error, IndexError):
        return None
    return None


def scan():
    recs = collections.defaultdict(dict)
    refs = {}
    for name, path in plugin_paths():
        data = open(path, 'rb').read()
        hdr, flags = struct.unpack_from('<II', data, 4)
        masters = [zs(v) for t, v in subrecords(data[24:24 + hdr]) if t == b'MAST']
        strings = load_strings(name) if flags & 0x80 else {}
        dlstrings = load_strings(name, 'dlstrings') if flags & 0x80 else {}
        nm, light = len(masters), flags & 0x200

        def fk(fid):
            i = fid >> 24
            if i < nm:
                return '%06X:%s' % (fid & 0xFFFFFF, masters[i])
            return '%06X:%s' % ((fid & 0xFFF) if light else (fid & 0xFFFFFF), name)

        def text(v):
            return strings.get(struct.unpack('<I', v)[0], '') if (strings and len(v) == 4) else zs(v)

        def dltext(v):
            if not (flags & 0x80 and len(v) == 4):
                return zs(v)
            sid = struct.unpack('<I', v)[0]
            return dlstrings.get(sid) or strings.get(sid, '')
        pos, cell, wrld = 24 + hdr, '', ''
        while pos < len(data):
            typ, size = data[pos:pos + 4], struct.unpack_from('<I', data, pos + 4)[0]
            if typ == b'GRUP':
                if struct.unpack_from('<i', data, pos + 12)[0] == 0 and data[pos + 8:pos + 12] not in GROUPS:
                    pos += size
                else:
                    pos += 24
                continue
            rflags, fid = struct.unpack_from('<II', data, pos + 8)
            body = data[pos + 24:pos + 24 + size]
            pos += 24 + size
            if typ in (b'REFR', b'ACHR'):
                if rflags & 0x40000:
                    body = zlib.decompress(body[4:])
                for t, v in subrecords(body):
                    if t == b'NAME':
                        refs[fk(fid)] = (fk(struct.unpack('<I', v)[0]), cell or wrld, rflags & 0x820)
                        break
                continue
            if typ not in GROUPS:
                continue
            if rflags & 0x40000:
                body = zlib.decompress(body[4:])
            key, ty = fk(fid), typ.decode()
            if typ in (b'CELL', b'WRLD'):
                ed = full = ''
                for t, v in subrecords(body):
                    if t == b'EDID':
                        ed = zs(v)
                    elif t == b'FULL':
                        full = text(v)
                if typ == b'WRLD':
                    wrld, cell = ed or key, ''
                else:
                    cell = f'{full} [{ed}]' if ed else ''
                continue
            prev = recs[ty].get(key)
            r = {'winner': name, 'deleted': bool(rflags & 0x20), 'name': prev.get('name') if prev else None}
            items = []
            for t, v in subrecords(body):
                if t == b'EDID':
                    r['edid'] = zs(v)
                elif t == b'FULL' and text(v):
                    r['name'] = text(v)
                elif t == b'CNTO' and ty in ('CONT', 'NPC_'):
                    items.append(fk(struct.unpack_from('<I', v)[0]))
                elif t == b'LVLO' and ty == 'LVLI':
                    items.append(fk(struct.unpack_from('<I', v, 4)[0]))
                    r.setdefault('levels', []).append(struct.unpack_from('<H', v, 0)[0])
                elif t == b'LVLF' and ty == 'LVLI':
                    r['useAll'] = bool(v[0] & 0x04)
                elif t == b'LVLD' and ty == 'LVLI':
                    r['chanceNone'] = v[0]
                elif t == b'LVLG' and ty == 'LVLI':
                    r['chanceGlobal'] = fk(struct.unpack('<I', v)[0])
                elif t == b'LNAM' and ty == 'FLST':
                    items.append(fk(struct.unpack_from('<I', v)[0]))
                elif t == b'SPIT' and ty == 'SPEL' and len(v) >= 36:
                    cost, sflags = struct.unpack_from('<II', v, 0)
                    r['manualCost'] = cost if sflags & 1 else None
                    r['halfCost'] = fk(struct.unpack_from('<I', v, 32)[0])
                elif t == b'DATA' and ty == 'MGEF' and len(v) >= 16:
                    r['skill'] = struct.unpack_from('<i', v, 12)[0]
                    r['hidden'] = bool(struct.unpack_from('<I', v, 0)[0] & 0x8000)     # HideInUI
                elif t == b'DNAM' and ty == 'MGEF':
                    r['desc'] = dltext(v)
                elif t == b'DESC' and ty == 'SPEL':
                    r['desc'] = dltext(v)
                elif t == b'EFID' and ty == 'SPEL':
                    r.setdefault('effects', []).append([fk(struct.unpack('<I', v)[0]), 0.0, 0, 0])
                elif t == b'EFIT' and ty == 'SPEL' and r.get('effects') and len(v) >= 12:
                    r['effects'][-1][1:] = list(struct.unpack_from('<fII', v, 0))
                elif t == b'FLTV' and ty == 'GLOB' and len(v) >= 4:
                    r['value'] = struct.unpack_from('<f', v, 0)[0]
                elif t == b'DATA' and ty == 'BOOK' and len(v) >= 16:
                    r['teaches'] = fk(struct.unpack_from('<I', v, 4)[0]) if v[0] & 4 else None
                    r['value'] = struct.unpack_from('<I', v, 8)[0]
                elif t == b'VMAD' and ty == 'BOOK':
                    sp = vmad_object_property(v, MYSTICAL_SCRIPT, 'spellToTeach')
                    if sp:
                        r['mystical'] = fk(sp)
                elif t == b'VENC' and ty == 'FACT':
                    r['venc'] = fk(struct.unpack('<I', v)[0])
                elif t == b'SNAM' and ty == 'NPC_':
                    r.setdefault('factions', []).append(fk(struct.unpack_from('<I', v)[0]))
            if ty in ('CONT', 'NPC_', 'LVLI', 'FLST'):
                r['items'] = items
            recs[ty][key] = r
    return recs, refs


# ------------------------------------------------------------------------------------------------ tracing
def main():
    recs, refs = scan()
    spells = {s['formKey']: s for s in json.load(open(SPELLS, encoding='utf-8'))['records']}
    books = {}
    for k, b in recs['BOOK'].items():
        sp = b.get('teaches') or b.get('mystical')
        if not b['deleted'] and sp and sp in spells:
            books[k] = (sp, bool(b.get('mystical')))

    parents = collections.defaultdict(set)
    for ty in ('LVLI', 'CONT', 'NPC_', 'FLST'):
        for k, r in recs[ty].items():
            if not r['deleted']:
                for it in r['items']:
                    parents[it].add((ty, k))
    # Kata's Magic Package: its script adds tomes to Enderal's eight tome lists on a new game; Kata Fixes keeps a copy
    # with the duplicate lines commented out.
    if os.path.exists(KATA_SCRIPT) and '007180:KataPUMB_SpellPackage.esp' in recs['FLST']:
        lists = ['13798C', '118209', '13798D', '11820A', '1447A2', '1376C8', '1447A3', '14479B']
        kata = recs['FLST']['007180:KataPUMB_SpellPackage.esp']['items']
        for line in open(KATA_SCRIPT, encoding='utf-8', errors='replace'):
            m = re.search(r'SpellTomesLI\[(\d+)\]\.AddForm\(Books\.GetAt\((\d+)\)', line)
            if m and int(m.group(1)) < 8 and not line.strip().startswith(';'):
                parents[kata[int(m.group(2))]].add(('LVLI', lists[int(m.group(1))] + ':Skyrim.esm'))
    else:
        print('warning: Kata Fixes script not found, Kata Magic Package tomes count as unsold')
    # Zenderal's SPID configs (zenderal-patches' src/*/spid/*_DISTR.ini, read from the checkout like the Kata script):
    # an Item= line giving a tome to one NPC by FormID (the Myths and Legends creatures' Master tomes).
    for ini in glob.glob(os.path.join(PATCHES, 'src', '*', 'spid', '*_DISTR.ini')):
        for m in re.finditer(r'^Item = 0x([0-9A-Fa-f]+)~([^|]+)\|[^|]*\|0x([0-9A-Fa-f]+)~([^|]+)\|', open(ini, encoding='utf-8').read(), re.M):
            item, npc = f'{int(m.group(1), 16):06X}:{m.group(2)}', f'{int(m.group(3), 16):06X}:{m.group(4)}'
            if item in recs['BOOK'] and npc in recs['NPC_']:
                parents[item].add(('NPC_', npc))

    placed_conts = collections.defaultdict(list)
    loose = collections.defaultdict(list)
    npc_cells = collections.defaultdict(list)
    for base, cell, fl in refs.values():
        if fl & 0x20:
            continue
        if base in recs['CONT']:
            placed_conts[base].append(cell)
        elif base in books:
            loose[base].append(cell)
        elif base in recs['NPC_']:
            npc_cells[base].append(cell)
    vendor_chests = {}
    for fk, f in recs['FACT'].items():
        ref = refs.get(f.get('venc'))
        if ref and ref[0] in recs['CONT']:
            vendor_chests.setdefault(ref[0], []).append(fk)
    by_edid = {r.get('edid'): k for ty in ('CONT', 'FACT') for k, r in recs[ty].items()}
    for chest, faction in UNPLACED_VENDOR_CHESTS.items():
        if chest in by_edid and faction in by_edid:
            vendor_chests.setdefault(by_edid[chest], []).append(by_edid[faction])
    faction_npcs = collections.defaultdict(list)
    for nk, n in recs['NPC_'].items():
        for f in n.get('factions', []):
            faction_npcs[f].append(nk)

    def label(cell):
        name = re.sub(r' \[.*', '', cell).strip()
        ed = (re.search(r'\[(.*)\]', cell) or [None, ''])[1]
        if name and name != 'Vyn':
            return name
        return 'Vyn, outdoors' + (f' ({ed})' if ed else '')

    def visible(cell):
        return not any(h in cell for h in HIDDEN_CELLS)

    def locked(lvli):
        """A list whose none-chance comes from a global at 100 or more never stocks until a script lowers it
        (The Sunfire's Light's Master tomes: 100 until Sunwright's quest is done)."""
        g = (recs['LVLI'].get(lvli) or {}).get('chanceGlobal')
        return bool(g) and ((recs['GLOB'].get(g) or {}).get('value') or 0) >= 100

    def certain(lvli):
        """A list that stocks every entry it may (UseAll), with no chance of nothing (a locked list counts: once its
        global is lowered it stocks everything). Any other list rolls: a tome through it is only a chance."""
        r = recs['LVLI'].get(lvli) or {}
        g = r.get('chanceGlobal')
        gv = ((recs['GLOB'].get(g) or {}).get('value') or 0) if g else 0
        return bool(r.get('useAll')) and not r.get('chanceNone') and (gv == 0 or locked(lvli))

    def entry_level(lvli, child):
        r = recs['LVLI'].get(lvli) or {}
        lv = [l for it, l in zip(r.get('items', []), r.get('levels', [])) if it == child]
        return min(lv) if lv else 1

    sure_memo = {}

    def sure_up(node, path=()):
        """{vendor chest: lowest player level} reached from a certain list through certain lists only."""
        if node in sure_memo:
            return sure_memo[node]
        out = {}
        for ty, k in parents.get(node, ()):
            if ty == 'CONT' and k in vendor_chests:
                out[k] = 1
            elif ty == 'LVLI' and k not in path and certain(k):
                lv = entry_level(k, node)
                for chest, l in sure_up(k, path + (node,)).items():
                    out[chest] = min(out.get(chest, 999), max(l, lv))
        sure_memo[node] = out
        return out

    def always(book):
        """{vendor chest: player level from which the tome is always in stock}."""
        out = {}
        for ty, k in parents.get(book, ()):
            if ty == 'CONT' and k in vendor_chests:
                out[k] = 1
            elif ty == 'LVLI' and certain(k):
                lv = entry_level(k, book)
                for chest, l in sure_up(k).items():
                    out[chest] = min(out.get(chest, 999), max(l, lv))
        return out

    def walk(book, open_only=False):
        """Vendor chests, other containers/NPCs reached (random loot), through leveled lists.
        open_only: never through a locked list."""
        vendors, loot, seen, stack = set(), False, set(), list(parents.get(book, ()))
        while stack:
            ty, k = stack.pop()
            if (ty, k) in seen:
                continue
            seen.add((ty, k))
            if ty == 'LVLI':
                if open_only and locked(k):
                    continue
                stack += list(parents.get(k, ()))
            elif ty == 'CONT':
                if k in vendor_chests:
                    vendors.add(k)
                elif placed_conts.get(k) and any(visible(c) for c in placed_conts[k]):
                    loot = True
            elif ty == 'NPC_' and not (recs['NPC_'][k].get('edid') or '').startswith('_CDW_'):
                loot = True
        return vendors, loot

    globals_ = {g.get('edid'): g.get('value') for g in recs['GLOB'].values() if g.get('edid')}

    def num(x):
        return f'{x:g}' if abs(x - round(x)) > 1e-6 and x < 10 else str(round(x))

    def describe(sp):
        """The text the spell menu shows: each shown effect's description with this spell's magnitude, duration
        and area filled in (<mag>, <dur>, <area>), globals looked up, other <...> tokens unwrapped."""
        out = []
        for mg, mag, area, dur in (recs['SPEL'].get(sp) or {}).get('effects', []):
            m = recs['MGEF'].get(mg) or {}
            d = (m.get('desc') or '').strip()
            if m.get('hidden') or not d or d in out or mg in FEVER or mg in FEVER_PER_SECOND:     # fever has its own field
                continue
            d = d.replace('<mag>', num(mag)).replace('<dur>', str(dur)).replace('<area>', str(area))
            d = re.sub(r'<Global=([^>]+)>', lambda g: num(globals_[g.group(1)]) if globals_.get(g.group(1)) is not None else '', d)
            out.append(re.sub(r'<([^<>]*)>', r'\1', d))
        # A few spells keep their text on the spell itself (Mark, Return, some Mystical spells).
        return ' '.join(out) or ((recs['SPEL'].get(sp) or {}).get('desc') or '').strip()

    def fever(sp):
        """[amount, kind]: kind '' per cast, 's' per second, 'max' for the most a scripted release can add; None if free."""
        rec = recs['SPEL'].get(sp) or {}
        for ids, kind in ((FEVER, ''), (FEVER_PER_SECOND, 's')):
            mags = [e[1] for e in rec.get('effects', []) if e[0] in ids]
            if mags and max(mags) > 0:
                return [round(max(mags), 2), kind]
        prefix = FEVER_BY_SCRIPT.get(rec.get('edid'))
        if prefix:
            mags = [e[1] for r in recs['SPEL'].values() if (r.get('edid') or '').startswith(prefix)
                    for e in r.get('effects', []) if e[0] in FEVER]
            assert mags, f'{rec["edid"]}: no fever in its release spells'
            return [round(max(mags), 2), 'max']
        return None

    rows, used_chests = [], collections.Counter()
    for bk, (sp, mystical) in books.items():
        s = spells[sp]
        name = ((recs['SPEL'].get(sp) or {}).get('name') or s.get('name') or '').lstrip('>')
        source = SOURCES.get(sp.split(':', 1)[1], sp.split(':', 1)[1].rsplit('.', 1)[0])
        rec = recs['SPEL'].get(sp) or {}
        tier = HALF_COST.get(rec.get('halfCost'), (None, None))[1]           # the winning record, as it plays
        # The school the game shows is the costliest effect's skill: that effect's winning record.
        effs = [e for e in s.get('effects', []) if e.get('baseEffect')]
        top = max(effs, key=lambda e: e.get('effectCost') or 0)['baseEffect']['formKey'] if effs else None
        school = SKILL_SCHOOL.get((recs['MGEF'].get(top) or {}).get('skill'))
        if not tier:
            m = re.search(r'(%s)' % '|'.join(TIERS), (s.get('halfCostPerk') or {}).get('editorId') or '')
            tier = m.group(1) if m else ''
        school = school or (s.get('school') or {}).get('displayName', '')
        cost = rec['manualCost'] if rec.get('manualCost') is not None else s['cost'].get('baseCost')
        level = 'Mystical' if (mystical or '(Mystical)' in name) else tier
        vendors, loot = walk(bk)
        # Named enemies whose own record (or a Zenderal SPID line) holds the tome: shown as "carried by".
        carriers = sorted({recs['NPC_'][k].get('name') or recs['NPC_'][k].get('edid') or k for ty, k in parents.get(bk, ())
                           if ty == 'NPC_' and not (recs['NPC_'][k].get('edid') or '').startswith('_CDW_')})
        later = vendors - walk(bk, open_only=True)[0]       # stocked only once a locked list opens
        sure = {c: l for c, l in always(bk).items() if c in vendors}   # always in stock (from that level), else a roll
        places = {label(c) + ' (loose)' for c in loose.get(bk, []) if visible(c)}
        for ty, p in parents.get(bk, ()):
            if ty == 'CONT' and p not in vendor_chests and 0 < len(placed_conts.get(p, [])) <= 3:
                places |= {label(c) + ' (in a chest)' for c in placed_conts[p] if visible(c)}
        talent = TALENTS.get(s['editorId'])
        if source.startswith('Kittytails: A Dark') and name.replace('Class Action - ', '') in RAGE:
            talent = ('Rage', name.replace('Class Action - ', ''))
        status = ('sold' if vendors else 'placed' if places else 'loot' if loot else 'talent' if talent else 'none')
        used_chests.update(vendors)
        rows.append({'spell': sp, 'n': name, 'lv': level, 'p': source, 's': school,
                     'c': cost, 'f': fever(sp), 'val': recs['BOOK'][bk].get('value') if vendors else None, 'd': describe(sp), 'st': status, 'v': sorted(vendors), 'q': sorted(later), 'va': sure, 'en': carriers,
                     'at': sorted(places),
                     'loot': loot, 'tal': list(talent) if talent else None,
                     'retired': bool(re.search('unused', s['editorId'], re.I))})

    # One row per spell: a spell taught by more than one tome (an old copy and the live one) gets every tome's sources.
    rank = ['sold', 'placed', 'loot', 'talent', 'none']
    merged = {}
    for r in rows:
        m = merged.get(r['spell'])
        if not m:
            merged[r['spell']] = r
            continue
        open_ = (set(m['v']) - set(m['q'])) | (set(r['v']) - set(r['q']))
        m['q'] = sorted((set(m['q']) | set(r['q'])) - open_)
        m['va'] = {c: min(l, m['va'].get(c, 999)) for c, l in r['va'].items()} | {c: l for c, l in m['va'].items() if c not in r['va']}
        m['v'] = sorted(set(m['v']) | set(r['v']))
        m['at'] = sorted(set(m['at']) | set(r['at']))
        m['loot'] = m['loot'] or r['loot']
        m['val'] = min((x for x in (m['val'], r['val']) if x is not None), default=None)
        m['en'] = sorted(set(m['en']) | set(r['en']))
        m['st'] = min(m['st'], r['st'], key=rank.index)
    rows = list(merged.values())
    for r in rows:
        del r['spell']
    used_chests = collections.Counter(c for r in rows for c in r['v'])

    # merchants, most tomes first
    order = sorted(used_chests, key=lambda c: -used_chests[c])
    vendors = []
    for c in order:
        ed = recs['CONT'][c].get('edid', c)
        if ed in MERCHANTS:
            who, place, town = MERCHANTS[ed]
        else:
            npcs = [x for f in vendor_chests[c] for x in faction_npcs[f]]
            who = next((recs['NPC_'][x].get('name') for x in npcs if recs['NPC_'][x].get('name')), ed)
            cells = [label(cl) for x in npcs for cl in npc_cells.get(x, [])]
            place, town = (cells[0] if cells else ''), 'Elsewhere'
            print(f'note: merchant chest {ed} not in MERCHANTS, shown as {who} / {place}')
        v = {'name': who, 'place': place, 'town': town, 'lucky': ed in LUCKY}
        if any(c in r['q'] for r in rows):
            v['later'] = UNLOCKS.get(ed, 'once unlocked')
        vendors.append(v)
    index = {c: i for i, c in enumerate(order)}
    for r in rows:
        r['v'] = sorted(index[c] for c in r['v'])
        r['q'] = sorted(index[c] for c in r['q'])
        r['va'] = sorted([index[c], l] for c, l in r['va'].items())   # [merchant, from level]: always stocked
    rows.sort(key=lambda r: (r['p'], r['s'], r['n']))
    out = {'generated': datetime.date.today().isoformat(), 'profile': os.path.basename(PROFILE),
           'vendors': vendors, 'tomes': rows}
    if PREVIEW:
        print('preview:', PREVIEW, '| overrides:', [os.path.basename(f) for f in OVERRIDES], '| load-before:', LOAD_BEFORE)
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        f.write('{\n')
        f.write(f'"generated": {json.dumps(out["generated"])},\n"profile": {json.dumps(out["profile"])},\n')
        if PREVIEW:
            f.write(f'"preview": {json.dumps(PREVIEW, ensure_ascii=False)},\n')
        f.write('"vendors": [\n' + ',\n'.join(json.dumps(v, ensure_ascii=False) for v in vendors) + '\n],\n')
        f.write('"tomes": [\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in rows) + '\n]\n}\n')
    print(f'{len(rows)} tomes ({sum(1 for r in rows if r["lv"] == "Mystical")} Mystical), {len(vendors)} merchants -> {os.path.normpath(OUT)}')
    print(dict(collections.Counter(r['st'] for r in rows)))


if __name__ == '__main__':
    main()
