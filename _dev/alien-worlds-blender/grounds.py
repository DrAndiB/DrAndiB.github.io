"""Ground tiles, in Blender: a repeating surface with thousands of modelled stones on it, seen from straight above.
   blender -b --factory-startup --python grounds.py -- WORKDIR [name ...]     (needs the solids of stones.py)
   Result: WORKDIR/grounds/NAME.npy, 1024 x 1024 x 4: slope x, slope z (as the two parts of a unit normal), tone, hollow shading."""
import bpy, sys, pathlib, math, time
sys.path.insert(0, str(pathlib.Path(__file__).parent)); sys.dont_write_bytecode = True
import numpy as np
A = sys.argv[sys.argv.index('--')+1:]; work = pathlib.Path(A[0]); src = (pathlib.Path(__file__).parent/'bake.py').read_text(); exec(src[src.index('def corner_dirs'):src.index('bpy.ops.wm.read_factory_settings')])
PX = 1024; NB = 1024; PAD = 72      # picture, grid cells of the base per tile, cells of margin around it
_G = np.random.RandomState(5).uniform(0, 2*np.pi, (512, 512)); TAU = 2*np.pi
def pn(u, v, per, seed=0):      # repeating gradient noise, u and v in tiles
    x = u*per; y = v*per; i = np.floor(x).astype(int); j = np.floor(y).astype(int); fx = x-i; fy = y-j; a = fx**3*(fx*(fx*6-15)+10); b = fy**3*(fy*(fy*6-15)+10); r = 0
    for p in (0, 1):
        for q in (0, 1): g = _G[((i+p) % per+seed*37) % 512, ((j+q) % per+seed*91) % 512]; r = r+(np.cos(g)*(fx-p)+np.sin(g)*(fy-q))*(a if p else 1-a)*(b if q else 1-b)
    return r*1.5
def fb(u, v, per, o=5, g=.5, seed=0): return sum(g**k*pn(u, v, per*2**k, seed+k) for k in range(o))
def rd(u, v, per, o=4, g=.5, seed=0): return sum(g**k*(1-np.abs(pn(u, v, per*2**k, seed+k))*2) for k in range(o))/sum(g**k for k in range(o))
def cell(u, v, per, seed=0, jit=.9):      # repeating cells: distance to the nearest edge between cells, to the nearest point, and a number per cell
    R = np.random.RandomState(seed); O = .5+(R.uniform(size=(per, per, 2))-.5)*jit; I = R.uniform(size=(per, per)); x = u*per; y = v*per; i = np.floor(x).astype(int); j = np.floor(y).astype(int); f1 = np.full(u.shape, 99.); bx = np.zeros(u.shape); by = bx.copy(); idn = bx.copy()
    for p in range(-2, 3):
        for q in range(-2, 3): a = (i+p) % per; b = (j+q) % per; dx = i+p+O[a, b, 0]-x; dy = j+q+O[a, b, 1]-y; d = np.hypot(dx, dy); m = d < f1; f1 = np.where(m, d, f1); bx = np.where(m, dx, bx); by = np.where(m, dy, by); idn = np.where(m, I[a, b], idn)
    e = np.full(u.shape, 99.)
    for p in range(-2, 3):
        for q in range(-2, 3): a = (i+p) % per; b = (j+q) % per; dx = i+p+O[a, b, 0]-x; dy = j+q+O[a, b, 1]-y; ex = dx-bx; ey = dy-by; l = np.hypot(ex, ey); m = l > 1e-6; e = np.where(m, np.minimum(e, ((bx+dx)*ex+(by+dy)*ey)/2/np.where(m, l, 1)), e)
    return e, f1, idn, bx, by
