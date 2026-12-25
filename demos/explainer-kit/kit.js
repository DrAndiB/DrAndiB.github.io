/* Parts modelled in Blender for The AI Gigafactory and The Chip Factory. Built by _dev/explainers-blender.
   Each point of the models stores only how shaded it is and which entry of the page's palette it uses.
   All colours are worked out here, so the Model and Blueprint looks and the temperature view stay live. */
import * as THREE from 'three';
import { GLTFLoader } from '../quantum-computer/vendor/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../quantum-computer/vendor/libs/meshopt_decoder.module.js';

/* palette: 16 times [name, model colour, blueprint colour, glow, roughness, metalness, share of the temperature tint] */
export async function loadKit(name, palette, { tint = '#bcc4ce', picture = true } = {}) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), here = f => new URL(f, import.meta.url).href;
  const [gltf, pic] = await Promise.all([loader.loadAsync(here(name + '.glb')), picture ? new THREE.TextureLoader().loadAsync(here(name + '-ao.webp')) : null]);
  if (pic) { pic.colorSpace = THREE.NoColorSpace; pic.anisotropy = 8; pic.format = THREE.RedFormat; }
  const col = i => palette.map(p => new THREE.Color(p[i])), id = Object.fromEntries(palette.map((p, i) => [p[0], i]));
  const SHADE = new THREE.Color('#8b7c6c'), SHADE_COOL = new THREE.Color('#a9a6a4');   // what a hidden corner is multiplied with
  const u = {
    kDay: { value: col(1) }, kNight: { value: col(2) }, kGlow: { value: col(3) }, kRMT: { value: palette.map(p => new THREE.Vector3(p[4], p[5], p[6] ?? 1)) }, kLevel: { value: palette.map(() => 0) },
    kTint: { value: new THREE.Color(tint) }, kThermal: { value: 0 }, kNightK: { value: 0 }, kShade: { value: new THREE.Color() }, kPic: { value: pic },
  };
  function material(o = {}, pictured = false) {
    const m = new THREE.MeshStandardMaterial({ polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, ...o });
    if (pictured) m.defines.KIT_PICTURE = 1;
    const mist = m.userData.mist = { value: 0 };   // 0..1: how far the part sinks into the background
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u, { kMist: mist });
      s.vertexShader = `attribute vec4 _kit;uniform vec3 kDay[16],kNight[16],kGlow[16],kRMT[16],kTint;uniform float kLevel[16],kThermal,kNightK;
        varying vec3 vKit,vKitGlow;varying vec2 vKitRM,vKitUv;varying float vKitAO;\n` + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        {int id=int(_kit.b*255./16.+.5);vKit=mix(mix(kDay[id],kTint,kThermal*.42*kRMT[id].z),kNight[id],kNightK);vKitGlow=kGlow[id]*kLevel[id];vKitRM=kRMT[id].xy;vKitAO=_kit.r;
         #ifdef KIT_PICTURE
          vKitUv=uv;
         #endif
        }`);
      s.fragmentShader = `uniform float kMist;uniform vec3 kShade;uniform sampler2D kPic;varying vec3 vKit,vKitGlow;varying vec2 vKitRM,vKitUv;varying float vKitAO;\n` + s.fragmentShader
        .replace('#include <color_fragment>', `float kitAO=vKitAO;
         #ifdef KIT_PICTURE
          kitAO*=texture2D(kPic,vKitUv).r;
         #endif
         kitAO=pow(clamp(kitAO,0.,1.),.55);diffuseColor.rgb=vKit*mix(kShade,vec3(1.),kitAO);
         #ifdef USE_COLOR
          diffuseColor.rgb*=vColor;
         #endif`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vKitRM.x;')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vKitRM.y;')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance=vKitGlow*mix(.4,1.,kitAO);')
        .replace('#include <fog_fragment>', `#include <fog_fragment>
         #ifdef USE_FOG
          gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,kMist);
         #endif`)
        .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=mix(.75,1.,kitAO);reflectedLight.indirectSpecular*=kitAO;');
    };
    m.customProgramCacheKey = () => 'explainer' + pictured; return m;
  }
  gltf.scene.updateMatrixWorld(true); const parts = {}; gltf.scene.traverse(o => { if (o.isMesh || o.isLine) parts[o.name] = o; });
  /* geometry in plain numbers, for copies: the file stores positions squeezed into 16 bits with a matrix of their own */
  function geometry(name) {
    const o = parts[name], g = o.geometry.clone(), p = g.attributes.position, a = new Float32Array(p.count * 3), v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).toArray(a, i * 3);
    g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.computeBoundingSphere(); return g;
  }
  const control = (g, mat, lines) => ({ g, mat,
    /* shown: 0 gone .. 1 solid. detail, main: strength of the fine and the main lines, which would clot into a glare when seen from afar */
    set(shown, detail = 1, main = 1) { g.visible = shown > .005; if (mat.transparent) { mat.opacity = shown; mat.depthWrite = shown > .5; } for (const [l, k, fine] of lines) { l.userData.k = k * shown * (fine ? detail : main); } } });
  /* one part with its drawn lines, as a group; can be asked for more than once. line(k): makes a line material, k scales its strength */
  function part(name, line, o = {}, { cast = true, pictured = false } = {}) {
    const g = new THREE.Group(), mat = material(o, pictured), m = parts[name].clone(); m.material = mat; m.castShadow = cast; m.receiveShadow = true; g.add(m); const lines = [];
    for (const [n, k] of [['lines', 1], ['fine', .42]]) { const l = parts[name + '-' + n]?.clone(); if (l) { l.material = line(k); l.renderOrder = 1; lines.push([l.material, k, n === 'fine']); g.add(l); } }
    return control(g, mat, lines);
  }
  /* many copies of one part at the given matrices; the lines of all copies become one piece. Without line: no lines, for copies that move */
  function copies(name, at, line, o = {}, { cast = true } = {}) {
    const g = new THREE.Group(), mat = material(o), m = new THREE.InstancedMesh(geometry(name), mat, at.length); at.forEach((x, i) => m.setMatrixAt(i, x)); m.castShadow = cast; m.receiveShadow = true; m.computeBoundingSphere(); g.add(m); const lines = [];
    for (const [n, k] of [['lines', 1], ['fine', .42]]) {
      if (!line || !parts[name + '-' + n]) continue; const s = geometry(name + '-' + n), p = s.attributes.position, idx = s.index, a = new Float32Array(at.length * idx.count * 3), v = new THREE.Vector3(); let q = 0;
      for (const x of at) for (let i = 0; i < idx.count; i++, q += 3) v.fromBufferAttribute(p, idx.getX(i)).applyMatrix4(x).toArray(a, q);
      const l = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(a, 3)), line(k)); l.renderOrder = 1; lines.push([l.material, k, n === 'fine']); g.add(l);
    }
    return Object.assign(control(g, mat, lines), { mesh: m });
  }
  return { part, copies, geometry, extras: gltf.scene.userData,
    /* thermal, night: 0..1. glow: { palette name: strength } */
    update(thermal, night, glow = {}) { u.kThermal.value = thermal; u.kShade.value.copy(SHADE).lerp(SHADE_COOL, thermal); u.kNightK.value = night; for (const n in glow) u.kLevel.value[id[n]] = glow[n]; } };
}

/* Draws everything once, hidden things too, while the page is still covered. Otherwise a part is prepared at the moment it first
   comes into view, and the picture stops for up to half a second on weak graphics. */
export function warmUp(renderer, scene, draw) {
  const was = []; scene.traverse(o => { if (!o.isLight) { was.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; } });
  renderer.shadowMap.needsUpdate = true; draw(); for (const [o, v, f] of was) { o.visible = v; o.frustumCulled = f; } renderer.shadowMap.needsUpdate = true;
}
