"""Models the lithography scanner, the pods and their stations, the tools and the GPU package of The Chip Factory.

  blender --background --factory-startup --python chips.py -- <work folder> [--quick] [--nobake]

Metres, Y up. Places follow demos/chip-factory/chip.js. Origins: scanner parts = the page's scanner frame (cleanroom floor,
x along the machine), port and start station = floor under the pod, pods, carrier and crystal = their middle, tool = floor, size 1.
"""
import os, sys
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'quantum-blender')]
import kitlib
from kitlib import *
from kitout import Out
from simple import *

kitlib.ID = {n: i for i, n in enumerate(['white', 'light', 'grey', 'dark', 'metal', 'gap', 'mirror', 'collector', 'pod', 'hero', 'silicon', 'led', 'hbm', 'substrate', 'interposer', 'screen'])}
kitlib.ID['chip'] = kitlib.ID['dark']
arg = sys.argv[sys.argv.index('--') + 1:]; WORK = arg[0]; QUICK, BAKE = '--quick' in arg, '--nobake' not in arg

# ------------------------------------------------------------------ sides of cabinets, bars, plates
SIDE = dict(Z=np.eye(3), z=np.diag([-1., 1, -1]), X=np.array([[0, 0, 1.], [0, 1, 0], [-1., 0, 0]]), x=np.array([[0, 0, -1.], [0, 1, 0], [1., 0, 0]]), Y=np.array([[1., 0, 0], [0, 0, 1.], [0, -1., 0]]), y=np.array([[1., 0, 0], [0, 0, -1.], [0, 1., 0]]))
UP = (0, 0, 1)


class Face:
    """One side of a cabinet, seen from outside: u to the right, v up, w outwards. o: where u = v = w = 0 is."""

    def __init__(s, g, side, o=(0, 0, 0)): s.g, s.R, s.o = g, SIDE[side], np.array(o, float)
    def put(s, shape, mat, u=0, v=0, w=0): s.g.put(shape.at((u, v, w)).at(s.o, s.R), mat); return s

    def panel(s, u0, v0, u1, v1, mat='white', t=.03, r=.02, w=0, line='main'):
        c = min(t * .4, .012); a, b = u1 - u0, v1 - v0; o = corner(a, b, r, 1); e = o(-c); m = len(e); p = (prism(o, [(0, 0), (t - c, 0), (t, -c)], caps=(False, False)) + Shape(np.c_[e[:, 0], np.full(m, t), e[:, 1]], [(0, 1, 0)] * m, [(0, k + 1, k) for k in range(1, m - 1)])).at((0, 0, 0), FRONT); q = loop([(x, y, t) for x, y in rect(-a / 2, -b / 2, a / 2, b / 2)])
        if line == 'main': p.L = q
        elif line: p.X = q
        return s.put(p, mat, (u0 + u1) / 2, (v0 + v1) / 2, w)

    def flat(s, u0, v0, u1, v1, mat='gap', w=.002, line=False): return s.put(quad(u0, v0, u1, v1, w, line), mat)
    def vent(s, u0, v0, u1, v1, n, w=.002):
        d = (v1 - v0) / n; [s.flat(u0, v0 + k * d, u1, v0 + (k + .5) * d, 'gap', w) for k in range(n)]; return s

    def grip(s, u, v0, v1, w=0, r=.011, out=.055): return s.put(tube(bend([(u, v0, w), (u, v0, w + out), (u, v1, w + out), (u, v1, w)], .03, 2), r, 6), 'dark')
    def display(s, u, v, a, b, w=0, t=.03): s.put(box(-a / 2, -b / 2, 0, a / 2, b / 2, t, 'z', 'fZ'), 'dark', u, v, w); return s.flat(u - a / 2 + .02, v - b / 2 + .02, u + a / 2 - .02, v + b / 2 - .02, 'screen', w + t + .001)
    def leds(s, u, v, n, w=0, d=.06, a=.03): [s.put(box(-a / 2, -a / 4, 0, a / 2, a / 4, .006, 'z'), 'led', u + k * d, v, w) for k in range(n)]; return s
    def bolts(s, P, r=.012, w=0): [s.put(lathe([(r, 0), (r, r * .8), (0, r * .8)], 6).at((0, 0, 0), FRONT), 'metal', u, v, w) for u, v in P]; return s
    def flange(s, u, v, r, t=.03, w=0, mat='metal', inner='gap', n=24, m=8):
        s.put(lathe([(r, 0), (r, t), (r * .72, t), (r * .72, t * .5), (r * .70, t * .5)], n, [(r, t)], [(r * .72, t)]).at((0, 0, 0), FRONT), mat, u, v, w); s.put(disc(r * .72, t * .5, n).at((0, 0, 0), FRONT), inner, u, v, w); return s.bolts([(u + r * .86 * math.cos(k * TAU / m), v + r * .86 * math.sin(k * TAU / m)) for k in range(m)], r * .06, w + t)


def bar(a, b, w, h=None, up=(0, 1, 0), line='main', caps=(False, False)):
    """Straight square bar from a to b, with extra points near its ends, so that the shade of a joint stays short."""
    a, b = np.array(a, float), np.array(b, float); n = np.linalg.norm(b - a); h = h or w; m = min(n * .3, max(w, h) * 1.1); s = prism(corner(w, h, 0), [(0, 0), (m, 0), (n - m, 0), (n, 0)], caps=caps); e = np.array([[(x, 0, z), (x, n, z)] for x in (-w / 2, w / 2) for z in (-h / 2, h / 2)])
    if line == 'main': s.L = e
    elif line: s.X = e
    return s.at(a, aim(b - a, up))


def striped(P, r, n=10, near=None, k=6):
    """Round bar with fine lines along it, so that it also shows in the Blueprint look."""
    s = tube(P, r, n, near); a, b = np.array(P[0], float), np.array(P[-1], float); R = aim(b - a); q = [R @ np.array([math.cos(i * TAU / k), 0, math.sin(i * TAU / k)]) * r * 1.01 for i in range(k)]; s.X = np.array([(a + v, b + v) for v in q]); return s


def hoop(R, r, y=0, n=40, k=6): a = np.linspace(0, TAU, n + 1); return tube(np.c_[R * np.cos(a), np.full(n + 1, y), R * np.sin(a)], r, k)          # round tube bent to a circle


def slab(outer, cuts, y0, y1, under=True, line='main'):
    """Plate with openings; all outlines convex."""
    s = sheet(outer, cuts, y1, 1) + wall(outer, y0, y1)
    for c in cuts: s = s + wall(c, y0, y1, True)
    if under: s = s + sheet(outer, cuts, y0, -1)
    q = np.concatenate([loop(np.c_[np.asarray(c)[:, 0], np.full(len(c), y), np.asarray(c)[:, 1]]) for c in [outer, *cuts] for y in ((y0, y1) if under else (y1,))])
    return Shape(s.V, s.N, s.F, q if line == 'main' else None, q if line == 'fine' else None)


def skin(prof, n, toward, lines=(), fine=()):
    """Turned part that is open at its ends. toward: a point on the axis (its height) the surface looks at, or None for outwards."""
    s = lathe(prof, n, lines, fine); r = np.hypot(s.V[:, 0], s.V[:, 2]).clip(1e-9); d = (s.N[:, 0] * s.V[:, 0] + s.N[:, 2] * s.V[:, 2]) / r if toward is None else ((np.array([0, toward, 0]) - s.V) * s.N).sum(1)
    return s if d.sum() > 0 else Shape(s.V, -s.N, s.F[:, ::-1], s.L, s.X)


def oval(x0, y0, x1, y1, r, k=3): p = corner(x1 - x0, y1 - y0, r, k)(0); return p + [(x0 + x1) / 2, (y0 + y1) / 2]
def ribbon(P, w, axis=(0, 0, 1)):
    """Flat band along points, w wide in the direction of axis, seen from both sides."""
    P = np.array(P, float); a = np.array(axis, float) * w / 2; t = np.gradient(P, axis=0); N = np.cross(t, axis); N /= np.linalg.norm(N, axis=1)[:, None]; m = len(P); i = np.arange(m - 1); F = np.r_[np.c_[i, i + 1, i + 1 + m], np.c_[i, i + 1 + m, i + m]]; V = np.r_[P + a, P - a]
    if np.cross(V[F[0][1]] - V[F[0][0]], V[F[0][2]] - V[F[0][0]]) @ N[0] < 0: F = F[:, ::-1]
    return Shape(np.r_[V, V], np.r_[N, N, -N, -N], np.r_[F, F[:, ::-1] + 2 * m], np.r_[np.stack([P[:-1] + a, P[1:] + a], 1), np.stack([P[:-1] - a, P[1:] - a], 1)])


