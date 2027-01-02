"""
reads every techron mod and writes the wiki's data and pictures.
    python tools/build_data.py                    uses the jars in ../techron client/launcher/pack
    python tools/build_data.py --mods DIR --game JAR [JAR ...]
    python tools/build_data.py --words            keeps the pictures from last time: seconds instead of ten minutes, for when no item is new
needs pillow and numpy. run it again after changing a mod, then push.
"""
import argparse, base64, collections, glob, io, json, math, os, re, shutil, sys, tempfile, zipfile
import numpy as np
from PIL import Image
import build_pages, code_lore, vanilla
from render import Models, SIZE

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
ap = argparse.ArgumentParser()
ap.add_argument('--mods', default=os.path.join(ROOT, '..', 'techron client', 'launcher', 'pack'))
ap.add_argument('--game', nargs='*', default=glob.glob(os.path.join(ROOT, '..', 'techron core', 'mod', 'build', 'moddev', 'artifacts', '*merged.jar'))
                + glob.glob(os.path.join(ROOT, '..', 'techron core', 'mod', 'build', 'moddev', 'artifacts', '*resources.jar')))
ap.add_argument('--words', action='store_true')
A = ap.parse_args()
TMP = tempfile.mkdtemp()
MODS = ['nuclear', 'chemistry', 'culinary', 'nations', 'seasons', 'celestial', 'frontier', 'voice', 'backpacks', 'graves', 'shopkeepers', 'press', 'phone', 'registry', 'botany', 'building', 'origins', 'core', 'client']
R, VERSIONS = {}, {}


def unzip(jar, to, keep=lambda n: True):
    with zipfile.ZipFile(jar) as z:
        for n in z.namelist():
            if (n.startswith(('assets/', 'data/')) or n.count('/') == 0) and not n.endswith(('.class', '.ogg', '/', '.nbt')) and keep(n):
                z.extract(n, to)


for m in MODS:
    jar = max(glob.glob(os.path.join(A.mods, f'techron_{m}-*.jar')), key=os.path.getmtime)
    VERSIONS[m] = os.path.basename(jar)[len(f'techron_{m}-'):-4]
    R[m] = f'{TMP}/{m}'; unzip(jar, R[m])
GAME = TMP + '/game'
for g in A.game:
    unzip(g, GAME, lambda n: n.startswith(('assets/minecraft/models', 'assets/minecraft/textures/block', 'assets/minecraft/textures/item', 'assets/minecraft/lang/en_us', 'assets/minecraft/blockstates')) or '/tags/item/' in n)
load = lambda p: json.load(open(p, encoding='utf8'))
D = lambda m, p='': f'{R[m]}/data/techron_{m}/{p}'
LANG = {}
for m in MODS:
    LANG.update(load(f'{R[m]}/assets/techron_{m}/lang/en_us.json'))
VL = load(GAME + '/assets/minecraft/lang/en_us.json')

# ---------------------------------------------------------------- tags
TAG = collections.defaultdict(list)
for r in [GAME, *R.values()]:
    for f in glob.glob(r + '/data/*/tags/item/**/*.json', recursive=True):
        ns, p = re.search(r'/data/([^/]+)/tags/item/(.+)\.json$', f.replace('\\', '/')).groups()
        for v in load(f)['values']:
            v = v if isinstance(v, str) else v['id']
            if v not in TAG[f'{ns}:{p}']:
                TAG[f'{ns}:{p}'].append(v)


def tag(t, seen=()):
    out = []
    for v in TAG.get(t, []):
        if v.startswith('#'):
            if v[1:] not in seen:
                out += tag(v[1:], (*seen, t))
        else:
            out.append(v)
    return list(dict.fromkeys(out))


# ---------------------------------------------------------------- items
COL = {'f': 'common', 'a': 'uncommon', '9': 'rare', '5': 'epic', '6': 'legendary', 'd': 'mythic', 'b': 'special', 'c': 'special'}
prod = load(D('chemistry', 'products.json'))
cards = {x['item']: x for x in prod['tools']}
for x in prod['products']:
    if x['gives'].startswith('techron'):
        cards.setdefault(x['gives'], x)
cat = load(R['culinary'] + '/techron_culinary_catalogue.json')
foods = {'techron_culinary:' + f['id']: f for f in cat['foods']}
ITEMS = {}
fro = load(R['frontier'] + '/techron_frontier.json')


def desc(raw):
    return '§7' + re.sub(r'\{(!?)([^}]*)\}', lambda g: ('§c' if g[1] else '§a') + g[2] + '§7', raw)


