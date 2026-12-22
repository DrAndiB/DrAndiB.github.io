/* Ten Alien Worlds: loads the modelled parts (stones, plants, grounds, smoke, planets) from art/. How they are made: _dev/alien-worlds-blender in the site's repository.
   Everything is fetched per world, on arrival, and let go on leaving, so that a phone never holds more than one world; the browser's own cache serves the next visit. Pictures hold plain numbers, not colours: each is cut into grey squares, one per channel. */
import * as THREE from 'three';
const DIR = new URL('art/', import.meta.url), kept = new Map(), held = new Set();
const once = (k, f) => { if (!kept.has(k)) kept.set(k, f().catch(e => { kept.delete(k); throw e; })); return kept.get(k); };
async function grab(name) { for (let t = 0; ; t++) try { const r = await fetch(new URL(name, DIR)); if (!r.ok) throw new Error(name + ': ' + r.status); return r; } catch (e) { if (t > 1) throw e; await new Promise(f => setTimeout(f, 500 << t)); } }
async function pixels(name) {
  const bmp = await createImageBitmap(await (await grab(name)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), c = document.createElement('canvas'), w = c.width = bmp.width, h = c.height = bmp.height;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bmp, 0, 0); bmp.close(); const d = new Uint32Array(g.getImageData(0, 0, w, h).data.buffer), o = new Uint8Array(w * h); for (let i = 0; i < o.length; i++) o[i] = d[i]; c.width = c.height = 1; return { w, h, d: o };   // the red byte of each pixel
}
/* four grey squares → one layer of an RGBA stack */
function weave(img, sq, out, at, n) { for (let c = 0; c < 4; c++) { const [x0, y0] = sq[c]; for (let y = 0, k = at + c; y < n; y++) for (let x = 0, s = (y0 + y) * img.w + x0; x < n; x++, k += 4, s++) out[k] = img.d[s]; } }
function stack(data, n, layers, repeat, aniso = 1) { const t = new THREE.DataArrayTexture(data, n, n, layers); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; t.needsUpdate = true; held.add(t); return t; }
/* A kit of solids: every shape in three meshes of falling detail, all reading one map that is looked up by direction from the shape's middle. */
const solids = name => once(name, async () => {
  const [buf, img] = await Promise.all([grab(name + '.bin').then(r => r.arrayBuffer()), pixels(name + '.webp')]), jl = new DataView(buf).getUint32(0, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, jl))), o0 = 4 + jl, kit = { small: [], big: [] }; let y0 = 0, c = 0;
  for (const [key, n] of [['small', 256], ['big', 512]]) {
    const list = meta.filter(m => m.size === n), data = new Uint8Array(n * n * 4 * Math.max(list.length, 1)); if (n === 512) y0 = Math.ceil(c / 8) * 256;
    list.forEach((m, i) => {
      const sq = [0, 1, 2, 3].map(j => n === 256 ? [(c + j) % 8 * 256, ((c + j) >> 3) * 256] : [j * 512, y0 + i * 512]); if (n === 256) c += 4; weave(img, sq, data, i * n * n * 4, n);
      kit[key].push({ key: name, cen: m.cen, lods: m.lods.map(([vo, vn, fo, fn]) => { const q = new Int16Array(buf, o0 + vo, vn * 3), p = new Float32Array(vn * 3), l = new Float32Array(vn * 2); for (let k = 0; k < p.length; k++) p[k] = q[k] / 16383.5; for (let k = 0; k < vn; k++) { l[k * 2] = i; l[k * 2 + 1] = m.cen; }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aLay', new THREE.BufferAttribute(l, 2)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, o0 + fo, fn), 1)); g.computeVertexNormals(); return g; }) });
    });
    if (list.length) { const t = { value: stack(data, n, list.length, false, 2) }; kit[key].forEach(s => { s.map = t; }); }
  }
  return kit;
});
const grounds = (names, aniso) => once('g:' + names, async () => { const n = 1024, data = new Uint8Array(n * n * 4 * names.length), im = await Promise.all(names.map(m => pixels(`g-${m}.webp`))); im.forEach((g, i) => weave(g, [[0, 0], [n, 0], [0, n], [n, n]], data, i * n * n * 4, n)); return stack(data, n, names.length, true, aniso); });
const picture = (name, colour) => once(name, async () => { const t = new THREE.Texture(await createImageBitmap(await (await grab(name)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })); t.flipY = false; if (colour) t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; held.add(t); return t; });
/* Plants: ready meshes with colours, three levels of detail each. */
const plants = name => once('p:' + name, async () => {
  const buf = await (await grab(name + '.bin')).arrayBuffer(), jl = new DataView(buf).getUint32(0, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, jl))), o0 = 4 + jl, T = { i8: Int8Array, u8: Uint8Array, i16: Int16Array, u16: Uint16Array };
  return meta.map(s => ({ key: name, lods: s.map(a => { const g = new THREE.BufferGeometry(); for (const [nm, ty, off, count, size] of a) { const b = new THREE.BufferAttribute(new T[ty](buf, o0 + off, count * size), size, nm !== 'index'); if (nm === 'index') g.setIndex(b); else if (nm === 'position') { const p = new Float32Array(b.array.length); for (let k = 0; k < p.length; k++) p[k] = b.array[k] / 16383.5; g.setAttribute(nm, new THREE.BufferAttribute(p, 3)); } else g.setAttribute(nm, b); } return g; }) }));
});
export function dropArt() { held.forEach(t => t.dispose()); held.clear(); kept.clear(); }
/* want = { kits: [...], ground: [...], plants: [...], pics: { name: [file, isColour] } } */
export async function loadArt(want, renderer) {
  const o = { pic: {} }, jobs = []; if (!want) return o;
  for (const k of want.kits || []) jobs.push(solids(k).then(v => { o[k] = v; }));
  for (const k of want.plants || []) jobs.push(plants(k).then(v => { o[k] = v; }));
  if (want.ground) jobs.push(grounds(want.ground, Math.min(renderer.capabilities.getMaxAnisotropy(), 6)).then(v => { o.ground = v; }));
  for (const k in want.pics || {}) jobs.push(picture(...want.pics[k]).then(v => { o.pic[k] = v; }));
  await Promise.all(jobs); return o;
}
