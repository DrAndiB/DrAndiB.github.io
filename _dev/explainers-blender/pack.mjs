/* Compresses the modelled parts of one explainer.   node pack.mjs <work folder> <name> <page folder> [--tools FOLDER]
   npm tools come from <tools>/npm: @gltf-transform/core, extensions, functions 4.5.1, meshoptimizer 1.3.0, sharp */
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { writeFileSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';

const [work, name, page, ...rest] = process.argv.slice(2), i = rest.indexOf('--tools'), tools = i < 0 ? work : rest[i + 1];
const req = createRequire(path.resolve(tools, 'npm', 'x.js')), use = async n => import(pathToFileURL(req.resolve(n)));
const { NodeIO } = await use('@gltf-transform/core'), { ALL_EXTENSIONS } = await use('@gltf-transform/extensions'), { meshopt } = await use('@gltf-transform/functions');
const { MeshoptEncoder, MeshoptDecoder } = await use('meshoptimizer'), sharp = (await use('sharp')).default; await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });

const doc = await io.read(path.join(work, name + '-raw.glb'));
await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 16, quantizeNormal: 8, quantizeTexcoord: 12 }));
const out = path.join(page, name + '.glb'), png = path.join(work, name + '-ao.png'), pic = path.join(page, name + '-ao.webp'); writeFileSync(out, await io.writeBinary(doc));
if (existsSync(png)) await sharp(png).greyscale().webp({ quality: 82, effort: 6 }).toFile(pic);
const back = await io.read(out); let tris = 0;
for (const n of back.getRoot().listNodes()) {
  const p = n.getMesh()?.listPrimitives()[0]; if (!p) continue; const k = p.getAttribute('_KIT'); if (p.getMode() === 4) tris += p.getIndices().getCount() / 3;
  if (k) { const a = k.getArray(); for (let j = 0; j < a.length; j += 4) if (a[j + 2] % 16) throw new Error('palette numbers changed in ' + n.getName()); }
}
console.log(name, tris, 'triangles,', Math.round(statSync(out).size / 1024), 'KB', existsSync(png) ? '+ picture ' + Math.round(statSync(pic).size / 1024) + ' KB' : '');
