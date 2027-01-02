"""a page for everything that isn't an item: mobs, pets, perks, stats, places, papers, stars. build_data.py calls make().
numbers come from the jars and from the java enums next door, words that are nowhere in the game are written here or in topics.py.

a page: n name, k kind, m mod, i icon (an item id, ["mobs", x, y] or ["glyph", text, colour]), l first line, f facts, s sections, a other names, r rarity.
a section: [title, block, ...]. a block is a text, {"l": list}, {"t": heads, "r": rows}, {"i": item ids} or {"c": page ids}. a cell that starts with @ is an item."""
import functools, glob, json, os, re, subprocess
import topics

HERE = os.path.dirname(os.path.abspath(__file__)); DEV = os.path.join(HERE, '..', '..')
RAR = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic']
ROMAN = 'I II III IV V VI VII VIII IX X'.split()
FR = 'techron_frontier:'
low = lambda s: s.lower().replace(' ', '_')
words = lambda s: s.replace('_', ' ').title().replace("'S", "'s")
num = lambda v: f'{v:,.2f}'.rstrip('0').rstrip('.') if v % 1 else f'{int(v):,}'


def odds(p):
    """0.0025 -> "0.25% (1 in 400)" """
    return 'Always' if p >= 1 else f'{p * 100:.3g}% (1 in {round(1 / p):,})'


@functools.cache
def source(mod):
    return [re.sub(r'/\*\*.*?\*/|^\s*//.*?$', '', open(f, encoding='utf8').read(), flags=re.S | re.M) for f in glob.glob(f'{DEV}/techron {mod}/mod/src/main/java/**/*.java', recursive=True)]


def java(mod, name):
    """the constants of an enum: [NAME, [arguments as text]]"""
    b = next(t[g.end():] for t in source(mod) if (g := re.search(rf'enum {name}\b[^{{]*\{{', t)))
    out, i = [], 0
    while True:
        g = re.compile(r'\s*,?\s*([A-Z][A-Z0-9_]*)\s*(\(?)').match(b, i)
        if not g:
            return out
        args, cur, deep, q, i = [], '', 1, False, g.end()
        while g[2] and deep:
            c = b[i]; i += 1
            if c == '"' and b[i - 2] != '\\': q = not q
            if not q:
                deep += (c in '({') - (c in ')}')
                if c == ',' and deep == 1: args.append(cur.strip()); cur = ''; continue
            if deep: cur += c
        if g[2]: args.append(cur.strip())
        out.append((g[1], [a[1:-1].replace('\\"', '"') if a.startswith('"') and a.endswith('"') else a for a in args]))
        if b[i:].lstrip()[:1] == ';': return out


def val(a): return float(a.replace('_', '').rstrip('fFdDL'))


def cube(s, tex, W, H, uv, at, size, grow, tf):
    """one box of a minecraft entity model"""
    (u, v), (w, h, d) = uv, size
    x0, y0, z0 = (a - grow for a in at); x1, y1, z1 = (a + b + grow for a, b in zip(at, size))
    P = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    a, b, c, e, f = u + d, u + d + w, u + d + w + w, u + d + w + d, u + d + w + d + w
    for q, (p0, q0, p1, q1) in (((5, 4, 0, 1), (a, v, b, v + d)), ((2, 3, 7, 6), (b, v + d, c, v)), ((0, 4, 7, 3), (u, v + d, a, v + d + h)),
                                ((1, 0, 3, 2), (a, v + d, b, v + d + h)), ((5, 1, 2, 6), (b, v + d, e, v + d + h)), ((4, 5, 6, 7), (e, v + d, f, v + d + h))):
        s.add([tf(P[k]) for k in q], [(p1 / W, q0 / H), (p0 / W, q0 / H), (p0 / W, q1 / H), (p1 / W, q1 / H)], tex)


HUMAN = [((0, 0), (-4, -8, -4), (8, 8, 8), 0, (0, 0, 0)), ((32, 0), (-4, -8, -4), (8, 8, 8), .5, (0, 0, 0)), ((16, 16), (-4, 0, -2), (8, 12, 4), 0, (0, 0, 0)), ((16, 32), (-4, 0, -2), (8, 12, 4), .25, (0, 0, 0)),
         ((40, 16), (-3, -2, -2), (4, 12, 4), 0, (-5, 2, 0)), ((40, 32), (-3, -2, -2), (4, 12, 4), .25, (-5, 2, 0)), ((32, 48), (-1, -2, -2), (4, 12, 4), 0, (5, 2, 0)), ((48, 48), (-1, -2, -2), (4, 12, 4), .25, (5, 2, 0)),
         ((0, 16), (-2, 0, -2), (4, 12, 4), 0, (-2, 12, 0)), ((0, 32), (-2, 0, -2), (4, 12, 4), .25, (-2, 12, 0)), ((16, 48), (-2, 0, -2), (4, 12, 4), 0, (2, 12, 0)), ((0, 48), (-2, 0, -2), (4, 12, 4), .25, (2, 12, 0))]


