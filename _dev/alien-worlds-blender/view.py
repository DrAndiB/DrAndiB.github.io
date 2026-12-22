"""Preview of the solids:  blender -b --factory-startup --python view.py -- WORKDIR out.png kit ..."""
import bpy, sys, pathlib, math
sys.path.insert(0, str(pathlib.Path(__file__).parent)); sys.dont_write_bytecode = True
import numpy as np
A = sys.argv[sys.argv.index('--')+1:]; work = pathlib.Path(A[0]); src = (pathlib.Path(__file__).parent/'bake.py').read_text(); exec(src[src.index('def corner_dirs'):src.index('bpy.ops.wm.read_factory_settings')])
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices(); sc.cycles.device = 'GPU'; sc.cycles.samples = 48; sc.cycles.use_denoising = True
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.35, .42, .55, 1); sc.world.node_tree.nodes['Background'].inputs[1].default_value = .5
mt = bpy.data.materials.new('m'); mt.use_nodes = True; b = mt.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.35, .31, .27, 1); b.inputs['Roughness'].default_value = .9
kits = A[2:]; cols = 0
for j, kit in enumerate(kits):
    Z = np.load(work/f'{kit}.npz'); st = float(Z['stand']); cols = max(cols, int(Z['n']))
    for k in range(int(Z['n'])):
        V, F, UV = solid(Z[f'r{k}'].astype(np.float64)); V = V*[1, st or 1, 1]; V[:, 1] += float(Z['cen'])*st if 'cen' in Z else 0; V[:, 1] = np.maximum(V[:, 1], 0 if st else -9); me = mesh('s', np.stack([V[:, 0], -V[:, 2], V[:, 1]], -1), F); me.shade_smooth(); me.materials.append(mt); o = bpy.data.objects.new('s', me); sc.collection.objects.link(o); o.location = (k*2.9, 0, -j*2.9-(1 if st else 0)); o.scale = (.75 if st > 2 else 1,)*3
s = bpy.data.lights.new('s', 'SUN'); s.energy = 4; s.angle = .01; so = bpy.data.objects.new('s', s); so.rotation_euler = (math.radians(55), 0, math.radians(-55)); sc.collection.objects.link(so)
c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = max(cols, len(kits))*2.9; co = bpy.data.objects.new('c', c); sc.collection.objects.link(co); co.rotation_euler = (math.radians(78), 0, 0); cx = (cols-1)*1.45; cz = -(len(kits)-1)*1.45; co.location = (cx, -40*math.sin(math.radians(78)), cz+40*math.cos(math.radians(78))); sc.camera = co
sc.render.resolution_x = 330*cols; sc.render.resolution_y = 330*len(kits); sc.render.filepath = A[1]; bpy.ops.render.render(write_still=True)
