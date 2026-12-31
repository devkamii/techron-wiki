"""our own little pictures for vanilla ingredients. shapes are drawn here; only the colours follow the game, so no mojang art is copied."""
import os, re, zlib
import numpy as np
from PIL import Image, ImageDraw
from render import Scene

F = ('north', 'south', 'east', 'west', 'up', 'down')


def palette(a):
    """dark, middle and light of a texture."""
    p = a.reshape(-1, 4); p = p[p[:, 3] > 128][:, :3].astype(float)
    if not len(p):
        return [(90, 90, 90), (140, 140, 140), (190, 190, 190)]
    p = p[np.argsort(p.sum(1))]
    n = len(p)
    return [tuple(p[int(n * a):max(int(n * a) + 1, int(n * b))].mean(0)) for a, b in ((0, .25), (.25, .8), (.8, 1))]


def tile(n, pal, seed):
    r = np.random.default_rng(seed); d, m, l = map(np.array, pal)
    g = r.random((16, 16)); t = np.zeros((16, 16, 4)); t[..., 3] = 255
    t[..., :3] = m
    t[g < .22, :3] = m * .6 + d * .4; t[g > .82, :3] = m * .55 + l * .45
    line = lambda y=None, x=None: (slice(None) if y is None else y, slice(None) if x is None else x)
    if re.search('planks|slab|chest|barrel|table|lectern|bowl', n) and 'stone' not in n and 'quartz' not in n:
        for y in (3, 7, 11, 15):
            t[y, :, :3] = d * .85
        for y, x in ((1, 5), (5, 12), (9, 3), (13, 9)):
            t[y - 1:y + 2, x, :3] = d
    elif re.search('^bricks|brick$', n):
        for y in (3, 7, 11, 15):
            t[y, :, :3] = l * .8 + 30
        for i, y in enumerate((0, 4, 8, 12)):
            for x in ((3, 11) if i % 2 else (7, 15)):
                t[y:y + 3, x, :3] = l * .8 + 30
    elif re.search('log|wood', n):
        for x in range(0, 16, 3):
            t[:, x, :3] = d
    elif re.search('_block$|concrete$|terracotta|smooth|quartz', n):
        t[..., :3] = m + (g[..., None] - .5) * 8
        t[0], t[:, 0] = [*np.minimum(255, m * 1.12), 255], [*np.minimum(255, m * 1.12), 255]; t[15], t[:, 15] = [*(m * .8), 255], [*(m * .8), 255]
    elif 'glass' in n:
        t[..., :3] = l; t[..., 3] = 46
        for k in (0, 15):
            t[k, :, 3] = 235; t[:, k, 3] = 235
        for k in range(3, 7):
            t[9 - k, k, 3] = 220
    return t.clip(0, 255).astype(np.uint8)


def boxes(parts):
    s = Scene()
    for a, b, tex, glass in parts:
        x0, y0, z0 = a; x1, y1, z1 = b
        f = {'north': [(x1, y1, z0), (x0, y1, z0), (x0, y0, z0), (x1, y0, z0)], 'west': [(x0, y1, z0), (x0, y1, z1), (x0, y0, z1), (x0, y0, z0)],
             'east': [(x1, y1, z1), (x1, y1, z0), (x1, y0, z0), (x1, y0, z1)], 'south': [(x0, y1, z1), (x1, y1, z1), (x1, y0, z1), (x0, y0, z1)],
             'up': [(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)]}
        for d, p in f.items():
            w = abs(x1 - x0) if d in ('north', 'south', 'up') else abs(z1 - z0); h = abs(z1 - z0) if d == 'up' else abs(y1 - y0)
            s.add(p, np.array([(0, 0), (w, 0), (w, h), (0, h)]) / 16, tex, glass=glass)
    return s.draw([30, 225, 0])