def secs(t):
    s = round(t / 20)
    return f'{s}s' if s < 60 else f'{s // 60}m' if s % 60 == 0 else f'{s // 60}m {s % 60}s'


def card(c):
    out = [f'§7{a}: §a{b}' for a, b in c.get('stats', [])]
    if out:
        out.append('')
    if c['ability']:
        out.append(f"§6Ability: {c['ability']} §e§l{c['trigger']}")
    out.append(desc(c['desc']))
    if c['cooldown_ticks'] > 0:
        out.append('§8Cooldown: §a' + secs(c['cooldown_ticks']))
    return out + ['', f"§{code_lore.CODE[c['rarity']]}§l{c['rarity'].upper()} {c['type'].upper()}"]


def frontier_stats(d):
    """frontier draws its numbers itself, so its lore leaves them out."""
    out = [['breaking power', str(d['bp'])]] if d.get('bp') else []
    out += [['damage', f"+{d['damage']}"]] if d.get('damage') else []
    out += [['armor', f"+{d['armor']} ({d['armor'] * 10} defense)"]] if d.get('armor') else []
    out += [[k.replace('_', ' '), f"+{v:,g}" + (' %' if k.startswith('crit') else '')] for k, v in d['stats'].items() if v]
    if d['kind'] == 'pet':
        out += [[k.replace('_', ' ') + ' at level 100', f'up to +{v:g}'] for k, v in fro['pets'][d['pet']]['stats']]
    if d['kind'] == 'minion':
        s = d['seconds']; out.append(['makes 1 every', f'{s}s' if s < 60 else f'{s / 60:g} min' if s < 3600 else f'{s / 3600:g} h'])
    return out


GRAMS = {'pebble': 1, 'pinch': 2, 'scoop': 5, 'bunch': 9, 'pack': 81, 'brick': 729, 'crate': 6561}
CREATIVE = {'big_bell', 'creative_power_supply', 'creative_shaft_supply', 'glow_test_block'}
hidden = {'techron_nuclear:glow_test_block'}
for m in MODS:
    ns = 'techron_' + m
    for f in sorted(glob.glob(f'{R[m]}/assets/{ns}/models/item/*.json')):
        n = os.path.basename(f)[:-5]; i = f'{ns}:{n}'
        name = LANG.get(f'item.{ns}.{n}') or LANG.get(f'block.{ns}.{n}')
        if not name or i in hidden:
            continue
        key = f'lore.{ns}.{n}'
        if key not in LANG and n.endswith('_grit'):
            key = 'lore.techron_nuclear._grit'
        lore, foot = [], ''
        if i in code_lore.LORE:
            rar, kind, lore = code_lore.text(i)
        elif i in cards:
            c = cards[i]; rar, kind, lore = c['rarity'], c['type'].title(), card(c)
        else:
            lore = LANG.get(key, '').split('\n') if key in LANG else []
            foot = LANG.get(key + '.tag', '')
            if foot:
                lore += ['', foot]
            last = lore[-1] if lore else ''
            g = re.match(r'^§(.)§l(?:(COMMON|UNCOMMON|RARE|EPIC|LEGENDARY|MYTHIC) )?(.*)$', last)
            rar = g[2].lower() if g and g[2] else COL.get(g[1], 'common') if g else 'common'
            kind = g[3].title() if g else ''
        e = {'n': name, 'm': m, 'r': rar, 't': kind or ('Element' if n in GRAMS else 'Item'), 'l': lore}
        how = LANG.get(f'guide.{ns}.{n}')
        if how:
            e['g'] = how.split('\n')   # the steps the game shows on shift
        if n in GRAMS and m == 'nuclear':
            e['s'] = [['weighs', f'{GRAMS[n]:,} g'], ['holds', 'one element, with a purity']]
        if n in CREATIVE:
            e['c'] = 1
        if i in foods and foods[i]['n']:
            fo = foods[i]; e['s'] = [['hunger', str(fo['n'])], ['saturation', str(fo['s'])]]
            if 'buff' in fo:
                b = fo['buff']; e['s'].append(['buff', f"{b[0].replace('_', ' ')}{' ' + 'I' * (b[2] + 1) if b[2] else ''} for {secs(b[1] * 20)}"])
        if n in cat['crops'] and m == 'culinary':
            e['s'] = e.get('s', []) + [['grows in', ', '.join(cat['crops'][n])]]
        if m == 'frontier':
            e['s'] = frontier_stats(fro['items'][n])
            if not e['s']:
                del e['s']
        ITEMS[i] = e