# ================================================================= the light path, as in the page
unit = lambda v: np.array(v, float) / np.linalg.norm(v); L3 = lambda x, y: np.array([x, y, 0.])
P0, IF0 = L3(-4, 1.6), L3(-2.8, 2.4); FAX = unit(IF0 - P0); PERP = L3(-FAX[1], FAX[0]); CA = P0 - .62 * FAX; C1 = CA + .07 * FAX + .27 * PERP; FFM, PFM, GM, RET = L3(-1.3, 3.2), L3(-2.3, 3.9), L3(-.2, 4.15), L3(.9, 4.45)
POBM = [L3(1.45, 3.3), L3(.35, 3.65), L3(1.2, 2.75), L3(.4, 2.3), L3(1.4, 1.95), L3(.55, 1.6)]; WAF = L3(1, 1.104); LP = [P0, C1, IF0, FFM, PFM, GM, RET, *POBM, WAF]
normal = lambda i: unit(unit(LP[i - 1] - LP[i]) + unit(LP[i + 1] - LP[i]))
AX = aim(FAX, UP)          # local +Y along the axis of the source; local +Z stays +Z
names = 'src posts vessel ill illbox ret mask pob pobcan ws chuck wh rh shell shellsrc laser port start ingot seed hpod hdoor pod car tool sub ip hbm ring'.split()
G = {n: Group(n) for n in names}; globals().update({n: G[n] for n in names if n != 'ring'}); wring = G['ring']

# ================================================================= light source: frame, end plate, collector, droplet generator, catcher
src.put(box(-5.66, .10, -1.41, -2.99, .22, 1.41, 'y', 'main'), 'grey')
for x in (-5.5, -4.32, -3.15):
    for z in (-1.28, 1.28): src.put((rod(.075, 0, .025, 14) + rod(.028, .025, .10, 8, lines=False)).at((x, 0, z)), 'dark')
for sx in (-5.6, -3.05):
    for sz in (-1.35, 1.35):
        g = posts if sz > 0 else src; g.put(block(.12, 3.10, .12, .012, .004, k=1, y=.22).at((sx, 0, sz)), 'grey'); d = 1 if sx < -4 else -1
        for y, e in ((.22, 1), (3.32, -1)):          # corner plates
            t = np.array([(0, 0), (.24 * d, 0), (0, -.24 * e)]); g.put(slab(t, [], -.008, .008).at((sx + .06 * d, y, sz), FRONT), 'grey'); g.put(slab(t, [], -.008, .008).at((sx, y, sz - math.copysign(.06, sz)), SIDE['X' if (sz > 0) == (d > 0) else 'x'] @ FRONT), 'grey')
for z in (-1.35, 1.35): src.put(box(-5.66, 3.32, z - .06, -2.99, 3.44, z + .06, '', 'main'), 'grey')
for x in (-5.6, -4.0, -3.05): src.put(box(x - .06, 3.32, -1.29, x + .06, 3.44, 1.29, 'zZ', 'main'), 'grey')
src.put(box(-5.3, 3.44, -1.1, -4.4, 3.80, -.35, 'y', 'main'), 'light'); Face(src, 'Z', (-5.3, 3.44, -.35)).vent(.08, .06, .42, .30, 5).leds(.6, .26, 2); src.put(box(-5.4, .22, -1.25, -4.75, .92, -.72, 'y', 'main'), 'light')
f = Face(src, 'Z', (-5.4, .22, -.72)); f.panel(.03, .04, .62, .66, 'light', .02).display(.42, .52, .26, .17, .02).vent(.10, .10, .55, .36, 6, .022).leds(.09, .54, 3, .02)
at = lambda s: s.at(P0, AX)          # things on the axis of the source
# end plate that carries the collector and the entry of the laser
src.put(at(skin([(.12, -.99), (.655, -.99), (.66, -.985), (.66, -.955), (.655, -.95), (.12, -.95)], 56, None, [(.66, -.95), (.66, -.99)])), 'light')
for k in range(24): a = k * 15 * DEG; src.put(at(rod(.013, -.95, -.938, 6, lines=False).at((.63 * math.cos(a), 0, .63 * math.sin(a)))), 'metal')
for k in range(3): a = (90 + k * 120) * DEG; src.put(at(rod(.020, -.95, -.565, 10, lines=False, step=.08).at((.385 * math.cos(a), 0, .385 * math.sin(a)))), 'metal')
q = np.linspace(.080, .56, 11); C = [(.62 * math.sin(t), -.62 * math.cos(t)) for t in q]
src.put(at(skin(C, 64, 0, [C[0], C[-1]], [C[k] for k in (2, 4, 6, 8)])), 'collector')
q = np.linspace(.545, .085, 9); src.put(at(skin([C[-1], (.352, -.527), (.352, -.536), (.352, -.560)] + [(.66 * math.sin(t), -.66 * math.cos(t)) for t in q] + [C[0]], 64, -5e3, [(.352, -.560)])), 'metal')
for t in (.16, .28, .40): src.put(at(hoop(.674 * math.sin(t), .011, -.674 * math.cos(t), 48)), 'metal')          # cooling water behind it
src.put(at(lathe([(.366, -.552), (.378, -.552), (.415, -.552), (.415, -.580), (.366, -.580), (.366, -.552)], 48, [(.415, -.552), (.415, -.580)])), 'grey')
for k in range(12): a = k * 30 * DEG; src.put(at(rod(.010, -.552, -.542, 6, lines=False).at((.392 * math.cos(a), 0, .392 * math.sin(a)))), 'metal')
# entry of the laser: cone, bellows, thin tube to the hole in the collector
bel = [(.105 if j % 2 else .125, -1.40 + j * .016) for j in range(11)]
src.put(at(lathe([(0, -1.50), (.17, -1.50), (.17, -1.46), (.125, -1.455), (.125, -1.41)] + bel + [(.125, -1.22), (.17, -1.215), (.17, -1.175), (.12, -1.17), (.085, -1.02), (.16, -1.015), (.16, -.985), (0, -.985)], 24, [(.17, -1.50), (.17, -1.46), (.17, -1.215), (.17, -1.175), (.16, -1.015)], [(r, y) for r, y in bel[::2]])), 'metal')
src.put(at(lathe([(0, -.95), (.060, -.95), (.060, -.93), (.034, -.925), (.030, -.665), (.022, -.665), (.022, -.80), (0, -.80)], 18, [(.060, -.93)])), 'metal')
# legs and hangers of the vessel
ringpt = lambda d, r, a: P0 + FAX * d + r * (math.cos(a * DEG) * np.array([0, 0, 1.]) - math.sin(a * DEG) * -PERP)
for sz in (0, 1):
    for d, r, a, foot in ((-.93, .60, -38, (-4.55, .22, .78)), (.45, .40, -40, (-3.45, .22, .78))):
        b = ringpt(d, r, a if sz else 180 - a); t = np.array(foot) * [1, 1, 1 if sz else -1]; g = src if d < 0 else vessel; g.put(striped([t, b], .026, 10, near=.05), 'grey'); g.put(rod(.055, .22, .235, 12).at((t[0], 0, t[2])), 'metal')          # the front pair fades with the vessel