def pictures(R, mobs):
    """every mob and every shopkeeper, drawn from its own model. gives {id: picture}"""
    import numpy as np, render
    from PIL import Image
    render.SIZE, render.SS = 144, 3; render.N = render.SIZE * render.SS
    out = {}
    skin = lambda f: np.array(Image.open(f).convert('RGBA'))
    front = lambda p: (p[0], -p[1], -p[2])
    look = (18, -28, 0)
    for m in mobs:
        j = json.load(open(f'{R["frontier"]}/assets/techron_frontier/mob_models/{m}.json', encoding='utf8'))
        base = f'{R["frontier"]}/assets/techron_frontier/textures/entity/art/{m}'
        tex = skin(base + '.png'); s = render.Scene(); made = {}
        # what glows is on a sheet of its own, black where nothing does
        if os.path.exists(base + '_glow.png'):
            g = skin(base + '_glow.png')
            if g.shape == tex.shape: tex[..., :3] = np.maximum(tex[..., :3], g[..., :3])
        for p in j['parts']:
            r = [np.radians(x) for x in p['rot']]
            X = np.array([[1, 0, 0], [0, np.cos(r[0]), -np.sin(r[0])], [0, np.sin(r[0]), np.cos(r[0])]]); Y = np.array([[np.cos(r[1]), 0, np.sin(r[1])], [0, 1, 0], [-np.sin(r[1]), 0, np.cos(r[1])]]); Z = np.array([[np.cos(r[2]), -np.sin(r[2]), 0], [np.sin(r[2]), np.cos(r[2]), 0], [0, 0, 1]])
            A, at = Z @ Y @ X, np.array(p['pivot'], float)
            if 'parent' in p:
                B, b = made[p['parent']]; A, at = B @ A, B @ at + b
            made[p['name']] = A, at
            for c in p['cubes']:
                if 'halo' not in c: cube(s, tex, j['width'], j['height'], c['uv'], c['at'], c['size'], c['grow'], lambda q: front(A @ np.array(q) + at))
        out['mob/' + m] = s.draw(look)
    npc = {os.path.basename(f)[:-4]: f for d in ('shopkeepers', 'registry') for f in glob.glob(f'{R[d]}/assets/techron_{d}/textures/entity/*.png') if '_happy' not in f}
    for n, f in npc.items():
        s = render.Scene(); tex = skin(f)
        for uv, at, size, g, off in HUMAN: cube(s, tex, 64, 64, uv, at, size, g, lambda q: front(tuple(a + b for a, b in zip(q, off))))
        out['npc/' + n] = s.draw(look)
    return out


def history(items):
    """what the wiki's own git remembers about each item: when it came, and which numbers changed"""
    git = lambda *a: subprocess.run(['git', '-C', os.path.dirname(HERE), *a], capture_output=True).stdout.decode('utf8')
    out, old = {}, None
    for line in git('log', '--reverse', '--format=%H %ad', '--date=short', '--', 'src/data/items.json').split('\n'):
        if not line: continue
        h, day = line.split()
        now = json.loads(git('show', h + ':src/data/items.json')); meta = git('show', h + ':src/data/meta.json')
        v = json.loads(meta).get('versions', {}) if meta else {}
        for i, e in now.items():
            if e['m'] == 'minecraft' or i not in items: continue
            ver = v.get(e['m'], '')
            if old is not None and i not in old: out.setdefault(i, []).append([day, ver, 'Added to the game.'])
            elif old:
                o = old[i]; a, b = dict(map(tuple, o.get('s') or [])), dict(map(tuple, e.get('s') or []))
                ch = [f'{k[0].upper() + k[1:]}: {a[k]} → {b[k]}.' for k in b if k in a and a[k] != b[k]]
                if o['n'] != e['n']: ch.append(f"Renamed from {o['n']}.")
                if o['r'] != e['r']: ch.append(f"Rarity: {o['r']} → {e['r']}.")
                if ch: out.setdefault(i, []).append([day, ver, ' '.join(ch)])
        old = now
    return out


