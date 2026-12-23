"""Models the rack, the compute tray, the GPU package and the hall fittings of The AI Gigafactory.

  blender --background --factory-startup --python giga.py -- <work folder> [--quick] [--nobake]

Metres, Y up. Places follow demos/ai-gigafactory/gigafactory.js. Origins: rack = middle of its footprint on the floor,
tray = middle of the slot floor, package = middle of its underside, hall parts = floor, middle of a pair of rows.
"""
import os, sys
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'quantum-blender')]
import kitlib
from kitlib import *
from kitout import Out

kitlib.ID = {n: i for i, n in enumerate(['white', 'light', 'grey', 'dark', 'metal', 'plate', 'board', 'gap', 'cold', 'warm', 'led', 'chip', 'hbm', 'substrate', 'interposer', 'cable'])}
arg = sys.argv[sys.argv.index('--') + 1:]; WORK = arg[0]; QUICK, BAKE = '--quick' in arg, '--nobake' not in arg
FRONT = np.array([[1., 0, 0], [0, 0, -1.], [0, 1., 0]])          # turns a part that stands on y = 0 so that it stands on a front, facing +z
FLIP = np.diag([1., -1., -1.]); quiet = dict(lines=False)


# ------------------------------------------------------------------ simple shapes with few triangles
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


# ================================================================= the rack: what sits in which slot, bottom to top
P0, DP = .100, .0636; slot = lambda k: P0 + k * DP; HERO = 23
KIND = ['power'] * 2 + ['compute'] * 8 + ['switch'] * 9 + ['compute'] * 10 + ['power'] * 2 + ['network', 'blank']          # 18 compute trays x 4 = 72 GPUs


def front(kind, fine):
    """Front of one slot, 0.90 wide, standing on y = 0, panel face at z = 0. fine: for the open rack and the tray, which the camera comes close to."""
    h = DP - .006; out = []; put = lambda s, m: out.append((s, m)); body = dict(switch='dark', compute='light').get(kind, 'grey')
    if fine: s = prism(corner(.90, h, .0015, 1), [(-.014, 0), (-.0012, 0), (0, -.0012)], caps=(False, True)).at((0, h / 2, 0), FRONT); s.L = loop([(-.45, 0, 0), (.45, 0, 0), (.45, h, 0), (-.45, h, 0)]); put(s, body)
    else: put(box(-.45, 0, -.014, .45, h, 0, 'z', 'fZ'), body)
    m = h / 2
    for s in (-1, 1):          # levers that lock the tray
        if kind in ('compute', 'switch'):
            x = s * .428; put(box(x - .010, .008, 0, x + .010, h - .008, .010, 'z', 'fZ' if fine else None), 'metal')
            if fine: put(tube(bend([(x, .016, .008), (x, .016, .026), (x, h - .016, .026), (x, h - .016, .008)], .008, 3), .0032, 8), 'metal')
        elif kind in ('power', 'network') and fine: put(socket(.0045, .004, 10).at((s * .436, m, 0), FRONT), 'metal')
    for x in (-.392, -.372): put(box(x - .005, m + .008, 0, x + .005, m + .015, .003, 'z') if fine else quad(x - .005, m + .008, x + .005, m + .015, .0004), 'led')
    if kind == 'compute':
        for x in (-.330, -.286, .286, .330):          # network sockets
            put(box(x - .017, m - .012, 0, x + .017, m + .012, .006, 'z', 'fZ') if fine else quad(x - .017, m - .012, x + .017, m + .012, .0005), 'metal'); put(quad(x - .0135, m - .0085, x + .0135, m + .0085, .0062 if fine else .0009), 'gap')
            if fine: put(box(x - .009, m - .0135, .006, x + .009, m - .0105, .013, 'z'), 'cable')
        for k in range(8):          # drives
            x = -.0875 + k * .025
            if not fine: put(quad(x - .0098, m - .021, x + .0098, m + .021, .0005), 'metal')
            else: put(box(x - .0098, m - .021, 0, x + .0098, m + .021, .005, 'z', 'fZ'), 'metal'); put(quad(x - .0058, m - .014, x + .0058, m + .004, .0052), 'gap'); put(box(x - .003, m + .010, .005, x + .003, m + .013, .006, 'z'), 'led')
        n = 9 if fine else 3
        for s in (-1, 1):          # air slots
            for k in range(n): x = s * (.125 + (k + .5) * .125 / n); put(quad(x - .028 / n, m - .019, x + .028 / n, m + .019, .0003), 'gap')
    elif kind == 'switch':
        n = 26 if fine else 9
        for k in range(n): x = -.33 + (k + .5) * .66 / n; put(quad(x - .19 / n, m - .015, x + .19 / n, m + .015, .0003), 'gap')
        put(box(.365, m - .012, 0, .399, m + .012, .004, 'z', 'fZ' if fine else None), 'metal')
    elif kind == 'power':
        for k in range(6):
            x = -.33 + k * .132; put(box(x - .060, .005, 0, x + .060, h - .005, .008, 'z', 'fZ' if fine else None), 'metal'); put(quad(x - .046, m - .015, x + .010, m + .015, .0083), 'gap'); put(box(x + .026, m - .012, .008, x + .034, m + .012, .020, 'z'), 'dark')
            if fine:
                for j in range(4): put(box(x - .046, m - .0125 + j * .008, .0083, x + .010, m - .0110 + j * .008, .0100, 'z'), 'metal')
    elif kind == 'network':
        for r in (-1, 1):
            for k in range(24 if fine else 12):
                w = .60 / (24 if fine else 12); x = -.30 + (k + .5) * w; put(quad(x - w * .36, m + r * .012 - .008, x + w * .36, m + r * .012 + .008, .0003, fine), 'gap')
    return out