# droplet generator above, catcher below
X0 = P0[0]
src.put(lathe([(0, 2.17), (.026, 2.17), (.034, 2.21), (.034, 2.25), (.060, 2.26), (.13, 2.265), (.13, 2.30), (.085, 2.31), (.085, 2.62), (.115, 2.63), (.115, 2.68), (.055, 2.69), (.055, 2.84), (0, 2.84)], 26, [(.13, 2.265), (.13, 2.30), (.115, 2.63), (.115, 2.68)], step=.08).at((X0, 0, 0)), 'metal')
for y in (2.36, 2.45, 2.54): src.put(lathe([(.086, y), (.100, y), (.100, y + .05), (.086, y + .05), (.086, y)], 26, [], [(.100, y), (.100, y + .05)]).at((X0, 0, 0)), 'dark')
for k in range(8): a = k * 45 * DEG; src.put(rod(.009, 2.30, 2.31, 6, lines=False).at((X0 + .108 * math.cos(a), 0, .108 * math.sin(a))), 'metal')
src.put(box(X0 - .09, 2.84, -.09, X0 + .09, 2.88, .09, '', 'main'), 'grey').put(bar((X0, 2.88, 0), (X0, 3.32, 0), .06), 'grey')
for s, z in ((1, .05), (1, -.03), (-1, .02)): src.put(tube(bend([(X0 + s * .055, 2.76, z), (X0 + s * .22, 2.76, z), (X0 + s * .22, 3.40, z), (X0 + s * .22, 3.47, z * 2), (X0 + s * .22, 3.47, -.5)], .08, 4), .011, 8), 'dark')
src.put(lathe([(0, .76), (.050, .76), (.060, .80), (.115, .955), (.115, .975), (.105, .975), (.052, .82), (0, .81)], 26, [(.115, .975)]).at((X0, 0, 0)), 'metal'); src.put(rod(.034, .50, .77, 12, lines=False).at((X0, 0, 0)), 'metal').put(rod(.17, .24, .52, 28).at((X0, 0, 0)), 'metal')
src.put(lathe([(.171, .45), (.185, .45), (.185, .47), (.171, .47), (.171, .45)], 28, [], [(.185, .46)]).at((X0, 0, 0)), 'dark')
for z in (-.62, .62):          # vacuum pumps
    src.put(lathe([(0, .22), (.13, .22), (.13, .52), (.17, .53), (.17, .56), (.11, .565), (.11, .62), (.17, .625), (.17, .655), (0, .655)], 26, [(.13, .22), (.17, .53), (.17, .655)], step=.08).at((-3.32, 0, z)), 'metal')
    for y in (.28, .34, .40, .46): src.put(hoop(.131, .006, y, 26, 4).at((-3.32, 0, z)), 'dark')
    vessel.put(tube(bend([(-3.32, .65, z), (-3.32, .95, z), (-3.42, 1.35, z * .4)], .12, 4), .075, 14, near=.03), 'metal')
for k, z in enumerate((-1.02, -.95, -.88)): src.put(tube(bend([(-4.75, .50 + k * .05, z), (-4.45, .50 + k * .05, z), (-4.45, .27, z), (-3.2, .27, z), (-3.2, .27, z + .3)], .08, 3), .016, 6), 'dark')

# ----------------------------------------------------------------- vessel round the source, seen through later
cone = lambda d: .600 - .2824 * (d + .40)
prof = [(.66, -.950), (.66, -.915), (.602, -.910), (.602, -.60), (.602, -.42), (.645, -.415), (.645, -.375), (.594, -.370), (cone(0), 0), (cone(.28), .28), (cone(.42), .42), (.405, .425), (.405, .465), (cone(.47), .47), (cone(.80), .80), (cone(1.20), 1.20), (.185, 1.205), (.185, 1.240), (.115, 1.245)]
vessel.put(at(skin(prof, 56, None, [(.66, -.915), (.645, -.415), (.645, -.375), (.405, .425), (.405, .465), (.185, 1.205), (.185, 1.240)])), 'white')
for d in (-.20, -.08, .16, .28, .66, .80): vessel.put(at(hoop(cone(d) + .008, .011, d, 48)), 'metal')
for d, r, m in ((-.915, .632, 24), (.465, .386, 18), (1.24, .165, 10)):
    for k in range(m): a = (k + .5) * TAU / m; vessel.put(at(rod(.011, d, d + .010, 6, lines=False).at((r * math.cos(a), 0, r * math.sin(a)))), 'metal')
for d, a in ((-.66, 25), (.06, 35), (.62, 10)):          # windows
    r = .602 if d < -.4 else cone(d); n = math.cos(a * DEG) * np.array([0, 0, 1.]) + math.sin(a * DEG) * PERP; c = P0 + FAX * d + n * (r - .03); k = .75 if d > .5 else 1
    vessel.put(lathe([(.075 * k, 0), (.075 * k, .075), (.115 * k, .080), (.115 * k, .110), (.070 * k, .110), (.070 * k, .095)], 24, [(.115 * k, .080), (.115 * k, .110)]).at(c, aim(n)), 'metal').put(disc(.070 * k, .096, 24).at(c, aim(n)), 'screen'); [vessel.put(rod(.008, .110, .117, 6, lines=False).at((.092 * k * math.cos(j * TAU / 8), 0, .092 * k * math.sin(j * TAU / 8))).at(c, aim(n)), 'metal') for j in range(8)]
vessel.put(lathe([(.10, 1.98), (.10, 2.20), (.145, 2.205), (.145, 2.255), (.05, 2.258)], 26, [(.145, 2.205), (.145, 2.255)]).at((X0, 0, 0)), 'metal')

# ================================================================= illuminator: carrier plate, tiled mirror, angle mirror, grazing mirror
holes = [oval(x0, -y1, x1, -y0, .09) for x0, x1 in ((-2.86, -2.45), (-2.27, -1.31), (-1.13, -.33)) for y0, y1 in ((2.72, 3.37), (3.53, 4.18))]
ill.put(slab(oval(-2.95, -4.28, .02, -2.62, .06), holes, -.66, -.58).at((0, 0, 0), FRONT), 'light')
for h in holes: ill.put(sheet(h, [], -.625, 1, .11).at((0, 0, 0), FRONT), 'white')          # closed behind, a calm ground for the mirrors


def mirror_at(i): return aim(normal(i), UP)


def held(g, i, p, w, d, t):
    """Back of a mirror: body, and the arm that reaches back to the carrier plate."""
    g.put(prism(corner(w, d, .02, 2), [(-t, -.03), (-t + .02, 0), (-.012, 0)], lines=[-.012, -t + .02], caps=(True, True)).at(p, mirror_at(i)), 'metal'); g.put(box(-.055, -t - .075, -.60, .055, -t + .004, .055, '', 'main').at(p, mirror_at(i)), 'grey')
    for z in (-.40, -.20): g.put(box(-.075, -t - .085, z - .02, .075, -t + .010, z + .02, '', 'fine').at(p, mirror_at(i)), 'grey')


rng = np.random.default_rng(6); held(ill, 3, FFM, .40, .33, .075); R = mirror_at(3)
for c in range(4):
    for r in range(15):          # tiles, each tilted a little
        a, b = rng.uniform(-.05, .05, 2); T = np.array([[1, -a, 0], [a, 1, -b], [0, b, 1.]]); s = box(-.044, -.010, -.0093, .044, 0, .0093, 'y', ['f', 'Y']); ill.put(s.at(((c - 1.5) * .092, .003, (r - 7) * .0205), T).at(FFM, R), 'mirror')
held(ill, 4, PFM, .40, .40, .080); R = mirror_at(4); ill.put(rod(.188, -.013, -.006, 40).at(PFM, R), 'metal')
for j in range(-7, 8):
    for i in range(-8, 9):
        x, z = (i + (j % 2) * .5) * .0290, j * .0251
        if math.hypot(x, z) < .172: a, b = rng.uniform(-.07, .07, 2); T = np.array([[1, -a, 0], [a, 1, -b], [0, b, 1.]]); ill.put(lathe([(.0128, -.008), (.0128, .001), (0, .003)], 10, [], [(.0128, .001)]).at((x, .003, z), T).at(PFM, R), 'mirror')
held(ill, 5, GM, .34, .15, .055); ill.put(prism(corner(.31, .12, .05, 4), [(-.012, 0), (-.002, 0), (0, -.002)], lines=[-.001], caps=(False, True)).at(GM, mirror_at(5)), 'mirror')
ill.put(at(lathe([(.105, 1.300), (.105, 1.335), (.050, 1.435), (.062, 1.442), (.125, 1.345), (.125, 1.300), (.105, 1.300)], 32, [(.125, 1.300), (.125, 1.345), (.062, 1.442)], [(.050, 1.435)])), 'metal')          # the narrow opening the light leaves through
ill.put(bar((-2.72, 2.22, -.10), (-2.72, 2.66, -.60), .05), 'grey')
for x in (-2.35, -1.21, -.2): ill.put(tube(bend([(x + .06, 4.20, -.57), (x + .06, 4.10, -.50), (x + .06, 3.98 if x < -2 else 3.35 if x < -1 else 4.16, -.30)], .1, 3), .010, 6), 'dark')
# its closed housing
illbox.put(box(-3.0, 2.5, -1.0, .10, 4.35, 1.0, '', 'main'), 'white'); f = Face(illbox, 'Z', (-3.0, 2.5, 1.0))
for k in range(3): u = .06 + k * 1.0; f.panel(u, .08, u + .96, 1.22, 'white', .035).bolts([(u + a, .08 + b) for a in (.05, .48, .91) for b in (.05, 1.09)], .012, .035); f.panel(u, 1.29, u + .96, 1.78, 'light', .025).vent(u + .15, 1.39, u + .55, 1.68, 6, .027)
f.flange(.54, .68, .20, .05, .035).flange(2.54, .68, .13, .05, .035, inner='screen').grip(1.40, .50, .80, .035).grip(1.68, .50, .80, .035).leds(.72, 1.54, 2, .025).leds(1.72, 1.54, 2, .025)
f = Face(illbox, 'X', (.10, 2.5, 1.0)); f.panel(.10, .08, 1.90, 1.22, 'white', .03).panel(.10, 1.29, 1.90, 1.78, 'light', .025).flange(1.0, 1.52, .17, .06, .025).grip(.35, .45, .8, .03).grip(1.65, .45, .8, .03)
f = Face(illbox, 'Y', (-3.0, 4.35, 1.0)); f.panel(.15, .30, 1.35, 1.70, 'light', .10).vent(.30, .50, 1.20, 1.10, 6, .102); f.panel(1.60, .25, 2.90, .85, 'light', .06).flange(2.3, 1.35, .22, .07, 0)
for k in range(3): illbox.put(tube(bend([(-1.35 + k * .05, 4.41, .1 - k * .1), (-1.35 + k * .05, 4.56, .1 - k * .1), (-.7 + k * .06, 4.56, .1 - k * .1), (-.7 + k * .06, 4.35, -.2)], .08, 3), .018, 6), 'dark')
illbox.put(at(skin([(.150, 1.310), (.150, 1.345), (.110, 1.350), (.120, 1.90)], 28, None, [(.150, 1.310), (.150, 1.345)])), 'metal')

