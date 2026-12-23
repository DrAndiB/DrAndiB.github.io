/* The modelled parts: refrigerator, frame, chip package. Built by _dev/quantum-blender.
   Each point of the models stores only how shaded it is, which stage it is cooled to and which entry of the
   palette below it uses. All colours are worked out here, so the looks and the temperature view stay live. */
import * as THREE from 'three';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './vendor/libs/meshopt_decoder.module.js';

// model colour, blueprint colour, glow, roughness, metalness - the order is that of ID in kitlib.py
const PALETTE = [
  ['#f4f2ed', '#0b1424', '#000000', .86, 0],     // white
  ['#e3e0d9', '#0a1221', '#000000', .86, 0],     // light
  ['#c8c4bc', '#0d182b', '#000000', .86, 0],     // grey
  ['#8e8a83', '#13213a', '#000000', .80, 0],     // dark
  ['#cfccc6', '#101b30', '#000000', .42, .08],   // metal
  ['#ead9c6', '#161c2c', '#000000', .50, .10],   // copper
  ['#dcc48f', '#141d2e', '#000000', .42, .10],   // gold: the plates
  ['#cf7a3a', '#3a1a10', '#ff9a4d', .50, 0],     // control cable
  ['#3f8ccc', '#0c2a48', '#4fc3ff', .50, 0],     // readout cable
  ['#ebe2d2', '#0a1526', '#000000', .60, 0],   // circuit board
  ['#a99b82', '#050b16', '#000000', .80, 0],     // gaps and holes
  ['#cf7a3a', '#3a2010', '#ff9a4d', .45, .05],   // control trace
  ['#3f8ccc', '#12304a', '#4fc3ff', .45, .05],   // readout trace
  ['#e3cd98', '#22324a', '#8fd4ff', .45, .05],   // bond wires and contacts
  ['#e9e4d8', '#0b1424', '#000000', .86, 0],     // first radiation shield
  ['#e0d9c8', '#0b1424', '#000000', .86, 0],     // second radiation shield
];
const SHADE = new THREE.Color('#8b7c6c'), SHADE_THERMAL = new THREE.Color('#b9b6b4');   // what a hidden corner is multiplied with
const COAX = [7, 8], TRACE = [11, 12], WIRE = 13, GOLD = 6;

export async function loadKit(stageColours, warmGrey) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), here = f => new URL(f, import.meta.url).href;
  const [gltf, pic] = await Promise.all([loader.loadAsync(here('kit.glb')), new THREE.TextureLoader().loadAsync(here('plates-ao.webp'))]);
  pic.colorSpace = THREE.NoColorSpace; pic.anisotropy = 8; pic.format = THREE.RedFormat;
  const col = i => PALETTE.map(p => new THREE.Color(p[i]));
  const u = {
    kDay: { value: col(0) }, kNight: { value: col(1) }, kGlow: { value: col(2) }, kRM: { value: PALETTE.map(p => new THREE.Vector2(p[3], p[4])) }, kLevel: { value: PALETTE.map(() => 0) },
    kStage: { value: stageColours }, kWarm: { value: warmGrey }, kThermal: { value: 0 }, kNightK: { value: 0 }, kShade: { value: new THREE.Color() }, kPic: { value: pic },
  };
  function material(o = {}, picture = false) {
    const m = new THREE.MeshStandardMaterial({ polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, ...o });
    if (picture) m.defines.KIT_PICTURE = 1;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u);
      s.vertexShader = `attribute vec4 _kit;uniform vec3 kDay[16],kNight[16],kGlow[16],kStage[6],kWarm;uniform vec2 kRM[16];uniform float kLevel[16],kThermal,kNightK;
        varying vec3 vKit,vKitGlow;varying vec2 vKitRM,vKitUv;varying float vKitAO;\n` + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        {int id=int(_kit.b*255./16.+.5);float s=_kit.g*255./40.,has=step(s,5.5);int i=int(min(s,4.));vec3 st=mix(kStage[i],kStage[i+1],clamp(s-float(i),0.,1.));
         vKit=mix(mix(kDay[id],mix(kWarm,st,has),kThermal*mix(.7,.93,has)),kNight[id],kNightK);
         vKitGlow=mix(kGlow[id],st,kThermal*has)*kLevel[id]+(id==${GOLD}?st*kThermal*mix(.30,.55,kNightK):vec3(0.));
         vKitRM=kRM[id];vKitAO=_kit.r;
         #ifdef KIT_PICTURE
          vKitUv=uv;
         #endif
        }`);
      s.fragmentShader = `uniform vec3 kShade;uniform sampler2D kPic;varying vec3 vKit,vKitGlow;varying vec2 vKitRM,vKitUv;varying float vKitAO;\n` + s.fragmentShader
        .replace('#include <color_fragment>', `float kitAO=vKitAO;
         #ifdef KIT_PICTURE
          kitAO*=texture2D(kPic,vKitUv).r;
         #endif
         kitAO=pow(clamp(kitAO,0.,1.),.55);diffuseColor.rgb=vKit*mix(kShade,vec3(1.),kitAO);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vKitRM.x;')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vKitRM.y;')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance=vKitGlow*mix(.4,1.,kitAO);')
        .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=mix(.75,1.,kitAO);reflectedLight.indirectSpecular*=kitAO;');
    };
    m.customProgramCacheKey = () => 'kit' + picture; return m;
  }
  gltf.scene.updateMatrixWorld(true); const parts = {}; gltf.scene.traverse(o => { if (o.isMesh || o.isLine) parts[o.name] = o; });
  /* one part with its drawn lines, as a group. line(k): makes a line material, k scales its strength */
  function part(name, mat, line, cast = true) {
    const g = new THREE.Group(), m = parts[name]; m.material = mat; m.castShadow = cast; m.receiveShadow = true; g.add(m); const lines = [];
    for (const [n, k] of [['lines', 1], ['fine', .42]]) { const l = parts[name + '-' + n]; if (l) { l.material = line(k); l.renderOrder = 1; lines.push([l.material, k, n === 'fine']); g.add(l); } }
    /* shown: 0 gone .. 1 solid. detail: strength of the fine lines, which would clot into a glare when seen from afar */
    return { g, mat, set(shown, detail) { g.visible = shown > .005; mat.opacity = shown; mat.depthWrite = shown > .5; for (const [l, k, fine] of lines) l.userData.k = k * shown * (fine ? detail : 1); } };
  }
  return { part, material, extras: gltf.scene.userData,
    /* thermal, night: 0..1. coax, trace: strength of the signal glow */
    update(thermal, night, coax, trace) { u.kThermal.value = thermal; u.kShade.value.copy(SHADE).lerp(SHADE_THERMAL, thermal); u.kNightK.value = night; for (const i of COAX) u.kLevel.value[i] = coax; for (const i of TRACE) u.kLevel.value[i] = trace; u.kLevel.value[WIRE] = trace * .3; } };
}
