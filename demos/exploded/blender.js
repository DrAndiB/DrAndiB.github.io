/* Puts parts built in Blender into a machine, on top of its unchanged definition.
   The definition builds its meshes as always; this file swaps their geometry and material. Explode, motion, cutaway, picking and the blueprint look therefore stay those of the definition.
   ?v=old starts with the old parts and loads nothing extra; so does a visitor's data saver.
   A page with data-compare on <html> gets the Old/New switch and the frame rate; the others only a note while the parts load.

   startBlender(machine, { sets, swap, glb, env }): sets names the materials in the GLB. swap maps every mesh of the definition, written as part id + material key + instance count
   (#2: the second one like it), to the name of the mesh in the GLB, with a matrix if it has to be moved first; null hides the mesh, because another one already contains it;
   'keep' leaves it as it is. A matrix may also mirror. swap can be a function from the same description to such an entry.
   small: size in metres below which loose things get no outline in the blueprint look.
   glow: { name: { set, color, heat } } makes a second material from a set that glows with the machine's heat; an entry uses it as its third value. */
import { THREE, start } from './exploded.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

export async function startBlender(machine, { sets, swap, small = 0, glow = {}, glb = 'radial.glb', env: envFile = 'studio.hdr' }) {
  const rows = [], maps = {}, seen = {}, made = new Set(); let ctx, scene, rim, oldEnv, newEnv, geos = null, on = false, note = '', cut = false, loading = null;

  /* New parts are closed or lie against each other, so only their outer side is drawn. In the cutaway one looks inside. */
  const sides = c => { cut = c; for (const m of made) { m.side = c ? THREE.DoubleSide : THREE.FrontSide; m.needsUpdate = true; } blueSides(); };
  /* the same for the see-through shells of the blueprint look, where every extra layer costs time and clouds the drawing */
  const blueSides = () => { const side = on && !cut ? THREE.FrontSide : THREE.DoubleSide; for (const { pc } of rows) if (pc.shell && pc.blue && pc.blue.side !== side) { pc.blue.side = side; pc.blue.needsUpdate = true; } };
  const edges = new Map(), edgesOf = g => { if (!edges.has(g)) edges.set(g, outlines(new THREE.EdgesGeometry(g, 32))); return edges.get(g); };
  const plain = new Map(), oldEdges = g => { if (!plain.has(g)) plain.set(g, new THREE.EdgesGeometry(g, 32)); return plain.get(g); };
  /* leaves out the outlines of small loose things like bolt heads: thousands of lines that would only blur the drawing */
  function outlines(e) {
    if (!small) return e;
    const p = e.attributes.position, n = p.count, up = [], at = new Map(), id = new Int32Array(n), lo = [], hi = [], top = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
    for (let i = 0; i < n; i++) { const k = `${Math.round(p.getX(i) * 2e4)},${Math.round(p.getY(i) * 2e4)},${Math.round(p.getZ(i) * 2e4)}`; let j = at.get(k); if (j === undefined) { at.set(k, j = up.length); up.push(j); } id[i] = j; if (i % 2) up[top(id[i - 1])] = top(j); }
    for (let i = 0; i < n; i++) { const t = top(id[i]), v = [p.getX(i), p.getY(i), p.getZ(i)]; lo[t] = lo[t] ? lo[t].map((a, k) => Math.min(a, v[k])) : v; hi[t] = hi[t] ? hi[t].map((a, k) => Math.max(a, v[k])) : v; }
    const keep = []; for (let i = 0; i < n; i += 2) { const t = top(id[i]); if (Math.hypot(...hi[t].map((a, k) => a - lo[t][k])) > small) for (const j of [i, i + 1]) keep.push(p.getX(j), p.getY(j), p.getZ(j)); }
    return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(keep, 3));
  }

  const find = typeof swap === 'function' ? swap : id => swap[id];
  const mirrored = g => { const i = g.index.array; for (let k = 0; k < i.length; k += 3) { const t = i[k]; i[k] = i[k + 1]; i[k + 1] = t; } return g; };

  const wrapped = { ...machine, glow: { ...machine.glow, ...Object.fromEntries(Object.entries(glow).map(([k, g]) => ['hd-' + k, g.heat])) },
    materials: (std, phy) => ({ ...machine.materials(std, phy), ...Object.fromEntries(sets.map(n => ['hd-' + n, () => maps[n].clone()])), ...Object.fromEntries(Object.entries(glow).map(([k, g]) => ['hd-' + k, () => { const m = maps[g.set].clone(); m.emissive.set(g.color); m.emissiveIntensity = 0; return m; }])) }),
    build(c) {
      ctx = c; scene = c.scene; oldEnv = scene.environment; rim = scene.children.find(o => o.isDirectionalLight && !o.castShadow);
      const rt = machine.build({ ...c, reg(pc, mesh) { row(pc, mesh); return c.reg(pc, mesh); }, add(pc, geom, k) { const m = c.add(pc, geom, k); row(pc, m); return m; } });
      return { ...rt, step(dt, s) { if (s.cut !== cut) sides(s.cut); if (!lined && ctx.st.mode === 'blueprint') relined(); rt.step(dt, s); } };
    } };
  /* the viewer makes the blueprint look's lines once, when it is first shown */
  let lined = false;
  function relined() { for (const { mesh } of rows) if (mesh.userData.edges) { mesh.userData.edges.geometry = on ? edgesOf(mesh.geometry) : oldEdges(mesh.geometry); lined = true; } blueSides(); }
  function row(pc, mesh) {
    const k = Object.keys(pc.mats).find(k => pc.mats[k] === mesh.material), n = `${pc.part.id} ${k} ${mesh.count ?? 1}`, i = seen[n] = (seen[n] || 0) + 1, id = i > 1 ? `${n}#${i}` : n;
    const to = find(id); if (to === undefined) { console.warn('no new part for', id); return; }
    const [name, matrix, own] = [to].flat(); if (name !== 'keep') rows.push({ pc, mesh, name, matrix, own, geo: mesh.geometry, mat: mesh.material });
  }

  async function load() {
    const ktx = new KTX2Loader().setTranscoderPath(new URL('vendor/addons/libs/basis/', import.meta.url).href), probe = new THREE.WebGLRenderer({ canvas: document.createElement('canvas') }); ktx.detectSupport(probe); probe.dispose(); probe.forceContextLoss();
    const [g, env] = await Promise.all([new GLTFLoader().setKTX2Loader(ktx).setMeshoptDecoder(MeshoptDecoder).loadAsync(glb), new RGBELoader().loadAsync(envFile)]); const out = {};
    env.mapping = THREE.EquirectangularReflectionMapping; newEnv = env;
    g.scene.updateMatrixWorld(true);
    g.scene.traverse(o => { if (!o.isMesh) return;
      const get = ['getX', 'getY', 'getZ'], n = o.material.name, geo = o.geometry.clone();
      for (const a of ['position', 'normal', 'uv']) { const s = geo.attributes[a]; if (!s) continue; const f = new Float32Array(s.count * s.itemSize); for (let i = 0; i < s.count; i++) for (let j = 0; j < s.itemSize; j++) f[i * s.itemSize + j] = s[get[j]](i); geo.setAttribute(a, new THREE.BufferAttribute(f, s.itemSize)); }
      geo.applyMatrix4(o.matrixWorld); out[o.name] = { geo, set: n }; maps[n] = o.material;
      for (const t of ['map', 'normalMap', 'roughnessMap']) if (o.material[t]) o.material[t].anisotropy = 4; });
    for (const r of rows) if (r.name) { if (!out[r.name]) throw new Error('missing in the GLB: ' + r.name); r.neu = r.matrix ? out[r.name].geo.clone().applyMatrix4(r.matrix) : out[r.name].geo; if (r.matrix?.determinant() < 0) mirrored(r.neu); }
    geos = out;
  }
  async function choose(v) {      // the old parts stay on screen until the new ones are here, and also if they fail to load
    if (v && !geos) {
      bar.classList.add('busy'); note = 'loading'; if (!bar.isConnected) document.body.append(info); window.__viewer.adapt(false);      // the stall while loading must not count as a slow device
      try { await (loading ??= load()); note = ''; } catch (e) { console.error(e); loading = null; note = 'failed'; return; } finally { bar.classList.remove('busy'); info.remove(); if (!window.__measuring) setTimeout(() => window.__viewer.adapt(true), 800); }
    }
    show(v);
  }

  function show(v) {
    on = v;
    for (const r of rows) {
      if (r.name === null) { r.mesh.visible = !v; continue; }
      const m = v ? ctx.M(r.pc, 'hd-' + (r.own ?? geos[r.name].set)) : r.mat; if (v && !made.has(m)) { made.add(m); m.side = cut ? THREE.DoubleSide : THREE.FrontSide; }
      r.mesh.geometry = v ? r.neu : r.geo; r.mesh.userData.real = m; if (ctx.st.mode !== 'blueprint') r.mesh.material = m;
    }
    if (newEnv) scene.environment = v ? newEnv : oldEnv;
    rim.color.set(v ? 0xc6d6f2 : 0x9cc2ff); rim.intensity = v ? 1 : 1.3;      // the new surfaces show the viewer's blue rim light much more strongly
    bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.v === 'new') === v));
    window.__viewer?.setMode(ctx.st.mode); window.__viewer?.setCut(ctx.st.cut);
    lined = false;
  }

  const bar = document.createElement('div'); bar.id = 'ab'; bar.innerHTML = '<button type="button" data-v="old">Old</button><button type="button" data-v="new">New</button><output>– fps</output>';
  if ('compare' in document.documentElement.dataset) document.body.append(bar);
  const info = document.createElement('p'); info.id = 'loadnote'; info.setAttribute('role', 'status'); info.style.cssText = 'position:fixed;z-index:40;left:50%;top:50%;transform:translate(-50%,-50%);margin:0;padding:8px 12px;font:400 11px/1 "IBM Plex Mono",monospace;letter-spacing:.06em;color:#cfd6e2;background:rgba(12,16,24,.8);pointer-events:none'; info.textContent = 'Loading detailed parts…';
  bar.addEventListener('click', e => { const v = e.target.dataset?.v; if (v && (v === 'new') !== on) choose(v === 'new'); });
  { let n = 0, t = performance.now(); const f = now => { requestAnimationFrame(f); n++; if (now - t > 500) { bar.lastChild.textContent = note || Math.round(n * 1000 / (now - t)) + ' fps'; n = 0; t = now; } }; requestAnimationFrame(f); }

  window.__ready = false;
  const old = new URLSearchParams(location.search).get('v') === 'old' || (!bar.isConnected && navigator.connection?.saveData);
  start(wrapped); show(false); if (!old) await choose(true); window.__scene = scene; window.__ready = true;      // __scene: for measurements
}