def cabinet(g, fine):
    """Frame, plinth and top of a rack, 1.0 x 2.3 x 1.2."""
    e = dict(line='main')
    g.put(box(-.498, 0, -.6, .498, .085, .592, '', 'main') if fine else box(-.498, 0, .40, .498, .085, .592, 'z', ['m', 'Z']), 'white')
    if fine: g.put(sheet(rect(-.498, -.6, .498, .6), [rect(x - .16, z - .05, x + .16, z + .05) for x in (-.22, .22) for z in (-.38,)], 2.3, 1, .05), 'white'); g.put(box(-.498, 2.215, -.6, .498, 2.3, .6, 'Y', 'main'), 'white')
    else: g.put(box(-.498, 2.215, -.6, .498, 2.3, .6, '', ['m', 'Z', 'Y']), 'white')
    for x in (-.22, .22): g.put(sheet(rect(x - .16, -.43, x + .16, -.33), [], 2.3004 if not fine else 2.296, 1, .1), 'gap')
    for s in (-1, 1):
        x0, x1 = sorted((s * .498, s * .456)); g.put(box(x0, .085, .52 if not fine else .50, x1, 2.215, .6, 'yYz', ['m', 'Z']), 'white')
        for k in range(0, 33, 1 if fine else 3): g.put(quad(s * .477 - .004, slot(k) + .024, s * .477 + .004, slot(k) + .032, .6003), 'gap')
    g.put(box(-.10, 2.238, .6, .10, 2.277, .604, 'z', 'fine'), 'light')          # name plate


near, rack, tray, boards, chips, plate, pkg = (Group(n) for n in ('near', 'rack', 'tray', 'boards', 'under', 'plate', 'pkg'))
ZF = .572          # where the fronts of the trays are
cabinet(near, False); cabinet(rack, True)
for k, kind in enumerate(KIND):
    for g, fine in ((near, False), (rack, True)):
        if fine and k == HERO: continue
        for s, m in front(kind, fine): g.put(s.at((0, slot(k), ZF)), m)
# the open slot: lids of the trays above and below, rails, and the pipes and the current bar at the back
y0, y1 = slot(HERO) - .003, slot(HERO + 1) - .001
rack.put(box(-.452, y0 - .02, -.56, .452, y0, .557, 'yXxzZ'), 'metal').put(box(-.452, y1, -.56, .452, y1 + .02, .557, 'YXxzZ'), 'metal')
for s in (-1, 1):
    x0, x1 = sorted((s * .456, s * .462)); rack.put(box(x0, y0 - .03, -.57, x1, y1 + .03, .50, 'yYzZ'), 'light'); x0, x1 = sorted((s * .456, s * .447)); rack.put(box(x0, y0, -.5, x1, y0 + .003, .5, 'yzZ', 'fine'), 'metal')
