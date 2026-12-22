/* Pilot: puts the parts built in Blender into the radial engine, on top of the unchanged machine definition.
   The definition builds its rows of instances as always; this file swaps their geometry and material. Explode, motion, cutaway, picking and the blueprint look therefore stay those of the definition.
   ?v=old starts with the old engine and loads nothing extra. */
import { THREE, start } from '../exploded.js';
import machine from '../radial-engine/radial-engine.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const { Matrix4, Vector3, Quaternion } = THREE, DEG = Math.PI / 180, SETS = ['barrel', 'head', 'small', 'cases', 'rear', 'moving'];
/* the tappet guides are modelled in the pushrods' frame (as in the definition), their rows stand upright 9 degrees to either side */
const guide = s => { const B = new Vector3(s < 0 ? -.145 : -.125, .164 * Math.cos(9 * DEG), s * .164 * Math.sin(9 * DEG)), d = new Vector3(-.078, .612, s * .055).sub(B).normalize();
  return new Matrix4().makeRotationX(-s * 9 * DEG).multiply(new Matrix4().makeTranslation(B.x, B.y, B.z)).multiply(new Matrix4().makeRotationFromQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d))); };
/* part id + material key + instance count of a row in the definition (#2: the second one like it) -> name of the mesh in the GLB,
   with a matrix if it has to be moved first; null hides the row, because another mesh already contains it */
const SWAP = {
  'prop steel 1': 'hub', 'prop lip 2': 'blade', 'nose caseGrey 1': 'nose', 'nose steel 1': 'thrust', 'nose caseGrey 9': ['guide', guide(-1)], 'nose caseGrey 9#2': ['guide', guide(1)],
  'cam steel 1': 'cam', 'cam gold 1': null, 'cam steel 1#2': null, 'push steel 18': 'push', 'tubes black 18': 'tube', 'rock steel 18': 'rock', 'valve nickel 18': 'valve',
  'head alu 9': 'head', 'barrel gunmetal 9': 'barrel', 'piston alu 9': 'piston', 'master steel 1': 'master', 'link tiDark 8': 'link', 'crank steel 1': 'crank', 'crank tiDark 1': null,
  'case caseGrey 1': 'case', 'case caseGrey 1#2': ['case', new Matrix4().makeRotationY(Math.PI)], 'imp alu 1': 'impeller', 'blower caseGrey 1': 'blower', 'blower black 9': 'pipe',
  'ign gold 1': 'ring', 'ign gold 9': null, 'ign ceramic 9': 'plugs', 'ign black 2': 'magneto', 'acc caseGrey 1': 'acc', 'acc castDark 1': 'starter', 'acc castDark 1#2': 'generator', 'acc blueAnod 1': 'pump', 'carb castAl 1': 'carb', 'carb gold 1': null };
const rows = [], maps = {}, seen = {}, made = new Set(); let ctx, scene, rim, oldEnv, newEnv, geos = null, on = false, note = '', cut = false;

/* New parts are closed or lie against each other, so only their outer side is drawn. In the cutaway one looks inside. */
const sides = c => { cut = c; for (const m of made) { m.side = c ? THREE.DoubleSide : THREE.FrontSide; m.needsUpdate = true; } };
const edges = new Map(), edgesOf = g => { if (!edges.has(g)) edges.set(g, new THREE.EdgesGeometry(g, 32)); return edges.get(g); };

const wrapped = { ...machine,
  materials: (std, phy) => ({ ...machine.materials(std, phy), ...Object.fromEntries(SETS.map(n => ['hd-' + n, () => maps[n].clone()])) }),
  build(c) {
    ctx = c; scene = c.scene; oldEnv = scene.environment; rim = scene.children.find(o => o.isDirectionalLight && !o.castShadow);
    const rt = machine.build({ ...c, reg(pc, mesh) { row(pc, mesh); return c.reg(pc, mesh); }, add(pc, geom, k) { const m = c.add(pc, geom, k); row(pc, m); return m; } });
    return { ...rt, step(dt, s) { if (s.cut !== cut) sides(s.cut); rt.step(dt, s); } };
  } };
function row(pc, mesh) {
  const k = Object.keys(pc.mats).find(k => pc.mats[k] === mesh.material), n = `${pc.part.id} ${k} ${mesh.count ?? 1}`, i = seen[n] = (seen[n] || 0) + 1, id = i > 1 ? `${n}#${i}` : n;
  if (!(id in SWAP)) { console.warn('no new part for', id); return; }
  const [name, matrix] = [SWAP[id]].flat(); rows.push({ pc, mesh, name, matrix, geo: mesh.geometry, mat: mesh.material });
}