# ---------------------------------------------------------------- recipes
el = {e['symbol'].lower(): e for e in load(D('nuclear', 'techron/elements.json'))['elements']}
RX = []
NICE = {'c:ingots/iron': 'any iron ingot', 'c:ingots/copper': 'any copper ingot', 'c:chests/wooden': 'any wooden chest'}


def ing(j, n=1):
    """an ingredient: [options], how many, and the tag's name if it came from one."""
    out, label = [], None
    for o in (j if isinstance(j, list) else [j]):
        if 'tag' in o:
            label = NICE.get(o['tag'], 'any ' + o['tag'].split(':')[1].split('/')[-1].replace('_', ' '))
            out += tag(o['tag'])
        elif 'item' in o or 'id' in o:
            out.append(o.get('item') or o.get('id'))
        elif 'items' in o:
            v = o['items']; out += v if isinstance(v, list) else [v]
    r = {'o': list(dict.fromkeys(out))}
    if len(r['o']) > 14:
        r['o'] = r['o'][:14]
    if n != 1:
        r['n'] = n
    if label and len(r['o']) > 1:
        r['t'] = label
    return r


def res(j, **k):
    j = {'id': j} if isinstance(j, str) else j
    r = {'i': j.get('id') or j.get('item')}
    if j.get('count', 1) != 1:
        r['n'] = j['count']
    mass = (j.get('components') or {}).get('techron_nuclear:mass')
    if mass:
        r['w'] = f"{LANG['material.techron_nuclear.' + mass['material']].lower()}, {mass['purity']} % pure"
    return {**r, **{a: b for a, b in k.items() if b is not None}}


def add(kind, ins, outs, at=None, grid=None, notes=None, src=None):
    r = {'k': kind, 'in': ins, 'out': outs}
    if at:
        r['at'] = at
    if grid:
        r['g'] = grid
    if notes:
        r['x'] = [n for n in notes if n]
    RX.append(r)


NU = 'techron_nuclear:'
VAN = {'smelting': ('smelting', 'minecraft:furnace'), 'blasting': ('blasting', 'minecraft:blast_furnace'), 'smoking': ('smoking', 'minecraft:smoker'),
       'campfire_cooking': ('campfire', 'minecraft:campfire'), 'stonecutting': ('stonecutting', 'minecraft:stonecutter')}
for m in MODS:
    for f in sorted(glob.glob(D(m, 'recipe/**/*.json'), recursive=True)):
        if f.endswith('_fallback.json'):
            continue
        j = load(f); t = j['type'].split(':')[1]
        if t in ('crafting_shaped', 'bench') and 'pattern' in j:
            w = max(map(len, j['pattern'])); cells = [None] * 9
            keys = {k: ing(v) for k, v in j['key'].items()}
            for y, row in enumerate(j['pattern']):
                for x, ch in enumerate(row):
                    if ch != ' ':
                        cells[y * 3 + x] = keys[ch]
            count = collections.Counter(c for row in j['pattern'] for c in row if c != ' ')
            ins = [{**keys[k], 'n': c} if c > 1 else keys[k] for k, c in count.items()]
            order = list(count)
            grid = [-1 if not c else next(n for n, k in enumerate(order) if keys[k] is c) for c in cells]
        elif t in ('crafting_shapeless', 'bench'):
            seen = {}
            for v in j.get('ingredients', []):
                s = json.dumps(v); seen[s] = seen.get(s, 0) + 1
            ins = [ing(json.loads(s), n) for s, n in seen.items()]; grid = None
        if t.startswith('crafting_'):
            add('crafting', ins, [res(j['result'])], 'minecraft:crafting_table', grid, None if t.endswith('shaped') else ['any order'])
        elif t == 'bench':
            for x in j.get('mass', []):
                e = el[x['material']]
                ins.append({'e': x['material'], 'mol': x['moles'], 'gr': round(x['moles'] * e['mass'], 3)})
            nt = [f"{j['work']} strikes" if j.get('work') else None]
            if 'tool' in j:
                ins.append({**ing(j['tool']), 'keep': 1})
            add('bench', ins, [res(j['result'])], NU + 'drafting_bench', grid, nt)
        elif t in VAN:
            k, at = VAN[t]
            add(k, [ing(j['ingredient'])], [res(j['result'])], at, None, [secs(j['cookingtime']) if 'cookingtime' in j else None])
        elif t == 'washing':
            tot = sum(p['weight'] for p in j['purity']); g = j['grams']
            add('washing', [ing(j['ingredient'])], [{'e': j['material'], 'gr': f"{g['min']} to {g['max']}"}] + [res(b['result'], p=b.get('chance')) for b in j.get('byproducts', [])], NU + 'ore_washer', None,
                [secs(j['time']), f"{j['water']} mB water", 'purity ' + ', '.join(f"{p['value']} % ({round(100 * p['weight'] / tot)} %)" for p in j['purity'])])
        elif t == 'sifting':
            tot = sum(w.get('weight', 1) for w in j['weighted'])
            add('sifting', [ing(j['ingredient'])], [res(w['result'], p=round(w.get('weight', 1) / tot, 4) if len(j['weighted']) > 1 else None) for w in j['weighted']]
                + [res(w['result'], p=w.get('chance')) for w in j.get('extra', [])], NU + 'ore_sifter', None, [secs(j['time'])])
        elif t == 'processing':
            ins = [ing(j['input'], j.get('count', 1))] + ([ing(j['extra'], j.get('extra_count', 1))] if 'extra' in j else [])
            add('processing', ins, [res(r['result'], p=r.get('chance')) for r in j['results']], NU + j['machine'], None,
                [secs(j['time']), f"{j['energy']} J/t", f"{j['fluid']} mB sulfuric acid" if j.get('fluid') else None])
        else:
            print('skipped', f, t)