rack.put(box(-.456, y0 - .03, -.590, .456, y1 + .03, -.572, 'yYz'), 'dark')
for x, m in ((-.36, 'cold'), (.36, 'warm')): rack.put(pipe(.016, y0 - .03, y1 + .03, 16, step=.02).at((x, 0, -.552)), m); rack.put(rod(.011, 0, .030, 14).at((x, (y0 + y1) / 2, -.538), FRONT) + hexnut(.014, .004, .012).at((x, (y0 + y1) / 2, -.538), FRONT), 'metal')
for x in (-.011, .011): rack.put(box(x - .004, y0 - .03, -.566, x + .004, y1 + .03, -.535, 'yYz', 'fine'), 'plate')

# ================================================================= the tray, 0.89 x 0.054 x 1.12
W, ZB, HT, PCB = .443, -.545, .050, .0085; GPU = [(sx * .2, z) for sx in (-1, 1) for z in (-.18, .22)]; CPU = [(sx * .2, -.43) for sx in (-1, 1)]
for s, m in front('compute', True): tray.put(s.at((0, .001, .572)), m)
tray.put(box(-.448, .001, .554, .448, .055, .558, 'Z'), 'grey')
for s in (-1, 1): x0, x1 = sorted((s * W, s * (W - .003))); tray.put(box(x0, 0, ZB, x1, HT, .556, 'y', ['m', 'Y']), 'metal')
tray.put(box(-W, 0, ZB, W, HT, ZB + .003, 'y', ['m', 'Y']), 'metal')
PCBS = [(-.425, -.487, -.085, .345), (.085, -.487, .425, .345)]; NIC = [(-.425, .372, -.225, .545), (.225, .372, .425, .545)]; MID = (-.070, -.47, .070, .345); DRV = (-.110, .372, .110, .545)
uvmap = lambda s: np.c_[(s.V[:, 0] + .4483) / 1.1 * 1536 / 2048, (s.V[:, 2] + .55) / 1.115]


def board(s, mat): boards.put(s, mat); boards.uv.append(uvmap(s))


boards.uv = []
board(sheet(rect(-W + .003, ZB + .003, W - .003, .554), [rect(*b) for b in PCBS + NIC + [MID, DRV]], .0015, 1), 'light')
for b, y, m in [(b, PCB, 'board') for b in PCBS + NIC + [MID]] + [(DRV, .004, 'grey')]:
    s = sheet(rect(*b), [], y, 1); s.L = loop(np.c_[rect(*b)[:, 0], np.full(4, y), rect(*b)[:, 1]]) if m == 'board' else s.L; board(s, m); tray.put(box(b[0], 0, b[1], b[2], y, b[3], 'yY'), 'dark')
# printed lines between the processors and the GPUs, and from the GPUs to the network cards
for sx in (-1, 1):
    for k in range(9):
        o = (k - 4) * .0042
        for P in ([(sx * .2 + o, -.375), (sx * .2 + o, -.245)], [(sx * .2 + o * .8 + sx * .030, .301), (sx * .2 + o * .8 + sx * .030, .307), (sx * .325 + o * .8, .325), (sx * .325 + o * .8, .345)], [(sx * .2 + o, -.112), (sx * .2 + o, .152)]):
            s = flat(bend([(x, 0, z) for x, z in P], .01, 2)[:, [0, 2]], PCB + .00015, .0011); s.X = np.stack([(a, b) for a, b in zip(bend([(x, PCB + .0002, z) for x, z in P], .01, 2), bend([(x, PCB + .0002, z) for x, z in P], .01, 2)[1:])]); chips.put(s, 'cable')
# power stages: coils and capacitors in rows beside every GPU
coil = chip(.0095, .0085, .0080, .0008, fine=[.0085]); cap = lathe([(.0036, 0), (.0036, .0068), (.0030, .0075), (0, .0075)], 10, fine=[(.0036, .0072)]); low = chip(.0050, .0014, .0060, .0002)
for x, z in GPU + CPU:
    big = (x, z) in GPU
    for s in (-1, 1):
        for k in range(9 if big else 5):
            q = z + (k - (4 if big else 2)) * .0125
            if big: tray.put(coil.at((x + s * .0790, PCB, q)), 'chip').put(low.at((x + s * .0905, PCB, q)), 'gap')
            else: tray.put(coil.at((x + s * .0565, PCB, q)), 'chip')
            if big and k % 2 == 0: tray.put(cap.at((x + s * .1000, PCB, q + .006)), 'metal')
    for k in range(10):
        if big: tray.put(low.at((x + (k - 4.5) * .0115, PCB, z + .0735)), 'gap')
