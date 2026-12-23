"""Plain shapes with few triangles, and the GPU package that both explainers show. Metres, Y up."""
from kitlib import *

FRONT = np.array([[1., 0, 0], [0, 0, -1.], [0, 1., 0]])          # turns a part that stands on y = 0 so that it stands on a front, facing +z


def box(x0, y0, z0, x1, y1, z1, skip='', line=None):
    """Plain box. skip: sides left out, of 'x' 'X' 'y' 'Y' 'z' 'Z' (small = low side). line: 'main', 'fine' or a list of sides to outline."""
    p = np.array([(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)], float); S = dict(x=(0, 1, 3, 2), X=(4, 6, 7, 5), y=(0, 4, 5, 1), Y=(2, 3, 7, 6), z=(0, 2, 6, 4), Z=(1, 5, 7, 3)); nn = dict(x=(-1, 0, 0), X=(1, 0, 0), y=(0, -1, 0), Y=(0, 1, 0), z=(0, 0, -1), Z=(0, 0, 1)); V, N, F = [], [], []
    for k, q in S.items():
        if k in skip: continue
        o = len(V); V += [p[i] for i in q]; N += [nn[k]] * 4; a, b, c = p[q[0]], p[q[1]], p[q[2]]; f = [(o, o + 1, o + 2), (o, o + 2, o + 3)]; F += f if np.dot(np.cross(b - a, c - a), nn[k]) > 0 else [t[::-1] for t in f]
    E = p[[(0, 1), (0, 2), (0, 4), (3, 1), (3, 2), (3, 7), (5, 1), (5, 4), (5, 7), (6, 2), (6, 4), (6, 7)]]
    if line in ('main', 'fine'): L = E
    elif line: L = np.concatenate([loop(p[list(S[k])]) for k in line[1:]]); line = 'fine' if line[0] == 'f' else 'main'
    else: L = None
    return Shape(V, N, F, L if line == 'main' else None, L if line == 'fine' else None)


def quad(x0, y0, x1, y1, z, line=False):
    """Flat patch on a front."""
    V = [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)]; return Shape(V, [(0, 0, 1)] * 4, [(0, 1, 2), (0, 2, 3)], None, loop(V) if line else None)


def rect(x0, z0, x1, z1): return np.array([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], float)
def chip(w, h, d, c=.0004, **k): return prism(corner(w, d, 0), [(0, 0), (h - c, 0), (h, -c)], caps=(False, True), **k)          # block without an underside


def wall(p, y0, y1, inward=False):
    """Upright sides of an outline [(x, z), ...]."""
    p = np.asarray(p, float); n = len(p); c = np.r_[p, p]; i = np.arange(n); k = (i + 1) % n; s = finish(np.c_[c[:, 0], np.r_[np.full(n, y0), np.full(n, y1)], c[:, 1]], np.r_[np.c_[i, k, k + n], np.c_[i, k + n, i + n]])
    return Shape(s.V, -s.N, s.F[:, ::-1]) if inward else s


def gpu_package(SB, IP, HBM, DIE):
    """SB, IP: height of the base and of the base layer on it. Returns lists of (shape, material); 'stack' is one memory stack at x = z = 0."""
    ring_o, ring_i = corner(.110, .110, .002, 3), corner(.0905, .0905, .003, 3); YR = SB + .0018; P = {}; flat_at = lambda p, y: loop(np.c_[p[:, 0], np.full(len(p), y), p[:, 1]])
    P['floor'] = sheet(ring_i(0), [rect(-.04, -.03, .04, .03)], SB, 1), 'substrate'; P['deck'] = sheet(corner(.08, .06, .0006, 1)(-.0002), [], IP, 1), 'interposer'
    s = sheet(ring_o(-.0008), [ring_i(.0003)], YR, 1, .006); s.L = flat_at(ring_i(0), YR)
    P['frame'] = [(prism(ring_o, [(0, 0), (SB - .0003, 0), (SB, -.0003)], lines=[SB], caps=(False, False)), 'substrate'), (s, 'metal'), (prism(ring_o, [(SB, -.0005), (YR - .0003, -.0005), (YR, -.0008)], lines=[YR], caps=(False, False)), 'metal'), (wall(ring_i(0), SB, YR, True), 'metal')]
    P['layer'] = [(prism(corner(.08, .06, .0006, 1), [(SB, 0), (IP - .0002, 0), (IP, -.0002)], lines=[IP], caps=(False, False)), 'interposer')]
    lay = [(IP, 0)]          # memory: a stack of thin layers on a base chip
    for j in range(8): y = IP + .0004 + j * .00022; lay += [(y, 0), (y + .00004, -.00012), (y + .00008, -.00012), (y + .00012, 0)]
    lay += [(IP + .0024, 0), (IP + .0026, -.0002)]
    P['stack'] = [(prism(corner(.011, .0084, 0), lay, lines=[IP + .0025], fine=[IP + .0004 + j * .00022 for j in range(0, 8, 2)], caps=(False, True), deg=30), 'hbm'), (prism(corner(.011, .0084, 0), [(IP, .0005), (IP + .0005, 0)], caps=(False, False)), 'gap')]
    P['joints'] = [(prism(corner(.0254, .0324, 0), [(IP, .0007), (IP + .0006, 0)], caps=(False, False)).at((x, 0, z)), 'gap') for x, z in DIE]
    smd = box(-.00028, 0, -.0005, .00028, .0007, .0005, 'yzZ'), box(-.00032, 0, -.0008, .00032, .00075, -.0005, 'y') + box(-.00032, 0, .0005, .00032, .00075, .0008, 'y'); turn = np.array([[0, 0, 1.], [0, 1, 0], [-1., 0, 0]]); q = P['small'] = []
    for s in (-1, 1):          # tiny capacitors round the base layer
        for r in range(4):
            for k in range(44):
                if r == 3 and k % 11 < 2: continue
                p = (-.0400 + k * .00186, SB, s * (.0325 + r * .0030)); q += [(smd[0].at(p), 'chip'), (smd[1].at(p), 'light')]
        for k in range(34): p = (s * .0425, SB, -.0290 + k * .00176); q += [(smd[0].at(p, turn), 'chip'), (smd[1].at(p, turn), 'light')]
    q.append((prism(lambda d: np.array([(-.0525, -.0525), (-.0490, -.0525), (-.0525, -.0490)]), [(YR, 0), (YR + .0001, 0)]), 'gap'))          # mark at corner one
    q += [(disc(.0016, YR + .0001, 14).at((x, 0, z)), 'gap') for x in (-.0503, .0503) for z in (-.0503, .0503) if x > 0 or z > 0]; return P
