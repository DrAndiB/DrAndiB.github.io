"""Shape tools for the quantum computer's modelled parts. Page coordinates: metres, Y up.

A Shape holds points, normals, triangles and two sets of drawn lines (main and fine). A Group collects
shapes and tags every point with a palette entry (ID) and a temperature stage (0 warm .. 5 cold, or None).
The colours themselves stay in the page: demos/quantum-computer-blender/kit.js.
"""
import math
import numpy as np

TAU, DEG = math.tau, math.pi / 180
ID = {n: i for i, n in enumerate(['white', 'light', 'grey', 'dark', 'metal', 'copper', 'gold', 'coaxD', 'coaxR', 'pcb', 'gap', 'traceD', 'traceR', 'wire', 'can1', 'can2'])}


class Shape:
    def __init__(s, V, N, F, L=None, X=None):
        s.V, s.N, s.F = np.asarray(V, float).reshape(-1, 3), np.asarray(N, float).reshape(-1, 3), np.asarray(F, int).reshape(-1, 3)
        s.L = np.zeros((0, 2, 3)) if L is None else np.asarray(L, float).reshape(-1, 2, 3)      # lines
        s.X = np.zeros((0, 2, 3)) if X is None else np.asarray(X, float).reshape(-1, 2, 3)      # fine lines

    def at(s, t=(0, 0, 0), R=None):
        R = np.eye(3) if R is None else R; t = np.asarray(t, float)
        return Shape(s.V @ R.T + t, s.N @ R.T, s.F, s.L @ R.T + t, s.X @ R.T + t)

    def __add__(s, o): return Shape(np.r_[s.V, o.V], np.r_[s.N, o.N], np.r_[s.F, o.F + len(s.V)], np.r_[s.L, o.L], np.r_[s.X, o.X])

    def bare(s): return Shape(s.V, s.N, s.F)


class Group:
    def __init__(s, name): s.name = name; s.parts = []; s.lines = []; s.fine = []

    def put(s, shape, mat, stage=None):
        k = np.tile([255, 255 if stage is None else round(stage * 40), ID[mat] * 16, 255], (len(shape.V), 1)).astype(np.uint8)
        s.parts.append((shape.V, shape.N, shape.F, k)); s.lines.append(shape.L); s.fine.append(shape.X); return s

    def join(s):
        V, N, K = (np.concatenate([p[i] for p in s.parts]) for i in (0, 1, 3)); o = np.cumsum([0] + [len(p[0]) for p in s.parts])
        return V, N, np.concatenate([p[2] + a for p, a in zip(s.parts, o)]), K, np.concatenate(s.lines), np.concatenate(s.fine)


# ------------------------------------------------------------------ turning things
def spin(a):
    """Turns local +X to the direction a (degrees) on the plate, as in the page: x = cos, z = sin."""
    c, s = math.cos(a * DEG), math.sin(a * DEG); return np.array([[c, 0, -s], [0, 1, 0], [s, 0, c]])


def aim(d, up=(0, 1, 0)):
    """Turns local +Y to the direction d."""
    d = np.array(d, float); d /= np.linalg.norm(d); up = np.array(up, float); x = np.cross(d, up) if abs(d @ up) < .99 else np.array([1., 0, 0]); x -= d * (x @ d); x /= np.linalg.norm(x); return np.c_[x, d, np.cross(x, d)]


def polar(r, a, y): return np.array([r * math.cos(a * DEG), y, r * math.sin(a * DEG)])