C = 'techron_culinary:'
ST = {'bowl': 'mixing_bowl', 'pot': 'cooking_pot'}
for r in cat['recipes']:
    add('kitchen', [{'o': p} for p in r['parts']], [res({'id': r['result'], 'count': r['count']})], C + ST.get(r['station'], r['station']), None, [secs(r['ticks'])])
for w in cat['works']:
    fe = cat['machines'][w['machine']]
    add('machine', [{'o': o, **({'n': n} if n > 1 else {})} for o, n in w['in']], [res({'id': w['result'], 'count': w['count']})], C + w['machine'], None, [secs(w['ticks']), f'{fe} FE/t' if fe else 'needs no power'])
sea = load(R['seasons'] + '/techron_seasons_works.json')
for e in sea['still']:
    when = 'only in ' + e['season'].lower() if 'season' in e else 'only on days with ' + ' or '.join({'CLEAR': 'a clear sky', 'STORM': 'a thunderstorm', 'HEATWAVE': 'a heatwave', 'BLIZZARD': 'a blizzard'}.get(x, x.lower()) for x in e['weathers'])
    add('machine', [{'o': ['minecraft:glass_bottle']}], [res(e['result'])], 'techron_seasons:season_still', None, [when, secs(sea['still_ticks']), '200 FE/t'])
for r in sea['condenser']:
    add('machine', [{'o': [i], **({'n': n} if n > 1 else {})} for i, n in r['in']], [res({'id': r['result'], 'count': r['count']})], 'techron_seasons:essence_condenser', None, [secs(r['ticks']), '400 FE/t'])
for r in fro['works']:
    s = r['seconds']; t = f'{s}s' if s < 60 else f'{s // 60}m' if s < 3600 else f'{s / 3600:g}h'
    add('forge' if r['at'] == 'forge' else 'market', [{'o': [i], **({'n': n} if n > 1 else {})} for i, n in r['in']], [res({'id': r['out'], 'count': r['count']})],
        'techron_frontier:' + ('forge' if r['at'] == 'forge' else 'farmers_market'), None, [t if s else None, f"needs Miner's Glory {r['glory']}" if r['glory'] else None])
for a, b, n in cat['cuts']:
    add('cutting', [{'o': [a]}], [res({'id': b, 'count': int(n)})], C + 'cutting_board')
for a, b in cat['dried']:
    add('drying', [{'o': [a]}], [res(b)], C + 'drying_rack')
sub = {s['formula']: s for s in load(D('chemistry', 'substances.json'))}
CH, CRAFTS = 'techron_chemistry:', []
LIQUID = {f for f, p in load(D('chemistry', 'properties.json'))['substances'].items() if p.get('state') == 'liquid'}
for x in prod['products']:
    ins = [{'f': n['formula'].split('|'), 'gr': n['grams'], 'dry': n['form'] == 'solid'} for n in x['needs']]
    if x.get('hand'):
        ins.append({'o': [x['hand']], **({'n': x['hand_count']} if x.get('hand_count', 1) > 1 else {}), **({'keep': 1} if x.get('hand_count') == 0 else {})})
    if x.get('also'):
        ins.append({'o': [x['also']]})
    hot = x.get('min_c', 0); wet = any(n['formula'] == 'H2O' or n['formula'] in LIQUID for n in x['needs'])
    ins.append({'o': [CH + ('evaporating_dish' if hot or not wet else 'beaker_100ml')], 'keep': 1})
    add('chemistry', ins, [res({'id': x['gives'], 'count': x['count']})], CH + ('bunsen_burner' if hot > 350 else 'hot_plate' if hot else 'mixing_mat'), None,
        [f"at least {hot} °C" if hot else None, f"at least {x['min_purity'] * 100:.0f} % pure" if x.get('min_purity') else None, x['does']])
    CRAFTS.append((RX[-1], x))
    if x.get('why') and x['gives'] in ITEMS:
        ITEMS[x['gives']]['why'] = x['why']