def make(R, ITEMS, LANG, cat):
    F = json.load(open(R['frontier'] + '/techron_frontier.json', encoding='utf8'))
    P, X = {}, {}
    name = lambda i: ITEMS[i]['n'] if i in ITEMS else words(i.split(':')[-1])
    x = lambda i: X.setdefault(i, {})

    def page(id, n, icon, m, l, f=(), s=(), **k):
        assert id not in P, id
        full = lambda b: any(b.get(k) for k in 'lric') if isinstance(b, dict) else b
        s = [[q[0], *filter(full, q[1:])] for q in s if q]
        P[id] = {'n': n, 'k': id.split('/')[0], 'm': m, 'i': icon, 'l': l, 'f': [[a, str(b)] for a, b in f if b not in (None, '')], 's': [q for q in s if len(q) > 1], **k}

    STAT = {a.lower(): (v[0], '#' + v[2][2:]) for a, v in java('frontier', 'Stat')}
    st = lambda d, k=1: ', '.join(f'+{num(round(v * k, 2))} {STAT[s][0]}' for s, v in d.items())
    glyph = lambda t, c: ['glyph', t, c]

    # ---------------------------------------------------------------- mobs
    MOBS = F['mobs']
    for m, d in MOBS.items():
        w = topics.MOBS[m]
        for i, p, a, b in d['drops']: x(i).setdefault('drop', []).append(['mob/' + m, p, a, b])
        more = [[f'@{FR}pet_{k}', odds(p), '1'] for k, v in F['pets'].items() for q, p in v['from'] if q == m]
        rows = [['@' + i, odds(p), f'{a}' if a == b else f'{a} to {b}'] for i, p, a, b in sorted(d['drops'], key=lambda z: -z[1])] + more
        page('mob/' + m, d['name'], '#mobs', 'frontier', w['l'], [
            ['Type', 'Mob'], ['Level', d['level']], ['Health', num(d['health'] * 5)], ['Damage', num(d['damage'] * 5)], ['Defense', num(d['armor'] * 10)], ['Combat experience', num(5 + d['level'] / 5)], ['Lives in', w['at']]], [
            ['Where to find it', *w['where']],
            ['How it fights', *w['how']],
            ['Drops', {'t': ['Item', 'Chance', 'How many'], 'r': rows}, 'Drops with a chance of 5% or less come more often with Magic Find. Looting helps too.' if any(p <= .05 for _, p, _, _ in d['drops']) or more else None],
            ['Bestiary', f'Every {d["name"]} you defeat counts in your Bestiary. There are 12 tiers for it, at 1, 10, 25, 50, 100, 250, 500, 1,000, 2,500, 5,000, 10,000 and 25,000. Each tier is one point towards your Techron Level. Mobs from spawn eggs and spawners do not count.'],
            ['Commission', w['task']] if w.get('task') else None], a=w.get('a', []))

    # ---------------------------------------------------------------- pets
    for p, d in F['pets'].items():
        i = f'{FR}pet_{p}'; w = topics.PETS[p]; sk = d['skill'].title(); s3 = d['stats']
        page('pet/' + p, ITEMS[i]['n'], i, 'frontier', f"a pet that levels up from {sk}. {w}", [
            ['Type', f'{sk} Pet'], ['Best at', STAT[s3[0][0]][0]], ['Highest level', 100], ['Rarities', 'Common to Legendary'], ['Item ID', i]], [
            ['How to get it', {'t': ['Where', 'Chance'], 'r': [[topics.FROM.get(a, words(a)), odds(b)] for a, b in d['from']]}, 'Magic Find makes it more likely. Right-click the pet to add it to your collection, then open /pets and click it.'],
            ['Stats at level 100', {'t': ['Stat', 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'], 'r': [[STAT[a][0], *[(f'+{num(round(b * q, 2))}' if n == 0 or n == 1 and k > 1 or n == 2 and k > 3 else '-') for k, q in enumerate((.3, .45, .6, .8, 1))]] for n, (a, b) in enumerate(s3)]},
             'The first stat always works. The second starts at rare, the third only comes with a legendary pet. The numbers grow evenly from level 1 to 100.'],
            ['Rarity', {'t': ['Rarity', 'Chance', 'Experience to level 100'], 'r': [[a.title(), f'{b}%', f'{c} million'] for a, b, c in zip(RAR, (55, 27, 12, 5, 1), ('2', '3.2', '4.8', '6.4', '8'))]}, 'The rarity is rolled when you find the pet.'],
            ['Leveling', f'Experience in {sk} goes to the pet in full. Every other skill gives it a quarter. Only the pet that is out levels up, and you can have one out at a time.']], a=[f'{ITEMS[i]["n"]} Pet'])

    # ---------------------------------------------------------------- armor sets, gems, reforges, enchantments
    for k, bonus in F['sets'].items():
        ids = [i for i, v in F['items'].items() if v.get('set') == k and v['kind'] == 'armor']
        t = {}
        for i in ids:
            x(FR + i)['set'] = 'set/' + k
            for a, b in F['items'][i]['stats'].items(): t[a] = t.get(a, 0) + b
        for a, b in bonus.items(): t[a] = t.get(a, 0) + b
        first = F['items'][ids[0]]; base = os.path.commonprefix([F['items'][i]['name'] for i in ids]).strip() or words(k)
        n = f'{base} Armor'
        page('set/' + k, n, FR + ids[min(1, len(ids) - 1)], 'frontier', f'a set of {len(ids)} armor pieces. Wear all of it and you get the set bonus on top.', [
            ['Type', 'Armor Set'], ['Rarity', first['rarity'].title()], ['Pieces', len(ids)], ['Set bonus', st(bonus)], ['Gem slots', sum(F['items'][i]['slots'] for i in ids) or None]], [
            ['Pieces', {'t': ['Piece', 'Stats', 'Armor', 'Gem slots'], 'r': [['@' + FR + i, st(F['items'][i]['stats']), F['items'][i].get('armor', 0), F['items'][i]['slots']] for i in ids]}],
            ['Set bonus', f'Wear all {len(ids)} pieces to get {st(bonus)}. Take one off and the bonus is gone.'],
            ['Everything together', {'t': ['Stat', 'With the whole set'], 'r': [[STAT[a][0], '+' + num(round(b, 2))] for a, b in t.items()]}, 'Reforges, gems and enchantments come on top of that.']], r=first['rarity'], a=[base + ' Set'])
    Q = ['Rough', 'Flawed', 'Fine', 'Flawless', 'Perfect']
    for g, d in F['gems'].items():
        page('gem/' + g, g.title(), f'{FR}perfect_{g}', 'frontier', f"a gemstone that gives {STAT[d['stat']][0]} when you put it into a gem slot.", [
            ['Type', 'Gemstone'], ['Stat', STAT[d['stat']][0]], ['Qualities', 5], ['Vein', name(f'{FR}{g}_vein')], ['Breaking Power', F['items'][f'{g}_vein']['bp']]], [
            ['Where to get it', f"Mine {name(f'{FR}{g}_vein')} with Breaking Power {F['items'][f'{g}_vein']['bp']} or more. Rough ones come out, and Pristine sometimes makes them Flawed. Treasure chests in the Crystal Hollows and the Glacite Tunnels hold gemstones too.", {'i': [f'{FR}{g}_vein']}],
            ['Qualities', {'t': ['Gemstone', STAT[d['stat']][0], 'Made from'], 'r': [[f'@{FR}{q.lower()}_{g}', '+' + num(a), 'Veins' if n == 0 else f"{4 if n == 4 else 40} × {Q[n - 1]} {g.title()} in the Miner's Forge"] for n, (q, a) in enumerate(zip(Q, d['amounts']))]}],
            ['How to use it', 'Hold the gemstone and click it onto a tool, a weapon or a piece of armor that has a free gem slot.']], a=[g.title() + ' Gemstone'], c='#' + d['colour'])
        for q in Q: x(f'{FR}{q.lower()}_{g}')['gem'] = 'gem/' + g
    WHAT = {'weapon': 'swords and bows', 'armor': 'armor', 'pickaxe': 'pickaxes, drills and the gauntlet', 'hoe': 'hoes', 'axe': 'axes', 'rod': 'fishing rods'}
    TIMES, COST = (1, 1.3, 1.7, 2.2, 3, 4), (250, 500, 1000, 2500, 5000, 10000)
    for kind, l in F['reforges'].items():
        for k, d in l.items():
            page(f'reforge/{k}', d['name'], glyph(d['name'][0], '#7d94ff'), 'frontier', f'a reforge for {WHAT[kind]}. It puts "{d["name"]}" in front of the name and adds {st(d["stats"])} to a common piece, more to a rarer one.', [
                ['Type', 'Reforge'], ['For', WHAT[kind].capitalize()], ['Where', 'Reforging Anvil']], [
                ['Stats', {'t': ['Rarity', *[STAT[s][0] for s in d['stats']], 'Cost of a roll'], 'r': [[a.title(), *['+' + num(round(v * t, 1)) for v in d['stats'].values()], f'${c:,}'] for a, t, c in zip(RAR, TIMES, COST)]}],
                ['How to get it', f'Put {WHAT[kind]} into a Reforging Anvil and pay. You get a random reforge out of the {len(l)} for {WHAT[kind]}. Roll again if you want another one.'],
                [f'Other reforges for {WHAT[kind]}', {'c': [f'reforge/{o}' for o in l if o != k]}]], a=[d['name'] + ' reforge'])
    E = {os.path.basename(f)[:-5]: json.load(open(f, encoding='utf8')) for f in glob.glob(f'{R["frontier"]}/data/techron_frontier/enchantment/*.json')}
    ON = topics.ON
    for k, d in sorted(E.items()):
        q = f'enchantment.techron_frontier.{k}'; n = LANG[q]; text = LANG[q + '.desc']; mx = d['max_level']; e = F['enchants'].get(k)
        c0 = d['min_cost']; cost = [max(3, min(60, c0['base'] + c0['per_level_above_first'] * a)) for a in range(mx)]
        s = d['supported_items']; s = s if isinstance(s, str) else s[0]
        on = ON.get(s.split(':')[-1].split('/')[-1], words(s.split('/')[-1]).lower())
        ex = d.get('exclusive_set', []); ex = [ex] if isinstance(ex, str) else ex
        page('enchant/' + k, n, 'minecraft:enchanted_book' if 'minecraft:enchanted_book' in ITEMS else glyph('✦', '#d06bff'), 'frontier', f"an enchantment for {on}. {text}", [
            ['Type', 'Ultimate Enchantment' if text.startswith('ULTIMATE') else 'Enchantment'], ['Goes on', on[0].upper() + on[1:]], ['Highest level', ROMAN[mx - 1]], ['Stat', STAT[e['stat']][0] if e else None], ["Doesn't go with", ', '.join(LANG.get('enchantment.' + z.replace(':', '.'), words(z.split(':')[-1])) for z in ex if not z.startswith('#')) or None]], [
            ['What it does', text],
            ['Levels', {'t': ['Level', *([STAT[e['stat']][0]] if e else []), 'Experience levels', 'Bookshelves'], 'r': [[ROMAN[a], *(['+' + num(e['per'] * (a + 1))] if e else []), c, min(15, max(0, (c - 1) // 3))] for a, c in enumerate(cost)]}],
            ['How to get it', 'Open an enchanting table with enough bookshelves around it and pick it from the list. No luck involved.' + (' The last level also needs an Arcane Tome.' if k in F['tomes'] else ''), {'i': [FR + 'arcane_tome']} if k in F['tomes'] else None],
            ['On a set', f'Armor counts piece by piece. At level {ROMAN[mx - 1]} on all four pieces that is +{num(e["per"] * mx * 4)} {STAT[e["stat"]][0]}.'] if e and 'every piece' in text else None], a=[n + ' ' + r for r in ROMAN[:mx]])
        P['enchant/' + k]['s'] = [[a for a in z if a] for z in P['enchant/' + k]['s']]

    # ---------------------------------------------------------------- miner's glory
    POW = ['Mithril', 'Gemstone', 'Glacite']; tree = java('frontier', 'Perk')
    for k, a in tree:
        row, col, label, mx, pw, base, curve, stat, per, text = int(a[0]), int(a[1]), a[2], int(a[3]), int(a[4]), val(a[5]), val(a[6]), a[7], val(a[8]), a[9]
        def tell(l):
            v = per * l; return text.replace('%s', num(round(v, 1)), 1).replace('%%', '%')
        cost = lambda l: int(base * (l + 1) ** curve + .5)
        ls = sorted({1, 2, 3, 5, *range(10, mx + 1, 10), mx} & set(range(1, mx + 1)))
        ab = text.startswith('ABILITY')
        page('perk/' + k.lower(), label, glyph(label[0], ['#4FD8A0', '#F07AF0', '#8AD8F8'][pw]), 'frontier', f"a perk in Miner's Glory. {tell(1)}", [
            ['Type', 'Pickaxe Ability' if ab else 'Glory Perk'], ['Glory level', row], ['Highest level', mx], ['Paid with', POW[pw] + ' Powder'], ['Everything together', f'{sum(cost(l) for l in range(1, mx)):,} powder' if mx > 1 else '1 token'], ['At the top', tell(mx).replace('ABILITY: ', '')]], [
            ['What it does', tell(1).replace('ABILITY: ', '') + (' Every level adds the same again.' if mx > 1 else '')],
            ['How to unlock it', f"Reach level {row} of Miner's Glory, press J and spend one token on it." + (f' Every level after that costs {POW[pw]} Powder.' if mx > 1 else '')],
            ['Levels', {'t': ['Level', 'Effect', 'Cost of this level'], 'r': [[l, tell(l).replace('ABILITY: ', ''), '1 token' if l == 1 else f'{cost(l - 1):,} powder'] for l in ls]}] if mx > 1 else None,
            ['Using the ability', f"Right-click it in the tree to choose it, then right-click with a pickaxe or drill in your hand. It rests for {80 if k == 'BLAST_CHARGE' else 120} seconds, and half as long with the {name(FR + 'chrono_pickaxe')}. You can have one ability chosen at a time."] if ab else None,
            [f'Same row', {'c': [f'perk/{o.lower()}' for o, b in tree if int(b[0]) == row and o != k]}]])
    # ---------------------------------------------------------------- shopkeepers
    S = json.load(open(R['shopkeepers'] + '/techron_shops.json', encoding='utf8'))
    for k, d in S.items():
        rows = []
        for shelf, l in d['shelves'].items():
            for i, v in l.items():
                buy, sell = v if isinstance(v, list) else (v, v / 2)
                rows.append((shelf, i, buy, sell)); x(i).setdefault('shop', []).append(['npc/' + k, buy, sell])
        tab = lambda q: {'t': ['Item', 'You pay', 'You get'], 'r': [['@' + i, f'${b:,.2f}' if b else 'Not for sale', f'${c:,.2f}'] for s, i, b, c in rows if s == q]}
        page('npc/' + k, d['name'], '#mobs', 'shopkeepers', f'the {k} in the tower at spawn. {topics.NPC[k]}', [['Type', 'Shopkeeper'], ['Shop', d['title']], ['Lives in', 'The tower at spawn'], ['Things on the shelves', len(rows)]], [
            ['How to trade', f'Right-click {d["name"]} and pick a shelf. Money comes out of your wallet and goes back into it. The price moves with what everybody buys and sells, and drifts halfway back to normal every hour. These are the normal prices.'],
            *[[q, tab(q)] for q in d['shelves']]], a=[f'{d["name"]} the {k.title()}'])

    # ---------------------------------------------------------------- nations
    for k, a in java('nations', 'GovernmentType'):
        ranks = re.findall(r'"([^"]+)"', a[9])
        page('government/' + k.lower(), a[0], glyph(a[0][0], '#' + a[5][2:]), 'nations', f'a way to run a nation. {a[6]}', [['Type', 'Government'], ['Laws made by', a[1]], ['New leader', a[2]], ['Leader', a[7]], ['People', a[8]], ['Known for', a[3]], ['Weak spot', a[4]]], [
            ['Ranks', 'When you pick it, your nation can take over these ranks, highest first:', {'l': [a[7], *ranks, a[8]]}],
            ['Good to know', f'It decides the names of the ranks and how the leader changes ({a[2].lower()}). "{a[3]}" and "{a[4]}" say what it is like in the real world. They do not change any numbers yet, so pick the one you like.'],
            ['How to pick it', 'You choose when you found the nation at a Nation Table, and you can change it later.']])
    pay = {'MINER': 'ore', 'LUMBERJACK': 'logs', 'FARMER': 'crops', 'HUNTER': 'mobs', 'FISHER': 'fish', 'BUILDER': 'blocks', 'SCIENTIST': 'research'}
    for k, a in java('nations', 'Job'):
        page('job/' + k.lower(), a[0], glyph(a[1], '#' + a[2][2:]), 'nations', f'a job. {a[3]}', [['Type', 'Job'], ['Paid for', pay[k].capitalize()], ['Jobs at once', '1, 2 from Techron Level 10, 3 from level 20']], [
            ['How it works', f'Pick it in the nation menu (press N). {a[3]} The money goes straight into your wallet.'], ['Other jobs', {'c': [f'job/{o.lower()}' for o, _ in java('nations', 'Job') if o != k]}]], a=[a[0] + ' job'])
    for k, a in java('nations', 'ClaimType'):
        page('land/' + k.lower(), a[0], glyph(a[0][0], '#' + a[1][2:]), 'nations', topics.LAND[k][0], [['Type', 'Land'], ['Upkeep', topics.LAND[k][1]], ['Can be raided', 'Yes' if a[2] == 'true' else 'Never']], [['What it is for', *topics.LAND[k][2:]]])
    for k, a in java('nations', 'Tier'):
        page('tier/' + k.lower(), 'Tier: ' + a[0], glyph(a[0][0], '#ffc247'), 'nations', f'a size of nation. You get there at nation level {a[1]}.', [['Type', 'Nation Tier'], ['From nation level', a[1]], ['Experience for it', num(300 * (int(a[1]) - 1) ** 1.6)]], [
            ['How to reach it', 'Your nation gets experience from what its citizens do: playing, building, working, claiming land and research. The nation menu (press N) shows how far it is.'], ['All tiers', {'c': ['tier/' + z.lower() for z, _ in java('nations', 'Tier')]}]], q=1)
    tax = {'HEAD': '$100 a day', 'LAND': '$50 a day', 'SALES': '25%', 'TARIFF': '50%'}
    for k, a in java('nations', 'Tax'):
        page('tax/' + k.lower(), a[0], glyph('$', '#6cff9e'), 'nations', f'a tax a nation can take. {a[1]}.', [['Type', 'Tax'], ['The most it can be', tax[k]], ['Goes to', 'The treasury']], [['How it works', f'{a[1]}. Whoever has the "Set taxes" power picks how high it is, from nothing up to {tax[k]}.']]) if k in tax else None
    for k, a in java('nations', 'ArmyRank'):
        page('army/' + k.lower(), a[0], glyph('★', '#ff4a5a'), 'nations', f'a rank in the army of a nation: {a[1].lower()}.', [['Type', 'Army Rank'], ['May', a[1]]], [['All army ranks', 'From the lowest to the highest:', {'c': ['army/' + z.lower() for z, _ in java('nations', 'ArmyRank')]}]], a=[a[0] + ' (army)'], q=1)
    for k, a in java('nations', 'ArmyRole'):
        page('role/' + k.lower(), a[0], glyph('⚑', '#ff7a84'), 'nations', f'a role in the army of a nation: {a[1].lower()}.', [['Type', 'Army Role'], ['Good for', a[1]]], [['All army roles', {'c': ['role/' + z.lower() for z, _ in java('nations', 'ArmyRole')]}]], q=1)

    # ---------------------------------------------------------------- seasons and weather
    kitchen = {k: v for k, v in cat['crops'].items()}
    wt = topics.WEATHER; seas = java('seasons', 'Season')
    for n, (k, a) in enumerate(seas):
        s = k.lower(); grows = [i for i, v in {**topics.CROPS, **{'techron_culinary:' + c: v for c, v in kitchen.items()}}.items() if s in v and i in ITEMS]
        page('season/' + s, a[0], f'techron_seasons:{s}_crystal', 'seasons', f'one of the four seasons. {topics.SEASON[s]}', [['Type', 'Season'], ['Length', '7 days' if s == 'winter' else '14 days'], ['Normal temperature', f'{a[2]} °C'], ['Comes after', words(seas[n - 1][0])], ['Next', words(seas[(n + 1) % 4][0])]], [
            ['What grows', 'These grow at full speed. Everything else grows at a fifth of its speed' + (', and in winter it stops' if s == 'winter' else '') + ', unless it is under a glass roof.', {'i': grows}],
            ['Weather', {'t': ['Weather', 'Chance'], 'r': [[words(w) if w != 'storm' else 'Thunderstorm', f'{v}%'] for w, v in sorted(zip(wt, topics.CHANCE[s]), key=lambda z: -z[1]) if v]}],
            ['Only now', topics.ONLY[s], {'i': [f'techron_seasons:{topics.ESSENCE[s]}', f'techron_seasons:{s}_crystal']}]])
    for k, a in java('seasons', 'Weather'):
        n = wt.index(k.lower()); q = topics.SKY[k.lower()]
        page('weather/' + k.lower(), a[0], glyph(a[1], '#' + a[2][2:]), 'seasons', q[0], [['Type', 'Weather'], ['Most likely in', words(max(topics.CHANCE, key=lambda s: topics.CHANCE[s][n]))]], [
            ['What it does', *q[1:]], ['Chance on a day', {'t': ['Season', 'Chance'], 'r': [[s.title(), f'{v[n]}%'] for s, v in topics.CHANCE.items()]}]], a=[a[0] + ' weather'], q=int(k in ('CLEAR', 'CLOUDY')))

    # ---------------------------------------------------------------- space
    C = {k: v for k, v in LANG.items() if '.techron_celestial.' in k}; g = lambda a, b: C.get(f'{a}.techron_celestial.{b}')
    for k, a in java('celestial', 'World'):
        s = k.lower(); f3 = [f'techron_celestial:{z}' for z in a[-3:]]; t = int(a[4]); far = a[6] == 'true'
        page('world/' + s, g('world', s), glyph('●', '#' + a[2][2:]), 'celestial', f"a place your drone can drive on. {g('world', s + '.desc')}", [['Type', 'World'], ['Flight, one way', f'{t / 1200:g} minutes'], ['Battery drain', f"{val(a[5]):g}×"], ['Relay satellite', 'Needed' if far else 'Not needed']], [
            ['What to find', 'Things you drill for on the way, near the start first:', {'i': list(dict.fromkeys(f3))}],
            ['How to get there', 'Load a Planetary Drone onto a Rocket Pad, open Worlds on the Orrery and press Send. When it lands you take over the camera. Drive to a find and press Space to drill, then send it home.' + (' It is too far for the radio alone: put a Relay Satellite in orbit first.' if far else '')],
            ['In the real sky', (g('planet', s + '.fact') or '') + '.'] if g('planet', s + '.fact') else None])
    for s in ('mercury', 'jupiter', 'saturn', 'uranus', 'neptune'):
        page('world/' + s, g('planet', s), glyph('●', topics.PLANET[s]), 'celestial', f"a planet you can look at through the telescope. {g('planet', s + '.fact')}.", [['Type', 'Planet'], ['Can a drone land', 'No']], [['How to see it', 'Wait for a clear night, right-click with a telescope and drag the sky until you find it. The Orrery shows where all the planets are.']])
    src = open(glob.glob(f'{DEV}/techron celestial/mod/src/main/java/**/Star.java', recursive=True)[0], encoding='utf8').read()
    names = [re.findall(r'"([^"]+)"', z) for z in re.findall(r'\{([^{}]*)\}', src[src.index('NAMES = {') + 9:src.index('}};') + 1])]
    KIND = [('sun', '#FFE27A', 1, 40), ('red_dwarf', '#FF7A4A', .5, 20), ('yellow', '#FFE9A8', .8, 40), ('blue_giant', '#9CC8FF', 2, 80), ('neutron', '#D8F0FF', .15, 200), ('black_hole', '#B070FF', 0, 160)]
    for (s, c, flow, draw), l in zip(KIND, names):
        page('star/' + s, g('star', s), glyph('✦', c), 'celestial', f"a kind of star. {g('star', s + '.desc')}", [['Type', 'Star'], ['Star siphon needs', f'{draw} J/t'], ['How fast it fills', f'{flow:g}×' if flow else 'It never fills'], ['How many there are', len(l)]], [
            ['Stars of this kind', {'l': l}, 'The first player to find a star may give it a name for the whole server.'],
            ['Drinking from it', 'A star siphon fills empty cells with plasma from it.' if flow else 'A star siphon gets nothing out of it.', g('star', s + '.desc')]])
    ly = [2500, 6500, 6500, 26700, 2.5e6, 3e7, 3.1e7, 5.5e7, 6.5e7, 2.5e9, 5e9, 1.3e10, 1.38e10]
    far = lambda v: f'{v / 1e9:g} billion' if v >= 1e9 else f'{v / 1e6:g} million' if v >= 1e6 else f'{v:,.0f}'
    for n, ((k, _), v) in enumerate(zip(java('celestial', 'Deep'), ly)):
        s = k.lower(); page('photo/' + s, g('deep', s), glyph('✺', '#b48cff'), 'celestial', f"a place far out in space you can photograph with the space telescope. {g('deep', s + '.fact')}", [['Type', 'Space Photo'], ['How far', far(v) + ' light years'], ['Photo', f'{n + 1} of 13'], ['Research points', 3 + n]], [
            ['How to photograph it', 'Pick it on the space telescope, keep it in the ring and scroll until it is sharp. Do that once for each of the three filters: red, green and blue.', 'It is there from the start.' if n < 3 else f'It shows up after you have taken {n - 2} photo{"s" if n > 3 else ""}. Every photo lets you see a little further.']])
    for k, a in java('celestial', 'SatKind'):
        s = k.lower(); i = f'techron_celestial:{s}_satellite'
        page('satellite/' + s, name(i) if i in ITEMS else f'{k.title()} Satellite', i if i in ITEMS else glyph('✣', '#' + a[0][2:]), 'celestial', f"a satellite. {C.get('gui.techron_celestial.orrery.sat.' + s)}.", [['Type', 'Satellite'], ['Stays up for', '60 days'], ['On one rocket', 'Up to 6']], [
            ['What it does', topics.SAT[s]], ['How to launch it', 'Build it on a satellite bus, put it on a fueled Rocket Pad and launch it from an Orrery within 40 blocks.']], q=int(i in ITEMS))

    # ---------------------------------------------------------------- the lab's microscope
    nice = lambda z: re.sub(r'(^|[.!?] )([a-z])', lambda m: m[1] + m[2].upper(), z)
    for f, kind, l in (('Specimen', 'Species', 'something you can see under the microscope'), ('Slide', 'Kind', 'a slide for the microscope')):
        p = glob.glob(f'{DEV}/techron chemistry/mod/src/main/java/**/{f}.java', recursive=True)[0]; t = open(p, encoding='utf8').read(); t = t[t.index('enum ' + kind):]
        for k, n, text in re.findall(r'\b([A-Z_]+)\("([^"]+)",\s*"([^"]+)"', t[:t.index(';')]):
            page(f"{'slide' if f == 'Slide' else 'specimen'}/{k.lower()}", n.title() + ' Slide' if f == 'Slide' else nice(n), 'techron_chemistry:' + ('prepared_slide' if f == 'Slide' else 'light_microscope'), 'chemistry', f'{l}. {nice(text)}.', [['Type', 'Microscope Slide' if f == 'Slide' else 'Specimen']], [
                ['How to see it' if f != 'Slide' else 'How to make it', topics.SEE if f != 'Slide' else f'Take a clean glass slide and get {text.split(":")[0]} onto it. Then put the slide under a microscope.']], q=1)

    topics.add(page, ITEMS, F, STAT, odds, glyph, java, name, LANG, FR)

    # ---------------------------------------------------------------- what an item's page needs to know
    for i, c in F['cents'].items(): x(i)['sell'] = c / 100
    for n, l in enumerate(F['chests']):
        for i, p, a, b in l:
            if ':' in i: x(i).setdefault('drop', []).append(['place/' + topics.MINES[n], p, a, b])
    for i, p, a, b in F['catch']: x(i).setdefault('drop', []).append(['skill/fishing', p, a, b])
    for big, small, n in F['press']: x(small)['press'] = [big, n]; x(big)['unpress'] = [small, n]
    for k, l in F['sacks'].items():
        for i in l: x(i).setdefault('sack', []).append(k)
    KINDS = {'sword': 'weapon', 'bow': 'weapon', 'pickaxe': 'pickaxe', 'drill': 'pickaxe', 'gauntlet': 'pickaxe', 'armor': 'armor', 'hoe': 'hoe', 'axe': 'axe', 'rod': 'rod'}
    for i, d in F['items'].items():
        y = x(FR + i)
        if d['kind'] in KINDS: y['forge'] = [f'reforge/{r}' for r in F['reforges'][KINDS[d['kind']]]]
        if d.get('slots'): y['slots'] = d['slots']
        if d.get('durability'): y['dur'] = d['durability'] * ({'helmet': 11, 'chestplate': 16, 'leggings': 15, 'boots': 13}[d['piece']] if d['kind'] == 'armor' else 1)
        if d['kind'] == 'minion': y['minion'] = [d['seconds'], d['makes'], F['areas'][d['area']]]
    X = {i: v for i, v in X.items() if i in ITEMS and v}
    # nothing may point at something that isn't there
    bad = [(p, z) for p, d in P.items() for sec in d['s'] for b in sec[1:] if isinstance(b, dict) for z in [*b.get('i', []), *(c[1:] for r in b.get('r', []) for c in r if isinstance(c, str) and c.startswith('@'))] if z not in ITEMS]
    bad += [(p, z) for p, d in P.items() for sec in d['s'] for b in sec[1:] if isinstance(b, dict) for z in b.get('c', []) if z not in P]
    bad += [(p, d['i']) for p, d in P.items() if isinstance(d['i'], str) and d['i'] != '#mobs' and d['i'] not in ITEMS]
    P = json.loads(re.sub(r'(?<![\d.,+])1 (minute|hour|second|day)s\b', r'1 \1', json.dumps(P, ensure_ascii=False)))
    return P, X, bad, MOBS
