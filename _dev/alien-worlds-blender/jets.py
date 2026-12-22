"""Rimefall's jets: a record of what one vent throws out. python jets.py OUTDIR  →  OUTDIR/jet.webp
   Without air every grain keeps its direction and its speed, so a jet is fixed by its launches alone: whatever is at height h now left the vent h/v seconds ago (the shader looks it up there).
   The picture holds that record for four classes of grains side by side, fast to slow: across = direction (-1..1 of the jet's half angle), down = launch time (one full loop).
   A vent is a handful of cracks. Each points its own way, breathes with the pressure below it, chokes and bursts; the grains are launched one by one and counted."""
import sys, numpy as np
from PIL import Image
W, H = 256, 1024; R = np.random.default_rng(5)
def wave(n, lo, hi, p):
    """A loop of noise: random waves from lo to hi periods per loop, falling off with power p."""
    f = np.arange(lo, hi); s = np.zeros(n, complex); s[lo:hi] = f**-p*np.exp(1j*R.uniform(0, 2*np.pi, len(f))); w = np.fft.ifft(s).real; return w/w.std()
CLASS = [dict(n=16e6, crack=.030, wide=.10, gam=.75), dict(n=16e6, crack=.045, wide=.14, gam=1.05), dict(n=14e6, crack=.075, wide=.19, gam=1.3), dict(n=12e6, crack=.13, wide=.27, gam=1.0)]
M = 11; aim = R.normal(0, .20, M); aim -= aim.mean(); rate = np.exp(R.normal(0, .75, M)); breath = wave(H, 1, 40, .7)
own = [wave(H, 2, 170, .62) for _ in range(M)]; turn = [wave(H, 1, 12, 1.)*.007 for _ in range(M)]
out = []
for c in CLASS:
    acc = np.zeros(W*H)
    p = np.array([rate[m]*np.exp(c['gam']*(.55*breath+.95*own[m])) for m in range(M)]); share = p.sum(1)/p.sum()
    for m in range(M):
        n = int(c['n']*share[m]); cdf = np.cumsum(p[m]); t = np.searchsorted(cdf, R.uniform(0, cdf[-1], n))+R.uniform(0, 1, n)
        burst = R.uniform(0, 1, n) < .8; a = aim[m]+np.interp(t % H, np.arange(H), turn[m], period=H)+np.where(burst, R.normal(0, c['crack'], n), R.normal(0, c['wide'], n))
        x = np.floor((a*.5+.5)*W).astype(int); ok = (x >= 0) & (x < W); acc += np.bincount((t[ok].astype(int) % H)*W+x[ok], minlength=W*H)
    a = acc.reshape(H, W); k = np.fft.fft2(a); fy, fx = np.meshgrid(np.fft.fftfreq(H), np.fft.fftfreq(W), indexing='ij'); a = np.fft.ifft2(k*np.exp(-2*(np.pi**2)*(fy**2*1.4+fx**2*1.0))).real
    u = (np.arange(W)+.5)/W*2-1; a = np.maximum(a, 0)*np.clip((1-np.abs(u))/.22, 0, 1)**1.5; a /= np.percentile(a, 99.7); out.append(np.sqrt(np.clip(a, 0, 1)))                   # stored as its root, for the faint parts
im = np.concatenate(out, 1); Image.fromarray(np.round(im*255).astype(np.uint8)).save(sys.argv[1]+'/jet.webp', quality=74, method=6)
import os; print('JET', im.shape, os.path.getsize(sys.argv[1]+'/jet.webp')//1024, 'KB', [round(float((o**2).mean()), 3) for o in out])
if len(sys.argv) > 2: Image.fromarray(np.round(im*255).astype(np.uint8)).save(sys.argv[2])