# the one alloy: 88 % copper, 12 % tin by mass (journal, "bronze")
add('smelter', [{'e': 'cu', 'gr': '88 %'}, {'e': 'sn', 'gr': '12 %'}], [res(NU + 'bronze_ingot')], NU + 'smelter', None, ['alloy mode, by mass'])

# ---------------------------------------------------------------- how to get things that have no recipe
by = load(os.path.join(HERE, 'by_hand.json'))
for k, v in by.items():
    if k in ITEMS:
        ITEMS[k]['get'] = {'w': v['why'], **({'needs': v['needs']} if v.get('needs') else {})}
FROM = {'gem': 'gem veins you mine', 'hard_stone': 'hard stone you mine', 'harvest': 'crops you harvest', 'log': 'logs you cut', 'catch': 'things you catch fishing'}
for k, x in fro['pets'].items():
    ITEMS['techron_frontier:pet_' + k]['get'] = {'w': 'a very rare find: ' + ', '.join(f"1 in {round(1 / c):,} {FROM.get(w, w.replace('_', ' ') + 's you defeat')}" for w, c in x['from']) + '. magic find helps'}
for c, s in cat['crops'].items():
    ITEMS[C + c]['get'] = {'w': f"grow it: best in {', '.join(s)}. seeds come from grass or a seed packet", 'needs': [C + 'seed_packet']}

# ---------------------------------------------------------------- what raises a stat without being an item: sets, enchantments, reforges
GEAR = {}
def gear(stat, what): GEAR.setdefault(stat.replace('_', ' '), []).append(what)
for k, v in fro['sets'].items():
    for s, x in v.items():
        gear(s, f'{k.title()} set, all four pieces: +{x:g}')
for k, v in fro['enchants'].items():
    gear(v['stat'], f"{k.replace('_', ' ').title()} enchantment: +{v['per']:g} a level")
for kind, l in fro['reforges'].items():
    for v in l.values():
        for s, x in v['stats'].items():
            gear(s, f"{v['name']} {kind} reforge: +{x:g}")

# ---------------------------------------------------------------- research
RS = {}
for f in glob.glob(D('nuclear', 'techron/research/*.json')):
    n = os.path.basename(f)[:-5]; j = load(f); q = f'research.techron_nuclear.{n}'
    RS[n] = {'n': LANG[q], 'd': LANG.get(q + '.desc', ''), 'q': LANG.get(q + '.lore', ''), 'tab': j['tab'], 'tier': j['tier'], 'o': j['order'], 'icon': j['icon'], 'rp': j.get('cost_rp', 0),
             'p': [p.split(':')[1] for p in j.get('parents', [])], 'u': j.get('unlocks', []), 'ms': (j.get('milestone') or '').split(':')[-1] or None, 'el': j.get('material')}
    for u in j.get('unlocks', []):
        if u in ITEMS:
            ITEMS[u]['re'] = n
MS = {}
for f in glob.glob(D('nuclear', 'techron/milestones/*.json')):
    n = os.path.basename(f)[:-5]; j = load(f); q = f'milestone.techron_nuclear.{n}'
    MS[n] = {'n': LANG[q], 'd': LANG.get(q + '.desc', ''), 'rp': j['reward_rp'], 'o': j['order'], 'icon': j['icon']}

# ---------------------------------------------------------------- substances and reactions
low = {}
for f, l in load(D('chemistry', 'lore.json')).items():
    if f in sub:
        low[f] = [sub[f]['name'], sub[f]['molar_mass'], l.get('uses') or '', l.get('fact') or '', l.get('hazards', [])]