# polygons on a 16 x 16 grid: (points, which colours: 0 dark 1 middle 2 light 3 accent)
P = {
    'ingot': [([(1, 10), (5, 5), (14, 5), (14, 8), (10, 12), (1, 12)], 1), ([(2, 9), (6, 5), (13, 5), (9, 9)], 2)],
    'nugget': [([(5, 8), (7, 5), (10, 6), (11, 9), (8, 11), (5, 10)], 1)],
    'brick': [([(2, 8), (8, 4), (13, 7), (13, 10), (7, 13), (2, 10)], 1), ([(3, 8), (8, 5), (12, 7), (7, 10)], 2)],
    'dust': [([(2, 11), (5, 7), (8, 5), (11, 7), (13, 11), (11, 13), (4, 13)], 1), ([(6, 8), (8, 6), (10, 8)], 2)],
    'gem': [([(3, 6), (6, 3), (10, 3), (13, 6), (8, 13)], 1), ([(6, 4), (10, 4), (8, 7)], 2)],
    'shard': [([(4, 13), (6, 6), (11, 2), (11, 8), (7, 13)], 1), ([(7, 7), (10, 4), (9, 9)], 2)],
    'lump': [([(3, 9), (5, 4), (10, 3), (13, 7), (12, 11), (7, 13)], 1), ([(6, 5), (9, 4), (8, 7)], 2)],
    'round': [([(3, 7), (5, 4), (8, 3), (11, 4), (13, 7), (12, 11), (9, 13), (6, 13), (4, 11)], 1), ([(6, 5), (8, 5), (7, 7)], 2)],
    'stick': [([(3, 12), (11, 3), (13, 4), (5, 13)], 1)],
    'paper': [([(3, 3), (12, 2), (13, 12), (4, 13)], 2), ([(5, 6), (10, 5), (10, 5), (5, 6)], 0), ([(5, 9), (10, 8), (10, 8), (5, 9)], 0)],
    'book': [([(3, 3), (11, 2), (13, 11), (5, 13)], 1), ([(5, 12), (13, 10), (13, 12), (6, 13)], 2)],
    'string': [([(3, 12), (5, 9), (9, 9), (12, 3), (13, 4), (10, 10), (6, 10), (4, 13)], 2)],
    'feather': [([(3, 13), (6, 7), (11, 2), (13, 4), (9, 10)], 2), ([(3, 13), (11, 4), (11, 4)], 0)],
    'bucket': [([(3, 5), (12, 5), (11, 13), (4, 13)], 1), ([(4, 5), (11, 5), (10, 7), (5, 7)], 3)],
    'bottle': [([(6, 2), (9, 2), (9, 5), (12, 8), (12, 12), (10, 13), (5, 13), (3, 12), (3, 8), (6, 5)], 2), ([(4, 9), (11, 9), (11, 12), (4, 12)], 3)],
    'meat': [([(2, 9), (4, 4), (9, 3), (13, 6), (12, 11), (6, 13)], 1), ([(4, 9), (6, 5), (9, 5), (7, 9)], 2)],
    'fish': [([(1, 5), (4, 7), (8, 4), (13, 6), (14, 8), (9, 11), (4, 9), (1, 12)], 1), ([(11, 7), (12, 7), (12, 7)], 0)],
    'seeds': [([(3, 5), (5, 4), (5, 7)], 1), ([(8, 3), (10, 4), (9, 6)], 2), ([(11, 8), (13, 9), (11, 11)], 1), ([(6, 9), (8, 10), (6, 12)], 2)],
    'flower': [([(7, 8), (8, 8), (8, 14), (7, 14)], 'g'), ([(4, 5), (7, 2), (11, 4), (11, 8), (7, 9), (4, 8)], 1), ([(7, 5), (8, 5), (8, 6), (7, 6)], 2)],
    'berries': [([(4, 9), (6, 7), (8, 9), (6, 12)], 1), ([(9, 8), (11, 7), (12, 10), (10, 11)], 1), ([(7, 3), (11, 3), (9, 6)], 'g')],
    'sword': [([(5, 10), (12, 2), (14, 2), (14, 4), (7, 11)], 2), ([(3, 9), (8, 13), (7, 14), (2, 10)], 1), ([(2, 13), (4, 11), (5, 12), (3, 14)], 0)],
    'star': [([(8, 1), (10, 6), (15, 7), (10, 9), (8, 14), (6, 9), (1, 7), (6, 6)], 2)],
    'bowl': [([(2, 7), (13, 7), (11, 12), (5, 12)], 1), ([(3, 7), (12, 7), (11, 8), (4, 8)], 0)],
    'wheat': [([(4, 13), (6, 6), (8, 2), (9, 6), (9, 13)], 1), ([(8, 13), (10, 5), (13, 3), (12, 8), (10, 13)], 2)],
    'slice': [([(2, 5), (13, 4), (11, 9), (7, 12)], 1), ([(1, 5), (3, 5), (8, 12), (6, 13)], 'g')],
    'dial': [([(2, 7), (5, 3), (10, 3), (13, 7), (10, 12), (5, 12)], 1), ([(5, 6), (10, 6), (9, 9), (6, 9)], 2), ([(7, 5), (8, 8), (8, 8)], 0)],
    'rocket': [([(6, 4), (8, 1), (10, 4), (10, 11), (6, 11)], 1), ([(8, 11), (8, 14), (8, 14)], 0), ([(6, 7), (10, 7), (10, 8), (6, 8)], 2)],
    'rod': [([(7, 2), (9, 2), (9, 14), (7, 14)], 1)],
    'carrot': [([(3, 12), (8, 5), (11, 8), (5, 13)], 1), ([(9, 5), (13, 2), (12, 7)], 'g')],
    'mushroom': [([(3, 7), (6, 3), (10, 3), (13, 7)], 1), ([(7, 8), (9, 8), (9, 12), (7, 12)], 2)],
    'bread': [([(1, 9), (4, 5), (11, 4), (14, 7), (13, 10), (4, 12)], 1), ([(4, 7), (7, 5), (7, 7)], 2), ([(8, 7), (11, 5), (11, 7)], 2)],
    'pane': [([(2, 2), (13, 2), (13, 13), (2, 13)], 2)],
}
SHAPE = [('_ingot$', 'ingot'), ('_nugget$', 'nugget'), ('^brick$', 'brick'), ('_dye$|dust|powder|sugar|bone_meal|redstone$|gunpowder', 'dust'), ('^diamond$|^emerald$|^shield$|lapis_lazuli|quartz$', 'gem'), ('amethyst_shard', 'shard'),
         ('clay_ball|flint|charcoal|raw_iron|cocoa|ink_sac', 'lump'), ('apple|pearl$|eye|egg|snowball|wind_charge|firework_star|potato|beetroot$', 'round'), ('^stick$|^bone$|bamboo$|spyglass|^arrow$|^lever$|^armor_stand$|^crossbow$', 'stick'), ('^painting$|^item_frame$|^name_tag$|phantom_membrane|paper|^map$|dried_kelp|leather', 'paper'), ('book$', 'book'),
         ('string|chain|^lead$', 'string'), ('feather', 'feather'), ('bucket', 'bucket'), ('bottle|potion', 'bottle'), ('beef|porkchop|chicken', 'meat'), ('^cod$|^salmon$', 'fish'), ('seeds', 'seeds'), ('berries', 'berries'), ('sword', 'sword'), ('nether_star', 'star'),
         ('^bowl$|flower_pot', 'bowl'), ('^wheat$', 'wheat'), ('melon_slice', 'slice'), ('clock|compass', 'dial'), ('rocket', 'rocket'), ('lightning_rod|candle|iron_bars', 'rod'), ('carrot', 'carrot'), ('mushroom', 'mushroom'), ('^bread$', 'bread'), ('glass_pane', 'pane'),
         ('lilac|peony|pink_petals|glow_lichen|allium|bluet|orchid|cornflower|dandelion|lily|tulip|daisy|poppy|sunflower|torchflower|rose', 'flower')]
