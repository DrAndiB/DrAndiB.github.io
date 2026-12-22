"""Shapes of stones as distance maps: for each direction from the middle, how far away is the surface.
A stone is made the way nature makes it: a block is broken along random or jointed planes, large pieces first, then ever smaller chips, and is then worn by abrasion.
All maps are octahedral squares (up = +Y in the middle of the square, the underside in the four corners)."""
import numpy as np
from scipy import ndimage as nd

def octa_dirs(n):
    u = (np.arange(n)+.5)/n*2-1; X, Z = np.meshgrid(u, u); Y = 1-np.abs(X)-np.abs(Z); neg = Y < 0
    x = np.where(neg, (1-np.abs(Z))*np.where(X >= 0, 1, -1), X); z = np.where(neg, (1-np.abs(X))*np.where(Z >= 0, 1, -1), Z); d = np.stack([x, Y, z], -1); return d/np.linalg.norm(d, axis=-1, keepdims=True)
def wrap(a, k):      # border of k texels, folded the way the octahedron folds
    n = a.shape[0]; o = np.empty((n+2*k, n+2*k)+a.shape[2:], a.dtype); o[k:-k, k:-k] = a; r = a[::-1, ::-1]
    o[:k, k:-k] = a[:k][::-1, ::-1]; o[-k:, k:-k] = a[-k:][::-1, ::-1]; o[k:-k, :k] = a[:, :k][::-1, ::-1]; o[k:-k, -k:] = a[:, -k:][::-1, ::-1]
    o[:k, :k] = a[-k:, -k:]; o[-k:, -k:] = a[:k, :k]; o[:k, -k:] = a[-k:, :k]; o[-k:, :k] = a[:k, -k:]; return o
def octa_uv(d): d = d/np.abs(d).sum(-1, keepdims=True); x, y, z = d[..., 0], d[..., 1], d[..., 2]; neg = y < 0; return np.stack([np.where(neg, (1-np.abs(z))*np.where(x >= 0, 1, -1), x), np.where(neg, (1-np.abs(x))*np.where(z >= 0, 1, -1), z)], -1)*.5+.5
def look(m, d): n = m.shape[0]; uv = octa_uv(d)*n-.5+2; w = wrap(m, 2); return nd.map_coordinates(w, [uv[..., 1], uv[..., 0]], order=1, mode='nearest')

# ---- noise in space
_P = np.random.RandomState(7).permutation(256); _P = np.concatenate([_P, _P, _P]); _G = np.random.RandomState(8).normal(size=(256, 3)); _G /= np.linalg.norm(_G, axis=1, keepdims=True)
def noise(p):
    i = np.floor(p).astype(int); f = p-i; i &= 255; u = f*f*f*(f*(f*6-15)+10); r = 0
    for c in range(8):
        o = np.array([c & 1, c >> 1 & 1, c >> 2]); h = _P[_P[_P[(i[..., 0]+o[0]) & 255]+((i[..., 1]+o[1]) & 255)]+((i[..., 2]+o[2]) & 255)]; w = np.prod(np.where(o, u, 1-u), -1); r = r+w*((f-o)*_G[h]).sum(-1)
    return r*1.6
def fbm(p, oct=5, gain=.5, lac=2.03): return sum(gain**k*noise(p*lac**k+k*17.3) for k in range(oct))
def ridged(p, oct=4, gain=.5): return sum(gain**k*(1-np.abs(noise(p*2.03**k+k*11.7))*2) for k in range(oct))/sum(gain**k for k in range(oct))
def cells(p, seed=0, jit=1.):      # distance to the nearest and second nearest seed point, and the nearest one's number
    i = np.floor(p).astype(int); f1 = np.full(p.shape[:-1], 9.); f2 = f1.copy(); idn = np.zeros(p.shape[:-1])
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            for c in (-1, 0, 1):
                q = i+np.array([a, b, c]); h = _P[_P[_P[(q[..., 0]+seed) & 255]+(q[..., 1] & 255)]+(q[..., 2] & 255)]; o = np.stack([_P[h], _P[h+61], _P[h+127]], -1)/255.; d = np.linalg.norm(q+.5+(o-.5)*jit-p, axis=-1)
                m = d < f1; f2 = np.where(m, f1, np.minimum(f2, d)); idn = np.where(m, h/255., idn); f1 = np.where(m, d, f1)
    return f1, f2, idn