# ------------------------------------------------------------------ building
def finish(V, F, deg=38, L=None, X=None):
    """Joins equal points, drops empty triangles, turns the surface outwards and splits the normals at edges sharper than deg."""
    V = np.asarray(V, float); F = np.asarray(F, int); _, i, inv = np.unique(np.round(V / 1e-8).astype(np.int64), axis=0, return_index=True, return_inverse=True); V = V[i]; F = inv.reshape(-1)[F]
    F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
    c = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); m = V.mean(0)
    if np.einsum('ij,ij->', V[F].mean(1) - m, c) < 0: F = F[:, ::-1]; c = -c
    a = np.linalg.norm(c, axis=1); k = a > 1e-16; F, c, a = F[k], c[k], a[k]; n = c / a[:, None]; cos = math.cos(deg * DEG)
    near = [[] for _ in V]
    for f, t in enumerate(F):
        for v in t: near[v].append(f)
    out, NV, NN, NF = {}, [], [], np.empty_like(F)
    for f, t in enumerate(F):
        for j, v in enumerate(t):
            g = np.array(near[v]); g = g[n[g] @ n[f] > cos]; q = c[g].sum(0); q /= np.linalg.norm(q); key = (v, *np.round(q, 3))
            if key not in out: out[key] = len(NV); NV.append(V[v]); NN.append(q)
            NF[f, j] = out[key]
    return Shape(NV, NN, NF, L, X)


def ring(r, y, n=48): a = np.linspace(0, TAU, n + 1); p = np.c_[r * np.cos(a), np.full(n + 1, y), r * np.sin(a)]; return np.stack([p[:-1], p[1:]], 1)
def rings(rs, n=48): return np.concatenate([ring(r, y, n) for r, y in rs]) if len(rs) else None
def loop(p): p = np.asarray(p, float); return np.stack([p, np.roll(p, -1, 0)], 1)
def dense(P, step):
    """More points on long stretches of a profile, closer together towards both ends, so that the shading has something to hold on to."""
    out = [P[0]]
    for a, b in zip(P, P[1:]):
        a, b = np.array(a, float), np.array(b, float); d = np.linalg.norm(b - a)
        if d > step * 1.5:
            n = max(2, round(d / step)); t = np.linspace(0, 1, n + 1)[1:-1]; near = min(.25, step * .25 / d); t = np.unique(np.r_[near, t, 1 - near]); out += [tuple(a + (b - a) * u) for u in t]
        out.append(tuple(b))
    return out


def lathe(prof, n=24, lines=(), fine=(), deg=38, step=None):
    """Turned part from a profile [(radius, y), ...] that starts and ends on the axis, or closes on itself."""
    prof = dense(prof, step) if step else prof; P = np.array(prof, float); a = np.linspace(0, TAU, n, endpoint=False); m = len(P)
    V = np.stack([P[:, :1] * np.cos(a), np.repeat(P[:, 1:], n, 1), P[:, :1] * np.sin(a)], 2).reshape(-1, 3); i, j = np.meshgrid(np.arange(m - 1), np.arange(n), indexing='ij'); i, j = i.ravel(), j.ravel(); k = (j + 1) % n
    A, B, C, D = i * n + j, i * n + k, (i + 1) * n + k, (i + 1) * n + j; return finish(V, np.r_[np.c_[A, B, C], np.c_[A, C, D]], deg, rings(lines, n), rings(fine, n))


def rod(r, y0, y1, n=16, c=None, lines=True, fine=False, step=None):
    """Round bar with a small chamfer c."""
    c = min(r * .18, (y1 - y0) * .25) if c is None else c; e = [(r, y0), (r, y1)]
    return lathe([(0, y0), (r - c, y0), (r, y0 + c), (r, y1 - c), (r - c, y1), (0, y1)], n, e if lines and not fine else (), e if fine else (), step=step)


def pipe(r, y0, y1, n=10, step=None):
    """Plain round piece without ends, for places where both ends disappear in other parts."""
    P = dense([(0, y0), (0, y1)], step) if step else [(0, y0), (0, y1)]; return tube([(0, y, 0) for _, y in P], r, n)


