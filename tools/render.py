"""draws item icons from the mods' own models: json block models, geckolib geo, obj and the lab meshes. no minecraft needed."""
import gzip, json, math, os, re
import numpy as np
from PIL import Image

SIZE, SS = 72, 4
N = SIZE * SS


def rot(ax, deg):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    return np.array({'x': [[1, 0, 0], [0, c, -s], [0, s, c]], 'y': [[c, 0, s], [0, 1, 0], [-s, 0, c]], 'z': [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[ax])


def view(r):
    return rot('x', r[0]) @ rot('y', r[1]) @ rot('z', r[2])


class Scene:
    """quads: 4 corners, 4 uvs (0..1), a texture (rgba array) and a tint."""

    def __init__(self):
        self.q = []

    def add(self, p, uv, tex, tint=(255, 255, 255, 255), glass=False):
        self.q.append((np.asarray(p, float), np.asarray(uv, float), tex, tint, glass))

    def draw(self, r, fill=.95):
        M = view(r)
        if not self.q:
            return None
        P = np.array([q[0] for q in self.q]) @ M.T
        lo, hi = P[..., :2].reshape(-1, 2).min(0), P[..., :2].reshape(-1, 2).max(0)
        k = N * fill / max(hi - lo)
        mid = (lo + hi) / 2
        X = (P[..., 0] - mid[0]) * k + N / 2
        Y = N / 2 - (P[..., 1] - mid[1]) * k
        Z = P[..., 2]
        img = np.zeros((N, N, 4)); depth = np.full((N, N), -1e9)
        A, B = np.array([-.42, 1, .38]), np.array([.55, .1, .5])
        A, B = A / np.linalg.norm(A), B / np.linalg.norm(B)
        see = lambda i: self.q[i][4] or self.q[i][3][3] < 255
        order = [i for i in range(len(self.q)) if not see(i)] + sorted((i for i in range(len(self.q)) if see(i)), key=lambda i: Z[i].mean())
        for i in order:
            _, uv, tex, tint, _ = self.q[i]
            p = P[i]
            n = np.cross(p[2] - p[0], p[3] - p[1]); l = np.linalg.norm(n)
            if l < 1e-9:
                continue
            n /= l
            if n[2] < 0:
                n = -n
            light = min(1.0, .46 + .56 * max(0, n @ A) + .2 * max(0, n @ B))
            for t in ((0, 1, 2), (0, 2, 3)):
                self._tri(img, depth, X[i][list(t)], Y[i][list(t)], Z[i][list(t)], uv[list(t)], tex, tint, light, see(i))
        rgb, a = img[..., :3], img[..., 3:]
        s = lambda v: v.reshape(SIZE, SS, SIZE, SS, -1).mean((1, 3))
        al = s(a); c = s(rgb * a) / np.maximum(al, 1e-6)
        return Image.fromarray(np.dstack([c, al * 255]).clip(0, 255).astype(np.uint8), 'RGBA')

    @staticmethod
    def _tri(img, depth, x, y, z, uv, tex, tint, light, see):
        d = (x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0])
        if abs(d) < 1e-6:
            return
        x0, x1 = max(0, int(x.min())), min(N, int(x.max()) + 2)
        y0, y1 = max(0, int(y.min())), min(N, int(y.max()) + 2)
        if x0 >= x1 or y0 >= y1:
            return
        gx, gy = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5)
        b = ((gx - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (gy - y[0])) / d
        c = ((x[1] - x[0]) * (gy - y[0]) - (gx - x[0]) * (y[1] - y[0])) / d
        a = 1 - b - c
        e = -1e-6
        on = (a >= e) & (b >= e) & (c >= e)
        zz = a * z[0] + b * z[1] + c * z[2]
        dep = depth[y0:y1, x0:x1]
        on &= zz > dep + (1e-6 if not see else -1e-4)
        if not on.any():
            return
        u = (a * uv[0][0] + b * uv[1][0] + c * uv[2][0])[on]; v = (a * uv[0][1] + b * uv[1][1] + c * uv[2][1])[on]
        h, w = tex.shape[:2]
        px = tex[np.clip((v * h - 1e-4).astype(int), 0, h - 1), np.clip((u * w - 1e-4).astype(int), 0, w - 1)].astype(float)
        al = px[:, 3] / 255 * tint[3] / 255
        rgb = px[:, :3] * np.array(tint[:3]) / 255 * light
        part = img[y0:y1, x0:x1]
        old = part[on]
        oa = al + old[:, 3] * (1 - al)
        mix = (rgb * al[:, None] + old[:, :3] * (old[:, 3] * (1 - al))[:, None]) / np.maximum(oa, 1e-6)[:, None]
        keep = al > .06
        new = np.where(keep[:, None], np.column_stack([mix, oa]), old)
        part[on] = new
        if not see:
            dd = dep[on]; dep[on] = np.where(al > .5, zz[on], dd)


class Models:
    def __init__(self, roots, lab):
        self.roots, self.cache, self.tcache = roots, {}, {}
        self.lab = json.load(gzip.open(lab, 'rt'))

    def path(self, rid, kind, ext):
        ns, p = rid.split(':') if ':' in rid else ('minecraft', rid)
        for r in self.roots:
            f = f'{r}/assets/{ns}/{kind}/{p}{ext}'
            if os.path.exists(f):
                return f

    def tex(self, rid):
        if rid not in self.tcache:
            f = self.path(rid, 'textures', '.png')
            if f:
                im = Image.open(f).convert('RGBA')
                if os.path.exists(f + '.mcmeta') and im.height > im.width:
                    im = im.crop((0, 0, im.width, im.width))
                self.tcache[rid] = np.array(im)
            else:
                self.tcache[rid] = np.full((1, 1, 4), 255, np.uint8)
        return self.tcache[rid]

    def model(self, rid):
        """a model with everything it inherits."""
        if rid in self.cache:
            return self.cache[rid]
        f = self.path(rid, 'models', '.json')
        if not f:
            return {'end': rid}
        j = json.load(open(f, encoding='utf8'))
        out = {'textures': {}, 'display': {}}
        if 'parent' in j:
            p = self.model(j['parent'])
            out = {**p, 'textures': dict(p.get('textures', {})), 'display': dict(p.get('display', {}))}
        out['textures'].update({k: (v if isinstance(v, str) else v.get('sprite', '')) for k, v in j.get('textures', {}).items()})
        out['display'].update(j.get('display', {}))
        # several small models in one: solid parts first, then what glows
        if 'children' in j:
            j['elements'] = [e for c in j['children'].values() for e in c['elements']]
            out['textures'].update(next(iter(j['children'].values()))['textures'])
        for k in ('elements', 'loader', 'model', 'flip_v'):
            if k in j:
                out[k] = j[k]
        self.cache[rid] = out
        return out

    def look(self, m, t):
        for _ in range(9):
            if not t.startswith('#'):
                break
            t = m['textures'].get(t[1:], '')
        return self.tex(t) if t else np.full((1, 1, 4), 255, np.uint8)

    def boxes(self, s, m, tf=lambda p: p, tint=None, dye=None):
        for e in m.get('elements', []):
            a, b = np.array(e['from'], float), np.array(e['to'], float)
            c = lambda *w: np.array([[(a, b)[i][0], (a, b)[j][1], (a, b)[k][2]] for i, j, k in w], float)
            F = {'north': c((1, 1, 0), (0, 1, 0), (0, 0, 0), (1, 0, 0)), 'south': c((0, 1, 1), (1, 1, 1), (1, 0, 1), (0, 0, 1)),
                 'west': c((0, 1, 0), (0, 1, 1), (0, 0, 1), (0, 0, 0)), 'east': c((1, 1, 1), (1, 1, 0), (1, 0, 0), (1, 0, 1)),
                 'up': c((0, 1, 0), (1, 1, 0), (1, 1, 1), (0, 1, 1)), 'down': c((0, 0, 1), (1, 0, 1), (1, 0, 0), (0, 0, 0))}
            x0, y0, z0 = a; x1, y1, z1 = b
            U = {'north': (16 - x1, 16 - y1, 16 - x0, 16 - y0), 'south': (x0, 16 - y1, x1, 16 - y0), 'west': (z0, 16 - y1, z1, 16 - y0),
                 'east': (16 - z1, 16 - y1, 16 - z0, 16 - y0), 'up': (x0, z0, x1, z1), 'down': (x0, 16 - z1, x1, 16 - z0)}
            for d, f in e.get('faces', {}).items():
                u = f.get('uv', U[d])
                uv = [(u[0], u[1]), (u[2], u[1]), (u[2], u[3]), (u[0], u[3])]
                r = f.get('rotation', 0) // 90
                uv = [uv[(i - r) % 4] for i in range(4)]
                p = F[d]
                if 'rotation' in e:
                    o, ro = np.array(e['rotation']['origin'], float), e['rotation']
                    q = (p - o)
                    if ro.get('rescale'):
                        k = 1 / math.cos(math.radians(ro['angle'])); q = q * [1 if ro['axis'] == n else k for n in 'xyz']
                    p = q @ rot(ro['axis'], ro['angle']).T + o
                tex = self.look(m, f['texture'])
                part = tex[int(min(u[1], u[3]) / 16 * tex.shape[0]):max(1, math.ceil(max(u[1], u[3]) / 16 * tex.shape[0])), int(min(u[0], u[2]) / 16 * tex.shape[1]):max(1, math.ceil(max(u[0], u[2]) / 16 * tex.shape[1]))]
                clear = part.size and ((part[..., 3] > 15) & (part[..., 3] < 240)).mean() > .2
                s.add(tf(p), np.array(uv) / 16, tex, tint or (dye if 'tintindex' in f else None) or (255, 255, 255, 255), clear)

    def mesh(self, s, data, tex, tint=0xFFFFFFFF, off=(0, 0, 0), k=1, glass=False, spin=None):
        a = np.array(data, float).reshape(-1, 4, 9)
        T = [(tint >> n) & 255 for n in (16, 8, 0, 24)]
        for q in a:
            c = int(q[0][8]); col = [((c >> n) & 255) * t // 255 for n, t in zip((16, 8, 0, 24), T)]
            p = q[:, :3] * k
            if spin is not None:
                p = p @ spin.T
            s.add(p + off, q[:, 3:5].clip(0, 1), tex, tuple(col), glass)

    def geo(self, s, ns, name):
        """geckolib: bedrock geometry, mirrored on x like the game does."""
        f = next((f'{r}/assets/{ns}/geo/block/{name}.geo.json' for r in self.roots if os.path.exists(f'{r}/assets/{ns}/geo/block/{name}.geo.json')), None)
        if not f:
            return False
        g = json.load(open(f, encoding='utf8'))['minecraft:geometry'][0]
        W, H = g['description']['texture_width'], g['description']['texture_height']
        tex = self.tex(f'{ns}:block/{name}')
        B = {b['name']: b for b in g['bones']}

        def turn(p, o):
            r = o.get('rotation')
            if r and any(r):
                v = o.get('pivot', [0, 0, 0]); v = np.array([-v[0], v[1], v[2]], float)
                p = (p - v) @ (rot('z', r[2]) @ rot('y', -r[1]) @ rot('x', -r[0])).T + v
            return p
        for b in g['bones']:
            for c in b.get('cubes', []):
                o, z, i = c['origin'], c['size'], c.get('inflate', 0)
                x0, x1 = -(o[0] + z[0]) - i, -o[0] + i; y0, y1 = o[1] - i, o[1] + z[1] + i; z0, z1 = o[2] - i, o[2] + z[2] + i
                F = {'north': [(x1, y1, z0), (x0, y1, z0), (x0, y0, z0), (x1, y0, z0)], 'south': [(x0, y1, z1), (x1, y1, z1), (x1, y0, z1), (x0, y0, z1)],
                     'east': [(x0, y1, z0), (x0, y1, z1), (x0, y0, z1), (x0, y0, z0)], 'west': [(x1, y1, z1), (x1, y1, z0), (x1, y0, z0), (x1, y0, z1)],
                     'up': [(x1, y1, z1), (x0, y1, z1), (x0, y1, z0), (x1, y1, z0)], 'down': [(x1, y0, z0), (x0, y0, z0), (x0, y0, z1), (x1, y0, z1)]}
                if not isinstance(c.get('uv'), dict):
                    continue
                for d, u in c['uv'].items():
                    (a, e), (w, h) = u['uv'], u['uv_size']
                    uv = np.array([(a, e), (a + w, e), (a + w, e + h), (a, e + h)], float) / [W, H]
                    p = turn(np.array(F[d], float), c)
                    n = b
                    while n:
                        p = turn(p, n); n = B.get(n.get('parent'))
                    s.add(p, uv, tex)
        return True

    def obj(self, s, m):
        f = self.path(m['model'].replace('models/', '', 1).rsplit('.', 1)[0], 'models', '.obj')
        V, T, cur, mats = [], [], None, {}
        lib = os.path.splitext(f)[0] + '.mtl'
        if os.path.exists(lib):
            for l in open(lib):
                w = l.split()
                if w and w[0] == 'newmtl':
                    cur = w[1]; mats[cur] = [(1, 1, 1), None, 1]
                elif w and w[0] == 'Kd':
                    mats[cur][0] = tuple(map(float, w[1:4]))
                elif w and w[0] == 'map_Kd':
                    mats[cur][1] = w[1]
                elif w and w[0] == 'd':
                    mats[cur][2] = float(w[1])
        cur = None
        for l in open(f):
            w = l.split()
            if not w:
                continue
            if w[0] == 'v':
                V.append(list(map(float, w[1:4])))
            elif w[0] == 'vt':
                T.append(list(map(float, w[1:3])))
            elif w[0] == 'usemtl':
                cur = mats.get(w[1])
            elif w[0] == 'f':
                ix = [x.split('/') for x in w[1:]]
                while len(ix) < 4:
                    ix.append(ix[-1])
                uv = np.array([T[int(i[1]) - 1] if len(i) > 1 and i[1] else (0, 0) for i in ix[:4]])
                if m.get('flip_v'):
                    uv[:, 1] = 1 - uv[:, 1]
                tex = self.look(m, cur[1]) if cur and cur[1] else np.full((1, 1, 4), 255, np.uint8)
                kd = [int(255 * c) for c in cur[0]] if cur else [255] * 3
                clear = ((tex[..., 3] > 15) & (tex[..., 3] < 240)).mean() > .2
                s.add([V[int(i[0]) - 1] for i in ix[:4]], uv % 1.0001, tex, (*kd, int(255 * (cur[2] if cur else 1))), clear)

    # ---- the lab items that the game draws in code
    def lab_item(self, s, name, m):
        L, C = self.lab, 'techron_chemistry:block/'
        T = {'ENAMEL': np.full((1, 1, 4), 255, np.uint8), 'PAPER': self.tex(C + 'label_paper'), 'STEEL': self.tex(C + 'brushed_steel'),
             'PLASTIC': self.tex(C + 'plastic'), 'CAP': self.tex(C + 'cap_plastic'), 'CHROME': self.tex(C + 'chrome')}
        E = T['ENAMEL']
        if name in L['vessels']:
            v = L['vessels'][name]
            for p in v['parts']:
                self.mesh(s, p['mesh'], T[p['stuff']])
            g = np.array(v['glass'], float).reshape(-1, 9)
            if len(g):
                # glass over a dark page needs a little more body than in the game's grey slot
                c = g[:, 8].astype(np.int64); al = np.minimum(255, (c >> 24) * 1.5).astype(np.int64); g[:, 8] = (al << 24) | (c & 0xFFFFFF)
                self.mesh(s, g, E, glass=True)
            return True
        parts = {'hot_plate': [('HP_CASE', 'ENAMEL'), ('HP_DARK', 'ENAMEL'), ('TOP_PLATE', 'ENAMEL', 0xFF2A2A2E)],
                 'bunsen_burner': [('BU_STEEL', 'STEEL'), ('BU_CHROME', 'CHROME'), ('BU_GAUZE', 'STEEL'), ('BU_CERAMIC', 'ENAMEL')],
                 'power_supply': [('PS_BODY', 'ENAMEL')], 'sink': [('FAUCET', 'CHROME'), ('HANDLES', 'CHROME')],
                 'gas_cylinder': [('CYL_BODY', 'ENAMEL', 0xFFFFFFFF, 1), ('CYL_SHOULDER', 'ENAMEL', 0xFF8C9196, 1), ('CYL_VALVE', 'ENAMEL')],
                 'flame_test_loop': [('LOOP', 'ENAMEL')], 'recipe_book': [('BOOK', 'ENAMEL'), ('BOOK_GOLD', 'ENAMEL')], 'balance': [('PAN', 'STEEL', 0xFFFFFFFF, 2)],
                 'ph_meter': [('PH_BODY', 'ENAMEL'), ('PH_SCREEN', 'ENAMEL')], 'mortar_and_pestle': [('MORTAR', 'ENAMEL'), ('PESTLE', 'ENAMEL')]}.get(name)
        if name in ('sink', 'balance'):
            self.boxes(s, self.model(C + name))
        if name in ('reagent_cabinet', 'element_cabinet'):
            self.cabinet(s, name)
            return True
        for p in parts or []:
            w = p[3] if len(p) > 3 else 0
            self.mesh(s, L[p[0]], T[p[1]], p[2] if len(p) > 2 else 0xFFFFFFFF, (8, 0, 8) if w == 1 else (8, 0, 6.6) if w == 2 else (0, 0, 0))
        return bool(parts)

    def cabinet(self, s, name):
        """the cabinets, which the game builds from boxes in code."""
        E = np.full((1, 1, 4), 255, np.uint8)

        def box(a, b, c, t=255, g=False):
            m = {'textures': {}, 'elements': [{'from': a, 'to': b, 'faces': {d: {'texture': '', 'uv': [0, 0, 16, 16]} for d in ('north', 'south', 'east', 'west', 'up', 'down')}}]}
            n = len(s.q); self.boxes(s, m, tint=(*c, t))
            if g:
                s.q[n:] = [(*q[:4], True) for q in s.q[n:]]
        # the same parts as CabinetRenderer.draw: cupboards, a black counter, glass steps of jars and a sign
        W, body, dark, rail = 48, (237, 233, 224), (217, 211, 198), (184, 190, 196)
        box([.2, 0, 1.2], [W - .2, 1.2, 15.8], (42, 39, 36)); box([0, 1.2, 1], [W, 15, 16], body)
        for i in range(6):
            x0, x1 = .5 + i * 7.85, .5 + (i + 1) * 7.85
            box([x0 + .15, 1.7, .75], [x1 - .15, 14.5, 1], dark); box([x0 + .4, 1.9, .7], [x1 - .4, 14.3, .75], body)
            for l in range(5):
                box([x0 + 1.1, 4 + l * 1.05, .62], [x1 - 1.1, 4.4 + l * 1.05, .7], (92, 86, 80))
        box([-.3, 15, .2], [W + .3, 16.5, 16], (28, 27, 26))
        box([0, 16.5, 6.5], [1, 41, 16], body); box([W - 1, 16.5, 6.5], [W, 41, 16], body); box([1, 16.5, 15.2], [W - 1, 41, 16], dark)
        cols = [(196, 60, 48), (240, 190, 60), (70, 140, 210), (90, 170, 100), (240, 240, 236), (150, 90, 190), (222, 120, 50), (70, 76, 86)]
        for r, (y, z) in enumerate(((16.6, 4.2), (22.6, 8.6), (28.6, 11), (34.6, 13.4), (42.6, 12))):
            if 0 < r < 4:
                box([1, y - .5, z - 2.4], [W - 1, y + .6, z - 2.2], rail)
            for c in range(17):
                x = 1.9 + c * 2.65; lid = cols[(c // 4 + r) % 8]
                box([x, y, z - .9], [x + 1.8, y + 2.7, z + .9], cols[(c * 5 + r * 3) % 8] if name[0] == 'r' else (170 + c * 3 % 40, 176, 188)); box([x + .1, y + 2.7, z - .8], [x + 1.7, y + 3.4, z + .8], lid)
        box([0, 39.5, 7.5], [W, 42.4, 16], body); box([-.2, 38.6, 7.2], [W + .2, 40.9, 7.6], (21, 21, 21))

    def flat(self, m, tints):
        out = None
        for i in range(9):
            t = m['textures'].get(f'layer{i}')
            if not t:
                break
            a = self.look(m, t).astype(float)
            c = tints.get(i)
            if c:
                a = a * [*(x / 255 for x in c), 1]
            im = Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA')
            out = im if out is None else Image.alpha_composite(out.resize(im.size, 0) if out.size != im.size else out, im)
        return out

    def icon(self, rid, tints=None):
        """the picture of an item, and whether it's pixel art."""
        ns, name = rid.split(':')
        m = self.model(f'{ns}:item/{name}')
        if 'layer0' in m['textures'] and not m.get('elements'):
            return self.flat(m, tints or {}), True
        gui = m['display'].get('gui', {}); r = gui.get('rotation', [30, 225, 0])
        s = Scene()
        if m.get('elements'):
            # undyed leather, the same colour as in the mod's PackClient
            self.boxes(s, m, dye=(0x9A, 0x62, 0x38, 255) if ns == 'techron_backpacks' else None)
        elif m.get('loader') == 'neoforge:obj':
            self.obj(s, m)
        elif not self.lab_item(s, name, m) and not self.geo(s, ns, name):
            return None, False
        return s.draw(r), False