def S(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
class Tile:
    def __init__(s, L, seed): s.L = L; s.R = np.random.RandomState(seed); n = NB+2*PAD+1; g = (np.arange(n)-PAD)/NB; s.u, s.v = np.meshgrid(g, g); s.h = np.zeros_like(s.u); s.tone = np.full_like(s.u, .5); s.st = []
    def at(s, x, y): return s.h[int(round(y % 1*NB))+PAD, int(round(x % 1*NB))+PAD]
    def scatter(s, kit, count, lo, hi, power=2., sink=.35, mask=None, tone=(.3, .75), squash=(.6, 1), stack=0., tilt=.5, shapes=None):      # sizes are radii in metres
        for _ in range(count):
            x, y = s.R.uniform(size=2)
            if mask is not None and mask[int(y*NB)+PAD, int(x*NB)+PAD] < s.R.uniform(): continue
            r = lo*(1-s.R.uniform()*(1-(lo/hi)**power))**(-1/power); k = s.R.choice(shapes or KN[kit]); sq = s.R.uniform(*squash); s.st.append((kit, k, x, y, s.at(x, y)-r*sq*sink+r*s.R.uniform(0, 1)*stack, r, sq, s.R.uniform(-tilt, tilt), s.R.uniform(-tilt, tilt), s.R.uniform(0, TAU), s.R.uniform(*tone)))
KN = {}; ME = {}
def stones():
    for p in (work/'solids').glob('*.npz'):
        if p.stem.endswith('-baked'): continue
        Z = np.load(p); KN[p.stem] = list(range(int(Z['n'])))
def stone_mesh(kit, k, fine):
    key = (kit, k, fine)
    if key not in ME: r = np.load(work/f'solids/{kit}.npz')[f'r{k}'].astype(np.float64); f = r.shape[0]//(128 if fine else 48 if r.shape[0] % 48 == 0 else 32); r = r.reshape(r.shape[0]//f, f, -1, f).mean((1, 3)); V, F, _ = solid(r); me = mesh('st', np.stack([V[:, 0], V[:, 2], V[:, 1]], -1), F[:, ::-1]); me.shade_smooth(); me.materials.append(MAT); ME[key] = me
    return ME[key]

# ---- the grounds. h in metres
def craters(t, n, lo, hi, p=1.8):
    for _ in range(n):
        x, y = t.R.uniform(size=2); D = lo*(1-t.R.uniform()*(1-(lo/hi)**p))**(-1/p); a = t.R.uniform(); dx = (t.u-x+.5) % 1-.5; dy = (t.v-y+.5) % 1-.5; q = np.hypot(dx, dy)*t.L/(D/2)*(1+.12*pn(t.u, t.v, 12, 3)); de = D*.2*(1-.75*a); ri = D*.05*(1-.7*a); t.h += np.where(q < 1, ri-(de+ri)*(1-np.clip(q, 0, 1)**2.4), ri*np.clip(q, 1, 9)**-3.*S(2.6, 1.5, q))
def regolith(): t = Tile(2.4, 1); t.h += .03*fb(t.u, t.v, 3, 5, .5)+.008*fb(t.u, t.v, 24, 5, .62, 7); craters(t, 60, .05, .5); t.h += .004*fb(t.u, t.v, 90, 3, .7, 3); t.tone += .1*fb(t.u, t.v, 5, 4, .55, 9); t.scatter('shard', 3800, .004, .06, 2.1, .3); t.scatter('shard', 9000, .0025, .007, 2, .2, tone=(.35, .65)); return t
def gravel(): t = Tile(2.4, 2); m = S(-.35, .35, fb(t.u, t.v, 4, 3, .5, 4)); t.h += .022*fb(t.u, t.v, 3, 4)+.0025*fb(t.u, t.v, 70, 4, .6, 3); t.tone += .06*fb(t.u, t.v, 6, 3, .5, 9); t.scatter('vent', 11000, .006, .065, 2.0, .42, .2+.8*m, (.1, .58), (.5, .85), tilt=.3); t.scatter('vent', 12000, .003, .009, 2, .3, .25+.75*m, (.2, .7)); return t
def till(): t = Tile(2.4, 3); t.h += .03*fb(t.u, t.v, 3, 5, .5)+.003*fb(t.u, t.v, 60, 4, .6, 3); t.scatter('till', 5200, .008, .09, 1.9, .45, None, (.2, .85), (.55, .9), .5); t.scatter('till', 14000, .003, .011, 2, .3, None, (.25, .75)); return t
def clinker(): t = Tile(2.4, 4); t.h += .06*fb(t.u, t.v, 4, 4, .55)-.03; t.tone -= .2; t.scatter('clinker', 5200, .02, .12, 1.7, .5, None, (.25, .7), (.6, 1), 1.3, 1.5); t.scatter('clinker', 9000, .006, .024, 2, .3, None, (.2, .7), (.6, 1), 1.6, 1.5); return t
def ropes():      # smooth lava skin pushed into folds, lobe over lobe
    t = Tile(3.2, 5); w1 = .045*fb(t.u, t.v, 4, 4, .5, 2); w2 = .045*fb(t.u, t.v, 4, 4, .5, 6); e, f, i, bx, by = cell(t.u+w1, t.v+w2, 4, 12, .85); a = .6+(i-.5)*1.5; lon = -bx*np.cos(a)-by*np.sin(a); lat = -bx*np.sin(a)+by*np.cos(a); ph = (lon+lat*lat*1.5)*(6.5+3*i)+i*9+.55*fb(t.u, t.v, 7, 3, .5, 3); s = np.abs(np.sin(ph*np.pi)); fold = np.sqrt(np.clip(1-(1-s)**2, 0, 1)); am = S(-.75, .1, lon)*S(.015, .13, e)*S(-.5, .2, fb(t.u, t.v, 5, 2, .5, 21)+.25)
    t.h += .13*np.sqrt(np.clip(e*1.7, 0, .45))+.05*(i-.5)+.032*fold*am+.02*fb(t.u, t.v, 7, 4, .5, 5); st = pn(t.u+.3*w1, t.v, 60, 8); t.h += .003*st+.0022*fb(t.u, t.v, 80, 4, .6, 4); w3 = .012*fb(t.u, t.v, 16, 4, .6, 31); w4 = .012*fb(t.u, t.v, 16, 4, .6, 35); ce, _, ci, _, _ = cell(t.u+w2*.8+w3, t.v+w1*.8+w4, 5, 33); ck = S(.02, .002, ce)*S(-.05, .35, fb(t.u, t.v, 6, 3, .5, 41)+.05); t.h -= .05*ck; t.tone += .1*(i-.5)+.1*fb(t.u, t.v, 5, 4, .5, 1)-.3*ck+.16*(fold-.6)*am; t.scatter('clinker', 300, .006, .03, 2, .3, None, (.3, .6)); return t
def crust():      # skin on a lava lake: plates with rucked edges. The tone is the glow: 1 where the melt shows
    t = Tile(9, 6); w1 = .035*fb(t.u, t.v, 5, 4, .55, 2); w2 = .035*fb(t.u, t.v, 5, 4, .55, 6); e, f, i, bx, by = cell(t.u+w1, t.v+w2, 5, 41); e2, f2, i2, _, _ = cell(t.u+w2*.8, t.v+w1*.8, 13, 43); open2 = i2 > .62; a = i*TAU; q = (bx*np.cos(a)+by*np.sin(a))*7+.6*fb(t.u, t.v, 9, 3); s = np.abs(np.sin(q*np.pi)); gap = .035+.05*S(-.2, .5, fb(t.u, t.v, 4, 2, .5, 9)); g1 = S(gap*1.6, gap*.5, e); g2 = S(.05, .012, e2)*open2*.8; g = np.maximum(g1, g2)
    t.h += .1*S(0, .3, e)+.07*np.exp(-((e-.1)/.05)**2)+.05*s*S(.1, .3, e)*(i > .3)+.025*fb(t.u, t.v, 14, 4, .6, 3)+.03*rd(t.u, t.v, 22, 3, .5, 4)*S(.05, .2, e); t.h = t.h*(1-g)-.03*g; t.tone = np.clip(g+.16*S(.3, 0, e)*(1-g)+.05*(1-S(0, .3, e2)), 0, 1); return t
def icebed(): t = Tile(2.4, 7); t.h += .02*fb(t.u, t.v, 3, 4)+.0022*np.sin((t.v*17+1.2*fb(t.u, t.v, 3, 3, .5, 4))*TAU)+.0016*fb(t.u, t.v, 90, 3, .6, 3); m = S(-.4, .4, fb(t.u, t.v, 4, 3, .5, 8)); t.scatter('cobble', 2600, .01, .085, 1.9, .4, .2+.8*m, (.45, .95), (.55, .85), tilt=.25); t.scatter('cobble', 9000, .003, .011, 2, .3, None, (.35, .85), (.6, .9)); return t
def frost(): t = Tile(1.8, 8); t.h += .035*fb(t.u, t.v, 4, 4, .45)+.012*rd(t.u, t.v, 9, 3, .5, 4)+.003*fb(t.u, t.v, 60, 4, .65, 3); t.tone += .1*fb(t.u, t.v, 6, 4, .5, 9); t.scatter('ice', 14000, .0025, .009, 2, .25, None, (.35, .75), (.7, 1.2), tilt=1.5); t.scatter('ice', 420, .008, .035, 2, .4, None, (.3, .7), tilt=1); return t
def salt():      # polygons of salt crust with buckled ridges, the surface like popcorn
    t = Tile(4.5, 9); w1 = .02*fb(t.u, t.v, 6, 4, .55, 2); w2 = .02*fb(t.u, t.v, 6, 4, .55, 6); e, f, i, _, _ = cell(t.u+w1, t.v+w2, 5, 52, .8); rj = .55+.45*fb(t.u, t.v, 16, 3, .6, 3); ridge = np.exp(-(e/.05)**2)*np.clip(rj, 0, 1.4); t.h += .085*ridge-.02*S(.0, .3, e)+.02*(i-.5)*S(.02, .1, e); _, k1, _, _, _ = cell(t.u, t.v, 52, 53); _, k2, _, _, _ = cell(t.u, t.v, 120, 54); kn = S(-.25, .5, fb(t.u, t.v, 8, 3, .5, 4)+.9*ridge)
    t.h += .018*np.sqrt(np.clip(1-(k1/.75)**2, 0, 1))*kn+.006*np.sqrt(np.clip(1-(k2/.75)**2, 0, 1))*(.3+.7*kn)+.003*fb(t.u, t.v, 100, 3, .6, 5); t.tone += .32*ridge+.12*kn-.12*S(.1, .35, e)+.05*fb(t.u, t.v, 7, 3, .5, 1); return t
def alpine(): t = Tile(2.2, 10); hu = S(-.3, .45, fb(t.u, t.v, 5, 3, .5, 4)); _, k1, i1, _, _ = cell(t.u, t.v, 46, 63); t.h += .035*fb(t.u, t.v, 4, 4)+.03*hu+.012*hu*np.sqrt(np.clip(1-(k1/.72)**2, 0, 1))+.004*fb(t.u, t.v, 60, 4, .65, 3); t.tone += .12*(i1-.5)*hu+.07*fb(t.u, t.v, 8, 4, .5, 9)-.12*(1-hu); t.scatter('block', 1500, .006, .06, 2, .5, 1-.8*hu, (.4, .95), (.5, .85), tilt=.3); t.scatter('block', 6000, .003, .009, 2, .3, 1-.6*hu, (.35, .85)); t.hair = (7000, .012, .055, hu); return t
def mud():      # dried lake floor: plates with curled rims, large cracks and small
    t = Tile(2.6, 11); w1 = .016*fb(t.u, t.v, 6, 4, .55, 2); w2 = .016*fb(t.u, t.v, 6, 4, .55, 6); e, f, i, bx, by = cell(t.u+w1, t.v+w2, 11, 71, .85); e2, _, i2, _, _ = cell(t.u+w2, t.v+w1, 23, 72); c1 = S(.075, .03, e+.02*fb(t.u, t.v, 40, 3, .5, 3)); c2 = S(.045, .01, e2)*.5*S(.0, .45, fb(t.u, t.v, 9, 3, .5, 14)); c = np.maximum(c1, c2)
    t.h += .02*fb(t.u, t.v, 3, 3)+.02*np.exp(-(e/.13)**2)+.012*(i-.5)+(bx*np.cos(i*40)+by*np.sin(i*40))*.012+.0016*fb(t.u, t.v, 70, 4, .6, 3); t.h -= .045*c; t.tone += .16*(i-.5)+.08*fb(t.u, t.v, 9, 4, .5, 9)-.4*c+.1*np.exp(-(e/.13)**2)*(1-c); t.scatter('vent', 700, .003, .014, 2, .3, None, (.25, .7)); return t
ALL = dict(regolith=regolith, gravel=gravel, till=till, clinker=clinker, ropes=ropes, crust=crust, icebed=icebed, frost=frost, salt=salt, alpine=alpine, mud=mud)

bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
for v in pr.devices: v.use = v.type == 'OPTIX'
sc.cycles.device = 'GPU'; sc.cycles.use_denoising = False; sc.view_settings.view_transform = 'Raw'; sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '32'; sc.render.resolution_x = sc.render.resolution_y = PX; sc.world = bpy.data.worlds.new('w'); sc.cycles.max_bounces = 0
MAT = bpy.data.materials.new('m'); MAT.use_nodes = True; N = MAT.node_tree.nodes; Ln = MAT.node_tree.links; N.clear(); out = N.new('ShaderNodeOutputMaterial'); em = N.new('ShaderNodeEmission'); Ln.new(em.outputs[0], out.inputs[0]); ge = N.new('ShaderNodeNewGeometry'); sp = N.new('ShaderNodeSeparateXYZ'); Ln.new(ge.outputs['Normal'], sp.inputs[0]); cb = N.new('ShaderNodeCombineXYZ')
at = N.new('ShaderNodeAttribute'); at.attribute_name = 'tone'; oi = N.new('ShaderNodeObjectInfo'); ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'; so = N.new('ShaderNodeSeparateColor'); Ln.new(oi.outputs['Color'], so.inputs[0]); Ln.new(at.outputs['Fac'], ad.inputs[0]); Ln.new(so.outputs[0], ad.inputs[1])
for i in (0, 1): mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY_ADD'; mu.inputs[1].default_value = mu.inputs[2].default_value = .5; Ln.new(sp.outputs[i], mu.inputs[0]); Ln.new(mu.outputs[0], cb.inputs[i])      # light cannot be negative
Ln.new(ad.outputs[0], cb.inputs[2]); ao = N.new('ShaderNodeAmbientOcclusion'); ao.samples = 1
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; cam.clip_end = 50
def shoot(name, src, spp): Ln.new(src, em.inputs[0]); sc.cycles.samples = spp; f = work/'grounds'/f'_{name}.exr'; sc.render.filepath = str(f); bpy.ops.render.render(write_still=True); im = bpy.data.images.load(str(f)); im.colorspace_settings.name = 'Non-Color'; a = np.empty(PX*PX*4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); f.unlink(); return a.reshape(PX, PX, 4)
(work/'grounds').mkdir(exist_ok=True); stones()
for name in A[1:] or ALL:
    t0 = time.time(); t = ALL[name](); L = t.L; n = t.h.shape[0]; V = np.stack([t.u*L, t.v*L, t.h], -1).reshape(-1, 3); I = np.arange(n*n).reshape(n, n); me = mesh('base', V, np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4)); me.shade_smooth(); me.materials.append(MAT); a = me.attributes.new('tone', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.clip(t.tone, 0, 1).astype(np.float32).ravel()); obs = [bpy.data.objects.new('base', me)]; obs[0].color = (0, 0, 0, 1); made = [me]
    for kit, k, x, y, z, r, sq, rx, ry, rz, tn in t.st:
        m = stone_mesh(kit, k, r/L*PX > 9); e = r*1.5/L
        for ox in (-1, 0, 1):
            for oy in (-1, 0, 1):
                if not (-e < x+ox < 1+e and -e < y+oy < 1+e): continue
                o = bpy.data.objects.new('s', m); o.location = ((x+ox)*L, (y+oy)*L, z); o.scale = (r, r, r*sq); o.rotation_euler = (rx, ry, rz); o.color = (tn, 0, 0, 1); obs.append(o)
    if hasattr(t, 'hair'):      # dead blades lying about
        cnt, w, ln, mk = t.hair; vs = []; fs = []
        for _ in range(cnt):
            x, y = t.R.uniform(size=2)
            if mk[int(y*NB)+PAD, int(x*NB)+PAD] < t.R.uniform(.2, 1): continue
            a0 = t.R.uniform(0, TAU); l = t.R.uniform(.3, 1)*ln; b = t.R.normal()*1.2; ww = t.R.uniform(.0012, .003)
            for ox in (-1, 0, 1):
                for oy in (-1, 0, 1):
                    if not (-.03 < x+ox < 1.03 and -.03 < y+oy < 1.03): continue
                    b0 = len(vs); px = (x+ox)*L; py = (y+oy)*L; an = a0
                    for s in range(5): wd = ww*(1-s/4.6); hz = t.at((px/L) % 1, (py/L) % 1)+.004+.014*math.sin(s/4*math.pi)*l/ln; vs += [(px-math.sin(an)*wd, py+math.cos(an)*wd, hz), (px+math.sin(an)*wd, py-math.cos(an)*wd, hz)]; px += math.cos(an)*l/4; py += math.sin(an)*l/4; an += b/4
                    fs += [(b0+2*s+1, b0+2*s+3, b0+2*s+2, b0+2*s) for s in range(4)]
        m = mesh('hair', np.array(vs), np.array(fs)); m.materials.append(MAT); o = bpy.data.objects.new('hair', m); o.color = (.62, 0, 0, 1); obs.append(o); made.append(m)
    for o in obs: sc.collection.objects.link(o)
    cam.ortho_scale = L; co.location = (L/2, L/2, 10); ao.inputs['Distance'].default_value = L*.05; a = shoot(name, cb.outputs[0], 64); b = shoot(name+'a', ao.outputs['AO'], 256)
    z = np.empty((PX, PX, 4), np.float32); z[..., 0] = 1-2*a[..., 0]; z[..., 1] = 1-2*a[..., 1]; z[..., 2] = a[..., 2]; z[..., 3] = b[..., 0]; np.save(work/f'grounds/{name}.npy', z); print(f'GROUND {name}: {len(obs)} pieces, mean slope {np.hypot(z[..., 0], z[..., 1]).mean():.2f}, tone {z[..., 2].mean():.2f}, shading {z[..., 3].mean():.2f}, {time.time()-t0:.0f} s', flush=True)
    for o in obs: bpy.data.objects.remove(o)
    for m in made: bpy.data.meshes.remove(m)