FILL = {'milk_bucket': (245, 245, 240), 'water_bucket': (58, 110, 214), 'honey_bottle': (240, 160, 30), 'potion': (58, 110, 214), 'glass_bottle': (205, 224, 232), 'bucket': (70, 72, 78)}


def draw(shape, pal, fill):
    im = Image.new('RGBA', (16, 16)); g = ImageDraw.Draw(im); C = [tuple(int(v) for v in c) for c in pal]
    for pts, c in P[shape]:
        col = (74, 140, 62) if c == 'g' else fill if c == 3 else C[c]
        g.polygon(pts, fill=(*col, 255))
    a = np.array(im).astype(float); on = a[..., 3] > 0
    pad = np.pad(on, 1)
    edge = on & ~(pad[:-2, 1:-1] & pad[2:, 1:-1] & pad[1:-1, :-2] & pad[1:-1, 2:])
    lit = edge & (~pad[:-2, 1:-1] | ~pad[1:-1, :-2])
    a[edge, :3] *= .55; a[lit, :3] *= 1.5
    if shape == 'pane':
        a[~edge, 3] = 60; a[edge, :3] = 215
    return Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA')


# blocks whose texture has another name
RENAMED = {'magma_block': 'magma', 'snow_block': 'snow', 'moss_carpet': 'moss_block', 'smooth_quartz': 'quartz_block_bottom', 'dried_kelp_block': 'dried_kelp_side',
           'light_weighted_pressure_plate': 'gold_block', 'skeleton_skull': 'bone_block_side'}


