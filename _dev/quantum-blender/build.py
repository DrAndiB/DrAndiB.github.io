"""Models the refrigerator, its frame and the chip package, bakes the soft shading, writes kit-raw.glb.

  blender --background --factory-startup --python build.py -- <work folder> [--quick] [--nobake]

Sizes and places follow demos/quantum-computer-blender/quantum.js (plate heights PY, cable circle LR, chip height CY).
"""
import bpy, json, os, struct, sys, time, zlib
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kitlib import *

arg = sys.argv[sys.argv.index('--') + 1:]; WORK = arg[0]; QUICK, BAKE = '--quick' in arg, '--nobake' not in arg
PY, PR, PT = [2.62, 2.30, 1.98, 1.68, 1.44, 1.20], [.37, .29, .27, .24, .22, .20], [.04, .025, .025, .025, .025, .025]
top, bot = (lambda i: PY[i] + PT[i] / 2), (lambda i: PY[i] - PT[i] / 2)
LR, JOG, FLOOR, FR, CY = .13, .020, .06, .8, 1.0056
arc = lambda n, a0, a1, k: [(a0 + (a1 - a0) * i / (n - 1), k) for i in range(n)]
LINES = arc(12, 65, 175, 'd') + arc(6, 5, 55, 'r') + arc(8, 245, 345, 'd')
PTA, PTR = 215, .215; PTC = polar(PTR, PTA, 0)          # pulse tube cooler
RODS, rodr = (30, 150, 270), (lambda i: PR[i + 1] - .03)
FLIP = np.diag([1., -1., -1.])

fridge, plates, frame, pkg, board, shield, lid = (Group(n) for n in ('fridge', 'plates', 'frame', 'pkg', 'board', 'shield', 'lid')); cans = [Group(f'can{i}') for i in range(3)]
UV = []

# ================================================================= plates
xz = lambda r, a: tuple(polar(r, a, 0)[[0, 2]])
RIMN = (0, 36, 36, 30, 30, 24)


def ports(i): return [xz(r, a) for r, a, n in ((.180, 354, 4), (.196, 108, 3)) if 1 <= i <= n and PR[i] > r + .034]


def plate_holes(i):
    """Threaded holes in rings, wherever nothing else sits on the plate."""
    if i == 0: return []
    taken = [(*xz(LR, a), .011) for a, _ in LINES] + [(*xz(rodr(g), a), .016) for g in (i - 1, i) if g < 5 for a in RODS] + [(0, 0, .072)]
    if i < 3: taken.append((PTC[0], PTC[2], .066 if i == 1 else .056))
    taken += [(x, z, .032) for x, z in ports(i)] + ([(*xz(.078, a), .012) for a in (200, 228)] if i < 4 else []); out = []; k = 0; r = .092
    while r < PR[i] - .024:
        n = round(TAU * r / .032)
        for j in range(n):
            x, z = xz(r, (j + .5 * (k % 2)) * 360 / n)
            if all(math.hypot(x - a, z - b) > c + .005 for a, b, c in taken): out.append((x, z, .0033))
        r += .026; k += 1
    n = RIMN[i]; return out + [(*xz(PR[i] - .011, (j + .5) * 360 / n), .0025) for j in range(n) if j % 3]