# processor memory: four small modules on each side of the processor
mod = chip(.0300, .0030, .0190, .0003, fine=[.0030]); die = chip(.0105, .0018, .0140, .0002, fine=[.0018])
for x, z in CPU:
    for s in (-1, 1):
        for k in range(4):
            c = np.array([x + s * .0830, PCB, z - .0330 + k * .0225]); tray.put(mod.at(c), 'substrate')
            for d in (-.0068, .0068): tray.put(die.at(c + [d, .0030, 0]), 'chip')
# current: two bars down the middle with their clamps, converter bricks
for x in (-.0125, .0125): tray.put(box(x - .0060, .014, ZB + .003, x + .0060, .024, .250, 'y', 'fine'), 'plate')
for z in (-.42, -.20, .02, .24): tray.put(box(-.024, PCB, z - .012, .024, .028, z + .012, 'y', 'fine'), 'dark'); [tray.put(socket(.0032, .003, 10).at((x, .028, z)), 'metal') for x in (-.018, .018)]
for z in (-.33, -.10, .12):
    for s in (-1, 1): tray.put(chip(.030, .013, .060, .001, fine=[.013]).at((s * .049, PCB, z)), 'dark'); [tray.put(cap.at((s * .040 + d, PCB, z + .043)), 'metal') for d in (0, .010, .020)]
# network cards with finned coolers, their sockets, the drives
for sx in (-1, 1):
    tray.put(chip(.074, .004, .058, .0006, fine=[.004]).at((sx * .325, PCB, .412)), 'chip')
    for k in range(13): x = sx * .325 + (k - 6) * .0056; tray.put(box(x - .0010, PCB + .004, .385, x + .0010, .038, .439, 'yzZ' if 0 else 'y', ['f', 'Y']), 'metal')
    for x in (.286, .330): tray.put(box(sx * x - .0165, PCB, .452, sx * x + .0165, .040, .556, 'yZ', ['f', 'Y']), 'metal'); [tray.put(Shape([(sx * x + a, .0403, .462 + j * .012 + b) for a, b in ((-.011, 0), (.011, 0), (.011, .005), (-.011, .005))], [(0, 1, 0)] * 4, [(0, 2, 1), (0, 3, 2)]), 'gap') for j in range(6)]
for k in range(8):
    x = -.0875 + k * .025; tray.put(box(x - .0085, .004, .400, x + .0085, .046, .556, 'yZ', ['f', 'Y']), 'light'); tray.put(box(x - .0055, .008, .378, x + .0055, .030, .400, 'yZ'), 'gap')
# rear: big connectors to the other racks' switches, water couplings
for x in (-.255, -.130, .130, .255): tray.put(box(x - .050, .006, ZB - .010, x + .050, .046, ZB + .030, '', 'fine'), 'dark')

# ================================================================= water: plates, hoses, the two collecting pipes
B0, HOSE = .0165, .0052          # height of the underside of a cold plate, hose radius


def cooler(w, small=False):
    """Cold plate with four spring screws; its underside is y = 0."""
    a = w / 2; out = [(prism(corner(w * .92, w * .92, .004, 2), [(0, -.0006), (.0006, 0), (.0056, 0), (.0062, -.0006)], lines=[.0062]), 'plate')]; q = w * .80
    top = prism(corner(q, q, .007, 3), [(.0062, 0), (.0150, 0), (.0162, -.0012)], lines=[.0162], caps=(False, False)); face = corner(q, q, .007, 3)(-.0012); groove = corner(q * .80, q * .80, .004, 2)(0)
    out += [(top, 'metal'), (sheet(face, [], .0162, 1), 'metal')]
    n = 5 if small else 7; g = q * .72; P = []          # the channel inside, drawn on the lid
    for k in range(n): x = -g / 2 + g * k / (n - 1); P += [(x, .0163, g * .30), (x, .0163, -g * .42)][::1 if k % 2 else -1]
    P = bend(P, g / (n - 1) * .5, 3); s = flat(P[:, [0, 2]], .0164, w * .022); s.X = np.stack([P[:-1], P[1:]], 1) + [0, .0002, 0]; out.append((s, 'gap'))
    for sx in (-1, 1):
        for sz in (-1, 1):
            c = np.array([sx * a * .84, .0062, sz * a * .84]); out.append((rod(.0040, 0, .0010, 12, lines=False).at(c) + tube(helix(.0030, .001, .0090, 4, 8), .0006, 4).at(c) + socket(.0040, .0035, 12).at(c + [0, .0090, 0]), 'metal'))
    return out