def prism(out, ys, lines=(), fine=(), deg=38, caps=(True, True)):
    """Stacks an outline: out(d) gives points moved outwards by d, ys = [(y, d), ...]."""
    R = [out(d) for _, d in ys]; n = len(R[0]); V = [np.c_[p[:, 0], np.full(n, y), p[:, 1]] for p, (y, _) in zip(R, ys)]; F = []; m = len(ys)
    for i in range(m - 1):
        for j in range(n): k = (j + 1) % n; F += [(i * n + j, i * n + k, (i + 1) * n + k), (i * n + j, (i + 1) * n + k, (i + 1) * n + j)]
    W = np.concatenate(V); o = len(W); W = np.r_[W, [[*R[0].mean(0), 0]], [[*R[-1].mean(0), 0]]]; W[o] = [R[0][:, 0].mean(), ys[0][0], R[0][:, 1].mean()]; W[o + 1] = [R[-1][:, 0].mean(), ys[-1][0], R[-1][:, 1].mean()]
    for j in range(n):
        k = (j + 1) % n
        if caps[0]: F.append((o, k, j))
        if caps[1]: F.append((o + 1, (m - 1) * n + j, (m - 1) * n + k))
    # the winding of both parts must agree before finish() decides on the outside
    A = np.array(F); side = A[:2 * n * (m - 1)]; c = np.cross(W[side[:, 1]] - W[side[:, 0]], W[side[:, 2]] - W[side[:, 0]]); q = W[side].mean(1) - [W[:, 0].mean(), 0, W[:, 2].mean()]; q[:, 1] = 0
    if (c * q).sum() < 0: A[:len(side)] = side[:, ::-1]
    for cap, y in ((A[len(side):], 0),):
        for t in range(len(cap)):
            c = np.cross(W[cap[t][1]] - W[cap[t][0]], W[cap[t][2]] - W[cap[t][0]]); want = -1 if cap[t][0] == o else 1
            if c[1] * want < 0: cap[t] = cap[t][::-1]
    at = lambda y: loop(np.c_[out(0)[:, 0], np.full(n, y), out(0)[:, 1]])
    return finish(W, A, deg, np.concatenate([at(y) for y in lines]) if len(lines) else None, np.concatenate([at(y) for y in fine]) if len(fine) else None)


def corner(w, d, r, k=3):
    """Outline of a rectangle w x d with rounded corners; out(e) moves it outwards."""
    def f(e):
        x, z, q = w / 2 + e, d / 2 + e, max(r + e, 1e-6) if r > 0 else 0
        if q <= 0: return np.array([(-x, -z), (x, -z), (x, z), (-x, z)])
        a = np.linspace(0, math.pi / 2, k + 1); arc = lambda cx, cz, s: np.c_[cx + q * np.cos(a + s), cz + q * np.sin(a + s)]
        return np.concatenate([arc(x - q, z - q, 0), arc(-x + q, z - q, math.pi / 2), arc(-x + q, -z + q, math.pi), arc(x - q, -z + q, 1.5 * math.pi)])
    return f


def block(w, h, d, r=.002, c=.001, k=2, y=None, lines=True, fine=False):
    """Box with rounded upright edges (r) and chamfered rims (c), centred, or standing on y."""
    y0 = -h / 2 if y is None else y; y1 = y0 + h; s = prism(corner(w, d, r, k), [(y0, -c), (y0 + c, 0), (y1 - c, 0), (y1, -c)]); x, z, q = w / 2, d / 2, r * .3
    e = [((sx * (x - q), y0, sz * (z - q)), (sx * (x - q), y1, sz * (z - q))) for sx in (-1, 1) for sz in (-1, 1)] if r < min(w, d) * .2 else []
    o = corner(w, d, r, k)(0); L = np.concatenate([loop(np.c_[o[:, 0], np.full(len(o), v), o[:, 1]]) for v in (y0, y1)] + ([np.array(e)] if e else []))
    if fine: s.X = L
    elif lines: s.L = L
    return s


def hexout(R): a = np.arange(6) * TAU / 6; return lambda e: np.c_[(R + e) * np.cos(a), (R + e) * np.sin(a)]
def hexnut(R, y0, y1, c=None, fine=True): c = R * .1 if c is None else c; return prism(hexout(R), [(y0, 0), (y1 - c, 0), (y1, -c * 1.2)], fine=[y1] if fine else ())


