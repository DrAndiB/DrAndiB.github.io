"""Step 3: writes what the page loads.   python pack.py WORKDIR solids|grounds [name ...]
   solids: art/NAME.bin (three meshes per shape) and art/NAME.webp (four grey squares per shape: two of the surface direction, hollow shading, tone)
   grounds: art/g-NAME.webp (four grey squares: slope x, slope z, tone, hollow shading)"""
import sys, json, struct, pathlib
import numpy as np
from PIL import Image
ART = pathlib.Path(__file__).resolve().parents[2]/'demos/alien-worlds/art'; ART.mkdir(exist_ok=True)
u8 = lambda a: np.uint8(np.clip(np.rint(a*255), 0, 255))
def solids(work, name, q=80):
    Z = np.load(work/f'solids/{name}.npz'); B = np.load(work/f'solids/{name}-baked.npz'); n = int(Z['n']); sq = []; blob = bytearray(); meta = []
    for k in range(n):
        m = Z[f'm{k}']; ao = B[f'ao{k}']; ao = np.where(np.isfinite(ao), ao, 1); sq.append([u8(m[..., 0]*.5+.5), u8(m[..., 1]*.5+.5), u8(ao), u8(m[..., 2])]); lods = []
        for l in range(3):
            v = B[f'v{k}_{l}']; f = B[f'f{k}_{l}']; o = len(blob); blob += np.int16(np.rint(np.clip(v/2, -1, 1)*32767)).tobytes(); blob += b'\0'*(-len(blob) % 4); i = len(blob); blob += np.uint16(f).tobytes(); blob += b'\0'*(-len(blob) % 4); lods.append([o, len(v), i, f.size])
        meta.append(dict(size=m.shape[0], cen=float(B['cen']) if 'cen' in B else 0, lods=lods))
    small = [s for s, m in zip(sq, meta) if m['size'] == 256]; big = [s for s, m in zip(sq, meta) if m['size'] == 512]; H = 256*(-(-len(small)*4//8))+512*len(big); im = np.zeros((H, 2048), np.uint8); y = 0; c = 0
    for s in small:
        for a in s: im[c//8*256:c//8*256+256, c % 8*256:c % 8*256+256] = a; c += 1
    y = 256*(-(-c//8))
    for s in big:
        for j, a in enumerate(s): im[y:y+512, j*512:j*512+512] = a
        y += 512
    Image.fromarray(im).save(ART/f'{name}.webp', quality=q, method=6); j = json.dumps(meta, separators=(',', ':')).encode(); j += b' '*(-len(j) % 4); (ART/f'{name}.bin').write_bytes(struct.pack('<I', len(j))+j+bytes(blob)); print(name, im.shape, f'{(ART/f"{name}.webp").stat().st_size/1e3:.0f} KB + {(ART/f"{name}.bin").stat().st_size/1e3:.0f} KB')
def grounds(work, name, q=72):
    a = np.load(work/f'grounds/{name}.npy'); im = np.block([[u8(a[..., 0]*.5+.5), u8(a[..., 1]*.5+.5)], [u8(a[..., 2]), u8(a[..., 3])]]); Image.fromarray(im).save(ART/f'g-{name}.webp', quality=q, method=6); print(name, im.shape, f'{(ART/f"g-{name}.webp").stat().st_size/1e3:.0f} KB')
if __name__ == '__main__':
    work = pathlib.Path(sys.argv[1]); kind = sys.argv[2]; names = sys.argv[3:] or [p.stem.replace('-baked', '') for p in sorted((work/kind).glob('*-baked.npz' if kind == 'solids' else '*.npy'))]
    for n in names: globals()[kind](work, n)