exp = {e['reaction']: e['n'] for e in load(D('chemistry', 'experiments.json'))}
raw = load(D('chemistry', 'reactions.json')); ext = load(D('chemistry', 'extraction.json'))
rx = [[r['equation'], r['category'], r['condition'], r['see'], exp.get(r['id'], 0), r['id']] for r in raw]
# every shelf key and how it's unlocked: [name, kind, symbol, how]. how: 0 from the start, 'x' extracted, 'm' made, 'd' from nuclear's dust
DIA = {'H': 'H2', 'N': 'N2', 'O': 'O2', 'F': 'F2', 'Cl': 'Cl2', 'Br': 'Br2', 'I': 'I2'}
els = {DIA.get(e['symbol'], e['symbol']): e for e in load(D('chemistry', 'elements.json'))}
pulled = {g for e in ext['extract'] for g in e['gives']}
shelf = {k: [els[k]['name'] if k in els else sub[k]['name'], els[k]['z'] if k in els else 0] for k in [*pulled, *ext['included'], *ext['made']]}
# the quickest way to each made one: round by round, what can be made from what you already have. the lab can't do these conditions (RxRule.never)
CANT = {'furnace', 'pressure', 'light', 'leave out in light'}
bare = lambda terms: sorted({t[0].split('·')[0] for t in terms})
have, best = pulled | set(ext['included']) | {'H2O'}, {}
react = [(n, bare(r['reactants']), bare(r['products'])) for n, r in enumerate(raw) if (r['condition'] or '').lower() not in CANT]
while True:
    new = {}
    for n, a, b in sorted(react, key=lambda x: len(x[1])):
        if set(a) <= have:
            for k in b:
                if k not in have and k not in a:
                    new.setdefault(k, n)
    if not new:
        break
    best.update(new); have |= set(new)
print('no way to:', [k for k in shelf if k not in have])
unlock = {'shelf': dict(sorted(shelf.items(), key=lambda x: (x[1][1] or 999, x[1][0]))), 'extract': [[e['items'], e['gives'], e['why']] for e in ext['extract']], 'start': ext['included'],
          'best': best, 'io': {n: [a, b] for n, a, b in react}}

# ---------------------------------------------------------------- a lab craft step by step: where each chemical comes from, what to weigh, how to heat it
def item_name(i):
    ns, p = i.split(':')
    return ITEMS[i]['n'] if i in ITEMS else VL.get('item.minecraft.' + p) or VL['block.minecraft.' + p]


def source(f, g):
    f = f.split('·')[0]; name = sub[f]['name']
    # nuclear's metals: the synthesizer gives no sample of them and the panel never sells them (Catalog.fromNuclear)
    washed = next((r['in'][0]['o'][0] for r in RX if r['k'] == 'washing' and r['out'][0]['e'] == f.lower()), None)
    fill = f'Then right-click with the {name} in one hand and an empty Reagent Jar in the other.'
    if washed:
        return f'Get {name}: put {item_name(washed)} in an Ore Washer. {fill}'
    if f == 'C':
        return f'Get {name}: put Flint in an Ore Sifter. About one in three also gives a pebble of carbon. {fill}'
    if f in ext['included']:
        return f'Get {name}: order it at a Stocking Panel. It is sold from the start.'
    if f in pulled:
        # the shortest list first: those are the items this chemical is really about
        e = min((e for e in ext['extract'] if f in e['gives']), key=lambda e: len(e['items']))
        start = f"Get {name}: put {' or '.join(item_name(i) for i in e['items'][:2])} in an Atom Synthesizer. "
        if f in LIQUID:
            return start + 'Liquids leave no sample, so order it at a Stocking Panel after that.'
        return start + (f"Take the {name} out with an empty Reagent Jar. You get 5 g" + (f', and you need {g:g} g, so do it {math.ceil(g / 5)} times' if g > 5 else '') + '. Or order more at a Stocking Panel after that.')
    r = raw[best[f]]
    return f"Get {name}: make it once with the reaction {r['equation']} ({r['condition'] or 'mix'}). After that a Stocking Panel sells it."


