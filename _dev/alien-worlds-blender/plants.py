"""Plants for Ten Alien Worlds, as ready meshes in three levels of detail.
   blender -b --factory-startup --python plants.py -- OUTDIR [name...]        writes OUTDIR/NAME.bin (read by plants() in art.js)
   tussock: Gemina's clumps of narrow blades. frond: Terminus' black cupped plates, face-on to the star (+Z).
   Each vertex carries how much sky it sees (measured with rays against the finest mesh)."""
import sys, json, struct
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
TAU = 2*np.pi
nrm = lambda v: v/np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
lerp = lambda a, b, t: a+(b-a)*t
smooth = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1))

class Mesh:
    def __init__(s): s.v = []; s.n = []; s.f = []; s.a = {}; s.c = 0
    def add(s, v, n, f, **a):
        s.v.append(v); s.n.append(n); s.f.append(np.asarray(f, int).reshape(-1, 3)+s.c); s.c += len(v)
        for k in a: s.a.setdefault(k, []).append(np.broadcast_to(a[k], (len(v), np.shape(a[k])[-1])).astype(float))
    def done(s): s.v = np.concatenate(s.v); s.n = nrm(np.concatenate(s.n)); s.f = np.concatenate(s.f); s.a = {k: np.concatenate(x) for k, x in s.a.items()}; return s
def bvh(m): return BVHTree.FromPolygons([Vector(p) for p in m.v], [tuple(int(i) for i in f) for f in m.f])
def sky(tree, P, rays=72, eps=.035, far=1.2, seed=1, tilt=(0, 1, 0)):
    """Share of the upper sky a point sees; the ground is a floor at y = 0."""
    R = np.random.default_rng(seed); i = np.arange(rays)+.5; y = np.sqrt(1-i/rays); a = i*2.39996; r = np.sqrt(1-y*y); D = nrm(np.stack([np.cos(a)*r, y, np.sin(a)*r], 1)+np.array(tilt)*0)
    out = np.zeros(len(P))
    for k, p in enumerate(P):
        p = np.array([p[0], max(p[1], .01), p[2]])
        for d in D:
            if tree.ray_cast(Vector(p+d*eps), Vector(d), far)[0] is None: out[k] += 1
    return out/rays

# ── tussocks ──
def blade_line(b, t):
    """Middle line, width and frame of a blade at t (0 root, 1 tip)."""
    s = np.linspace(0, 1, 41); th = b['th']+b['bend']*s**1.6+.06*np.sin(s*5+b['ph']); step = b['len']/40
    o = np.concatenate([[0], np.cumsum(np.sin((th[1:]+th[:-1])/2)*step)]); y = np.concatenate([[0], np.cumsum(np.cos((th[1:]+th[:-1])/2)*step)])
    az = b['az']+b['curl']*s**2; ax = np.concatenate([[0], np.cumsum(np.diff(o)*np.cos(az[1:]))]); azz = np.concatenate([[0], np.cumsum(np.diff(o)*np.sin(az[1:]))])
    f = lambda q: np.interp(t, s, q); P = np.stack([b['x']+f(ax), f(y), b['z']+f(azz)], -1); P[..., 1] = np.maximum(P[..., 1], .012*np.sin(t*3))
    T = nrm(np.stack([f(np.sin(th)*np.cos(az)), f(np.cos(th)), f(np.sin(th)*np.sin(az))], -1)); tw = b['tw']*t+b['tw0']; H = np.stack([-np.sin(f(az)), 0*t, np.cos(f(az))], -1); U = np.cross(H, T); S = H*np.cos(tw)[:, None]+U*np.sin(tw)[:, None]; N = np.cross(S, T); N *= np.sign(N[:, 1:2]+1e-6)
    W = b['w']*np.minimum(.62+t*2.4, 1)*np.clip(1-t, 0, 1)**.62
    return P, T, S, N, W