# ================================================================= mask stage: body with two magnet tracks; the carriage with the mask is a part of its own
ret.put(box(-.40, 4.70, -1.10, 2.40, 4.95, 1.10, '', 'main'), 'white')
for x in (.42, 1.38):
    ret.put(box(x - .075, 4.56, -1.02, x + .075, 4.70, 1.02, 'Y', 'main'), 'grey')
    for k in range(16): z = -.95 + k * .1267; ret.put(box(x - .055, 4.552, z - .052, x + .055, 4.56, z + .052, 'Y', 'fine'), 'metal' if k % 2 else 'dark')
    for z in (-1.04, 1.04): ret.put(box(x - .09, 4.54, z - .03, x + .09, 4.70, z + .03, 'Y', 'main'), 'dark')
f = Face(ret, 'Z', (-.40, 4.70, 1.10)); f.panel(.06, .03, 1.36, .22, 'light', .02, .01).panel(1.44, .03, 2.74, .22, 'light', .02, .01).vent(.20, .07, .70, .18, 3, .022).leds(1.20, .125, 2, .02).grip(1.62, .08, .17, .02, .008, .035).grip(2.56, .08, .17, .02, .008, .035)
ret.put(box(-.40, 4.95, -.30, 2.40, 5.05, .30, 'y', 'main'), 'light')
for k in range(5): x = -.10 + k * .55; ret.put(box(x - .20, 5.05, -.22, x + .20, 5.075, .22, 'y', 'fine'), 'grey')
for x in (-.15, 2.15):
    for z in (-.75, .75): ret.put(rod(.05, 4.95, 4.965, 12).at((x, 0, z)), 'metal').put(hoop(.045, .011, 0, 16, 6).at((x, 5.005, z), FRONT), 'metal')          # lifting eyes
for s in (-1, 1): ret.put(box(.2, 4.95, s * .72 - .12, 1.6, 5.00, s * .72 + .12, 'y', 'fine'), 'light'); [ret.put(tube([(.3 + k * .05, 5.02, s * .72 - .16), (.3 + k * .05, 5.02, s * .72 + .16)], .014, 6), 'dark') for k in range(24)]
x, y = RET[0], RET[1]
mask.put(box(x - .34, 4.585, -.26, x + .34, 4.665, .26, '', 'main'), 'light')
for s in (-1, 1): mask.put(box(x + s * .37 - .03, 4.59, -.20, x + s * .37 + .03, 4.655, .20, '', 'main'), 'dark')
mask.put(prism(corner(.26, .26, .02, 2), [(4.585, .02), (4.475, .02), (4.462, 0)][::-1], lines=[4.585, 4.475], caps=(True, False)).at((x, 0, 0)), 'dark')
mask.put(prism(corner(.152, .152, .004, 2), [(y, 0), (4.4625, 0)], lines=[y, 4.4625], caps=(False, False)).at((x, 0, 0)), 'mirror'); a = .152 / 2; mask.put(slab(oval(x - a, -a, x + a, a, .004, 2), [rect(x - .052, -.066, x + .052, .066)], y, y + .0002, True, None), 'mirror')
mask.put(Shape([(x - .052, y + .0002, -.066), (x + .052, y + .0002, -.066), (x + .052, y + .0002, .066), (x - .052, y + .0002, .066)], [(0, -1, 0)] * 4, [(0, 1, 2), (0, 2, 3)], None, loop([(x - .052, y, -.066), (x + .052, y, -.066), (x + .052, y, .066), (x - .052, y, .066)])), 'silicon')
for sx in (-1, 1):
    for sz in (-1, 1): mask.put(box(x + sx * .098 - .016, 4.452, sz * .098 - .016, x + sx * .098 + .016, 4.462, sz * .098 + .016, 'Y', 'fine'), 'metal')          # clamps at the corners

# ================================================================= projection optics: two rings, five posts, six mirrors with their arms
XC = .9; RP = .86; POST = [30, 150, 210, 270, 330]
for y in (1.28, 4.20): pob.put(lathe([(.79, y), (.93, y), (.93, y + .10), (.79, y + .10), (.79, y)], 56, [(.93, y), (.93, y + .10), (.79, y + .10), (.79, y)]).at((XC, 0, 0)), 'light')
for k in range(24): a = (k * 15 + 7.5) * DEG; pob.put(lathe([(.016, 4.30), (.016, 4.312), (0, 4.312)], 6).at((XC + .895 * math.cos(a), 0, .895 * math.sin(a))), 'metal'); pob.put(lathe([(.016, 1.38), (.016, 1.392), (0, 1.392)], 6).at((XC + .895 * math.cos(a), 0, .895 * math.sin(a))), 'metal')
for a in POST:
    c = (XC + RP * math.cos(a * DEG), 0, RP * math.sin(a * DEG)); pob.put(rod(.036, 1.38, 4.20, 14, lines=False, step=.25).at(c), 'light'); s = striped([(c[0], 1.42, c[2]), (c[0], 4.16, c[2])], .036); pob.fine.append(s.X)
    for y in (1.38, 4.16): pob.put(rod(.060, y, y + .04, 16).at(c), 'metal')
for k, p in enumerate(POBM):
    i = 7 + k; R = mirror_at(i); n = normal(i); r = .17
    pob.put(skin([(0, -.0085), (r * .35, -.0075), (r * .7, -.0042), (r - .004, 0), (r, -.004)], 44, 50, [(r, -.004)], [(r * .92, -.0010)]).at(p, R), 'mirror'); pob.put(skin([(r, -.004), (r, -.040), (r - .010, -.052), (r * .62, -.056), (r * .55, -.075), (0, -.075)], 44, None, [(r, -.040)], [(r * .62, -.056)]).at(p, R), 'metal')
    for j in range(3):          # clamps on the rim
        a = (90 + j * 120) * DEG; T = np.array([[math.cos(a), 0, -math.sin(a)], [0, 1, 0], [math.sin(a), 0, math.cos(a)]]); pob.put(box(r - .012, -.066, -.024, r + .020, .004, .024, '', 'main').at((0, 0, 0), T).at(p, R), 'dark')
    pob.put(lathe([(.118, -.075), (.118, -.100), (0, -.100)], 26, [(.118, -.075), (.118, -.100)]).at(p, R), 'grey')
    b = p - n * .088; q = min(POST[2:], key=lambda a: np.hypot(XC + RP * math.cos(a * DEG) - b[0] - .25 * (-n[0]), RP * math.sin(a * DEG) * .6)); e = np.array([XC + RP * math.cos(q * DEG), b[1], RP * math.sin(q * DEG)])          # the nearest post behind it
    s = b + [0, 0, -.075]; pob.put(bar(b + [0, 0, .045], s + [0, 0, -.02], .055, .075, (0, 1, 0), 'main', (True, True)), 'grey').put(bar(s, e, .055, .075, (0, 1, 0)), 'grey'); pob.put(block(.13, .12, .13, .02, .006, k=1).at(e), 'dark')
# its closed housing