def barb(p): return (lathe([(.0072, 0), (.0072, .0040), (.0058, .0050), (.0058, .0070), (.0064, .0075), (.0064, .0095), (0, .0095)], 14, fine=[(.0072, .0045)])).at(p)


SUP, RET, YH = (-.503, .021), (-.527, .021), .0475          # collecting pipes (z, y), height of the hoses
for (z, y), m in ((SUP, 'cold'), (RET, 'warm')):
    tray.put(tube([(x, y, z) for x in np.linspace(-.415, .415, 24)], .0085, 14), m)
    for s in (-1, 1): tray.put(rod(.0100, -.006, .006, 16).at((s * .415, y, z), aim((s, 0, 0))), 'metal')
for x, m, z in ((-.36, 'cold', SUP[0]), (.36, 'warm', RET[0])): tray.put(rod(.0105, 0, .055, 16).at((x, .021, ZB + .010), aim((0, 0, -1))) + hexnut(.0150, .008, .020).at((x, .021, ZB + .010), aim((0, 0, -1))), 'metal')
hero_hose = []
for (x, z), w in [(g, .130) for g in GPU] + [(c, .090) for c in CPU]:
    hero = (x, z) == (.2, .22); small = w < .1; g = plate if hero else tray; o = np.array([0, 0, 0]) if hero else np.array([x, B0, z])
    for s, m in cooler(w, small): g.put(s.at(o), m)
    for d, m, (mz, my) in ((-1, 'cold', SUP), (1, 'warm', RET)):
        bx, bz = d * (.022 if small else .030), -w * (.24 if small else .30); a = np.array([x + bx, B0 + .0162, z + bz]); g.put(barb(a - [x, B0, z] + o), 'metal'); lane = x + d * (.082 if z > 0 else .068); up = a + [0, .006, 0]; end = [(0, YH, mz + .0001), (0, my + .006, mz)]
        P = [up, [a[0], YH, a[2]]]
        if small: P += [[a[0], YH, mz], [a[0], my + .006, mz]]
        else: P += [[a[0], YH, z - .088 if z > 0 else -.292], [lane, YH, (z - .088 if z > 0 else -.292) - .052], [lane, YH, mz], [lane, my + .006, mz]]
        P = bend(P, .012, 4)
        if hero:          # the plate lifts off with a short piece of hose up to its coupling
            cut = z - .080; H = [p for p in P if p[2] > cut]; e = np.array([a[0], YH, cut]); g.put(tube(np.array(H + [e]) - [x, B0, z], HOSE, 10, near=.003), m); T = np.array([e] + [p for p in P if p[2] < cut]); tray.put(tube(T, HOSE, 10, near=.003), m)
            tray.put(rod(.0072, 0, .010, 14).at(e, aim((0, 0, -1))) + hexnut(.0082, .010, .016).at(e, aim((0, 0, -1))), 'metal'); g.put(rod(.0072, 0, .010, 14).at(e - [x, B0, z], aim((0, 0, 1))), 'metal')
        else: g.put(tube(P, HOSE, 10, near=.003), m)
        c = P[-1]; tray.put(rod(.0068, my + .004, my + .014, 12).at((c[0], 0, mz)), 'metal')
for z in (-.06, .04):          # clips that hold the long hoses down
    for sx in (-1, 1):
        for d in (-1, 1): tray.put(box(sx * .2 + d * .082 - .0075, PCB, z - .0035, sx * .2 + d * .082 + .0075, YH - .0005, z + .0035, 'y', 'fine'), 'grey')