RIM = 96
for i in range(6):
    R, y0, y1, c = PR[i], bot(i), top(i), .0022 if i else .004; rim = np.arange(RIM) * TAU / RIM; out = np.c_[(R - c) * np.cos(rim), (R - c) * np.sin(rim)]; H = plate_holes(i); cut = [round_(*h) for h in H]
    for up, y in ((1, y1), (-1, y0)):
        s = sheet(out, cut, y, up); plates.put(s, 'gold', i); t = i * 2 + (up < 0)
        UV.append(np.c_[(t % 4 + .5 + s.V[:, 0] / (2 * R) * .96) / 4, (t // 4 + .5 + s.V[:, 2] / (2 * R) * .96) / 3])
    fridge.put(lathe([(R - c, y1), (R, y1 - c), (R, y0 + c), (R - c, y0)], RIM, [(R, y0), (R, y1)], deg=50), 'gold', i)
    for h in H: fridge.put(bore(*h, y0, y1), 'gold', i)
    if i:
        B = bolt(.0062, .005)
        for j in range(0, RIMN[i], 3): fridge.put(B.at(polar(R - .011, (j + .5) * 360 / RIMN[i], y1)), 'metal', i)
    else:
        B = bolt(.0095, .008)
        for j in range(24):
            p = polar(R - .018, (j + .5) * 15, y1)
            if abs(p[2]) < .318: fridge.put(B.at(p), 'metal', 0)
    b = bolt(.0032, .003)
    for x, z in ports(i):
        fridge.put(rod(.027, 0, .005, 28).at((x, y1, z)) + rod(.010, .005, .010, 16).at((x, y1, z)), 'gold', i)
        for a in range(45, 360, 90): fridge.put(b.at((x, y1 + .005, z) + polar(.021, a, 0)), 'metal', i)

# ================================================================= cables: connectors, attenuators, amplifiers, isolators
quiet = dict(lines=False)
hexs = hexnut(.0072, 0, .004) + pipe(.0044, .004, .0085, 10)
feed = hexs + hexnut(.0060, .0085, .0145)
down = (hexnut(.0072, 0, .004) + pipe(.0044, .004, .006, 10) + hexnut(.0060, .006, .011)).at(R=FLIP)
att = lathe([(0, .008), (.0058, .008), (.0066, .0088), (.0066, .0150), (.0056, .0154), (.0056, .0170), (.0066, .0174), (.0066, .0236), (.0056, .0240), (.0056, .0256), (.0066, .0260), (.0066, .0322), (.0058, .0330), (0, .0330)], 12, [(.0066, .0082), (.0066, .0328)])
att_ends = hexnut(.0072, 0, .004) + pipe(.0044, .004, .008, 10) + pipe(.0044, .033, .037, 10) + hexnut(.0060, .037, .043)
amp = block(.034, .040, .0185, .002, .0012, y=.010)
for k in range(5): amp += block(.030, .0022, .0215, .0008, .0004, k=1, y=.0165 + k * .0062, **quiet)
amp_ends = hexs + block(.040, .003, .012, .0015, .0004, y=0, **quiet) + pipe(.0044, .050, .054, 10) + hexnut(.0060, .054, .060) + socket(.0022, .002).at((.0172, .003, 0)) + socket(.0022, .002).at((-.0172, .003, 0))
iso = block(.026, .026, .019, .002, .001, y=.009) + rod(.0080, -.0145, .0145, 20).at((0, .022, 0), aim((1, 0, 0)))
iso_ends = hexs + pipe(.0044, .035, .038, 10) + hexnut(.0060, .038, .044)
TOP = lambda i, k: .043 if k == 'd' else {2: .060, 5: .044}.get(i, .0145)

for a, k in LINES:
    R = spin(a); coax = 'coaxD' if k == 'd' else 'coaxR'; fridge.put(feed.at(polar(LR, a, top(0)), R), 'metal', 0)
    for i in range(6):
        fridge.put(down.at(polar(LR, a, bot(i)), R), 'metal', i)
        if i == 0: continue
        at = lambda s: s.at(polar(LR, a, top(i)), R)
        if k == 'd': fridge.put(at(att), 'dark').put(at(att_ends), 'metal', i)
        elif i == 2: fridge.put(at(amp), 'grey').put(at(amp_ends), 'metal', i)
        elif i == 5: fridge.put(at(iso), 'grey').put(at(iso_ends), 'metal', i)
        else: fridge.put(at(feed), 'metal', i)
    for g in range(5):
        ya, yb = bot(g) - .010, top(g + 1) + TOP(g + 1, k) - .001; q = [(LR, ya), (LR, ya - .026), (LR + JOG, ya - .058), (LR + JOG, yb + .058), (LR, yb + .026), (LR, yb)]
        fridge.put(tube(bend([polar(r, a, y) for r, y in q], .028, 3), .0035, 8, near=.004), coax, g + .5)
# the crown: all cables gather above the top plate and climb into the tray
CX, CZ, crown = .05, .02, []
for a, k in LINES:
    p, q = polar(LR, a, top(0) + .0135), polar(.046, a, 3.02) + [CX, 0, CZ]; P = np.r_[bezier(p, p + [0, .16, 0], q - [0, .17, 0], q, 11), [q + [0, .13, 0], q + [0, .262, 0]]]
    crown.append(P); fridge.put(tube(P, .0035, 7, near=.004), 'coaxD' if k == 'd' else 'coaxR', 0)
for y in (3.05, 3.17): fridge.put(lathe([(.0425, y), (.0565, y), (.058, y + .0015), (.058, y + .0165), (.0565, y + .018), (.0425, y + .018), (.0425, y)], 32, [(.058, y), (.058, y + .018)]).at((CX, 0, CZ)), 'dark')

# ================================================================= posts between the plates
for i in range(5):
    y0, y1, r = top(i + 1), bot(i), rodr(i)
    post = pipe(.0070, y0, y1, 12, step=.05) + hexnut(.0125, y0, y0 + .010) + hexnut(.0105, 0, .010).at((0, y1, 0), FLIP) + rod(.0092, y0 + .010, y0 + .024, 12, fine=True) + rod(.0092, y1 - .024, y1 - .010, 12, fine=True)
    for a in RODS: fridge.put(post.at(polar(r, a, 0), spin(a)), 'metal', i + .5)

# ================================================================= pulse tube cooler
at_pt = lambda s, d=(0, 0, 0): s.at(PTC + np.asarray(d, float)); T0 = top(0)
fridge.put(at_pt(rod(.086, T0, T0 + .014, 48, .002)) + at_pt(lathe([(0, T0 + .014), (.068, T0 + .014), (.068, T0 + .020), (.060, T0 + .030), (.060, T0 + .15), (.066, T0 + .156), (.066, T0 + .176), (.063, T0 + .179), (0, T0 + .179)], 40, [(.060, T0 + .03), (.066, T0 + .176)], [(.060, T0 + .15)])), 'light')
for a in range(0, 360, 45): fridge.put(at_pt(bolt(.0065, .006), polar(.077, a + 20, T0 + .014)), 'metal')
fridge.put(at_pt(block(.150, .105, .120, .010, .003, y=T0 + .179, k=3)) + at_pt(rod(.034, T0 + .284, T0 + .345, 28, .004)), 'grey')
fit = lathe([(0, 0), (.0135, 0), (.0135, .008), (.017, .010), (.017, .026), (.0135, .028), (.0135, .034), (.024, .036), (.024, .046), (.0225, .0475), (0, .0475)], 20, [(.024, .046)], [(.017, .026)])
HE = [PTC + [.075, T0 + .235, dz] for dz in (-.032, .032)]          # where the helium hoses arrive
for e in HE: fridge.put(fit.at(e, aim((1, 0, 0))), 'metal')
for g, (r1, r2, d, rf, hf) in enumerate(((.027, .019, .032, .058, .016), (.017, .012, .022, .048, .014))):
    y0, y1 = top(g + 1), bot(g); A = polar(1, PTA + 90, 0)
    for r, sg in ((r1, 1), (r2, -1)):
        o = A * d * sg; fridge.put(at_pt(pipe(r, y0 + hf, y1, 24, step=.04), o) + at_pt(rod(r + .004, y0 + hf, y0 + hf + .012, 24), o) + at_pt(rod(r + .004, y1 - .010, y1, 24), o), 'metal', g + .5)
    fridge.put(at_pt(rod(rf, y0, y0 + hf, 40, .0015)), 'copper', g + 1)
    for a in range(0, 360, 60): fridge.put(at_pt(bolt(.0042, .004), polar(rf - .008, a, y0 + hf)), 'metal', g + 1)

# ================================================================= pumping line and dilution unit down the middle
for g in range(3):
    y0, y1 = top(g + 1), bot(g); m = (y0 + y1) / 2; w = []
    for k in range(9): y = m - .052 + k * .013; w += [(.0265, y - .0045), (.0330, y - .0020), (.0330, y + .0020), (.0265, y + .0045)]
    lower = [(0, y0), (.038, y0), (.040, y0 + .0015), (.040, y0 + .0085), (.038, y0 + .010)]; upper = [(.038, y1 - .010), (.040, y1 - .0085), (.040, y1 - .0015), (.038, y1), (0, y1)]
    prof = lower + dense([(.026, y0 + .010), (.026, m - .062)], .02) + w + dense([(.026, m + .062), (.026, y1 - .010)], .02) + upper
    fridge.put(lathe(prof, 28, [(.040, y0 + .010), (.040, y1 - .010)], [(.0330, m - .052 + k * .013) for k in range(0, 9, 2)], deg=50), 'metal', g + .5)
    for a in (200, 228):
        q = [polar(.078, a, y1), polar(.078, a, m + .055), polar(.062, a, m + .030), polar(.062, a, m - .030), polar(.078, a, m - .055), polar(.078, a, y0)]
        fridge.put(tube(bend(q, .02, 3), .0030, 8, near=.004), 'metal', g + .5); fridge.put(rod(.0095, y0, y0 + .022, 14).at(polar(.078, a, 0)) + pipe(.0075, y1 - .010, y1, 14).at(polar(.078, a, 0)), 'copper', g + 1)
# still, coil, stepped exchangers, mixing chamber
pot = lambda r, y1, h: lathe([(0, y1), (r + .008, y1), (r + .009, y1 - .001), (r + .009, y1 - .007), (r + .008, y1 - .008), (r, y1 - .008), (r, y1 - h + .008), (r - .002, y1 - h + .003), (r - .008, y1 - h), (0, y1 - h)], 48, [(r + .009, y1), (r + .009, y1 - .008), (r - .002, y1 - h)], step=.02)
under_bolt = bolt(.0036, .0035).at(R=FLIP)
fridge.put(pot(.052, bot(3), .072), 'copper', 3)
for a in range(0, 360, 30): fridge.put(under_bolt.at(polar(.0565, a, bot(3) - .008)), 'metal', 3)
y0, y1 = top(4), bot(3) - .072
fridge.put(tube(helix(.040, y1 - .012, y0 + .016, 8, 18), .0052, 8), 'copper', 3.5).put(rod(.030, y0, y1, 28, step=.03), 'metal', 3.5).put(rod(.046, y0, y0 + .008, 36), 'copper', 4)
y0, y1 = top(5), bot(4); fridge.put(pipe(.0105, y0, y1, 14, step=.02), 'metal', 4.5)
Y = [PY[4] - .04 + (PY[5] + .04 - PY[4] + .04) * k / 4 for k in range(5)]
puck = lathe([(0, -.0095), (.043, -.0095), (.046, -.0075), (.046, -.0020), (.0435, -.0012), (.0435, .0012), (.046, .0020), (.046, .0075), (.043, .0095), (0, .0095)], 44, [(.046, .0085), (.046, -.0085)])
for k, y in enumerate(Y):
    fridge.put(puck.at((0, y, 0)), 'copper', 4.5)
    if k:
        for a in (20 + k * 60, 200 + k * 60): c = polar(.030, a, 0); fridge.put(tube([c + [0, Y[k - 1] - .009, 0], c + [0, y + .009, 0]], .0042, 8, near=.002), 'metal', 4.5)
fridge.put(rod(.030, y0, y0 + .010, 28), 'copper', 5).put(pot(.058, bot(5), .064), 'copper', 5)
for a in range(0, 360, 30): fridge.put(under_bolt.at(polar(.0625, a + 15, bot(5) - .008)), 'metal', 5)

# ================================================================= on the top plate: gas ports, blank flanges
GAS = [(-.19, .20), (-.05, .20)]; clamp = lambda y: [(.024, y), (.033, y + .002), (.033, y + .010), (.024, y + .012)]
for x, z in GAS: fridge.put(lathe([(0, 0), (.032, 0), (.032, .005), (.021, .006), (.021, .030)] + clamp(.030) + [(.021, .043), (.021, .048), (0, .048)], 28, [(.032, .005), (.033, .036)]).at((x, T0, z)), 'metal')
for r, a in ((.24, 0), (.255, 78), (.25, 318), (.265, 178)): fridge.put(lathe([(0, 0), (.036, 0), (.036, .005), (.024, .006), (.024, .026)] + clamp(.026) + [(.026, .038), (.026, .042), (0, .042)], 28, [(.036, .005), (.033, .032)]).at(polar(r, a, T0)), 'metal')

# ================================================================= frame of slotted aluminium bars
def slotted(size, L, n):
    h = size / 2; side = [(-h + .003, -h)]; at = [0] if n == 1 else [-size / 4, size / 4]
    for c in at: side += [(c - .0045, -h), (c - .0045, -h + .007), (c + .0045, -h + .007), (c + .0045, -h)]
    side = np.array(side + [(h - .003, -h)]); out = np.concatenate([side @ np.array([[c, s], [-s, c]]) for c, s in ((1, 0), (0, 1), (-1, 0), (0, -1))]); e = [0, .012, .035, .09, .22]
    mid = list(np.linspace(.22, L - .22, max(2, round((L - .44) / .35)) + 1)[1:-1]) if L > .8 else []; e = [v for v in e if v < L / 2 - .02]; ys = e + mid + [L - v for v in e[::-1]]
    s = prism(lambda d: out, [(y, 0) for y in ys]); edge = lambda x, z: ((x, 0, z), (x, L, z)); q = corner(size, size, 0)(0)
    s.L = np.r_[np.array([edge(*p) for p in q]), loop(np.c_[q[:, 0], np.zeros(4), q[:, 1]]), loop(np.c_[q[:, 0], np.full(4, L), q[:, 1]])]
    s.X = np.array([edge(*p) for p in out if np.abs(p).min() < h - .004 and np.abs(p).max() > h - .001]); return s


def bar(a, b, size, n): d = np.subtract(b, a); return slotted(size, float(np.linalg.norm(d)), n).at(a, aim(d, (0, 0, 1) if abs(d[1]) > 0 else (0, 1, 0)))


YT, h = FLOOR + 3.1, .045; TRI = np.array([(0, 0), (.095, 0), (.095, .012), (.012, .095), (0, .095)])


def gusset(o, u, v):
    """Corner bracket in the plane of u and v."""
    u, v = np.array(u, float), np.array(v, float); w = np.cross(v, u); c = TRI.mean(0)
    return prism(lambda d: c + (TRI - c) * (1 + d / .045), [(-.022, -.001), (-.021, 0), (.021, 0), (.022, -.001)], fine=[-.022, .022]).at(o, np.c_[u, w, v])


for sx in (-1, 1):
    for sz in (-1, 1):
        x, z = sx * FR, sz * FR; frame.put(block(.17, .014, .17, .012, .002, y=FLOOR).at((x, 0, z)), 'grey').put(bar((x, FLOOR + .014, z), (x, YT - h, z), .09, 2), 'grey')
        for a in range(45, 360, 90): frame.put(bolt(.010, .009).at((x, FLOOR + .014, z) + polar(.092, a, 0)), 'metal')
        frame.put(gusset((x - sx * h, YT - h, z), (-sx, 0, 0), (0, -1, 0)), 'light').put(gusset((x, YT - h, z - sz * h), (0, 0, -sz), (0, -1, 0)), 'light').put(gusset((x, 2.645, z - sz * h), (0, 0, -sz), (0, -1, 0)), 'light')
for s in (-1, 1):
    frame.put(bar((-FR - h, YT, s * FR), (FR + h, YT, s * FR), .09, 2), 'grey').put(bar((s * FR, YT, -FR + h), (s * FR, YT, FR - h), .09, 2), 'grey')
    frame.put(bar((s * FR, 2.675, -FR + h), (s * FR, 2.675, FR - h), .06, 1), 'grey').put(bar((-FR + .03, 2.675, s * .39), (FR - .03, 2.675, s * .39), .06, 1), 'grey')
    for e in (-1, 1): frame.put(block(.088, .004, .088, .004, .001, y=0, **quiet).at((e * (FR + h), YT, s * FR), aim((e, 0, 0))), 'dark')
    for x in (-.17, 0, .17): frame.put(block(.055, .007, .062, .003, .001, y=T0).at((x, 0, s * .329)) + block(.055, .060, .007, .003, .001, y=T0).at((x, 0, s * .3565)), 'light').put(bolt(.0085, .007).at((x, T0 + .007, s * .318)), 'metal')

# ================================================================= vacuum can, radiation shields, magnetic shield
def can(r, y0, y1, fl, fh, belt=None, wall=.004, R=.035, n=72):
    p = [(0, y0)] + [(r - R + R * math.sin(t), y0 + R - R * math.cos(t)) for t in np.linspace(0, math.pi / 2, 6)]; L, X = [(r, y0 + R)], []
    if belt: p += dense([(r, y0 + R), (r, belt - .016)], .12)[1:] + [(r + .017, belt - .016), (r + .017, belt - .001), (r + .015, belt), (r + .017, belt + .001), (r + .017, belt + .016), (r, belt + .016)]; L += [(r + .017, belt - .016), (r + .017, belt + .016)]; X.append((r + .015, belt))
    p += dense([p[-1], (r, y1 - fh)], .12)[1:] + [(fl - .001, y1 - fh), (fl, y1 - fh + .001), (fl, y1 - .001), (fl - .001, y1), (r - wall, y1)] + dense([(r - wall, y1), (r - wall, y0 + R)], .12)[1:]; L += [(fl, y1 - fh), (fl, y1)]
    return lathe(p + [(r - wall - R * .3, y0 + R * .3 + wall), (r - R, y0 + wall), (0, y0 + wall)], n, L, X, deg=50)


cans[0].put(can(.345, .62, 2.60, .37, .020, 1.42), 'white'); cans[1].put(can(.300, .72, 2.285, .315, .012), 'can1'); cans[2].put(can(.275, .82, 1.965, .290, .010), 'can2')
for j in range(24): cans[0].put(bolt(.0065, .006).at(polar(.3535, j * 15 + 7.5, 1.436)), 'metal')
for j in range(12): cans[1].put(bolt(.0045, .004).at(polar(.3075, j * 30, 2.273), FLIP), 'metal')
shield.put(can(.150, .955, 1.183, .163, .007, wall=.0025, R=.018, n=64), 'light', 5)
for j in range(12): shield.put(under_bolt.at(polar(.157, j * 30, 1.176)), 'metal', 5)

# ================================================================= sample stage and chip package (millimetres from here on)
mm, ST = .001, .992


def rounded(w, r): f = corner(w * mm, w * mm, r * mm, 4); return lambda e: f(e * mm)


def upright(out, y0, y1):
    """Wall along an outline that faces inwards."""
    p = out(0); n = len(p); c = np.r_[p, p]; V = np.c_[c[:, 0], np.r_[np.full(n, y0), np.full(n, y1)], c[:, 1]]; i = np.arange(n); k = (i + 1) % n; s = finish(V, np.r_[np.c_[i, k, k + n], np.c_[i, k + n, i + n]]); return Shape(s.V, -s.N, s.F[:, ::-1])


flatloop = lambda p, y: loop(np.c_[p[:, 0], np.full(len(p), y), p[:, 1]])
O, IN = rounded(60, 4), rounded(46.8, 1.5); POSTS = [xz(.088, a) for a in (45, 135, 270)]; holes = []
for r, n, o in ((.092, 30, 0), (.070, 20, 9), (.053, 12, 15)):
    for x, z in [xz(r, o + j * 360 / n) for j in range(n)]:
        if all(math.hypot(x - a, z - b) > .013 for a, b in POSTS): holes.append((x, z, .0022))
# surfaces are cut out where something stands on them: a shading point under a screw would be black and smear into its neighbours
pkg.put(sheet([xz(.0985, a) for a in np.arange(96) * 3.75], [round_(*h, 10) for h in holes] + [hexout(.00782)(0) @ spin(a)[np.ix_([0, 2], [0, 2])].T + xz(.088, a) for a in (45, 135, 270)] + [O(.01)], ST + .003, 1, .005), 'copper', 5)
pkg.put(lathe([(.0985, ST + .003), (.100, ST + .0015), (.100, ST - .0015), (.0985, ST - .003), (.05, ST - .003), (.02, ST - .003), (0, ST - .003)], 96, [(.100, ST - .003), (.100, ST + .003)]), 'copper', 5)
for h in holes: pkg.put(bore(*h, ST - .003, ST + .003, 10), 'copper', 5)
for a in (45, 135, 270): pkg.put((pipe(.0042, ST + .003, bot(5), 14, step=.02) + hexnut(.0078, ST + .0025, ST + .010) + hexnut(.0078, bot(5) - .007, bot(5))).at(polar(.088, a, 0), spin(a)), 'metal', 5)

HB, RT, PC = .995, CY + .0004, CY - .0003; SCREWS = [(x * 26.4, z * 26.4) for x in (-1, 0, 1) for z in (-1, 0, 1) if x or z]
pkg.put(prism(O, [(HB - .0003, 0), (HB + .0005, 0), (HB + .004, 0), (RT - .4 * mm, 0), (RT, -.4)], lines=[HB, RT], caps=(True, False)), 'copper', 5)
s = sheet(O(-.4), [IN(0)] + [round_(x * mm, z * mm, 1.25 * mm, 12) for x, z in SCREWS], RT, 1, .003); s.L = flatloop(IN(0), RT); pkg.put(s, 'copper', 5).put(upright(IN, PC, RT), 'copper', 5)
for x, z in SCREWS: pkg.put(bore(x * mm, z * mm, 1.25 * mm, RT - .003, RT, 12), 'copper', 5).put(disc(1.25 * mm, RT - .003, 12).at((x * mm, 0, z * mm)), 'gap')
HOLE = rounded(20.9, .3); pkg.put(sheet(IN(0), [HOLE(0)], PC, 1, .0015), 'pcb').put(upright(HOLE, CY - .00065, PC), 'gap').put(sheet(HOLE(0), [], CY - .00065, 1, .004), 'gap')

SIDE = {'l': ((-1, 0), (0, 1)), 'r': ((1, 0), (0, 1)), 'b': ((0, -1), (1, 0)), 'f': ((0, 1), (1, 0))}; SIG = {2: -18, 8: -6, 13: 6, 19: 18}          # which bond pads lead to a connector, and where it sits
NEXT = {'l': [185 - 10 * k for k in (1, 2, 3, 4)], 'r': [5, 15, 25, 35], 'b': [LINES[18 + k][0] for k in range(4)]}                                    # the cable above that it continues
sma = lathe([(0, 0), (.0046, 0), (.0048, .0003), (.0048, .0012), (.0046, .0015), (.0027, .0015), (.0027, .0034), (0, .0034)], 22, [(.0048, .0015)]) + hexnut(.0044, .0034, .0086) + lathe([(0, .0086), (.0034, .0086), (.0034, .0094), (.0021, .0098), (.0021, .0132), (.0018, .0135), (0, .0135)], 14, fine=[(.0034, .0094)])
for sd, (n, t) in SIDE.items():
    n, t = np.array(n, float), np.array(t, float); pt = lambda o, a: (n * o + t * a) * mm; p3 = lambda o, a, y: np.array([pt(o, a)[0], y, pt(o, a)[1]])
    for k in range(22):
        a = -8.4 + k * .8; b = a * 1.10; kind = 'traceR' if sd == 'r' else 'traceD'
        board.put(tube(bezier(p3(9.2, a, CY), p3(9.35, a, CY + .00040), p3(11.0, b, CY + .00022), p3(11.55, b, PC + .00004), 7), .00004, 5), 'wire', 5)
        if sd != 'f' and k in SIG:
            c = SIG[k]; path = bend([pt(11.15, b), pt(12.4, b), pt(13.4 + abs(c - b) * .8, c), pt(23.3, c)], .002, 4); e = np.array([n[0], 0, n[1]]); o = p3(30, c, 1.0004); q = polar(LR, NEXT[sd][list(SIG).index(k)], bot(5) - .009); d = o + e * .0128
            board.put(flat(path, PC + .00002, .0009), 'gap').put(flat(path, PC + .00005, .00034), kind); pkg.put(sma.at(o, aim(e)), 'metal', 5)
            pkg.put(tube(bezier(q, q - [0, .075, 0], d + e * .050, d, 22), .0013, 8, near=.001), 'coaxR' if sd == 'r' else 'coaxD', 5)
        else: L = 12.5 + .5 * (k % 2); board.put(flat([pt(11.15, b), pt(L, b)], PC + .00002, .00062), 'gap').put(flat([pt(11.25, b), pt(L - .1, b)], PC + .00004, .00040), 'wire')
VIA = disc(.00022, PC + .00003, 6)
for w in (44.6, 42.0):
    m = round(w / 1.6)
    for j in range(m):
        for x, z in ((-w / 2 + j * w / m, -w / 2), (w / 2, -w / 2 + j * w / m), (w / 2 - j * w / m, w / 2), (-w / 2, w / 2 - j * w / m)):
            c = z if abs(x) > abs(z) else x
            if z > abs(x) - 1e-9 or min(abs(c - s) for s in SIG.values()) > 1.1: board.put(VIA.at((x * mm, 0, z * mm)), 'gap')

y0, y1 = RT - (CY + .0035), .0025; lid.put(prism(O, [(y0, -.4), (y0 + .0004, 0), (y1 - .0004, 0), (y1, -.4)], lines=[y0, y1], caps=(True, False)), 'copper', 5)
A, Q = rounded(41, 3), rounded(23, 2); s = sheet(O(-.4), [A(0)] + [round_(x * mm, z * mm, .00212, 16) for x, z in SCREWS], y1, 1, .0025); s.X = flatloop(A(0), y1); lid.put(s, 'copper', 5).put(upright(A, y1 - .0009, y1), 'copper', 5).put(sheet(A(0), [Q(0)], y1 - .0009, 1, .0025), 'copper', 5)
lid.put(prism(Q, [(y1 - .0009, 0), (y1 - .0004, 0), (y1 - .0001, -.3)], fine=[y1 - .0001]), 'copper', 5)
for x, z in SCREWS: lid.put(socket(.0021, .0018, 16).at((x * mm, y1, z * mm)), 'metal', 5)

# ================================================================= shading
def obj(g):
    V, N, F, K, L, X = g.join(); me = bpy.data.meshes.new(g.name); n = len(F); me.vertices.add(len(V)); me.vertices.foreach_set('co', np.c_[V[:, 0], -V[:, 2], V[:, 1]].astype(np.float32).ravel()); me.loops.add(n * 3); me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel())
    me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(0, n * 3, 3, dtype=np.int32)); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.ones(n, bool)); me.normals_split_custom_set_from_vertices(np.c_[N[:, 0], -N[:, 2], N[:, 1]].tolist())
    if g is plates: me.uv_layers.new(name='UVMap').data.foreach_set('uv', np.concatenate(UV)[F.ravel()].astype(np.float32).ravel())
    a = me.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = a; m = bpy.data.materials.new(g.name); m.use_nodes = True; me.materials.append(m)
    o = bpy.data.objects.new(g.name, me); bpy.context.scene.collection.objects.link(o); g.ob, g.arr = o, (V, N, F, K, L, X); return o