def shield(a0, a1, y0, y1, r, t, mat, n=8):
    """Curved cover on the housing."""
    a = np.linspace(a0, a1, n) * DEG; p = np.c_[np.cos(a), np.zeros(n), np.sin(a)]; V, N, F = [], [], []; up = np.array([0, 1., 0])
    for A, B, Q in ((p * (r + t) + up * y0, p * (r + t) + up * y1, p), (p * r + up * y1, p * (r + t) + up * y1, np.tile(up, (n, 1))), (p * r + up * y0, p * (r + t) + up * y0, np.tile(-up, (n, 1)))):
        o = sum(map(len, V)); V += [A, B]; N += [Q, Q]; i = np.arange(n - 1) + o; f = np.r_[np.c_[i, i + 1, i + 1 + n], np.c_[i, i + 1 + n, i + n]]; W = np.concatenate(V); c = np.cross(W[f[0][1]] - W[f[0][0]], W[f[0][2]] - W[f[0][0]]); F.append(f if c @ Q[0] > 0 else f[:, ::-1])
    for j, s in ((0, -1), (-1, 1)):
        o = sum(map(len, V)); q = np.array([p[j] * r + up * y0, p[j] * (r + t) + up * y0, p[j] * (r + t) + up * y1, p[j] * r + up * y1]); d = np.cross(p[j], up) * -s; d = d if d @ (p[j] - p[n // 2]) > 0 else -d; V.append(q); N.append(np.tile(d, (4, 1))); f = np.array([(o, o + 1, o + 2), (o, o + 2, o + 3)]); c = np.cross(q[1] - q[0], q[2] - q[0]); F.append(f if c @ d > 0 else f[:, ::-1])
    e = np.r_[p * (r + t) + up * y0, (p * (r + t) + up * y1)[::-1]]; pobcan.put(Shape(np.concatenate(V), np.concatenate(N), np.concatenate(F), loop(e)).at((XC, 0, 0)), mat)


pobcan.put(skin([(.90, 1.38), (.90, 1.60), (.90, 2.0), (.90, 2.4), (.90, 2.78), (.925, 2.785), (.925, 2.835), (.90, 2.84), (.90, 3.2), (.90, 3.6), (.90, 4.0), (.90, 4.20)], 64, None, [(.925, 2.785), (.925, 2.835), (.90, 1.38), (.90, 4.20)]).at((XC, 0, 0)), 'white')
for k in range(6):
    a = k * 60; shield(a + 6, a + 54, 2.95, 4.08, .90, .028, 'light'); shield(a + 6, a + 54, 1.50, 2.66, .90, .028, 'light')
    for y in (3.05, 3.98, 1.60, 2.56):
        for d in (9, 51): c = np.array([math.cos((a + d) * DEG), 0, math.sin((a + d) * DEG)]); pobcan.put(lathe([(.013, 0), (.013, .010), (0, .010)], 6).at(c * .928 + [XC, y, 0], aim(c)), 'metal')
    c = np.array([math.cos((a + 30) * DEG), 0, math.sin((a + 30) * DEG)]); y = 3.55 if k % 2 else 2.10
    pobcan.put(lathe([(.10, 0), (.10, .045), (.125, .05), (.125, .08), (.070, .08), (.070, .06), (0, .06)], 22, [(.125, .05), (.125, .08)]).at(c * .915 + [XC, y, 0], aim(c)), 'metal')
pobcan.put(slab(round_(0, 0, .80, 48), [rect(-.42, -.24, .42, .24)], 4.22, 4.26, False).at((XC, 0, 0)), 'grey')
for s in (-1, 1): pobcan.put(rod(.10, 4.26, 4.40, 20).at((XC + s * .3, 0, -.50)), 'metal').put(box(XC + s * .3 - .16, 4.26, .36, XC + s * .3 + .16, 4.36, .60, 'y', 'main'), 'dark')

# ================================================================= wafer stage: stone, magnet floor, sensors above the second table
ws.put(box(-.70, .16, -1.50, 3.0, .86, 1.50, '', 'main'), 'light').put(box(-.66, .86, -1.46, 2.96, .92, 1.46, 'y', 'main'), 'grey')
for x in (-.40, 1.15, 2.70):
    for z in (-1.2, 1.2): ws.put(lathe([(0, 0), (.20, 0), (.20, .03), (.15, .04), (.15, .11), (.19, .12), (.19, .16), (0, .16)], 24, [(.20, .03), (.19, .12)]).at((x, 0, z)), 'dark')
for i in range(12):
    for j in range(10): x, z = -.63 + i * .2975, -1.43 + j * .286; ws.put(Shape([(x + a, .9212, z + b) for a, b in ((.006, .006), (.2915, .006), (.2915, .280), (.006, .280))], [(0, 1, 0)] * 4, [(0, 2, 1), (0, 3, 2)], None, loop([(x + a, .9214, z + b) for a, b in ((.006, .006), (.2915, .006), (.2915, .280), (.006, .280))])), 'metal' if (i + j) % 2 else 'light')
f = Face(ws, 'Z', (-.70, .16, 1.50))
for k in range(3): u = .08 + k * 1.20; f.panel(u, .08, u + 1.14, .62, 'white', .025).grip(u + .12, .25, .45, .025, .009, .04)
f.vent(1.62, .18, 2.20, .34, 4, .027).leds(2.75, .52, 3, .025).flange(3.05, .33, .11, .04, .025)
f = Face(ws, 'X', (3.0, .16, 1.50)); f.panel(.10, .08, 1.40, .62, 'white', .025).panel(1.60, .08, 2.90, .62, 'white', .025)
for x in (1.92, 2.68): ws.put(block(.09, .56, .09, .01, .004, k=1, y=.92).at((x, 0, -.50)), 'light').put(box(x - .08, .92, -.58, x + .08, .94, -.42, 'y', 'fine'), 'metal')
ws.put(box(1.84, 1.48, -.56, 2.76, 1.60, -.44, '', 'main'), 'light').put(box(2.24, 1.49, -.44, 2.36, 1.59, .02, 'z', 'main'), 'light')
ws.put(lathe([(0, 1.17), (.030, 1.17), (.045, 1.20), (.045, 1.38), (.060, 1.385), (.060, 1.49), (0, 1.49)], 22, [(.045, 1.38), (.060, 1.49)], [(.030, 1.17)]).at((2.30, 0, -.03)), 'metal')
for x in (2.08, 2.52): ws.put(box(x - .04, 1.36, -.52, x + .04, 1.48, -.40, 'Y', 'fine'), 'dark')
ws.put(tube(bend([(2.42, 1.54, -.50), (2.42, 1.70, -.50), (2.42, 1.70, -.95), (2.42, .92, -1.20)], .12, 4), .018, 8), 'dark')
# one wafer table; the page puts the wafer on it
chuck.put(box(-.215, .932, -.215, .215, .955, .215, 'Y', 'main'), 'dark').put(prism(corner(.46, .46, .02, 2), [(.955, -.004), (.959, 0), (1.036, 0), (1.040, -.004)], lines=[.957, 1.038], caps=(False, False)), 'light')
chuck.put(sheet(corner(.46, .46, .02, 2)(-.004), [round_(0, 0, .19, 48)], 1.040, 1, .06), 'light')
for s in (-1, 1):
    chuck.put(box(-.20, .972, s * .2300, .20, 1.022, s * .2345, 'z' if s > 0 else 'Z', 'fine') if s > 0 else box(-.20, .972, -.2345, .20, 1.022, -.2300, 'Z', 'fine'), 'mirror'); chuck.put(box(.2300, .972, -.20, .2345, 1.022, .20, 'x', 'fine') if s > 0 else box(-.2345, .972, -.20, -.2300, 1.022, .20, 'X', 'fine'), 'mirror')
    for z in (-1, 1): chuck.put(rod(.014, 1.040, 1.050, 14).at((s * .198, 0, z * .198)), 'metal'); chuck.put(disc(.007, 1.0503, 10).at((s * .198, 0, z * .198)), 'screen')
chuck.put(skin([(.19, 1.040), (.19, 1.092), (.184, 1.098), (.1512, 1.098), (.1512, 1.090)], 72, None, [(.19, 1.092), (.184, 1.098), (.1512, 1.098)], [(.170, 1.098)]), 'metal')

# ================================================================= wafer handler, mask handler
wh.put(box(2.95, .10, -1.25, 4.90, 2.20, 1.25, 'y', 'main'), 'white').put(box(3.0, 0, -1.2, 4.86, .10, 1.2, 'yY'), 'dark'); f = Face(wh, 'Z', (2.95, 0, 1.25))
f.panel(.06, .16, .95, 1.50, 'light', .03).panel(1.00, .16, 1.89, 1.50, 'light', .03).panel(.06, 1.56, 1.89, 2.14, 'white', .025).grip(.86, .75, 1.05, .03).grip(1.09, .75, 1.05, .03).vent(.20, .26, .75, .55, 6, .032).vent(1.20, .26, 1.75, .55, 6, .032).display(1.40, 1.85, .50, .32, .025).leds(.25, 1.95, 3, .025, .08).flat(.25, 1.65, .95, 1.85, 'gap', .027, True)
f = Face(wh, 'Y', (2.95, 2.20, 1.25)); f.panel(.25, .25, 1.05, 2.25, 'light', .06).panel(1.20, .60, 1.75, 1.90, 'light', .04); [f.vent(.38, .45 + k * .60, .92, .85 + k * .60, 5, .062) for k in range(3)]
f = Face(wh, 'X', (4.90, 0, 1.25)); f.panel(.08, .16, .62, 2.10, 'light', .025).panel(1.88, .16, 2.42, 2.10, 'light', .025).panel(.70, 1.66, 1.80, 2.10, 'white', .025)
rh.put(box(2.50, 3.0, -1.0, 3.80, 4.90, 1.0, '', 'main'), 'white'); f = Face(rh, 'Z', (2.50, 3.0, 1.0)); f.panel(.06, .06, 1.24, .90, 'light', .03).panel(.06, .97, 1.24, 1.84, 'white', .03).grip(1.10, .35, .60, .03).display(.40, 1.45, .40, .28, .03).leds(.75, 1.55, 2, .03).vent(.20, .16, .80, .40, 5, .032)
f = Face(rh, 'X', (3.80, 3.0, 1.0)); f.panel(.10, .06, 1.90, 1.84, 'light', .03).flange(1.0, 1.10, .28, .06, .03); f = Face(rh, 'Y', (2.50, 4.90, 1.0)); f.panel(.15, .20, 1.15, 1.80, 'light', .05).vent(.30, .40, 1.0, .90, 5, .052)
for x in (2.62, 3.68):
    for z in (-.88, .88): rh.put(box(x - .06, 2.80, z - .06, x + .06, 3.0, z + .06, 'yY', 'main'), 'grey')


# ================================================================= the closed machine: covers of the scanner and of the light source
def doors(f, u0, n, w, v0, v1, v2, v3, gap=.05, extra=True):
    """A row of doors with service covers above."""
    for k in range(n):
        a, b = u0 + k * w + gap / 2, u0 + (k + 1) * w - gap / 2; f.panel(a, v0, b, v1, 'white', .05); s = 1 if k % 2 else -1; h = b - .12 if s < 0 else a + .12; f.grip(h, (v0 + v1) / 2 - .22, (v0 + v1) / 2 + .22, .05, .014, .06); f.panel(a, v2, b, v3, 'light' if k % 2 else 'white', .035)
        if extra and k % 2 == 0: f.vent(a + .18, v0 + .15, b - .18, v0 + .62, 8, .052)
        if extra and k % 2: f.vent(a + .22, v2 + (v3 - v2) * .3, b - .22, v3 - (v3 - v2) * .3, 6, .037)
        if extra and k % 3 == 1: f.flat(a + .24, v1 - 1.05, b - .24, v1 - .30, 'dark', .052, True)          # window
        f.bolts([(x, y) for x in (a + .06, b - .06) for y in (v2 + .06, v3 - .06)], .014, .035)


shell.put(box(-3.0, .12, -1.90, 4.95, 5.15, 1.90, 'y', 'main'), 'white').put(box(-2.92, 0, -1.82, 4.87, .12, 1.82, 'yY'), 'dark'); f = Face(shell, 'Z', (-3.0, 0, 1.90)); doors(f, .06, 6, 1.305, .22, 3.36, 3.46, 5.05); f.display(5.85, 1.75, .46, .32, .05, .05).leds(5.68, 2.06, 4, .05, .1, .05)
f = Face(shell, 'X', (4.95, 0, 1.90)); f.panel(.08, .22, 1.18, 3.36, 'white', .05).panel(2.62, .22, 3.72, 3.36, 'white', .05).panel(1.26, 1.72, 2.54, 3.36, 'light', .04).panel(.08, 3.46, 3.72, 5.05, 'white', .035).flat(1.50, 2.35, 2.30, 3.10, 'dark', .042, True).grip(1.06, 1.6, 2.0, .05, .014, .06).grip(2.74, 1.6, 2.0, .05, .014, .06).vent(.6, 3.9, 1.7, 4.6, 7, .037).vent(2.1, 3.9, 3.2, 4.6, 7, .037)
f.put(rod(.03, 0, .12, 10, lines=False).at((0, 0, 0)), 'dark', .4, 5.15, -.2); [f.put(rod(.05, .12 + k * .09, .20 + k * .09, 14).at((0, 0, 0)), m, .4, 5.15, -.2) for k, m in enumerate(('led', 'hero', 'light'))]
shell.put(box(-.80, 5.15, -1.20, 2.80, 5.60, 1.20, 'y', 'main'), 'light'); f = Face(shell, 'Z', (-.80, 5.15, 1.20)); [f.vent(.15 + k * .88, .08, .81 + k * .88, .37, 5) for k in range(4)]; f = Face(shell, 'X', (2.80, 5.15, 1.20)); f.vent(.25, .08, 1.05, .37, 5).vent(1.35, .08, 2.15, .37, 5)
f = Face(shell, 'Y', (-3.0, 5.15, 1.90))
for u in (.45, 6.25): f.panel(u, .40, u + 1.30, 3.40, 'light', .05); [f.put(lathe([(.42, 0), (.42, .06), (.37, .06), (.37, .02)], 28, [(.42, .06)], [(.37, .06)]).at((0, 0, 0), FRONT), 'metal', u + .65, v, .05).put(disc(.37, .021, 28).at((0, 0, 0), FRONT), 'gap', u + .65, v, .05) for v in (1.15, 2.60)]; [f.put(box(-.37, -.012, .035, .37, .012, .055, 'z').at((0, 0, 0), np.array([[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1]])), 'metal', u + .65, v, .05) for v in (1.15, 2.60) for a in (0, math.pi / 2)]
for v in (.75, 1.90, 3.05): f.panel(2.45, v - .40, 5.55, v + .35, 'white', .04, w=.45)
for k, z in enumerate((-1.45, -1.60, -1.75)): shell.put(tube(bend([(-3.0, 5.24, z), (4.60, 5.24, z), (4.60, 5.24, z - .5)], .15, 3), .05, 10), 'metal' if k != 1 else 'dark')
shellsrc.put(box(-5.75, .12, -1.55, -2.95, 3.60, 1.55, 'y', 'main'), 'white').put(box(-5.67, 0, -1.47, -2.95, .12, 1.47, 'yY'), 'dark'); f = Face(shellsrc, 'Z', (-5.75, 0, 1.55)); doors(f, .06, 3, .895, .22, 2.62, 2.72, 3.50); f.leds(1.20, 2.35, 3, .05, .1, .05)
f = Face(shellsrc, 'x', (-5.75, 0, -1.55)); f.panel(.08, .22, 1.50, 2.62, 'white', .05).panel(1.60, .22, 3.02, 2.62, 'white', .05).panel(.08, 2.72, 3.02, 3.50, 'light', .035).vent(.30, .40, 1.28, 1.0, 8, .052).vent(1.82, .40, 2.80, 1.0, 8, .052).grip(1.38, 1.2, 1.64, .05, .014, .06).grip(1.72, 1.2, 1.64, .05, .014, .06)
f = Face(shellsrc, 'Y', (-5.75, 3.60, 1.55)); f.panel(.25, .30, 1.35, 1.40, 'light', .22).vent(.40, .45, 1.20, 1.25, 7, .222).panel(.25, 1.70, 1.35, 2.80, 'light', .12)
for z in (.75, .35): shellsrc.put(tube(bend([(-3.85, 3.60, z), (-3.85, 4.10, z), (-2.95, 4.10, z)], .28, 5), .10, 14), 'metal').put(rod(.15, 3.60, 3.65, 18).at((-3.85, 0, z)), 'metal')

# ================================================================= the laser in the basement and its duct
FL = -8.6; LB = CA - .9 * FAX; y0 = FL + .15; laser.put(box(-12.5, y0, -.90, -2.5, y0 + .22, .90, 'y', 'main'), 'grey')
for k in range(5):
    x = -12.35 + k * 1.95; laser.put(box(x, y0 + .22, -.80, x + 1.80, y0 + 1.60, .80, 'y', 'main'), 'white'); f = Face(laser, 'Z', (x, y0 + .22, .80)); f.panel(.06, .06, .86, 1.10, 'light', .03).panel(.94, .06, 1.74, 1.10, 'light', .03).vent(.16, .16, .76, .55, 6, .032).grip(.94 + .10, .50, .78, .03).leds(1.30, 1.24, 3, 0, .1, .05)
    f = Face(laser, 'Y', (x, y0 + 1.60, .80)); f.panel(.15, .20, 1.65, 1.40, 'light', .38); laser.put(tube([(x + 1.65, y0 + 1.80, 0), (x + 2.10, y0 + 1.80, 0)], .09, 14), 'metal') if k < 4 else None
yt = LB[1]; laser.put(box(-6.20, y0 + 1.60, -.20, -5.80, yt + .20, .20, 'y', 'main'), 'grey')
for y in np.arange(FL + 2.6, yt - .6, 1.5): laser.put(box(-6.26, y, -.26, -5.74, y + .06, .26, '', 'main'), 'metal'); [laser.put(lathe([(.014, y + .06), (.014, y + .075), (0, y + .075)], 6).at((-6 + a, 0, b)), 'metal') for a in (-.23, 0, .23) for b in (-.23, .23)]
laser.put(box(-5.80, yt - .20, -.20, LB[0] - .06, yt + .20, .20, 'x', 'main'), 'grey').put(box(-5.80, yt - .26, -.26, -5.74, yt + .26, .26, 'x', 'main'), 'metal').put(box(LB[0] - .24, yt - .25, -.25, LB[0] + .02, yt + .25, .25, '', 'main'), 'light')
f = Face(laser, 'Z', (LB[0] - .24, yt - .25, .25)); f.flange(.13, .25, .09, .03)

# ================================================================= load port: the pod stands on it at x = z = 0, the tool is at +z
port.put(box(-.50, .08, -.30, .50, .97, 1.0, 'yZ', 'main'), 'light').put(box(-.46, 0, -.26, .46, .08, 1.0, 'yYZ'), 'dark').put(block(.62, .03, .50, .03, .006, k=2, y=.97), 'grey')
f = Face(port, 'z', (.50, 0, -.30)); f.panel(.06, .14, .94, .72, 'white', .02).vent(.20, .22, .80, .42, 4, .022).leds(.34, .85, 4, 0, .11, .055).put(rod(.022, 0, .015, 12).at((0, 0, 0), FRONT), 'hero', .20, .85, 0)
for x, z in ((-.12, .09), (.12, .09), (0, -.11)): port.put(lathe([(.016, 1.0), (.016, 1.010), (.006, 1.019), (0, 1.019)], 10).at((x, 0, z)), 'metal')
port.put(slab(rect(-.47, -1.62, .47, -.97), [oval(-.215, -1.365, .215, -1.005, .03)], .26, .30).at((0, 0, 0), FRONT), 'white')          # wall with the opening the wafers go through
port.put(prism(corner(.44, .37, .03, 3), [(0, 0), (.02, 0)], caps=(True, True)).at((0, 1.185, .285), FRONT), 'gap')

# ================================================================= wafer start: a store for pods, and the stand that holds the crystal
start.put(box(-2.20, .10, 1.0, 2.20, 3.20, 3.50, 'y', 'main'), 'white').put(box(-2.12, 0, 1.08, 2.12, .10, 3.42, 'yY'), 'dark'); f = Face(start, 'z', (2.20, 0, 1.0))
f.panel(.06, .16, .84, 1.62, 'white', .03).panel(.88, .16, 1.64, 1.62, 'white', .03).panel(2.76, .16, 3.52, 1.62, 'white', .03).panel(3.56, .16, 4.34, 1.62, 'white', .03).grip(.74, .80, 1.10, .03).grip(.98, .80, 1.10, .03).grip(3.42, .80, 1.10, .03).grip(3.66, .80, 1.10, .03).vent(.18, .26, .62, .55, 6, .032).vent(3.78, .26, 4.22, .55, 6, .032)
f.panel(.06, 1.69, 4.34, 3.12, 'light', .03).display(3.10, 1.30, .42, .30, .03).leds(2.95, 1.05, 3, .03, .08)
for r in range(2):
    for k in range(6):
        u, v = .44 + k * .704, 2.03 + r * .68; f.flat(u - .30, v - .27, u + .30, v + .27, 'gap', .032, True)
        if (k + 2 * r) % 5 != 3: f.panel(u - .19, v - .23, u + .19, v + .09, 'pod', .05, .03, .034, 'fine').put(box(-.08, 0, 0, .08, .03, .04, 'z'), 'dark', u, v + .09, .034)
f = Face(start, 'Z', (-2.20, 0, 3.50)); [f.panel(.08 + k * 1.44, .20, 1.44 + k * 1.44, 3.10, 'light' if k == 1 else 'white', .03) for k in range(3)]; f.vent(.35, .45, 1.17, .95, 6, .032).vent(3.23, .45, 4.05, .95, 6, .032); f = Face(start, 'x', (-2.20, 0, 1.0)); f.panel(.08, .20, 2.42, 3.10, 'light', .03)
start.put(box(-1.34, 0, -2.10, -.62, .05, -1.50, 'y', 'main'), 'grey').put(block(.16, 2.52, .16, .015, .005, k=1, y=.05).at((-.98, 0, -1.8)), 'light')
for x, z in ((-1.24, -2.0), (-.72, -2.0), (-1.24, -1.6), (-.72, -1.6)): start.put(bolt(.022, .03).at((x, .05, z)), 'metal')
turn = aim((1, 0, 0), UP); start.put(lathe([(0, -.10), (.095, -.10), (.095, -.02), (.075, 0), (.075, .11), (.050, .12), (.050, .17), (.030, .19), (0, .19)], 24, [(.095, -.10), (.095, -.02), (.075, .11)]).at((-.88, 2.40, -1.8), turn), 'metal'); start.put(block(.22, .22, .22, .02, .006, k=1).at((-.98, 2.40, -1.8)), 'grey')
for k in range(3): a = k * 120 * DEG; start.put(box(.012, .13, -.014, .048, .235, .014, '', 'fine').at((0, 0, 0), np.array([[math.cos(a), 0, -math.sin(a)], [0, 1, 0], [math.sin(a), 0, math.cos(a)]])).at((-.88, 2.40, -1.8), turn), 'dark')
start.put(box(-1.08, 1.10, -1.90, -.88, 1.45, -1.88, '', 'main'), 'light'); Face(start, 'z', (-.88, 1.10, -1.90)).display(.10, .23, .15, .11, 0, .012).leds(.06, .10, 3, 0, .04, .02)
# the crystal, along x: the body is stretched by the page, the shoulder keeps its shape
r = .15; ingot.put(lathe([(0, -.5), (r, -.5), (r, -.25), (r, 0), (r, .25), (r, .5), (0, .5)], 48, [(r, .5)], [(r * .93, .5005)]).at((0, 0, 0), aim((1, 0, 0), UP)), 'silicon')
e = [np.array([(-.5, r * 1.004 * math.sin(a), r * 1.004 * math.cos(a)), (.5, r * 1.004 * math.sin(a), r * 1.004 * math.cos(a))]) for a in np.arange(4) * math.pi / 2 + .6]; ingot.fine[-1] = np.r_[ingot.fine[-1], np.array(e)]
seed.put(lathe([(r, 0), (r * .985, .020), (r * .90, .060), (r * .66, .115), (r * .36, .165), (r * .16, .195), (.014, .220), (.0125, .26), (.0125, .34), (0, .34)], 40, [(r, 0)], [(r * .66, .115)]).at((0, 0, 0), aim((-1, 0, 0), UP)), 'silicon')

# ================================================================= pods, .42 x .34 x .36: the open one with its slots and door, the simple one, the carrier
W, H = .400, .310; body = corner(W, H, .035, 3); inner = lambda d: body(d - .008); SH = lambda s: s.at((0, 0, 0), SIDE['y'])          # local height -> +z
hpod.put(SH(prism(body, [(-.160, 0), (.06, 0), (.165, -.012), (.180, -.035)], lines=[.165], fine=[-.02, .06], caps=(False, True))), 'hero')
s = SH(prism(inner, [(-.180, 0), (.168, 0)], caps=(False, True))); hpod.put(Shape(s.V, -s.N, s.F[:, ::-1]), 'hero')
s = slab(corner(.424, .334, .04, 3)(0), [inner(0)], .158, .180); hpod.put(Shape(s.V * [1, -1, 1], s.N * [1, -1, 1], s.F[:, ::-1], s.L * [1, -1, 1]).at((0, 0, 0), SIDE['y']), 'hero')
for s in (-1, 1):
    for k in range(25): y = -.1235 + k * .0105; x0, x1 = sorted((s * .1915, s * .162)); hpod.put(box(x0, y - .0012, -.15, x1, y + .0012, .10, 'X' if s > 0 else 'x', None), 'dark')          # slots
    hpod.put(box(*sorted((s * .200, s * .216))[:1], -.035, -.075, sorted((s * .200, s * .216))[1], .035, .075, '', 'fine'), 'dark'); hpod.put(tube(bend([(s * .205, -.02, -.06), (s * .243, -.02, -.06), (s * .243, -.02, .06), (s * .205, -.02, .06)], .02, 3), .009, 8), 'dark')
hpod.put(box(-.16, -.170, -.14, .16, -.155, .14, 'Y', 'fine'), 'dark').put(rod(.045, .155, .180, 20, lines=False), 'dark').put(prism(corner(.17, .17, .02, 2), [(.180, -.004), (.184, 0), (.194, 0), (.198, -.004)], lines=[.184, .194]), 'dark')
hdoor.put(SH(prism(corner(.372, .284, .03, 3), [(-.010, -.003), (-.007, 0), (.010, 0)], lines=[-.008])), 'hero')
for s in (-1, 1):
    f = Face(hdoor, 'z', (0, 0, -.010)); f.panel(s * .095 - .055, -.105, s * .095 + .055, .105, 'hero', .005, .015, 0, 'fine'); f.put(lathe([(.026, 0), (.026, .004), (.020, .004), (.020, .001), (0, .001)], 18, [], [(.026, .004)]).at((0, 0, 0), FRONT), 'dark', s * .095, 0, .005)
pod.put(SH(prism(corner(.40, .31, .035, 2), [(-.16, 0), (.165, 0), (.18, -.02)], lines=[.165], caps=(False, True))), 'pod').put(SH(prism(corner(.424, .334, .04, 2), [(-.18, -.002), (-.158, 0)], lines=[-.18, -.158], caps=(True, True))), 'pod').put(box(-.085, .180, -.085, .085, .198, .085, '', 'main'), 'dark').put(box(-.04, .155, -.04, .04, .18, .04, 'yY'), 'dark'); f = Face(pod, 'z', (0, 0, -.18)); f.flat(-.15, -.105, -.04, .105, 'dark', .001).flat(.04, -.105, .15, .105, 'dark', .001)
car.put(SH(prism(corner(.70, .30, .05, 2), [(-.26, -.015), (-.245, 0), (.245, 0), (.26, -.015)], lines=[-.245, .245])).at((0, .04, 0)), 'white')
for z in (-1, 1): f = Face(car, 'Z' if z > 0 else 'z', (0, .04, z * .26)); f.panel(-.29, -.10, .04, .10, 'light', .015, .02, 0, 'fine').leds(.12, .06, 2, 0, .07, .04).vent(.10, -.10, .28, .01, 3)
for x in (-1, 1): car.put(box(*sorted((x * .35, x * .375))[:1], -.06, -.20, sorted((x * .35, x * .375))[1], .10, .20, '', 'main'), 'dark')
for x in (-.22, .22): car.put(box(x - .05, .19, -.05, x + .05, .33, .05, 'yY', 'fine'), 'grey').put(box(x - .09, .30, -.19, x + .09, .37, .19, '', 'main'), 'dark')
car.put(box(-.16, -.20, -.14, .16, -.11, .14, 'Y', 'main'), 'dark')

# ================================================================= a tool of the cleanroom, drawn at 4.4 x 3.1 x 3.1 and stored at size 1 with its front at +z
tool.put(box(-2.2, .13, -1.55, 2.2, 3.1, 1.48, 'y', 'main'), 'white').put(box(-2.12, 0, -1.48, 2.12, .13, 1.42, 'yYz'), 'dark'); f = Face(tool, 'Z', (-2.2, 0, 1.48)); D = lambda u0, v0, u1, v1, m, t=.05: f.put(box(u0, v0, 0, u1, v1, t, 'z', ['m', 'Z']), m)
D(.06, .20, 1.42, 1.62, 'white'); D(1.50, .20, 2.90, 1.62, 'light'); D(2.98, .20, 4.34, 1.62, 'white'); D(.06, 1.72, 2.30, 3.02, 'light'); D(2.38, 1.72, 4.34, 3.02, 'white', .07); f.vent(.25, .32, 1.22, .72, 4, .053).vent(3.17, .32, 4.15, .72, 4, .053).flat(1.72, .95, 2.68, 1.45, 'gap', .053)
f.display(3.45, 2.42, 1.20, .72, .07, .04).leds(.30, 2.78, 3, .05, .26, .16).flat(.30, 1.95, 2.06, 2.50, 'dark', .053); [f.put(box(-.025, -.16, 0, .025, .16, .05, 'z'), 'dark', u, 1.25, .05) for u in (1.30, 2.78, 3.12)]
f = Face(tool, 'Y', (-2.2, 3.1, 1.55)); f.put(box(.3, .3, 0, 1.9, 1.7, .28, 'z', ['m', 'Z']), 'light').put(box(2.4, .6, 0, 4.0, 2.7, .16, 'z', ['m', 'Z']), 'light').vent(2.6, .8, 3.8, 1.5, 4, .163); tool.put(tube([(-.9, 3.1, -.95), (-.9, 3.75, -.95)], .16, 10), 'metal'); tool.put(disc(.16, 3.75, 10).at((-.9, 0, -.95)), 'gap')
k = np.array([4.4, 3.1, 3.1]); tool.parts = [(V / k, (lambda n: n / np.linalg.norm(n, axis=1)[:, None])(N * k), F, K) for V, N, F, K in tool.parts]; tool.lines = [l / k for l in tool.lines]; tool.fine = [l / k for l in tool.fine]

# ================================================================= the GPU package and the wafer on its frame
SB, IP = .0040, .0055; HBM = [(sx * .0330, -.0225 + k * .015) for sx in (-1, 1) for k in range(4)]; P = gpu_package(SB, IP, HBM, [(-.0135, 0), (.0135, 0)])
for s, m in P['frame'] + P['small']: sub.put(s, m)
ring_i = corner(.0905, .0905, .003, 3); a, b = rect(-.0412, -.0312, .0412, .0312), rect(-.04, -.03, .04, .03)
for s in (sheet(ring_i(0), [ring_i(-.0014)], SB, 1), sheet(ring_i(-.0014), [a], SB, 1), sheet(a, [b], SB, 1)): sub.put(s, 'substrate')
sub.put(sheet(rect(-.04, -.03, .04, .03), [], SB, 1), 'gap')
for s, m in P['layer'] + [P['deck']]: ip.put(s, m)
for s, m in P['stack']: hbm.put(s.at((0, -IP, 0)), m)
out = np.array([(math.cos(a) * .230, math.sin(a) * .230) for a in np.linspace(0, TAU, 72, endpoint=False)]); out = np.clip(out, -.2150, .2150)          # four flats on the frame
wring.put(slab(out, [round_(0, 0, .190, 72)], 0, .0016, False), 'metal').put(sheet(round_(0, 0, .1905, 72), [round_(0, 0, .1870, 72)], .0006, 1), 'white').put(sheet(round_(0, 0, .1870, 72), [round_(0, 0, .1505, 72)], .0006, 1), 'white')
for a in (45, 135, 225, 315): wring.put(disc(.004, .0017, 12).at((.2120 * math.cos(a * DEG), 0, .2120 * math.sin(a * DEG))), 'gap')

# ================================================================= shading and files
o = Out(WORK, 'chips', list(G.values()), quick=QUICK); floor = Group('floor').put(box(-20, -.02, -8, 20, 0, 8), 'white'); o.obj(floor); base = Group('basement').put(box(-20, FL + .13, -8, 20, FL + .15, 8), 'white'); o.obj(base)
if BAKE:
    o.gpu()
    for n, seen, d in (('src', (), .14), ('posts', (src,), .14), ('vessel', (), .20), ('ill', (), .11), ('illbox', (), .30), ('ret', (), .15), ('mask', (), .06), ('pob', (), .12), ('pobcan', (), .25), ('ws', (floor,), .25), ('chuck', (), .05), ('wh', (floor,), .35), ('rh', (), .30), ('shell', (floor,), .45), ('shellsrc', (floor,), .45), ('laser', (base,), .40), ('port', (floor,), .20),
                       ('start', (floor,), .35), ('ingot', (), .10), ('seed', (), .10), ('hpod', (), .08), ('hdoor', (), .03), ('pod', (), .06), ('car', (), .12), ('tool', (), .08), ('sub', (), .005), ('ip', (), .005), ('hbm', (), .002), ('ring', (), .01)): o.bake(G[n], seen, d)
o.write(dict(hbm=HBM))
