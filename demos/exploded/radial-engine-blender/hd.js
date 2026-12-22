/* Pilot: puts the parts built in Blender into the radial engine, on top of the unchanged machine definition.
   The definition builds its rows of instances as always; this file swaps geometry and material of the rows it has
   new parts for. Explode, motion, cutaway, picking and the blueprint look therefore stay those of the definition.
   ?v=old starts with the old engine and loads nothing extra. */
import { THREE, start } from '../exploded.js';
import machine from '../radial-engine/radial-engine.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

/* part id + material key + instance count of a row in the definition -> name of the mesh in the GLB; null hides the row */
const SWAP = { 'head alu 9': 'head', 'barrel gunmetal 9': 'barrel', 'tubes black 18': 'tube', 'ign ceramic 9': 'plugs', 'ign gold 9': null };
const rows = [], maps = {}; let ctx, scene, rim, oldEnv, newEnv, geos = null, on = false, note = '';

const wrapped = { ...machine,
  materials: (std, phy) => ({ ...machine.materials(std, phy), ...Object.fromEntries(['head', 'barrel', 'tube', 'plugs'].map(n => ['hd-' + n, () => maps[n].clone()])) }),
  build(c) {
    ctx = c; scene = c.scene; oldEnv = scene.environment; rim = scene.children.find(o => o.isDirectionalLight && !o.castShadow);
    return machine.build({ ...c, reg(pc, mesh) {
      const k = Object.keys(pc.mats).find(k => pc.mats[k] === mesh.material), id = `${pc.part.id} ${k} ${mesh.count ?? 1}`;
      if (id in SWAP) rows.push({ pc, mesh, name: SWAP[id], geo: mesh.geometry, mat: mesh.material });
      return c.reg(pc, mesh);
    } });
  } };

async function load() {
  const ktx = new KTX2Loader().setTranscoderPath('../vendor/addons/libs/basis/'), probe = new THREE.WebGLRenderer({ canvas: document.createElement('canvas') }); ktx.detectSupport(probe); probe.dispose(); probe.forceContextLoss();
  const [g, env] = await Promise.all([new GLTFLoader().setKTX2Loader(ktx).setMeshoptDecoder(MeshoptDecoder).loadAsync('radial.glb'), new RGBELoader().loadAsync('studio.hdr')]); const made = {};
  env.mapping = THREE.EquirectangularReflectionMapping; newEnv = env;
  g.scene.updateMatrixWorld(true);
  g.scene.traverse(o => { if (!o.isMesh) return;
    const get = ['getX', 'getY', 'getZ'], n = o.material.name, geo = o.geometry.clone();
    for (const a of ['position', 'normal', 'uv']) { const s = geo.attributes[a]; if (!s) continue; const f = new Float32Array(s.count * s.itemSize); for (let i = 0; i < s.count; i++) for (let j = 0; j < s.itemSize; j++) f[i * s.itemSize + j] = s[get[j]](i); geo.setAttribute(a, new THREE.BufferAttribute(f, s.itemSize)); }
    geo.applyMatrix4(o.matrixWorld); made[n] = geo; maps[n] = o.material;
    for (const t of ['map', 'normalMap', 'roughnessMap']) if (o.material[t]) o.material[t].anisotropy = 4; });
  geos = made;
}
let loading = null;
async function choose(v) {      // the old engine stays on screen until the new parts are here, and also if they fail to load
  if (v && !geos) {
    bar.classList.add('busy'); note = 'loading';
    try { await (loading ??= load()); note = ''; } catch (e) { console.error(e); loading = null; note = 'failed'; return; } finally { bar.classList.remove('busy'); }
  }
  show(v);
}

function show(v) {
  on = v;
  for (const r of rows) {
    if (r.name === null) { r.mesh.visible = !v; continue; }
    const m = v ? ctx.M(r.pc, 'hd-' + r.name) : r.mat;
    r.mesh.geometry = v ? geos[r.name] : r.geo; r.mesh.userData.real = m; if (ctx.st.mode !== 'blueprint') r.mesh.material = m;
  }
  if (newEnv) scene.environment = v ? newEnv : oldEnv;
  rim.color.set(v ? 0xc6d6f2 : 0x9cc2ff); rim.intensity = v ? 1 : 1.3;      // the new surfaces show the viewer's blue rim light much more strongly
  bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.v === 'new') === v));
  window.__viewer?.setMode(ctx.st.mode); window.__viewer?.setCut(ctx.st.cut);
}

const bar = document.createElement('div'); bar.id = 'ab'; bar.innerHTML = '<button type="button" data-v="old">Old</button><button type="button" data-v="new">New</button><output>– fps</output>';
document.body.append(bar);
bar.addEventListener('click', e => { const v = e.target.dataset?.v; if (v && (v === 'new') !== on) choose(v === 'new'); });
{ let n = 0, t = performance.now(); const f = now => { requestAnimationFrame(f); n++; if (now - t > 500) { bar.lastChild.textContent = note || Math.round(n * 1000 / (now - t)) + ' fps'; n = 0; t = now; } }; requestAnimationFrame(f); }

window.__ready = false;
const old = new URLSearchParams(location.search).get('v') === 'old';
start(wrapped); show(false); if (!old) await choose(true); window.__scene = scene; window.__ready = true;      // __scene: for measurements