def png(path, a):
    a = np.flipud((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); h, w, c = a.shape; raw = np.c_[np.zeros((h, 1), np.uint8), a.reshape(h, -1)].tobytes(); ck = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    open(path, 'wb').write(b'\x89PNG\r\n\x1a\n' + ck(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + ck(b'IDAT', zlib.compress(raw, 6)) + ck(b'IEND', b''))


bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; ALL = [fridge, plates, frame, pkg, board, shield, lid, *cans]
for g in ALL: obj(g); print(f'{g.name:8} {len(g.arr[2]):7} triangles {len(g.arr[0]):7} points {len(g.arr[4]):6} lines {len(g.arr[5]):6} fine lines')
print('all', sum(len(g.arr[2]) for g in ALL), 'triangles', flush=True)
chip = Group('chip').put(block(.02, .0006, .02, 0, 1e-6, y=CY - .0006, **quiet), 'white'); obj(chip); floor = Group('floor').put(block(6, .01, 6, 0, .001, y=FLOOR - .01, **quiet), 'white'); obj(floor)
if BAKE:
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
    for d in pr.devices: d.use = d.type == 'OPTIX'
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'GPU'; sc.world = bpy.data.worlds.new('w'); every = [o for o in sc.objects]

    def bake(g, seen, dist, n=512):
        t = time.time(); sc.world.light_settings.distance = dist; sc.cycles.samples = 32 if QUICK else n
        for o in every: o.hide_render = o not in [q.ob for q in (g, *seen)]
        bpy.ops.object.select_all(action='DESELECT'); g.ob.select_set(True); bpy.context.view_layer.objects.active = g.ob; size = (1024, 768) if QUICK else (2048, 1536)
        if g is plates:
            nt = g.ob.data.materials[0].node_tree; tx = nt.nodes.new('ShaderNodeTexImage'); im = tx.image = bpy.data.images.new('ao', *size, float_buffer=True, is_data=True); nt.nodes.active = tx; sc.render.bake.target = 'IMAGE_TEXTURES'
            bpy.ops.object.bake(type='AO', margin=8, margin_type='EXTEND', use_clear=True); a = np.empty(size[0] * size[1] * 4, np.float32); im.pixels.foreach_get(a); png(f'{WORK}/plates-ao.png', a.reshape(size[1], size[0], 4)[..., :3])
        else:
            sc.render.bake.target = 'VERTEX_COLORS'; bpy.ops.object.bake(type='AO', use_clear=True); a = np.empty(len(g.arr[0]) * 4, np.float32); g.ob.data.color_attributes['ao'].data.foreach_get('color', a); a = a.reshape(-1, 4)[:, 0]; g.arr[3][:, 0] = np.clip(a * 255 + .5, 0, 255)
            print(f'   shading {g.name}: from {a.min():.2f} to {a.max():.2f}, mean {a.mean():.2f}')
        print(f'baked {g.name} in {time.time() - t:.0f} s', flush=True)
    bake(fridge, (plates, frame, pkg), .11); bake(plates, (fridge, frame, pkg), .11); bake(frame, (fridge, plates, floor), .16); bake(pkg, (chip,), .020); bake(board, (chip, pkg), .004)
    for c, d in zip((shield, lid, *cans), (.10, .006, .3, .3, .3)): bake(c, (), d)

# ================================================================= file
J, B = dict(asset=dict(version='2.0', generator='quantum-blender/build.py'), scene=0, scenes=[dict(nodes=[])], nodes=[], meshes=[], accessors=[], bufferViews=[], buffers=[]), bytearray()


def acc(a, typ, norm=False, target=34962, box=False):
    a = np.ascontiguousarray(a); J['bufferViews'].append(dict(buffer=0, byteOffset=len(B), byteLength=a.nbytes, target=target)); B.extend(a.tobytes()); B.extend(b'\0' * (-len(B) % 4))
    d = dict(bufferView=len(J['bufferViews']) - 1, componentType={'<f4': 5126, '|u1': 5121, '<u4': 5125}[a.dtype.str], count=a.size if typ == 'SCALAR' else len(a), type=typ)
    if norm: d['normalized'] = True
    if box: d.update(min=a.min(0).tolist(), max=a.max(0).tolist())
    J['accessors'].append(d); return len(J['accessors']) - 1


def node(name, prim): J['meshes'].append(dict(name=name, primitives=[prim])); J['nodes'].append(dict(name=name, mesh=len(J['meshes']) - 1)); J['scenes'][0]['nodes'].append(len(J['nodes']) - 1)


f4, u4 = np.dtype('<f4'), np.dtype('<u4')
for g in ALL:
    V, N, F, K, L, X = g.arr; at = dict(POSITION=acc(V.astype(f4), 'VEC3', box=True), NORMAL=acc(N.astype(f4), 'VEC3'), _KIT=acc(K, 'VEC4', True))
    if g is plates: at['TEXCOORD_0'] = acc(np.concatenate(UV).astype(f4), 'VEC2')
    node(g.name, dict(attributes=at, indices=acc(F.ravel().astype(u4), 'SCALAR', target=34963), mode=4))
    for nm, l in (('lines', L), ('fine', X)):
        if len(l): u, inv = np.unique(np.round(l.reshape(-1, 3) / 1e-7).astype(np.int64), axis=0, return_inverse=True); node(f'{g.name}-{nm}', dict(attributes=dict(POSITION=acc((u * 1e-7).astype(f4), 'VEC3', box=True)), indices=acc(inv.reshape(-1).astype(u4), 'SCALAR', target=34963), mode=1))
R = lambda a: np.round(np.asarray(a, float), 4).tolist()
way = lambda g, k: [[LR, bot(g) - .010], [LR, bot(g) - .036], [LR + JOG, bot(g) - .068], [LR + JOG, top(g + 1) + TOP(g + 1, k) + .057], [LR, top(g + 1) + TOP(g + 1, k) + .025], [LR, top(g + 1) + TOP(g + 1, k)]]
J['scenes'][0]['extras'] = dict(crown=R(crown), way={k: R([p for g in range(5) for p in way(g, k)]) for k in 'dr'}, gas=R([[x, T0 + .046, z] for x, z in GAS]), helium=R(np.array(HE) + [.046, 0, 0]))
J['buffers'].append(dict(byteLength=len(B))); j = json.dumps(J).encode(); j += b' ' * (-len(j) % 4)
open(f'{WORK}/kit-raw.glb', 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(B)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(B), b'BIN\0') + bytes(B))
bpy.ops.wm.save_as_mainfile(filepath=f'{WORK}/kit.blend'); print('wrote', f'{WORK}/kit-raw.glb', (28 + len(j) + len(B)) // 1024, 'KB')