def tussock(seed, o):
    R = np.random.default_rng(seed); B = []
    lx, lz = o.get('wind', (0, 0))
    for i in range(o['n']):
        q = np.sqrt((i+.5)/o['n']); a = i*2.39996+R.uniform(-.4, .4); B.append(dict(kind=0, x=np.cos(a)*q*o['r'], z=np.sin(a)*q*o['r'], az=a+R.uniform(-.5, .5), th=o['th']*q*R.uniform(.5, 1.2)+R.uniform(0, .1), bend=R.uniform(.15, 1.)*o['bend']*(.45+.75*q), len=o['len']*R.uniform(.62, 1.1)*(1.08-.3*q), w=R.uniform(.011, .019)*o.get('w', 1), tw=R.uniform(-1.1, 1.1), tw0=R.uniform(-.4, .4), curl=R.uniform(-.5, .5), ph=R.uniform(0, TAU), red=R.uniform(0, 1)))
    for i in range(o['dead']): a = R.uniform(0, TAU); q = R.uniform(.5, 1.05); B.append(dict(kind=1, x=np.cos(a)*q*o['r'], z=np.sin(a)*q*o['r'], az=a+R.uniform(-.7, .7), th=R.uniform(.75, 1.25), bend=R.uniform(.4, 1.1), len=o['len']*R.uniform(.35, .72), w=R.uniform(.010, .016), tw=R.uniform(-2, 2), tw0=0, curl=R.uniform(-1, 1), ph=R.uniform(0, TAU), red=R.uniform(0, 1)))
    for i in range(o['stalks']): a = R.uniform(0, TAU); q = R.uniform(.1, .6); B.append(dict(kind=2, x=np.cos(a)*q*o['r'], z=np.sin(a)*q*o['r'], az=a, th=R.uniform(.02, .16), bend=R.uniform(.1, .5), len=o['len']*R.uniform(1.0, 1.3), w=.0042, tw=0, tw0=0, curl=0, ph=R.uniform(0, TAU), red=R.uniform(0, 1)))
    for b in B:
        if b['kind'] < 2 and (lx or lz):
            dx, dz = np.cos(b['az'])*np.sin(b['th'])+lx, np.sin(b['az'])*np.sin(b['th'])+lz; b['az'] = np.arctan2(dz, dx); b['th'] = np.arcsin(np.clip(np.hypot(dx, dz), 0, .95))
    order = R.permutation(o['n']); live = [B[i] for i in order]; dead = B[o['n']:o['n']+o['dead']]; stalks = B[o['n']+o['dead']:]
    TS = np.linspace(0, 1, 7)
    def colour(b, t):
        k = np.clip(t, 0, 1)[:, None]; r = b['red']
        if b['kind'] == 1: return lerp(np.array([.075, .06, .04]), np.array([.27, .215, .14])*(.7+.5*r), smooth(0, .6, k))
        base, mid, tip = np.array([.05, .06, .028]), lerp(np.array([.15, .032, .05]), np.array([.2, .05, .05]), r), lerp(np.array([.3, .045, .075]), np.array([.42, .115, .05]), r)
        if b['kind'] == 2: return lerp(np.array([.09, .06, .03]), np.array([.3, .16, .07]), k)
        return lerp(lerp(base, mid, smooth(.0, .45, k)), tip, smooth(.4, 1, k)**1.3)
    def put(m, b, segs, fold, wk):
        t = 1-np.linspace(1, 0, segs+1)**1.15; P, T, S, N, W = blade_line(b, t); W = W*wk; C = colour(b, t); cols = 3 if fold else 2; V = []; NN = []; F = []; K = []; tt = []
        ao = np.interp(t, TS, b['ao']) if 'ao' in b else np.ones(len(t)); dome = nrm(P*np.array([1, .35, 1])+np.array([0, .3, 0]))
        for i in range(segs):
            for c in range(cols):
                sd = c/(cols-1)*2-1; V.append(P[i]+S[i]*W[i]*sd+(N[i]*W[i]*.55 if fold and sd else 0)); NN.append(nrm(N[i]-(S[i]*sd*.55 if fold else 0))*.62+dome[i]*.5); K.append(np.r_[np.sqrt(C[i]*(1 if sd else .82)), ao[i]]); tt.append(t[i])
        V.append(P[-1]); NN.append(N[-1]*.62+dome[-1]*.5); K.append(np.r_[np.sqrt(C[-1]), ao[-1]]); tt.append(1)
        for i in range(segs-1):
            for c in range(cols-1): a = i*cols+c; F += [a, a+1, a+cols, a+1, a+cols+1, a+cols]
        for c in range(cols-1): a = (segs-1)*cols+c; F += [a, a+1, segs*cols]
        tt = np.array(tt)[:, None]; m.add(np.array(V), np.array(NN), F, aC=np.array(K), aV=np.concatenate([tt**2 if b['kind'] == 0 else tt*0, np.clip(tt*1.4, 0, 1) if b['kind'] == 0 else tt*0+.15, tt*0+b['red'], tt*0], 1))
    def head(m, b, rings, wk):
        """A loose spike of small fruits; at night these glow brightest."""
        P, T, S, N, W = blade_line(b, np.linspace(.8, 1, 8)); ao = b['ao'][-1] if 'ao' in b else 1; g = np.array([.42, .2, .07])*(.8+.4*b['red'])
        for j in range(rings):
            c = P[int(j/(max(rings-1, 1))*7)]+S[0]*(.012 if rings > 1 else 0)*(1 if j % 2 else -1); r = .017*(1-.4*j/max(rings-1, 1))*wk; v = c+np.array([[1, 0, 0], [-1, 0, 0], [0, 1.9, 0], [0, -1.1, 0], [0, 0, 1], [0, 0, -1]])*r
            m.add(v, v-c, [2, 4, 0, 2, 0, 5, 2, 5, 1, 2, 1, 4, 3, 0, 4, 3, 5, 0, 3, 1, 5, 3, 4, 1], aC=np.r_[np.sqrt(g), ao], aV=np.array([1., .3, b['red'], 0]))
    def build(nl, segs, fold, wk, nd, ns, nh):
        m = Mesh(); [put(m, b, segs, fold, wk) for b in live[:nl]]; [put(m, b, max(segs-2, 2), False, wk) for b in dead[:nd]]
        for b in stalks[:ns]: put(m, b, max(segs-2, 2), False, wk); head(m, b, nh, 1 if nh > 1 else 1.7)
        return m.done()
    m0 = build(o['n'], 5, True, 1, o['dead'], o['stalks'], 4); tree = bvh(m0)
    for b in B: P = blade_line(b, TS)[0]; a = sky(tree, P); b['ao'] = np.clip(a*1.12, .04, 1)
    return [build(o['n'], 5, True, 1, o['dead'], o['stalks'], 4), build(max(o['n']//3, 6), 3, False, 2.1, o['dead']//3, min(o['stalks'], 2), 1), build(max(o['n']//8, 5), 2, False, 4.3, 1, 0, 1)]
TUSSOCKS = [dict(n=62, r=.11, th=.42, bend=1.25, len=.98, dead=14, stalks=4), dict(n=54, r=.13, th=.55, bend=1.55, len=1.02, dead=16, stalks=2, wind=(.16, .08)), dict(n=46, r=.08, th=.26, bend=.75, len=1.08, dead=9, stalks=6), dict(n=58, r=.15, th=.62, bend=.95, len=.82, dead=18, stalks=3, w=1.15)]

# ── fronds ──
def frond(seed, o):
    R = np.random.default_rng(seed); plates = []
    for (x, y, r, nr) in o: plates.append(dict(c=np.array([x, y, R.uniform(-.05, .1)]), r=r, nr=nr, ph=R.uniform(0, TAU, 6), cut=R.uniform(0, 1, nr+1), tilt=R.uniform(.02, .2), side=x*-.25+R.uniform(-.1, .1), foot=np.array([x*.18, 0, R.uniform(-.05, .03)]), cup=R.uniform(.2, .34), seed=R.uniform(0, 1)))
    A0, A1 = -2.72, 2.72                                                            # the plate is open below, where the stalk joins it
    def pt(p, u, v):
        """u 0..1 round the plate from side to side, v 0..1 from the stalk outwards"""
        th = lerp(A0, A1, u); ribs = u*p['nr']; f = ribs-np.floor(ribs); arch = 1-(2*f-1)**2; k = np.clip(np.floor(ribs).astype(int), 0, p['nr']); cut = p['cut'][k]
        rim = (1+.07*np.sin(th*2+p['ph'][0])+.05*np.sin(th*5+p['ph'][1]))*(.86+.14*np.cos(th*.5)**2)*(1-.12*(1-arch)*(1+1.8*(cut > .72))-.10*(cut > .84)*arch); r = v*rim*(1+.02*np.sin(ribs*9+p['ph'][2])*v**4)
        X = np.sin(th)*r*1.08; Y = np.cos(th)*r*.94+.12*v; Z = p['cup']*r*r-.055*arch*v*(1-.3*v)+.05*v*v*np.sin(th*3+p['ph'][3])+.035*v**3*np.sin(th*7+p['ph'][4])
        q = np.stack([X, Y, Z], -1)*p['r']; ct, st = np.cos(p['tilt']), np.sin(p['tilt']); q = np.stack([q[..., 0], q[..., 1]*ct+q[..., 2]*st, q[..., 2]*ct-q[..., 1]*st], -1); cs, ss = np.cos(p['side']), np.sin(p['side']); q = np.stack([q[..., 0]*cs+q[..., 2]*ss, q[..., 1], q[..., 2]*cs-q[..., 0]*ss], -1); return p['c']+q
    def plate(m, p, per, nv, lip, tree):
        nu = max(int(round(p['nr']*per)), 5); u = np.linspace(0, 1, nu+1); v = np.linspace(0, 1, nv+1)[1:]**.85; UU, VV = np.meshgrid(u, v); G = pt(p, np.clip(UU, 0, .99999), VV); e = 2e-3
        N = np.cross(pt(p, np.clip(UU, 0, .99), VV+e)-pt(p, np.clip(UU, 0, .99), VV-e), pt(p, np.clip(UU, 0, .99)+e, VV)-pt(p, np.clip(UU, 0, .99)-e, VV)); N = nrm(N); N *= np.sign((N*np.array([0, .05, 1])).sum(-1, keepdims=True)); rows = [G]; NS = [N]; uv = [np.stack([UU, VV], -1)]
        if lip: rows.append((G[-1]+np.array([0, 0, -.022])*p['r']-(G[-1]-p['c'])*.02)[None]); NS.append(nrm(nrm(G[-1]-p['c'])+N[-1]*.2)[None]); uv.append(np.stack([UU[-1], VV[-1]*0+1], -1)[None])
        G = np.concatenate(rows); N = np.concatenate(NS); uv = np.concatenate(uv); c = np.array([pt(p, np.array([.5]), np.array([0.]))[0]]); P = np.concatenate([c, G.reshape(-1, 3)]); NN = np.concatenate([N[0].mean(0, keepdims=True), N.reshape(-1, 3)]); uv = np.concatenate([[[.5, 0]], uv.reshape(-1, 2)]); F = []; w = nu+1
        for i in range(nu): F += [0, 1+i, 2+i]
        for j in range(len(G)-1):
            for i in range(nu): a = 1+j*w+i; F += [a, a+w, a+1, a+1, a+w, a+w+1]
        ao = sky(tree, P, 40) if tree else np.ones(len(P)); m.add(P, NN, F, aV=np.concatenate([uv[:, :1]*p['nr']/16, uv[:, 1:], np.clip(ao*1.15, .05, 1)[:, None], np.full((len(P), 1), .5+.5*p['seed'])], 1))
    def stalk(m, p, sides, segs, tree):
        t = np.linspace(0, 1, segs+1); top = p['c']; C = lerp(p['foot'], top, t[:, None])+np.array([0, 0, -.10])*np.sin(t*np.pi)[:, None]*p['r']; w = lerp(.055, .026, t**.7)*(.45+.75*p['r'])
        if sides == 2: a = np.array([0, np.pi])
        else: a = np.arange(sides)/sides*TAU
        ring = np.stack([np.cos(a), 0*a, np.sin(a)], -1); P = (C[:, None]+ring[None]*w[:, None, None]).reshape(-1, 3); N = np.broadcast_to(ring if sides > 2 else np.array([[-.3, 0, 1.], [.3, 0, 1.]]), (segs+1, sides, 3)).reshape(-1, 3); F = []
        for j in range(segs):
            for i in range(sides if sides > 2 else 1): k = (i+1) % sides; a0, b0 = j*sides+i, j*sides+k; F += [a0, a0+sides, b0, b0, a0+sides, b0+sides]
        ao = sky(tree, P, 40) if tree else np.ones(len(P)); m.add(P, N, F, aV=np.concatenate([np.zeros((len(P), 1)), np.repeat(t, sides)[:, None], np.clip(ao*1.15, .05, 1)[:, None], np.zeros((len(P), 1))], 1))
    def build(per, nv, lip, sides, segs, tree):
        m = Mesh(); [(plate(m, p, per*(1 if i == 0 else .75), max(nv-(i > 0), 1), lip, tree), stalk(m, p, sides, segs, tree)) for i, p in enumerate(plates)]; return m.done()
    tree = bvh(build(4, 7, True, 5, 4, None))
    return [build(4, 7, True, 5, 4, tree), build(2, 2, False, 3, 2, tree), build(.62, 1, False, 2, 1, tree)]
FRONDS = [[(0, .66, .62, 13), (.52, .36, .3, 8), (-.46, .27, .25, 7)], [(-.2, .7, .52, 11), (.42, .5, .44, 10), (.05, .24, .24, 7)], [(.05, .52, .66, 15), (-.6, .26, .24, 7)], [(.1, .86, .42, 10), (-.36, .58, .38, 9), (.44, .42, .34, 8), (-.1, .24, .24, 7)]]

def write(path, shapes):
    data = b''; meta = []
    def put(a):
        nonlocal data; data += b'\0'*(-len(data) % 4); at = len(data); data += a.tobytes(); return at
    for lods in shapes:
        L = []
        for m in lods:
            n = len(m.v); assert n < 65536 and np.abs(m.v).max() < 1.99, (n, np.abs(m.v).max()); L.append([['position', 'i16', put(np.round(m.v*16383.5).astype('<i2')), n, 3], ['normal', 'i8', put(np.concatenate([np.round(m.n*127), np.zeros((n, 1))], 1).astype(np.int8)), n, 4]]
                +[[k, 'u8', put(np.round(np.clip(a, 0, 1)*255).astype(np.uint8)), n, 4] if k == 'aC' or 'aC' in m.a else [k, 'i16', put(np.round(np.clip(a, 0, 1)*32767).astype('<i2')), n, 4] for k, a in m.a.items()]+[['index', 'u16', put(m.f.astype('<u2').ravel()), m.f.size, 1]])
        meta.append(L)
    j = json.dumps(meta, separators=(',', ':')).encode(); j += b' '*(-len(j) % 4); open(path, 'wb').write(struct.pack('<I', len(j))+j+data); return 4+len(j)+len(data)

ALL = {'tussock': (tussock, TUSSOCKS), 'frond': (frond, FRONDS)}
argv = sys.argv[sys.argv.index('--')+1:]; out = argv[0]
for name in argv[1:] or ALL:
    f, L = ALL[name]; S = [f(11+i, o) for i, o in enumerate(L)]; b = write(f'{out}/{name}.bin', S); print('PLANT', name, b//1024, 'KB', [[len(m.f) for m in s] for s in S], 'height', [round(float(s[0].v[:, 1].max()), 2) for s in S], 'half width', [round(float(np.abs(s[0].v[:, 0]).max()), 2) for s in S])