def bolt(r, h, washer=True):
    """Hexagon head on a washer, standing on y = 0."""
    b = hexnut(r, h * .12, h); return lathe([(r * 1.3, 0), (r * 1.3, h * .18), (0, h * .18)], 10) + b if washer else b


def socket(r, h, n=12):
    """Cap screw with a hexagon socket, standing on y = 0."""
    s = lathe([(r, 0), (r, h * .85), (r * .9, h), (r * .52, h), (r * .52, h * .45), (0, h * .45)], n, fine=[(r, h)]); a = np.arange(6) * TAU / 6; s.X = np.r_[s.X, loop(np.c_[r * .52 * np.cos(a), np.full(6, h), r * .52 * np.sin(a)])]; return s


def bend(P, r, k=4):
    """Rounds the corners of a line of points with radius about r, like a bent rigid cable."""
    P = [np.array(p, float) for p in P]; out = [P[0]]
    for a, q, b in zip(P, P[1:], P[2:]):
        u, v = a - q, b - q; lu, lv = np.linalg.norm(u), np.linalg.norm(v); ang = math.acos(np.clip(-(u @ v) / lu / lv, -1, 1)); c = min(r * math.tan(ang / 2), lu * .49, lv * .49); A, B = q + u / lu * c, q + v / lv * c
        out += [(1 - t) ** 2 * A + 2 * t * (1 - t) * q + t * t * B for t in np.linspace(0, 1, k + 1)]
    out.append(P[-1]); return np.array(out)


def bezier(a, b, c, d, n=16): t = np.linspace(0, 1, n + 1)[:, None]; a, b, c, d = (np.array(p, float) for p in (a, b, c, d)); return (1 - t) ** 3 * a + 3 * t * (1 - t) ** 2 * b + 3 * t * t * (1 - t) * c + t ** 3 * d


