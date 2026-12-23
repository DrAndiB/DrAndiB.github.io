"""Baking and file output for the modelled parts of the explainers. Shapes come from ../quantum-blender/kitlib.py."""
import bpy, json, struct, time, zlib
import numpy as np


class Out:
    """picture: groups whose shading goes into one grey picture instead of the points; each has .uv, one array per put()."""

    def __init__(s, work, name, groups, picture=(), size=(2048, 1536), quick=False):
        s.work, s.name, s.groups, s.picture, s.size, s.quick, s.img = work, name, groups, list(picture), ((size[0] // 2, size[1] // 2) if quick else size), quick, None
        bpy.ops.wm.read_factory_settings(use_empty=True); s.sc = bpy.context.scene; s.every = []; n = 0
        for g in groups: s.obj(g); a = g.arr; n += len(a[2]); print(f'{g.name:10} {len(a[2]):7} triangles {len(a[0]):7} points {len(a[4]):6} lines {len(a[5]):6} fine lines')
        print('all', n, 'triangles', flush=True)

    def obj(s, g):
        V, N, F, K, L, X = g.join(); me = bpy.data.meshes.new(g.name); n = len(F); me.vertices.add(len(V)); me.vertices.foreach_set('co', np.c_[V[:, 0], -V[:, 2], V[:, 1]].astype(np.float32).ravel()); me.loops.add(n * 3); me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel())
        me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(0, n * 3, 3, dtype=np.int32)); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.ones(n, bool)); me.normals_split_custom_set_from_vertices(np.c_[N[:, 0], -N[:, 2], N[:, 1]].tolist())
        if g in s.picture: me.uv_layers.new(name='UVMap').data.foreach_set('uv', np.concatenate(g.uv)[F.ravel()].astype(np.float32).ravel())
        a = me.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = a; m = bpy.data.materials.new(g.name); m.use_nodes = True; me.materials.append(m)
        o = bpy.data.objects.new(g.name, me); s.sc.collection.objects.link(o); g.ob, g.arr = o, (V, N, F, K, L, X); s.every.append(o); return o

    def gpu(s):
        pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
        for d in pr.devices: d.use = d.type == 'OPTIX'
        s.sc.render.engine = 'CYCLES'; s.sc.cycles.device = 'GPU'; s.sc.world = bpy.data.worlds.new('w')

    def bake(s, g, seen, dist, n=512, region=None):
        """seen: other groups that throw shade. region: part of the picture that belongs to this group (u0, u1)."""
        t = time.time(); s.sc.world.light_settings.distance = dist; s.sc.cycles.samples = 32 if s.quick else n
        for o in s.every: o.hide_render = o not in [q.ob for q in (g, *seen)]
        bpy.ops.object.select_all(action='DESELECT'); g.ob.select_set(True); bpy.context.view_layer.objects.active = g.ob
        if g in s.picture:
            nt = g.ob.data.materials[0].node_tree; tx = nt.nodes.new('ShaderNodeTexImage'); im = tx.image = bpy.data.images.new('ao', *s.size, float_buffer=True, is_data=True); nt.nodes.active = tx; s.sc.render.bake.target = 'IMAGE_TEXTURES'
            bpy.ops.object.bake(type='AO', margin=8, margin_type='EXTEND', use_clear=True); a = np.empty(s.size[0] * s.size[1] * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(s.size[1], s.size[0], 4)[..., 0]
            if s.img is None: s.img = np.ones_like(a)
            u0, u1 = (round(u * s.size[0]) for u in region or (0, 1)); s.img[:, u0:u1] = a[:, u0:u1]
        else:
            s.sc.render.bake.target = 'VERTEX_COLORS'; bpy.ops.object.bake(type='AO', use_clear=True); a = np.empty(len(g.arr[0]) * 4, np.float32); g.ob.data.color_attributes['ao'].data.foreach_get('color', a); a = a.reshape(-1, 4)[:, 0]; g.arr[3][:, 0] = np.clip(a * 255 + .5, 0, 255)
        print(f'baked {g.name} in {time.time() - t:.0f} s, mean {a.mean():.2f}', flush=True)

    def write(s, extras=None):
        if s.img is not None:
            a = np.flipud((np.clip(s.img, 0, 1) * 255 + .5).astype(np.uint8)); h, w = a.shape; ck = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
            open(f'{s.work}/{s.name}-ao.png', 'wb').write(b'\x89PNG\r\n\x1a\n' + ck(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 0, 0, 0, 0)) + ck(b'IDAT', zlib.compress(np.c_[np.zeros((h, 1), np.uint8), a].tobytes(), 6)) + ck(b'IEND', b''))
        J, B = dict(asset=dict(version='2.0', generator='explainers-blender'), scene=0, scenes=[dict(nodes=[], extras=extras or {})], nodes=[], meshes=[], accessors=[], bufferViews=[], buffers=[]), bytearray(); f4, u4 = np.dtype('<f4'), np.dtype('<u4')

        def acc(a, typ, norm=False, target=34962, box=False):
            a = np.ascontiguousarray(a); J['bufferViews'].append(dict(buffer=0, byteOffset=len(B), byteLength=a.nbytes, target=target)); B.extend(a.tobytes()); B.extend(b'\0' * (-len(B) % 4))
            d = dict(bufferView=len(J['bufferViews']) - 1, componentType={'<f4': 5126, '|u1': 5121, '<u4': 5125}[a.dtype.str], count=a.size if typ == 'SCALAR' else len(a), type=typ)
            if norm: d['normalized'] = True
            if box: d.update(min=a.min(0).tolist(), max=a.max(0).tolist())
            J['accessors'].append(d); return len(J['accessors']) - 1

        def node(name, prim): J['meshes'].append(dict(name=name, primitives=[prim])); J['nodes'].append(dict(name=name, mesh=len(J['meshes']) - 1)); J['scenes'][0]['nodes'].append(len(J['nodes']) - 1)
        for g in s.groups:
            V, N, F, K, L, X = g.arr; at = dict(POSITION=acc(V.astype(f4), 'VEC3', box=True), NORMAL=acc(N.astype(f4), 'VEC3'), _KIT=acc(K, 'VEC4', True))
            if g in s.picture: at['TEXCOORD_0'] = acc(np.concatenate(g.uv).astype(f4), 'VEC2')
            node(g.name, dict(attributes=at, indices=acc(F.ravel().astype(u4), 'SCALAR', target=34963), mode=4))
            for nm, l in (('lines', L), ('fine', X)):
                if len(l): u, inv = np.unique(np.round(l.reshape(-1, 3) / 1e-7).astype(np.int64), axis=0, return_inverse=True); node(f'{g.name}-{nm}', dict(attributes=dict(POSITION=acc((u * 1e-7).astype(f4), 'VEC3', box=True)), indices=acc(inv.reshape(-1).astype(u4), 'SCALAR', target=34963), mode=1))
        J['buffers'].append(dict(byteLength=len(B))); j = json.dumps(J).encode(); j += b' ' * (-len(j) % 4)
        open(f'{s.work}/{s.name}-raw.glb', 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(B)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(B), b'BIN\0') + bytes(B))
        bpy.ops.wm.save_as_mainfile(filepath=f'{s.work}/{s.name}.blend'); print('wrote', f'{s.name}-raw.glb', (28 + len(j) + len(B)) // 1024, 'KB')
