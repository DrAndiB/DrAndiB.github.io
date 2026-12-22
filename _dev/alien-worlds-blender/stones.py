"""Step 1 of the solids (stones, reef blocks, tufa towers, microbial mounds, cushion plants): shapes, written as distance maps.
   python stones.py WORKDIR [kit ...]     then bake.py in Blender, then pack.py"""
import os, sys, pathlib, time
os.environ["OMP_NUM_THREADS"] = os.environ["OPENBLAS_NUM_THREADS"] = "1"
import numpy as np
from rockform import *
TAU = np.pi*2
def S(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def blob(d, R, sq=(1, 1, 1), amp=.2, f=1.2): sq = np.array(sq); r = 1/np.linalg.norm(d/sq, axis=-1); return r*(1+amp*fbm(d*f+R.uniform(0, 50, 3), 3))
def P(r, d): return r[..., None]*d
def joints(R, skew=.18):
    a = unit(R)*.35+np.array([0, 1, 0]); a /= np.linalg.norm(a); b = np.cross(a, unit(R)); b /= np.linalg.norm(b); c = np.cross(a, b); J = [a, b, c]; return [j/np.linalg.norm(j) for j in (j+R.normal(size=3)*skew for j in J)]
def grain(r, d, R, amp=.007, f=9, oct=5, gain=.62): return r*(1+amp*fbm(P(r, d)*f+R.uniform(0, 50, 3), oct, gain))
def pits(r, d, R, amp, f, frac=.5, sharp=.5): f1, _, i = cells(P(r, d)*f+R.uniform(0, 9, 3), R.randint(200)); return r-amp*S(sharp, 0, f1)*(i < frac)*(.4+.6*i/frac)
def beds(r, d, R, b, amp=.03, f=5):      # layers of different hardness, seen on the broken sides
    p = P(r, d); y = p@b+.05*fbm(p*1.5, 2); h = np.interp(y*f+50, np.arange(0, 100, .25), nd.gaussian_filter1d(R.uniform(-1, 1, 400), .8)*2); side = 1-np.abs(normals(wear(r, d, .04), d)@b); return r*(1+amp*h*S(.25, .8, side))
def exits(d, C, rad):      # union of balls, seen from the middle: the farthest exit point
    o = np.zeros(d.shape[:-1])
    for c, q in zip(C, rad): t = d@c; disc = t*t-(c@c)+q*q; m = disc > 0; o[m] = np.maximum(o[m], t[m]+np.sqrt(disc[m]))
    return o

def shard(d, R, big):      # rock broken by an impact: irregular, sharp, a few pits
    r = blob(d, R, R.uniform(.85, 1.2, 3), .25)*1.25; r = fracture(r, d, R, 13, .6, 1.3, rough=.025, roughf=1.5); r = fracture(r, d, R, 45, .13, 1.2, rough=.014, roughf=4); r = fracture(r, d, R, 240, .035, 1.2, rough=.007, roughf=9)
    r = wear(r, d, .003); r = grain(r, d, R, .012, 8); return pits(r, d, R, .02, 7, .22)
def block(d, R, big):      # jointed, bedded mountain rock
    J = joints(R); r = blob(d, R, (1.15, 1, 1.05), .16)*1.3; r = fracture(r, d, R, 14, .5, 1.4, J, .25, .03, 1.6); r = beds(r, d, R, J[0], .05, 5); r = fracture(r, d, R, 110, .15, 1.3, J, .4, .016, 5); r = fracture(r, d, R, 260, .04, 1.2, J, .6, .008, 10)
    r = wear(r, d, .007); return grain(r, d, R, .011, 10)
def vent(d, R, big):       # desert stone, planed and polished by blown sand
    r = blob(d, R, (1.1, .95, 1.05), .22)*1.25; r = fracture(r, d, R, 14, .5, 1.5, rough=.03, roughf=1.7); r = fracture(r, d, R, 70, .15, 1.3, rough=.014); r = wear(r, d, .022); r = fracture(r, d, R, 5, .16, 2.5, rough=.02, roughf=1.5, up=.35); r = wear(r, d, .01)
    w = unit(R)*[1, .2, 1]; w /= np.linalg.norm(w); p = P(r, d); a = p-(p@w)[..., None]*w*.86; r = r-.013*S(.1, .5, ridged(a*4+R.uniform(0, 9, 3), 2)); r = pits(r, d, R, .035, 6, .3, .45); return grain(r, d, R, .007, 14)
def till(d, R, big):       # carried by a glacier: blunt, planed, scratched
    r = blob(d, R, (1.15, .85, 1), .18)*1.2; r = fracture(r, d, R, 12, .45, 1.5, rough=.03, roughf=1.6); r = wear(r, d, .07); r = fracture(r, d, R, 30, .08, 1.2, rough=.014); r = wear(r, d, .02)
    w = unit(R); p = P(r, d); a = p-(p@w)[..., None]*w*.95; r = r-.006*S(.25, .8, ridged(a*16, 2))*S(-.1, .3, noise(p*1.4)); r = fracture(r, d, R, 26, .035, 1.2, rough=.008); return grain(r, d, R, .008, 11)
def clinker(d, R, big):    # torn, spiny crust of a rubbly lava flow, full of gas bubbles
    r = blob(d, R, R.uniform(.85, 1.2, 3), .3, 1.4); r = fracture(r, d, R, 11, .45, 1.4, rough=.06, roughf=2.2); o = R.uniform(0, 50, 3); p = P(r, d); f1, f2, i = cells(p*2.3+o, 3); r = r*(1+.16*(i-.5)-.05*S(.12, 0, f2-f1)); p = P(r, d); r = r+.1*(ridged(p*2.4+o, 3)-.5)+.035*np.maximum(ridged(p*6+o, 2)-.5, 0)*2
    r = fracture(r, d, R, 40, .1, 1.2, rough=.03, roughf=5); r = pits(r, d, R, .05, 5, .28, .42); r = pits(r, d, R, .026, 11, .5, .42); r = pits(r, d, R, .011, 24, .6, .45); return grain(r, d, R, .016, 9, 4, .6)
def cobble(d, R, big):     # water ice, rolled round in methane rivers
    r = blob(d, R, (R.uniform(1, 1.3), .85, 1), .16)*1.06; r = fracture(r, d, R, 6, .25, 1.6, rough=.02, roughf=1.5); r = wear(r, d, .11); r = fracture(r, d, R, 14, .03, 1.1, rough=.006); r = wear(r, d, .012); r = pits(r, d, R, .02, 9, .18, .4)
    q = np.abs(noise(P(r, d)*1.3+R.uniform(0, 50, 3))+.3*noise(P(r, d)*5)); r = r-.014*S(.03, 0, q); return grain(r, d, R, .004, 12, 4)
def ice(d, R, big):        # clear, hard ice: large smooth breaks with ripples running out from the point of impact
    J = joints(R, .3); r = blob(d, R, (1.1, 1.05, 1), .12)*1.3; r = fracture(r, d, R, 15, .55, 1.4, J, .5, .025, 1.3); r = fracture(r, d, R, 60, .17, 1.2, J, .6, .01, 2.5); r = fracture(r, d, R, 240, .05, 1.15, rough=.004, roughf=5)
    p = P(r, d); c = unit(R)*1.1; r = r-.004*np.sin(np.linalg.norm(p-c, axis=-1)*46)*S(-.1, .4, noise(p*1.6+3)); q = np.abs((p@J[0])+.12*fbm(p*2, 3)-.1); r = r-.03*S(.02, 0, q); q = np.abs((p@J[1])+.1*fbm(p*2+9, 3)+.25); r = r-.02*S(.014, 0, q); r = wear(r, d, .003); return grain(r, d, R, .0035, 14)
def reef(d, R, big):       # limestone built by colonies: knobs, pores, a few broken faces with the layers showing
    n = 90; C = np.array([unit(R) for _ in range(n)])*R.uniform(.55, .85, (n, 1))*[1.05, .9, 1.05]; r = np.maximum(exits(d, C, R.uniform(.16, .42, n)), .72*blob(d, R, amp=.1)); r = wear(r, d, .012); r0 = r; J = joints(R); r = fracture(r, d, R, 7, .3, 1.3, J, .3, .03, 3); r = beds(r, d, R, J[0], .05, 6); cut = r < r0*.985
    f1, f2, i = cells(P(r, d)*13+R.uniform(0, 9, 3), 11); star = .026*S(.46, .1, f1)-.012*S(.5, .3, f1)*S(.18, .3, f1); r = r-np.where(cut, .35, 1.)*star; r = pits(r, d, R, .06, 4.5, .3, .42); return grain(r, d, R, .008, 14, 4)
def tufa(d, R, big):       # lake-bed tower: spires fused from knobs of carbonate, with flutes and shelves. Made at its true height, 2.9 times the drawn one
    Y = 2.9; K = []; ra = []; e = d*[1, Y, 1]; L = np.linalg.norm(e, axis=-1); e = e/L[..., None]; o = np.array([0, CEN['tufa']*Y, 0]); nt = 2+R.randint(3); a0 = R.uniform(0, TAU)
    tops = [(0, 0, R.uniform(2.3, 2.75), R.uniform(.62, .8))]+[(np.cos(a0+k*2.1)*R.uniform(.5, .86), np.sin(a0+k*2.1)*R.uniform(.5, .86), R.uniform(.7, 2.3), R.uniform(.36, .58)) for k in range(nt+1)]
    for x, z, h, w0 in tops:
        lx, lz = R.uniform(-.2, .2, 2); ph = R.uniform(0, TAU); tp = R.uniform(1.5, 2.6)
        def at(t): return np.array([x*(1-.25*t)+lx*t, t*h, z*(1-.25*t)+lz*t]), w0*(1-.66*t**tp)*(1+.2*np.sin(t*h*4.2+ph))
        for t in np.linspace(0, 1, 26): c, w = at(t); K.append(c-o); ra.append(max(w, .1))
        for _ in range(int(210*h/2.6)): t = R.uniform(0, 1)**.8; c, w = at(t); a = R.uniform(0, TAU); K.append(c+[np.cos(a)*w*.9, 0, np.sin(a)*w*.9]-o); ra.append(R.uniform(.06, .24)*(1-.35*t))
    r = np.maximum(exits(e, np.array(K), ra), .2); r = wear(r, e, .004); r = r*(1+.09*fbm((r[..., None]*e)*1.1+R.uniform(0, 50, 3), 3)); p = r[..., None]*e; f1, _, _ = cells(p*5, 5); r = r+.05*(1-f1); p = r[..., None]*e; f1, _, _ = cells(p*12, 9); r = r+.022*(1-f1); fl = ridged(p*[3.4, .6, 3.4]+7, 3); r = r-.05*S(.6, .9, fl); r = pits(r, e, R, .05, 6, .35, .45); return grain(r, e, R, .018, 9, 4)/L
def mound(d, R, big):      # microbial mound: a wide foot, lobes, a crinkled top, thin layers on the flanks
    o = np.array([0, CEN['mound'], 0]); n = 5+R.randint(4); C = [(0, .46, 0)]; q = [.58]
    for k in range(n): a = k/n*TAU+R.uniform(-.35, .35); s = R.uniform(.29, .42); u = R.uniform(.4, .56); C.append((np.cos(a)*u, R.uniform(.24, .52), np.sin(a)*u)); q.append(s)
    r = exits(d, np.array(C)-o, q); hz = np.hypot(d[..., 0], d[..., 2]); foot = np.where(d[..., 1] < 0, np.minimum((CEN['mound']+.1)/np.maximum(-d[..., 1], 1e-3), .7/np.maximum(hz+d[..., 1]*.55, 1e-3)), 0); r = np.maximum(r, foot*(1+.07*noise(d*3+R.uniform(0, 50, 3)))); r = wear(r, d, .03); r = r*(1+.07*fbm(d*2.1+R.uniform(0, 50, 3), 3)); p = P(r, d)
    lay = np.sin((p[..., 1]*24+np.hypot(p[..., 0], p[..., 2])*3+2.2*fbm(p*2, 3))*1.3); flank = S(.96, .6, np.abs(normals(r, d)[..., 1])); r = r*(1+.016*lay*flank+.03*noise(np.stack([p[..., 0]*2, p[..., 1]*8, p[..., 2]*2], -1))*flank)
    f1, f2, i = cells(p*7, 21); r = r+.045*(1-f1)*(1-.55*flank); f1, f2, i = cells(P(r, d)*16, 22); r = r+.014*(1-f1); r = pits(r, d, R, .05, 4.5, .16, .35); return grain(r, d, R, .008, 15, 4)
def cushion(d, R, big):    # cushion plant: a dense dome of hundreds of small rosettes
    r = blob(d, R, (1, .95, 1), .16, 1.5); p = P(r, d); g = p*8.5+R.uniform(0, 9, 3); f1, f2, i = cells(g, 31, .8); r = r+.05*np.sqrt(np.maximum(1-(f1/.62)**2, 0)); g = P(r, d)*26; f1, f2, _ = cells(g, 33); r = r+.022*(1-f1)-.01*S(.12, 0, f2-f1); return r

KITS = dict(shard=(shard, 3, 2), block=(block, 3, 2), vent=(vent, 3, 2), till=(till, 3, 2), clinker=(clinker, 3, 2), cobble=(cobble, 3, 2), ice=(ice, 3, 2), reef=(reef, 2, 2), tufa=(tufa, 0, 3), mound=(mound, 0, 3), cushion=(cushion, 0, 2))
CEN = {'tufa': .4, 'mound': .3}      # height of the middle above the foot
STAND = {'tufa': 2.9, 'mound': 1., 'cushion': .62}      # these stand on the ground; the number is the height they are drawn at
def tone(name, r, d):      # light edges, dark hollows, and patches; 0.5 is neutral
    c = np.clip(curvature(r, d, .02)*5, -1, 1)*.5+np.clip(curvature(r, d, .07)*3, -1, 1)*.35; p = P(r, d); t = .5+.3*c+.1*fbm(p*2.2+5, 4)
    if name == 'cushion': _, _, i = cells(p*8.5, 31, .8); t = t+.25*(i-.5)
    if name in ('reef', 'mound'): _, _, i = cells(p*3.1, 41); t = t+.12*(i-.5)
    return np.clip(t, 0, 1)
def make(job):
    name, k = job; fn, ns, nb = KITS[name]; n = 1024 if k >= ns else 512; d = octa_dirs(n).astype(np.float32); R = np.random.RandomState(1000+100*list(KITS).index(name)+k); r = fn(d, R, k >= ns); r = r if name in STAND else r/np.sqrt((r**2).mean())
    nr = normals(r, d); T, B = frame(d); m = np.concatenate([np.stack([(nr*T).sum(-1), (nr*B).sum(-1)], -1), tone(name, r, d)[..., None]], -1); return name, k, down(r, 2).astype(np.float32), down(m, 2).astype(np.float32)
if __name__ == '__main__':
    import multiprocessing as mp
    work = pathlib.Path(sys.argv[1]); work.mkdir(exist_ok=True, parents=True); names = sys.argv[2:] or list(KITS); jobs = sorted(((n, k) for n in names for k in range(KITS[n][1]+KITS[n][2])), key=lambda j: j[1] < KITS[j[0]][1]); out = {n: {} for n in names}; t0 = time.time()
    with mp.Pool(min(12, len(jobs))) as pool:
        for name, k, r, m in pool.imap_unordered(make, jobs):
            o = out[name]; o[f'r{k}'] = r; o[f'm{k}'] = m; print(f'{name} {k} radius {r.min():.2f}..{r.max():.2f}  {time.time()-t0:.0f} s', flush=True)
            if len(o) == 2*sum(KITS[name][1:]): np.savez(work/f'{name}.npz', stand=STAND.get(name, 0), cen=CEN.get(name, 0), n=sum(KITS[name][1:]), **o)