for r, x in CRAFTS:
    need = [(n['formula'].split('|'), n['grams']) for n in x['needs']]
    hot, wet = x.get('min_c', 0), r['in'][-1]['o'][0].endswith('beaker_100ml')
    dish = 'beaker' if wet else 'dish'
    s = [source(f[0], g) + (f" {sub[f[1]]['name'][0].upper() + sub[f[1]]['name'][1:]} works too." if len(f) > 1 and '·' not in f[1] else '') for f, g in need if f[0] != 'H2O']
    s.append(f"Put {'a Beaker (100 ml)' if wet else 'an Evaporating Dish'} on an Analytical Balance and right-click the display, so it shows 0.")
    for f, g in need:
        n = sub[f[0]]['name']
        s.append(f'Squirt in {g:g} g of water with a Wash Bottle. 1 ml is 1 g.' if f[0] == 'H2O' else f'Pour in {g:g} g of {n} from its bottle.' if f[0] in LIQUID
                 else f'Take {n} out of its jar with a Spatula and tip {g:g} g into the {dish}.')
    if x.get('min_purity'):
        s.append(f"Keep anything else out of the {dish}: the mix has to be at least {x['min_purity'] * 100:.0f} % pure.")
    # Heat.java: the glass settles where watts = 3 W per °C above the room's 20 °C, and a full burner is 1500 W (2250 W with a wind shield)
    if hot > 770:
        s.append(f'Put the {dish} on a lit Bunsen Burner and heat it to {hot} °C. Careful: a full burner stops at 520 °C, and at 770 °C with a Wind Shield. So right now a burner alone does not get this hot enough.')
    elif hot > 350:
        assert hot == 500, x['id']   # the numbers below are for 500 °C
        s.append(f'Put the {dish} on a Bunsen Burner. Right-click the burner to light it, then scroll until the air hole is at 100 %. Below 94 % it never reaches {hot} °C.')
        s.append(f'Look at the burner to see how hot the glass is. {hot} °C takes about 50 seconds, or 16 with a Wind Shield on the burner.')
    elif hot:
        s.append(f'Put the {dish} on a Hot Plate Stirrer, right-click its front to turn it on and scroll to {hot + 10} °C. Wait until the glass is over {hot} °C.')
    else:
        s.append(f'Put the {dish} on a Mixing Mat. You can also leave it on the balance.')
    if x.get('also'):
        s.append(f"Have a {item_name(x['also'])} in your inventory. It gets used up.")
    hand, many = item_name(x['hand']), x['hand_count']
    s.append(f"Hold {f'{many} × ' if many > 1 else ''}{hand} and right-click the {dish}{' while it is still hot on the ' + ('burner' if hot > 350 else 'hot plate') if hot else ''}. You get {x['count']} × {item_name(x['gives'])}"
             + (f', and you keep the {hand}.' if not many else '.') + ' If something is missing, the text above your hotbar says what.')
    r['s'] = s

# ---------------------------------------------------------------- vanilla items that show up
used = set()
for r in RX:
    for x in r['in']:
        used |= set(x.get('o', []))
    used |= {x['i'] for x in r['out'] if 'i' in x} | {r.get('at')}
used |= {n for v in ITEMS.values() for n in v.get('get', {}).get('needs', [])} | {i for e in ext['extract'] for i in e['items']}
used |= {i for _, i in build_pages.make(R, ITEMS, LANG, cat)[2] if i.startswith('minecraft:')}
gone = sorted(u for u in used if u and u not in ITEMS and not u.startswith('minecraft:'))
print('unknown ids:', gone)
for u in sorted(x for x in used if x and x.startswith('minecraft:')):
    p = u.split(':')[1]
    ITEMS[u] = {'n': VL.get('item.minecraft.' + p) or VL.get('block.minecraft.' + p) or p, 'm': 'minecraft', 'r': 'common', 't': 'Minecraft', 'l': []}

# ---------------------------------------------------------------- the same thing in another wood, colour or size
groups = []
for w in cat['wooden']:
    groups.append((w, [f"{x}_{w.replace('test_', '')}" for x in cat['woods']]))
for c in cat['coloured']:
    groups.append((f'white_{c}', [f'{x}_{c}' for x in cat['colours'] if x != 'white']))
groups.append(('kitchen_tiles', [f'{t}_tiles' for t in cat['tiles']]))
for a, l in groups:
    for b in l:
        if C + a in ITEMS and C + b in ITEMS:
            ITEMS[C + b]['v'] = C + a
        else:
            print('variant?', a, b)
for a in ('television', 'stocking_panel'):
    for i in ITEMS:
        if re.match(f'techron_chemistry:{a}_', i):
            ITEMS[i]['v'] = 'techron_chemistry:' + a

for kind in ('vertical_slab', 'half_slab'):
    for i in ITEMS:
        if re.match(f'techron_building:.*_{kind}$', i) and i != f'techron_building:oak_{kind}':
            ITEMS[i]['v'] = f'techron_building:oak_{kind}'

# ---------------------------------------------------------------- pictures: one sheet per mod
M = Models([R[m] for m in MODS] + [GAME], os.path.join(HERE, 'lab_meshes.json.gz'))
hexed = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
GRIT = dict(ferrous=0x8E5B4A, cuprous=0xC9733E, stannic=0xA8B0B8, zincy=0x7E93A8, plumbous=0x4F5668, argentic=0xD6DEE6, auric=0xE0B33A, magnesian=0xD8D2C8, bauxitic=0xC98A6A, siliceous=0x6A7488, uranic=0x5E7A3A, zirconic=0xB99A7A)
flat, solid, bad = [], [], []
last = {}
if A.words:
    last = {i: e['i'] for i, e in load(os.path.join(ROOT, 'src', 'data', 'items.json')).items()}
    new = [i for i in ITEMS if i not in last]
    assert not new, f'no pictures yet, run it without --words: {new}'