# ================================================================= the GPU package, 0.11 square: base, frame, base layer, eight memory stacks (the two dies stay in the page)
SB, IP = .0024, .0036; HBM = [(sx * .0330, -.0225 + k * .015) for sx in (-1, 1) for k in range(4)]; DIE = [(-.0135, 0), (.0135, 0)]; ring_o, ring_i = corner(.110, .110, .002, 3), corner(.0905, .0905, .003, 3)
pkg.put(prism(ring_o, [(0, 0), (SB - .0003, 0), (SB, -.0003)], lines=[SB], caps=(False, False)), 'substrate')
base = Group('base'); base.uv = []; s = sheet(ring_i(0), [rect(-.04, -.03, .04, .03)], SB, 1); base.put(s, 'substrate'); base.uv.append(np.c_[.755 + (s.V[:, 0] + .055) / .11 * .24, .02 + (s.V[:, 2] + .055) / .11 * .32])
YR = SB + .0018; s = sheet(ring_o(-.0008), [ring_i(.0003)], YR, 1, .006); s.L = flat_i = loop(np.c_[ring_i(0)[:, 0], np.full(len(ring_i(0)), YR), ring_i(0)[:, 1]]); pkg.put(s, 'metal'); pkg.put(prism(ring_o, [(SB, -.0005), (YR - .0003, -.0005), (YR, -.0008)], lines=[YR], caps=(False, False)), 'metal')
p = ring_i(0); n = len(p); c = np.r_[p, p]; i = np.arange(n); k = (i + 1) % n; s = finish(np.c_[c[:, 0], np.r_[np.full(n, SB), np.full(n, YR)], c[:, 1]], np.r_[np.c_[i, k, k + n], np.c_[i, k + n, i + n]]); pkg.put(Shape(s.V, -s.N, s.F[:, ::-1]), 'metal')
pkg.put(prism(corner(.08, .06, .0006, 1), [(SB, 0), (IP - .0002, 0), (IP, -.0002)], lines=[IP], caps=(False, False)), 'interposer'); s = sheet(corner(.08, .06, .0006, 1)(-.0002), [], IP, 1); base.put(s, 'interposer'); base.uv.append(np.c_[.755 + (s.V[:, 0] + .055) / .11 * .24, .40 + (s.V[:, 2] + .055) / .11 * .32])
lay = [(IP, 0)]          # memory: a stack of thin layers on a base chip
for j in range(8): y = IP + .0004 + j * .00022; lay += [(y, 0), (y + .00004, -.00012), (y + .00008, -.00012), (y + .00012, 0)]
lay += [(IP + .0024, 0), (IP + .0026, -.0002)]; stack = prism(corner(.011, .0084, 0), lay, lines=[IP + .0025], fine=[IP + .0004 + j * .00022 for j in range(0, 8, 2)], caps=(False, True), deg=30)
for x, z in HBM:
    pkg.put(stack.at((x, 0, z)), 'hbm'); pkg.put(prism(corner(.011, .0084, 0), [(IP, .0005), (IP + .0005, 0)], caps=(False, False)).at((x, 0, z)), 'gap')
for x, z in DIE: pkg.put(prism(corner(.0254, .0324, 0), [(IP, .0007), (IP + .0006, 0)], caps=(False, False)).at((x, 0, z)), 'gap')
smd = box(-.00028, 0, -.0005, .00028, .0007, .0005, 'yzZ'), box(-.00032, 0, -.0008, .00032, .00075, -.0005, 'y') + box(-.00032, 0, .0005, .00032, .00075, .0008, 'y')
TURN = np.array([[0, 0, 1.], [0, 1, 0], [-1., 0, 0]])
for s in (-1, 1):          # tiny capacitors round the base layer
    for r in range(4):
        for k in range(44):
            if r == 3 and k % 11 < 2: continue
            x, z = -.0400 + k * .00186, s * (.0325 + r * .0030); pkg.put(smd[0].at((x, SB, z)), 'chip').put(smd[1].at((x, SB, z)), 'light')
    for k in range(34):
        z, x = -.0290 + k * .00176, s * .0425; pkg.put(smd[0].at((x, SB, z), TURN), 'chip').put(smd[1].at((x, SB, z), TURN), 'light')
pkg.put(prism(lambda d: np.array([(-.0525, -.0525), (-.0490, -.0525), (-.0525, -.0490)]), [(YR, 0), (YR + .0001, 0)]), 'gap')          # mark at corner one
for x in (-.0503, .0503):
    for z in (-.0503, .0503):
        if x > 0 or z > 0: pkg.put(disc(.0016, YR + .0001, 14).at((x, 0, z)), 'gap')