async function load() {
  const ktx = new KTX2Loader().setTranscoderPath('../vendor/addons/libs/basis/'), probe = new THREE.WebGLRenderer({ canvas: document.createElement('canvas') }); ktx.detectSupport(probe); probe.dispose(); probe.forceContextLoss();
  const [g, env] = await Promise.all([new GLTFLoader().setKTX2Loader(ktx).setMeshoptDecoder(MeshoptDecoder).loadAsync('radial.glb'), new RGBELoader().loadAsync('studio.hdr')]); const out = {};
  env.mapping = THREE.EquirectangularReflectionMapping; newEnv = env;
  g.scene.updateMatrixWorld(true);
  g.scene.traverse(o => { if (!o.isMesh) return;
    const get = ['getX', 'getY', 'getZ'], n = o.material.name, geo = o.geometry.clone();
    for (const a of ['position', 'normal', 'uv']) { const s = geo.attributes[a]; if (!s) continue; const f = new Float32Array(s.count * s.itemSize); for (let i = 0; i < s.count; i++) for (let j = 0; j < s.itemSize; j++) f[i * s.itemSize + j] = s[get[j]](i); geo.setAttribute(a, new THREE.BufferAttribute(f, s.itemSize)); }
    geo.applyMatrix4(o.matrixWorld); out[o.name] = { geo, set: n }; maps[n] = o.material;
    for (const t of ['map', 'normalMap', 'roughnessMap']) if (o.material[t]) o.material[t].anisotropy = 4; });
  for (const r of rows) if (r.name) r.neu = r.matrix ? out[r.name].geo.clone().applyMatrix4(r.matrix) : out[r.name].geo;
  geos = out;
}
let loading = null;
async function choose(v) {      // the old engine stays on screen until the new parts are here, and also if they fail to load
  if (v && !geos) {
    bar.classList.add('busy'); note = 'loading'; window.__viewer.adapt(false);      // the stall while loading must not count as a slow device
    try { await (loading ??= load()); note = ''; } catch (e) { console.error(e); loading = null; note = 'failed'; return; } finally { bar.classList.remove('busy'); if (!window.__measuring) setTimeout(() => window.__viewer.adapt(true), 800); }
  }
  show(v);
}

function show(v) {
  on = v;
  for (const r of rows) {
    if (r.name === null) { r.mesh.visible = !v; continue; }
    const m = v ? ctx.M(r.pc, 'hd-' + geos[r.name].set) : r.mat; if (v && !made.has(m)) { made.add(m); m.side = cut ? THREE.DoubleSide : THREE.FrontSide; }
    r.mesh.geometry = v ? r.neu : r.geo; r.mesh.userData.real = m; if (ctx.st.mode !== 'blueprint') r.mesh.material = m;
  }
  if (newEnv) scene.environment = v ? newEnv : oldEnv;
  rim.color.set(v ? 0xc6d6f2 : 0x9cc2ff); rim.intensity = v ? 1 : 1.3;      // the new surfaces show the viewer's blue rim light much more strongly
  bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.v === 'new') === v));
  window.__viewer?.setMode(ctx.st.mode); window.__viewer?.setCut(ctx.st.cut);
  for (const { mesh } of rows) if (mesh.userData.edges) mesh.userData.edges.geometry = edgesOf(mesh.geometry);      // the blueprint look's lines were made once
}

const bar = document.createElement('div'); bar.id = 'ab'; bar.innerHTML = '<button type="button" data-v="old">Old</button><button type="button" data-v="new">New</button><output>– fps</output>';
document.body.append(bar);
bar.addEventListener('click', e => { const v = e.target.dataset?.v; if (v && (v === 'new') !== on) choose(v === 'new'); });
{ let n = 0, t = performance.now(); const f = now => { requestAnimationFrame(f); n++; if (now - t > 500) { bar.lastChild.textContent = note || Math.round(n * 1000 / (now - t)) + ' fps'; n = 0; t = now; } }; requestAnimationFrame(f); }

window.__ready = false;
const old = new URLSearchParams(location.search).get('v') === 'old';
start(wrapped); show(false); if (!old) await choose(true); window.__scene = scene; window.__ready = true;      // __scene: for measurements