for i, e in ITEMS.items():
    ns, n = i.split(':')
    if last:
        e['i'] = last[i]; continue
    if ns == 'minecraft':
        im, px = vanilla.icon(n, M, R['chemistry'])
    else:
        t = {}
        if n in GRAMS and ns == 'techron_nuclear':
            t = {0: hexed(el['cu']['colour'])}
        elif n.endswith('_grit'):
            c = GRIT[n[:-5]]; t = {0: (c >> 16, c >> 8 & 255, c & 255)}
        elif n == 'apron':
            t = {0: (0xF0, 0xF0, 0xEA)}
        elif n == 'pipette':
            t = {1: (150, 205, 235)}
        im, px = M.icon(i, t)
    if im is None:
        bad.append(i); continue
    if not px:
        # near black things would vanish on a dark page: lift them a little
        a = np.asarray(im).astype(float); on = a[..., 3] > 60; lum = a[on][:, :3].mean() if on.any() else 99
        if lum < 62:
            a[..., :3] = a[..., :3] * (1 + (62 - lum) / 45) + (62 - lum) * .28
            im = Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')
    (flat if px else solid).append((i, im))
print('no picture:', bad)


def sheet(list_, cell, name, of=ITEMS, **k):
    w = max(1, math.ceil(math.sqrt(len(list_)))); h = math.ceil(len(list_) / w)
    s = Image.new('RGBA', (w * cell, h * cell))
    for n, (i, im) in enumerate(list_):
        if im.size != (cell, cell):
            im = im.resize((cell, cell), Image.NEAREST)
        s.paste(im, (n % w * cell, n // w * cell)); of[i]['i'] = [name, n % w, n // w]
    b = io.BytesIO(); s.save(b, 'WEBP', **k)
    out = os.path.join(ROOT, 'src', 'art'); os.makedirs(out, exist_ok=True)
    open(f'{out}/{name}.webp', 'wb').write(b.getvalue())
    print(name, len(list_), s.size, len(b.getvalue()) // 1024, 'kB')
    return [w, h]


SH = load(os.path.join(ROOT, 'src', 'data', 'meta.json'))['sheets'] if last else {}
if not last:
    small = [x for x in flat if max(x[1].size) <= 16]; big = [x for x in flat if max(x[1].size) > 16]
    SH['pixel'] = sheet(small, 16, 'pixel', lossless=True, quality=100, method=6)
    if big:
        SH['pixel32'] = sheet(big, 32, 'pixel32', lossless=True, quality=100, method=6)
    SH['solid'] = sheet(solid, SIZE, 'solid', quality=82, method=6, alpha_quality=80)

# ---------------------------------------------------------------- a page for everything that isn't an item
P, X, broken, MOBS = build_pages.make(R, ITEMS, LANG, cat)
assert not broken, broken
for i, h in build_pages.history(ITEMS).items():
    X.setdefault(i, {})['hist'] = h
faces = build_pages.pictures(R, MOBS)
SH['mobs'] = sheet(list(faces.items()), 144, 'mobs', P, quality=86, method=6, alpha_quality=90)
print('page without a picture:', [k for k, v in P.items() if v['i'] == '#mobs'])

dest = os.path.join(ROOT, 'src', 'data'); os.makedirs(dest, exist_ok=True)


def write(name, d):
    s = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    open(f'{dest}/{name}.json', 'w', encoding='utf8', newline='\n').write(s); print(name, len(s.encode()) // 1024, 'kB')


write('items', ITEMS); write('pages', {'pages': P, 'items': X}); write('recipes', RX); write('chemistry', {'substances': low, 'reactions': rx, 'unlock': unlock})
write('meta', {'gear': GEAR, 'versions': VERSIONS, 'sheets': SH, 'research': RS, 'milestones': MS, 'elements': {k: [v['name'], v['mass'], v['colour'], v['melt_c']] for k, v in el.items()}})
print(len(ITEMS), 'items,', len(RX), 'recipes')
print(collections.Counter(e['r'] for e in ITEMS.values() if e['m'] != 'minecraft'))
made = {x.get('i') for r in RX for x in r['out']}
print('nothing says how to get:', [i for i, e in ITEMS.items() if e['m'] != 'minecraft' and i not in made and 'get' not in e and 'c' not in e])
shutil.rmtree(TMP)