def icon(n, M, chem):
    own = f'{chem}/assets/minecraft/textures/item/{n}.png'       # techron chemistry's own dyes
    if os.path.exists(own) and n != 'firework_star':
        return Image.open(own).convert('RGBA'), True
    base = {'wood': '_log'}
    names = [n, re.sub('_wood$', '_log', n), re.sub('_slab$', '_planks', n), n.replace('smooth_stone_slab', 'smooth_stone'), n + '_side', n + '_front', n + '_top', n.replace('trapped_', ''),
             n.replace('_carpet', '_wool'), n.replace('smooth_quartz_slab', 'quartz_block_bottom'), n.replace('stone_button', 'stone'), 'suspicious_sand_0' if n == 'suspicious_sand' else n, n + '_00', 'sunflower_front' if n == 'sunflower' else n, 'pumpkin_side' if n == 'pumpkin' else n, 'oak_planks' if 'chest' in n else n, re.sub('^waxed_|_slab$|_stairs$', '', n), RENAMED.get(n, n)]
    shape = None if n in RENAMED else next((s for r, s in SHAPE if re.search(r, n)), None)
    a = None
    for kind in (('item', 'block') if shape else ('block', 'item')):
        for k in names:
            if a is None and M.path(f'minecraft:{kind}/{k}', 'textures', '.png'):
                a = M.tex(f'minecraft:{kind}/{k}')
    pal = palette(a) if a is not None else [(90, 90, 90), (140, 140, 140), (190, 190, 190)]
    if 'leaves' in n and pal[1][0] == pal[1][1] or n in ('oak_leaves', 'jungle_leaves', 'acacia_leaves', 'dark_oak_leaves', 'mangrove_leaves', 'birch_leaves', 'spruce_leaves'):
        pal = [(38, 72, 26), (62, 110, 42), (92, 148, 62)]
    if shape:
        return draw(shape, pal, FILL.get(n, (200, 220, 230))), True
    t = tile(n, pal, zlib.crc32(n.encode())); g = 'glass' in n or n == 'ice'
    dark = np.full((16, 16, 4), (34, 32, 32, 255), np.uint8); lite = np.full((16, 16, 4), (*[int(v) for v in pal[2]], 255), np.uint8)
    if 'slab' in n:
        return boxes([((0, 0, 0), (16, 8, 16), t, 0)]), False
    if 'carpet' in n:
        return boxes([((0, 0, 0), (16, 1.6, 16), t, 0)]), False
    if 'button' in n:
        return boxes([((5, 0, 6), (11, 2, 10), t, 0)]), False
    if 'chest' in n:
        return boxes([((1, 0, 1), (15, 9, 15), t, 0), ((1, 9.6, 1), (15, 14, 15), t, 0), ((1.4, 9, 1.4), (14.6, 9.6, 14.6), dark, 0), ((7, 7, .2), (9, 11, 1), np.full((1, 1, 4), (190, 190, 196, 255), np.uint8), 0)]), False
    if n in ('furnace', 'blast_furnace', 'smoker', 'dropper'):
        return boxes([((0, 0, 0), (16, 16, 16), t, 0), ((4, 2, -.1), (12, 8, .1), dark, 0), ((4, 10, -.1), (12, 12, .1), dark, 0)]), False
    if n == 'cake':
        return boxes([((1, 0, 1), (15, 6, 15), np.full((1, 1, 4), (176, 108, 60, 255), np.uint8), 0), ((1, 6, 1), (15, 8, 15), np.full((1, 1, 4), (244, 240, 232, 255), np.uint8), 0)] + [((x, 8, z), (x + 2, 8.6, z + 2), np.full((1, 1, 4), (208, 48, 42, 255), np.uint8), 0) for x, z in ((3, 3), (10, 4), (6, 8), (11, 11), (3, 11))]), False
    if n == 'campfire':
        wood = tile('oak_log', [(70, 48, 28), (104, 78, 48), (140, 108, 68)], 3); fire = np.full((1, 1, 4), (250, 150, 40, 255), np.uint8); hot = np.full((1, 1, 4), (255, 220, 110, 255), np.uint8)
        return boxes([((1, 0, 0), (5, 4, 16), wood, 0), ((11, 0, 0), (15, 4, 16), wood, 0), ((0, 3, 2), (16, 7, 5), wood, 0), ((0, 3, 11), (16, 7, 14), wood, 0), ((5, 4, 5), (11, 10, 11), fire, 0), ((6.5, 10, 6.5), (9.5, 14, 9.5), hot, 0)]), False
    if n == 'hopper':
        return boxes([((0, 10, 0), (16, 16, 16), t, 0), ((4, 4, 4), (12, 10, 12), t, 0), ((6, 0, 6), (10, 4, 10), t, 0), ((2, 16, 2), (14, 16.1, 14), dark, 0)]), False
    if n in ('daylight_detector', 'comparator', 'stonecutter', 'lectern'):
        h = {'daylight_detector': 6, 'comparator': 2, 'stonecutter': 9, 'lectern': 12}[n]
        top = np.full((1, 1, 4), {'daylight_detector': (196, 214, 226, 255), 'comparator': (170, 40, 34, 255), 'stonecutter': (200, 200, 206, 255), 'lectern': (228, 214, 180, 255)}[n], np.uint8)
        return boxes([((0, 0, 0), (16, h, 16), t, 0), ((5, h, 5), (11, h + (3 if n != 'daylight_detector' else .2), 11), top, 0)]), False
    if n == 'crafting_table':
        return boxes([((0, 0, 0), (16, 13, 16), t, 0), ((0, 13, 0), (16, 16, 16), dark, 0), ((1, 16, 1), (15, 16.05, 15), lite, 0)] + [((1 + 5 * a, 16.06, 1 + 5 * b), (5 + 5 * a, 16.1, 5 + 5 * b), t, 0) for a in range(3) for b in range(3)]), False
    if n == 'tnt':
        red, wh = np.full((1, 1, 4), (206, 58, 44, 255), np.uint8), np.full((1, 1, 4), (240, 238, 232, 255), np.uint8)
        return boxes([((0, 0, 0), (16, 5, 16), red, 0), ((0, 5, 0), (16, 11, 16), wh, 0), ((0, 11, 0), (16, 16, 16), red, 0)]), False
    if n == 'piston':
        return boxes([((0, 0, 0), (16, 12, 16), tile('stone', [(80, 80, 80), (110, 110, 110), (140, 140, 140)], 1), 0), ((0, 12, 0), (16, 16, 16), tile('oak_planks', [(110, 84, 50), (160, 128, 78), (190, 158, 102)], 2), 0)]), False
    return boxes([((0, 0, 0), (16, 16, 16), t, g)]), False