# ================================================================= the hall: hoses to the racks, pipe stands, flanges, cable trays, cooling units, leaf switches
drop, dropfar, stand, flange, flangefar, ctray, cdu, leaf = (Group(n) for n in ('drop', 'dropfar', 'stand', 'flange', 'flangefar', 'ctray', 'cdu', 'leaf')); YP, RP, ZP = 3.0, .14, .35          # pipes above the hot aisle
for s in (-1, 1):
    for x, z, m in ((-.13, -ZP, 'cold'), (.13, ZP, 'warm')):
        P = bend([(x, YP - .10, z), (x, 2.66, z), (x, 2.66, s * .74), (x, 2.30, s * .74)] if s * z < 0 else [(x, YP - .10, z), (x, 2.72, z), (x + .05, 2.72, s * .74), (x + .05, 2.30, s * .74)], .10, 2); drop.put(tube(P, .024, 6), m); dropfar.put(tube(P[[0, 2, 5, 7]], .024, 4), m); drop.put(pipe(.036, 2.30, 2.345, 8).at((P[-1][0], 0, P[-1][2])), 'metal')
for x, z in ((-.13, -ZP), (.13, ZP)): drop.put(pipe(.040, YP - .185, YP - .125, 8).at((x, 0, z)), 'metal')
stand.put(box(-.05, .012, -.05, .05, 2.80, .05, 'yY', 'main'), 'grey').put(block(.24, .012, .24, .01, .002, y=0), 'grey').put(box(-.045, 2.80, -.56, .045, 2.858, .56, '', 'main'), 'grey')
for a in (-.085, .085):
    for b in (-.085, .085): stand.put(bolt(.013, .012).at((a, .012, b)), 'metal')
for z in (-ZP, ZP):
    a = np.linspace(0, math.pi, 9); stand.put(tube(np.r_[[(0, 2.80, z + .150)], np.c_[np.zeros(9), YP + .150 * np.sin(a), z + .150 * np.cos(a)], [(0, 2.80, z - .150)]], .008, 6), 'metal')
for z in (-ZP, ZP):
    turn = aim((1, 0, 0)); o = (0, YP, z); flangefar.put(lathe([(.138, -.028), (.208, -.028), (.208, .028), (.138, .028)], 14, [(.208, 0)]).at(o, turn), 'metal')
    for d in (-1, 1): flange.put(lathe([(.138, 0), (.205, 0), (.210, .004), (.210, .024), (.205, .028), (.160, .030), (.142, .055), (.138, .055)], 20, [(.210, .002), (.210, .026)], [(.142, .055)]).at(o, aim((d, 0, 0))), 'metal')
    for k in range(8): a = k * 45 * DEG; flange.put((hexnut(.013, 0, .012).at((0, .028, 0)) + hexnut(.013, 0, .012).at((0, -.028, 0), FLIP)).at((0, YP + .178 * math.sin(a), z + .178 * math.cos(a)), turn), 'metal')
# cable tray, five metres, origin on the rack floor below its middle
YT = 2.505
for s in (-1, 1): z0, z1 = sorted((s * .275, s * .262)); ctray.put(box(-2.5, YT, z0, 2.5, YT + .085, z1, '', 'main'), 'light')
for k in range(17): x = -2.40 + k * .30; ctray.put(box(x - .018, YT + .006, -.262, x + .018, YT + .018, .262, 'zZ', None), 'light')
for x in (-1.25, 1.25):
    for s in (-1, 1): ctray.put(box(x - .03, 2.30, s * .24 - .012, x + .03, YT, s * .24 + .012, 'yY'), 'grey')
rng = np.random.default_rng(4)
for k in range(9):
    z = -.215 + k * .054; r = [.019, .024, .016][k % 3]; xs = np.linspace(-2.5, 2.5, 4); wob = rng.uniform(-.012, .012, 4); wob[0] = wob[-1] = 0; ctray.put(tube(np.c_[xs, np.full(4, YT + .018 + r), z + wob], r, 5), 'cable')
# cooling unit, 1.4 x 2.2 x 2.2: doors, a screen, a grille, pipes up to the main ones
cdu.put(box(-.70, 0, -1.10, .70, .10, 1.10, 'yY', 'main'), 'dark').put(block(1.40, 2.06, 2.20, .012, .008, y=.10, k=2), 'white')
for k in range(3):
    z = -.72 + k * .72; s = box(.70, .16, z - .335, .712, 2.08, z + .335, 'x', ['m', 'X']); cdu.put(s, 'light'); cdu.put(tube(bend([(.712, 1.02, z + .27), (.745, 1.02, z + .27), (.745, 1.24, z + .27), (.712, 1.24, z + .27)], .02, 2), .008, 6), 'metal')
    for j in range(9 if k != 1 else 5): y = .26 + j * .075; cdu.put(box(.712, y, z - .24, .716, y + .035, z + .20, 'x'), 'gap')