def unit(R): v = R.normal(size=3); return v/np.linalg.norm(v)
def chop(r, d, n, h, tex=None):      # cut everything beyond the plane n·x = h away; tex(points) makes the fracture surface uneven
    c = d@n; m = (c > .02) & (r*c > h-.12*abs(h)-.02)
    if not m.any(): return r
    cm = c[m]; dm = d[m]; q = np.minimum(h/cm, r[m]*1.0)
    if tex is not None:
        for _ in range(2): q = np.minimum((h+tex(dm*q[:, None]))/cm, 9)
    r = r.copy(); r[m] = np.minimum(r[m], np.maximum(q, .05)); return r
def support(r, d, n): return (r*(d@n)).max()
def fracture(r, d, R, count, size, power=1.6, joints=None, stray=.25, rough=.012, roughf=5., up=None):
    """count chips, the largest taking `size` of the stone's radius off, sizes falling off with a power law"""
    for k in range(count):
        e = size*((k+1)**(-1/power)); off = R.uniform(0, 99, 3)
        if joints is not None and R.uniform() > stray: n = joints[R.randint(len(joints))]*R.choice([-1, 1]); n = n+R.normal(size=3)*.09; n /= np.linalg.norm(n)
        else: n = unit(R)
        if up is not None and n[1] < up: n[1] = abs(n[1])
        a = rough*min(1, e/size*2+.25); h = support(r, d, n)-e*R.uniform(.5, 1.2); r = chop(r, d, n, h, lambda p, a=a, off=off: a*fbm(p*roughf+off, 4, .55))
    return r
def solidify(r, d, it, k=.5, keep=0.):      # abrasion: corners wear faster than faces
    n = r.shape[0]; r0 = r.copy()
    for _ in range(it): w = wrap(r[..., None]*d, 1); av = (w[:-2, 1:-1]+w[2:, 1:-1]+w[1:-1, :-2]+w[1:-1, 2:])/4; r = r+k*(((av*d).sum(-1))-r); r = np.maximum(r, r0*keep) if keep else r
    return r
def wear(r, d, amount, res=None):      # the same at a set scale: smooth on a coarse map, keep the fine texture that is there
    n = r.shape[0]; s = amount*n/6.28; w = wrap(r, min(n//2-1, int(4*s)+2)); k = min(n//2-1, int(4*s)+2); return nd.gaussian_filter(w, s)[k:-k, k:-k]

def frame(d): x, y, z = d[..., 0], d[..., 1], d[..., 2]; a = 1/(1+np.maximum(y, -.9999)); return np.stack([1-x*x*a, -x, -x*z*a], -1), np.stack([-x*z*a, -z, 1-z*z*a], -1)
def normals(r, d):
    p = r[..., None]*d; w = wrap(p, 1); du = w[1:-1, 2:]-w[1:-1, :-2]; dv = w[2:, 1:-1]-w[:-2, 1:-1]; n = np.cross(dv, du); n /= np.linalg.norm(n, axis=-1, keepdims=True)+1e-12; s = np.sign((n*d).sum(-1, keepdims=True)); return n*np.where(s == 0, 1, s)
def curvature(r, d, s):      # >0 on edges, <0 in hollows, at the scale s (in radii)
    n = r.shape[0]; p = r[..., None]*d; k = max(1, int(s*n/3.1)); w = wrap(p, 3*k+1); q = np.stack([nd.gaussian_filter(w[..., c], k) for c in range(3)], -1)[3*k+1:-3*k-1, 3*k+1:-3*k-1]; return ((p-q)*normals(r, d)).sum(-1)/s
def down(a, f): n = a.shape[0]//f; return a[:n*f, :n*f].reshape((n, f, n, f)+a.shape[2:]).mean((1, 3))
