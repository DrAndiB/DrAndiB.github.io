"""Step 2 of the solids, in Blender: hollow shading (ambient occlusion) on the full surface, and three meshes of falling detail.
   blender -b --factory-startup --python bake.py -- WORKDIR kit ..."""
import bpy, sys, pathlib, time
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).parent)); sys.dont_write_bytecode = True
work, *kits = sys.argv[sys.argv.index('--')+1:]; work = pathlib.Path(work)
def corner_dirs(n):
    u = np.arange(n+1)/n*2-1; X, Z = np.meshgrid(u, u); Y = 1-np.abs(X)-np.abs(Z); neg = Y < 0; sx = np.where(X >= 0, 1, -1); sz = np.where(Z >= 0, 1, -1); x = np.where(neg, (1-np.abs(Z))*sx, X); z = np.where(neg, (1-np.abs(X))*sz, Z); d = np.stack([x, Y, z], -1); return d/np.linalg.norm(d, axis=-1, keepdims=True)
def fold(a):      # one texel of border, folded
    n = a.shape[0]; o = np.empty((n+2, n+2), a.dtype); o[1:-1, 1:-1] = a; o[0, 1:-1] = a[0, ::-1]; o[-1, 1:-1] = a[-1, ::-1]; o[1:-1, 0] = a[::-1, 0]; o[1:-1, -1] = a[::-1, -1]; o[0, 0] = a[-1, -1]; o[-1, -1] = a[0, 0]; o[0, -1] = a[-1, 0]; o[-1, 0] = a[0, -1]; return o
def mesh(name, V, F):
    me = bpy.data.meshes.new(name); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype(np.float32).ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel().astype(np.int32)); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(len(F), dtype=np.int32)*F.shape[1]); me.update(calc_edges=True); return me
def solid(r):      # closed mesh over the whole map: texel corners, the folded border welded
    n = r.shape[0]; w = fold(r); c = (w[:-1, :-1]+w[1:, :-1]+w[:-1, 1:]+w[1:, 1:])/4; V = (c[..., None]*corner_dirs(n)).reshape(-1, 3); I = np.arange((n+1)**2).reshape(n+1, n+1)
    J = I.copy(); h = n//2; J[0, h+1:] = I[0, :h][::-1]; J[-1, h+1:] = I[-1, :h][::-1]; J[h+1:, 0] = I[:h, 0][::-1]; J[h+1:, -1] = I[:h, -1][::-1]; J[0, -1] = J[-1, 0] = J[-1, -1] = J[0, 0]
    F = np.stack([J[:-1, :-1], J[1:, :-1], J[1:, 1:], J[:-1, 1:]], -1).reshape(-1, 4); UV = np.stack(np.meshgrid(np.arange(n+1)/n, np.arange(n+1)/n), -1).reshape(-1, 2); Fu = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4)
    used = np.unique(J); mp = np.full(len(V), -1); mp[used] = np.arange(len(used)); return V[used], mp[F], UV[Fu].reshape(-1, 2)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
for v in pr.devices: v.use = v.type == 'OPTIX'
sc.cycles.device = 'GPU'; sc.cycles.samples = 160; sc.cycles.use_denoising = False; sc.world = bpy.data.worlds.new('w'); sc.world.light_settings.distance = .9; sc.render.bake.margin = 0
for kit in kits:
    Z = np.load(work/f'{kit}.npz'); stand = float(Z['stand']); cen = float(Z['cen']) if 'cen' in Z else 0.; fl = -cen*(stand or 1); out = {}; t0 = time.time()
    for k in range(int(Z['n'])):
        r = Z[f'r{k}'].astype(np.float64); n = r.shape[0]; V, F, UV = solid(r); hi = np.array([1, stand or 1, 1]); me = mesh('s', V*hi, F); ob = bpy.data.objects.new('s', me); sc.collection.objects.link(ob); me.shade_smooth()
        uv = me.uv_layers.new(name='uv'); uv.data.foreach_set('uv', UV.astype(np.float32).ravel()); im = bpy.data.images.new('ao', n, n, float_buffer=True, is_data=True); mt = bpy.data.materials.new('m'); mt.use_nodes = True; nd = mt.node_tree.nodes.new('ShaderNodeTexImage'); nd.image = im; mt.node_tree.nodes.active = nd; me.materials.append(mt); gp = None
        if stand: gp = bpy.data.objects.new('g', mesh('g', np.array([[-9, fl+.03, -9], [-9, fl+.03, 9], [9, fl+.03, 9], [9, fl+.03, -9]], float), np.array([[0, 1, 2, 3]]))); sc.collection.objects.link(gp)
        bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob; bpy.ops.object.bake(type='AO', use_clear=True, margin=0); a = np.empty(n*n*4, np.float32); im.pixels.foreach_get(a); out[f'ao{k}'] = a.reshape(n, n, 4)[..., 0]
        # three levels of detail; for those that stand on the ground, everything below it is dropped first
        for lv, tris in enumerate((2200, 460, 96) if n > 300 else (900, 230, 60)):
            m2 = mesh('l', V*hi, F); o2 = bpy.data.objects.new('l', m2); sc.collection.objects.link(o2); bpy.context.view_layer.objects.active = o2; o2.select_set(True)
            if stand:
                bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.bisect(plane_co=(0, fl-.12, 0), plane_no=(0, 1, 0), clear_inner=True); bpy.ops.object.mode_set(mode='OBJECT')
            md = o2.modifiers.new('t', 'TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='t'); md = o2.modifiers.new('d', 'DECIMATE'); md.ratio = tris/len(o2.data.polygons); bpy.ops.object.modifier_apply(modifier='d')
            m2 = o2.data; m2.calc_loop_triangles(); v = np.empty(len(m2.vertices)*3, np.float32); m2.vertices.foreach_get('co', v); f = np.empty(len(m2.loop_triangles)*3, np.int32); m2.loop_triangles.foreach_get('vertices', f); out[f'v{k}_{lv}'] = v.reshape(-1, 3)/hi+[0, cen, 0]; out[f'f{k}_{lv}'] = f.reshape(-1, 3); bpy.data.objects.remove(o2); bpy.data.meshes.remove(m2)
        bpy.data.objects.remove(ob); bpy.data.meshes.remove(me); bpy.data.images.remove(im); bpy.data.materials.remove(mt)
        if gp: bpy.data.objects.remove(gp)
        print('BAKED', kit, k, [len(out[f'f{k}_{l}']) for l in range(3)], f'ao {out[f"ao{k}"].mean():.2f}  {time.time()-t0:.0f} s', flush=True)
    np.savez(work/f'{kit}-baked.npz', cen=cen, **out)