cdu.put(box(.712, 1.42, -.17, .722, 1.70, .17, 'x', 'fine'), 'dark').put(box(.722, 1.455, -.14, .7235, 1.665, .14, 'x'), 'led')
for k in range(2):          # side panels towards the viewer
    x = -.35 + k * .70; cdu.put(box(x - .31, .16, 1.10, x + .31, 2.08, 1.112, 'z', ['m', 'Z']), 'light')
    for j in range(10): y = .30 + j * .07; cdu.put(box(x - .22, y, 1.112, x + .22, y + .032, 1.116, 'z'), 'gap')
for x, z, m in ((-.30, -ZP, 'cold'), (.30, ZP, 'warm')):
    cdu.put(pipe(.085, 2.20, YP - .10, 18, step=.15).at((x, 0, z)), m); cdu.put(rod(.125, 2.16, 2.19, 22).at((x, 0, z)) + rod(.125, 2.195, 2.225, 22).at((x, 0, z)) + rod(.105, YP - .20, YP - .12, 20).at((x, 0, z)), 'metal'); cdu.put(rod(.018, 0, .10, 8, lines=False).at((x + .08, 2.42, z), aim((1, 0, 0))) + lathe([(.075, 0), (.085, .006), (.085, .016), (.075, .022), (.060, .022), (.060, 0), (.075, 0)], 18, fine=[(.085, .011)]).at((x + .175, 2.42, z), aim((1, 0, 0))), 'metal')
# leaf switches: a cabinet full of sockets, with cables going up
leaf.put(box(-.50, 0, -.60, .50, 2.3, .56, 'y', 'main'), 'dark')
for s in (-1, 1): x0, x1 = sorted((s * .50, s * .455)); leaf.put(box(x0, 0, .56, x1, 2.3, .60, 'yz', ['m', 'Z']), 'grey')
for k in range(16):
    y = .16 + k * .125; leaf.put(box(-.45, y, .56, .45, y + .105, .582, 'z', ['f', 'Z']), 'grey'); leaf.put(box(-.42, y + .045, .582, -.405, y + .056, .586, 'z'), 'led')
    for r in (0, 1):
        for j in range(12): x = -.36 + j * .064; leaf.put(quad(x - .024, y + .012 + r * .045, x + .024, y + .046 + r * .045, .5825), 'gap')
    for j in range(k % 2, 6, 2): x = -.33 + j * .128 + .012 * (k % 2); leaf.put(tube(bend([(x, y + .03, .58), (x, y + .02, .635), (.40 + .012 * (j % 3), y - .05 + .02 * j, .640 + .006 * j), (.42 + .010 * (j % 4), 2.30, .612)], .05, 2), .0085, 5), 'cable')

# ================================================================= shading and files
ALL = [near, rack, tray, boards, chips, plate, pkg, base, drop, dropfar, stand, flange, flangefar, ctray, cdu, leaf]
o = Out(WORK, 'giga', ALL, (boards, base), quick=QUICK); floor = Group('floor').put(box(-6, -.02, -6, 6, 0, 6), 'white'); o.obj(floor)
core = Group('core').put(box(-.45, .05, -.55, .45, 2.25, .55), 'white'); o.obj(core)
die = Group('die')
for x, z in DIE: die.put(box(x - .0127, IP, z - .0162, x + .0127, IP + .0014, z + .0162), 'white')
o.obj(die)
if BAKE:
    o.gpu(); o.bake(near, (core,), .06); o.bake(rack, (), .08); o.bake(boards, (tray,), .030, region=(0, .752)); o.bake(tray, (boards,), .030); o.bake(plate, (), .012); o.bake(pkg, (base, die), .005); o.bake(base, (pkg, die), .004, region=(.752, 1))
    for g, d in ((drop, .1), (dropfar, .1), (stand, .15), (flange, .12), (flangefar, .12), (ctray, .10), (cdu, .35), (leaf, .10)): o.bake(g, (floor,) if g in (cdu, leaf, stand) else (), d)
o.write(dict(slot0=P0, pitch=DP, hero=HERO, gpu=[.2, PCB, .22], plate=B0, die=[[x, IP, z] for x, z in DIE], hbm=[HBM[7][0], IP + .0026, HBM[7][1]]))