def tube(path, r, k=8, near=None):
    """Round tube along a line of points. near: extra rings this far from both ends, so that the shade of a socket stays short."""
    c = np.array(path, float)
    if near: u = lambda a, b: a + (b - a) / np.linalg.norm(b - a) * near; c = np.r_[c[:1], [u(c[0], c[1])], c[1:-1], [u(c[-1], c[-2])], c[-1:]]
    t = np.gradient(c, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; a = np.cross(t[0], (0, 1, 0) if abs(t[0][1]) < .9 else (1, 0, 0)); g = np.linspace(0, TAU, k, endpoint=False); V, N = [], []
    for x, d in zip(c, t): a = a - d * (a @ d); a /= np.linalg.norm(a); b = np.cross(d, a); n = np.outer(np.cos(g), a) + np.outer(np.sin(g), b); V.append(x + r * n); N.append(n)
    m = len(c); i, j = np.meshgrid(np.arange(m - 1), np.arange(k), indexing='ij'); i, j = i.ravel(), j.ravel(); q = (j + 1) % k; A, B, C, D = i * k + j, i * k + q, (i + 1) * k + q, (i + 1) * k + j
    F = np.r_[np.c_[A, B, C], np.c_[A, C, D]]; V, N = np.concatenate(V), np.concatenate(N); f = F[0]
    if np.cross(V[f[1]] - V[f[0]], V[f[2]] - V[f[0]]) @ N[f[0]] < 0: F = F[:, ::-1]
    return Shape(V, N, F)


def helix(r, y0, y1, turns, n=14, a0=0): t = np.linspace(0, 1, int(turns * n) + 1); a = a0 * DEG + t * turns * TAU; return np.c_[r * np.cos(a), y0 + (y1 - y0) * t, r * np.sin(a)]


def flat(P, y, width):
    """Flat ribbon of a given width along points (x, z) at height y, facing up."""
    P = np.array(P, float); t = np.gradient(P, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; n = np.c_[-t[:, 1], t[:, 0]] * width / 2; A, B = P + n, P - n; m = len(P)
    V = np.r_[np.c_[A[:, 0], np.full(m, y), A[:, 1]], np.c_[B[:, 0], np.full(m, y), B[:, 1]]]; i = np.arange(m - 1); F = np.r_[np.c_[i, i + 1, i + 1 + m], np.c_[i, i + 1 + m, i + m]]
    if np.cross(V[F[0][1]] - V[F[0][0]], V[F[0][2]] - V[F[0][0]])[1] < 0: F = F[:, ::-1]
    return Shape(V, np.tile([0, 1, 0], (2 * m, 1)), F)


def disc(r, y, n=8, up=1): a = np.arange(n) * TAU / n; V = np.c_[r * np.cos(a), np.full(n, y), r * np.sin(a)]; F = np.array([(0, i + 1, i) if up > 0 else (0, i, i + 1) for i in range(1, n - 1)]); return Shape(V, np.tile([0, up, 0], (n, 1)), F)


def sheet(outer, cuts, y, up, grid=None):
    """Flat face at height y with openings. outer and cuts: outlines [(x, z), ...], all convex. grid: extra points this far apart, for the shading."""
    from mathutils.geometry import delaunay_2d_cdt
    from mathutils import Vector
    cuts = [np.array(c, float) for c in cuts]; outer = np.array(outer, float); P, E = [], []
    for c in [outer, *cuts]: o, n = len(P), len(c); P += [tuple(p) for p in c]; E += [(o + i, o + (i + 1) % n) for i in range(n)]

    def inside(q, c, eps):
        e = np.roll(c, -1, 0) - c; e /= np.linalg.norm(e, axis=1)[:, None]; w = e[None, :, 0] * (q[:, None, 1] - c[None, :, 1]) - e[None, :, 1] * (q[:, None, 0] - c[None, :, 0]); return (w > eps).all(1) | (w < -eps).all(1)
    if grid:
        lo, hi = outer.min(0), outer.max(0); g = np.stack(np.meshgrid(*[np.linspace(a, b, max(2, round((b - a) / grid)) + 1) for a, b in zip(lo, hi)], indexing='ij'), 2).reshape(-1, 2); g = g[inside(g, outer, grid * .3)]
        for c in cuts: m = c.mean(0); big = m + (c - m) * (1 + grid * .3 / np.linalg.norm(c - m, axis=1).max()); g = g[~inside(g, big, 0)]
        P += [tuple(p) for p in g]
    k = 1 / np.abs(outer).max()          # the triangulation works on numbers near one, whatever the size of the part
    v, _, f, *_ = delaunay_2d_cdt([Vector((p[0] * k, p[1] * k)) for p in P], E, [], 0, 1e-7); V = np.array([tuple(p) for p in v]) / k; F = np.array([tuple(t) for t in f]); c = V[F].mean(1); keep = inside(c, outer, 0)
    for q in cuts: keep &= ~inside(c, q, 0)
    F = F[keep]; W = np.c_[V[:, 0], np.full(len(V), y), V[:, 1]]; g = np.cross(W[F[:, 1]] - W[F[:, 0]], W[F[:, 2]] - W[F[:, 0]])[:, 1]; F[g * up < 0] = F[g * up < 0][:, ::-1]
    return Shape(W, np.tile([0, up, 0], (len(W), 1)), F)


def round_(x, z, r, n=8): a = np.arange(n) * TAU / n; return np.c_[x + r * np.cos(a), z + r * np.sin(a)]


def bore(x, z, r, y0, y1, n=8):
    """Wall of a hole, facing inwards, with its rims as fine lines."""
    a = np.arange(n) * TAU / n; q = np.c_[np.cos(a), np.zeros(n), np.sin(a)]; V = np.r_[q * r + [x, y0, z], q * r + [x, y1, z]]; i = np.arange(n); k = (i + 1) % n; F = np.r_[np.c_[i, k, k + n], np.c_[i, k + n, i + n]]; N = -np.r_[q, q]
    if np.cross(V[F[0][1]] - V[F[0][0]], V[F[0][2]] - V[F[0][0]]) @ N[0] < 0: F = F[:, ::-1]
    return Shape(V, N, F, None, np.concatenate([loop(q * r + [x, y, z]) for y in (y0, y1)]))
