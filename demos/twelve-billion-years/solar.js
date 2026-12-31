/* Twelve billion years: scene, timeline, staging and interface. Shaders are in glsl.js, texts in index.html (English) and de.js (German). */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { makeDetailTexture } from './detail.js';
import * as G from './glsl.js';
import { makeFx } from './fx.js';
import { loadTheia } from './theia.js';
import { loadSputnik } from './sputnik.js';
import { DE, lang, say, onLang } from './lang.js';
import { VOICE } from './voice.js';

const $ = id => document.getElementById(id);
const V3 = THREE.Vector3, SRGB = THREE.SRGBColorSpace;
const QO = window.__TBY_Q || {};

/* ---------- texts ---------- */
const FILM = {en:JSON.parse($('texts').textContent)};
FILM.de = Object.assign({}, FILM.en, DE.film, {events:FILM.en.events.map(e => Object.assign({}, e, {span:''}, DE.film.events[e.id]))});
/* TEXTS, EV and CHN stay the same objects and are filled again when the language changes. Text edits are kept for each language on its own. */
const TEXTS = {}, EV = FILM.en.events.map(() => ({})), CHN = [];
let saved = {};
const savedKey = () => lang === 'de' ? 'tby-texts-de' : 'tby-texts';
function fillTexts(){
  try { saved = JSON.parse(localStorage.getItem(savedKey()) || '{}') || {}; } catch (e) { saved = {}; }
  const own = FILM[lang]; for (const k in TEXTS) delete TEXTS[k]; Object.assign(TEXTS, own, saved._top);
  own.events.forEach((e,i) => Object.assign(EV[i], {span:''}, e, saved[e.id])); CHN.splice(0, CHN.length, ...own.chapters);
}
fillTexts();
const N = EV.length;
/* The score is master: a bar lasts 4 seconds throughout, every event is a whole number of bars, and the hard impacts fall on a bar line. */
const DUR0 = [28,36,32,32,44,28,36,32,28,28,24,24,24,32,32,36,24,28,28,44,40];   // the lengths the first score was written to
const DUR = [18,32,30,30,40,24,32,32,24,20,18,18,22,26,32,30,18,22,26,44,44], SCORE_OK = true;   // new cut: shorter where nothing happens; the score was rewritten to these lengths on 19 December 2026 (music/, SCORING.md)
const CUM = [0]; DUR.forEach(d => CUM.push(CUM[CUM.length-1] + d));
const TOTAL = CUM[N];

/* Inside an event everything is placed at a fraction p of the picture. BEATS pins some of those fractions to a time of the score:
   [p, seconds after the event begins]; between the pins the picture runs evenly. timeOf gives the time at which a fraction is reached. */
const BEATS = { 1:[[.46,16]], 2:[[.30,9],[.66,20]], 3:[[.52,16],[.665,20]], 4:[[.30,13],[.37,16]], 5:[[.33,10],[.40,12]], 6:[[.46,16],[.76,28]],
  14:[[.36,12]], 19:[[.56,24],[.75,32]], 20:[[.165,8],[.45,18]] };
const PINS = DUR.map((D,e) => [[0,0], ...(BEATS[e] || []).map(([p,t]) => [p,t/DUR0[e]]), [1,1]]);
const bend = (L, x, a, b) => { let i = 0; while (i < L.length-2 && x >= L[i+1][a]) i++; const A = L[i], B = L[i+1]; return A[b] + (x-A[a])/(B[a]-A[a])*(B[b]-A[b]); };
const timeOf = (e, p) => CUM[e] + bend(PINS[e], p, 0, 1)*DUR[e];

/* ---------- helpers ---------- */
const clamp = (x,a,b) => Math.min(b, Math.max(a, x));
const ss = (a,b,x) => { const t = clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); };
const lerp = (a,b,t) => a + (b-a)*t;
const DEG = Math.PI/180;
function tr(pts){ return s => {
  if (s <= pts[0][0]) return pts[0][1];
  for (let i=1;i<pts.length;i++) if (s <= pts[i][0]) { const a=pts[i-1], b=pts[i]; let u=(s-a[0])/(b[0]-a[0]); u=u*u*(3-2*u); return a[1]+(b[1]-a[1])*u; }
  return pts[pts.length-1][1]; }; }
function trc(pts){ const out=[0,0,0]; return s => {
  let a=pts[0], b=pts[0], u=0;
  if (s >= pts[pts.length-1][0]) { a=b=pts[pts.length-1]; }
  else if (s > pts[0][0]) for (let i=1;i<pts.length;i++) if (s <= pts[i][0]) { a=pts[i-1]; b=pts[i]; u=(s-a[0])/(b[0]-a[0]); u=u*u*(3-2*u); break; }
  for (let k=0;k<3;k++) out[k]=a[1][k]+(b[1][k]-a[1][k])*u; return out; }; }
let seed = 1234567;
const rnd = () => { seed = (seed*1664525 + 1013904223) >>> 0; return seed/4294967296; };
const gauss = () => { let u=0; for (let i=0;i<4;i++) u += rnd(); return (u-2)/0.577; };
const col = (r,g,b) => ({value:new THREE.Color().setRGB(r,g,b,SRGB)});
const setC = (u,a,k=1) => { u.value.setRGB(a[0],a[1],a[2],SRGB); if (k !== 1) u.value.multiplyScalar(k); };
function locate(tt){ let e = N-1; for (let i=0;i<N;i++) if (tt < CUM[i+1]) { e = i; break; } const u = clamp((tt-CUM[e])/DUR[e],0,0.99995), p = bend(PINS[e], u, 1, 0); return {e, p, s:e+p, t:u*DUR[e]}; }

/* ---------- renderer and post-processing ---------- */
const canvas = $('gl');
let renderer;
try { renderer = new THREE.WebGLRenderer({canvas, antialias:false, powerPreference:'high-performance'}); if (!renderer.capabilities.isWebGL2) throw new Error('webgl2'); }
catch (e) { $('nogl').style.display = 'grid'; throw e; }
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.setClearColor(0x000000, 1);
const small = Math.min(window.innerWidth, window.innerHeight) < 700;
let DPR = Math.min(window.devicePixelRatio || 1, 2);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 12000);
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(2, 2, {type:THREE.HalfFloatType, samples: small ? 2 : 4}));
const bloom = new UnrealBloomPass(new THREE.Vector2(2,2), 0.5, 0.6, 1.7);
const grade = new ShaderPass(G.GRADE);
composer.addPass(new RenderPass(scene, camera)); composer.addPass(new ShaderPass(G.LIMIT)); composer.addPass(bloom); composer.addPass(new OutputPass()); composer.addPass(grade);

const DET = {value: makeDetailTexture(renderer)};
const U = { time:{value:0}, sunE:{value:new THREE.Color(2.4,2.3,2.1)}, pix:{value:1000}, dpr:{value:1} };

/* ---------- baking planet surfaces into cube maps ---------- */
const canFloat = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
const BIG = QO.bake || ((navigator.deviceMemory || 8) >= 6 ? 1024 : 512), MID = Math.min(512, BIG);
const bakeCam = new THREE.OrthographicCamera(-1,1,1,-1,0,1), bakeScene = new THREE.Scene(), bakeQuad = new THREE.Mesh(new THREE.PlaneGeometry(2,2));
bakeQuad.frustumCulled = false; bakeScene.add(bakeQuad);
function cubeRT(size, float){
  return new THREE.WebGLCubeRenderTarget(size, { format: float && canFloat ? THREE.RGFormat : THREE.RGBAFormat, type: float && canFloat ? THREE.HalfFloatType : THREE.UnsignedByteType,
    generateMipmaps:true, minFilter:THREE.LinearMipmapLinearFilter, magFilter:THREE.LinearFilter, depthBuffer:false, colorSpace:THREE.NoColorSpace });
}
function bakeFaces(rt, mat, faces){ bakeQuad.material = mat; const tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;
  for (const f of faces) { mat.uniforms.uFace.value = f; renderer.setRenderTarget(rt, f); renderer.render(bakeScene, bakeCam); }
  renderer.setRenderTarget(null); renderer.toneMapping = tm; }
const ALL6 = [0,1,2,3,4,5];
const SURF = {};       // name -> {H:{value}, G:{value}} shared uniform holders, upgraded in place when the full-size bake is done
const jobs = [];
function surface(name, kind, size, seedV, P, gk){
  const hold = SURF[name] = {H:{value:null}, G:{value:null}, gk};
  const mk = sz => {
    const base = { uFace:{value:0}, uSize:{value:sz}, uSeed:{value:new V3(...seedV)}, uP:{value:new THREE.Vector4(...P)} };
    const mh = new THREE.ShaderMaterial({uniforms:base, vertexShader:G.BAKE_VS, fragmentShader:G.bakeHeightFS(kind), depthTest:false, depthWrite:false});
    const rh = cubeRT(sz, true), rg = cubeRT(sz, false);
    const mg = new THREE.ShaderMaterial({uniforms:Object.assign({}, base, {tH:{value:rh.texture}, uGK:{value:gk}, uEps:{value:3.0/sz}}), vertexShader:G.BAKE_VS, fragmentShader:G.bakeGradFS(kind), depthTest:false, depthWrite:false});
    return {mh, mg, rh, rg};
  };
  const lo = mk(32); bakeFaces(lo.rh, lo.mh, ALL6); bakeFaces(lo.rg, lo.mg, ALL6); hold.H.value = lo.rh.texture; hold.G.value = lo.rg.texture;
  const hi = mk(size);
  for (const f of ALL6) jobs.push(() => bakeFaces(hi.rh, hi.mh, [f]));
  for (const f of ALL6) jobs.push(() => bakeFaces(hi.rg, hi.mg, [f]));
  jobs.push(() => { if (hold.real) { hi.rh.dispose(); hi.rg.dispose(); return; } hold.H.value = hi.rh.texture; hold.G.value = hi.rg.texture; lo.rh.dispose(); lo.rg.dispose(); lo.mh.dispose(); lo.mg.dispose(); hi.mh.dispose(); hi.mg.dispose(); });
}
const CLOUD = {value:null};
CLOUD.make = (function(){ const mk = sz => { const m = new THREE.ShaderMaterial({uniforms:{uFace:{value:0}, uSize:{value:sz}, uSeed:{value:new V3()}, uP:{value:new THREE.Vector4()}}, vertexShader:G.BAKE_VS, fragmentShader:G.BAKE_CLOUD_FS, depthTest:false, depthWrite:false}); return {m, rt:cubeRT(sz,false)}; };
  const lo = mk(32); bakeFaces(lo.rt, lo.m, ALL6); CLOUD.value = lo.rt.texture;
  const hi = mk(BIG);
  CLOUD.job = () => { for (const f of ALL6) jobs.push(() => bakeFaces(hi.rt, hi.m, [f])); jobs.push(() => { CLOUD.value = hi.rt.texture; lo.rt.dispose(); }); };
});
/* The terrain shaders are long, and compiling them took most of the loading time, one after the other. Here all of them are handed over first, so that the graphics driver works on them side by side. */
{ const rt = cubeRT(4, false), tm = renderer.toneMapping, list = [G.BAKE_CLOUD_FS, ...['earth','moon','mars','venus'].flatMap(k => [G.bakeHeightFS(k), G.bakeGradFS(k)]), ...['moon','mars'].flatMap(k => [G.realHeightFS(k), G.realGradFS(k)]), G.realColFS];
  renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(rt, 0);
  for (const fs of list) { bakeQuad.material = new THREE.ShaderMaterial({uniforms:{}, vertexShader:G.BAKE_VS, fragmentShader:fs, depthTest:false, depthWrite:false}); renderer.compile(bakeScene, bakeCam); }
  renderer.setRenderTarget(null); renderer.toneMapping = tm; rt.dispose(); }
CLOUD.make();
surface('earth','earth',BIG,[3.7,1.3,8.1],[0,0,0,0],.12);
surface('moon','moon',MID,[5,2,9],[-.02,0,0,0],.10);
surface('mars','mars',BIG,[12.4,6.1,2.2],[0,0,0,0],.12);
surface('venus','venus',MID,[21.5,3.3,14.9],[0,0,0,0],.14);
surface('mercury','moon',MID,[31,17,4],[-1,0,0,0],.10);
CLOUD.job();
let jobsTotal = jobs.length;
/* The Moon and Mars as they are: maps from NASA take the place of the invented terrain as soon as they have loaded. MAPS holds the colour of each. */
const MAPS = {moon:{value:CLOUD.value}, mars:{value:CLOUD.value}}, HAVE = {moon:0, mars:0}, big8 = !small && (navigator.deviceMemory || 8) >= 6;
const loadTex = (url, opt = {}) => new Promise((ok, no) => new THREE.TextureLoader().load(url, t => { t.wrapS = THREE.RepeatWrapping; Object.assign(t, opt); ok(t); }, undefined, no));
function realSurface(name, size, colUrl, dataUrl, seedV, hm){
  Promise.all([loadTex(colUrl), loadTex(dataUrl)]).then(([tc, td]) => {
    const hold = SURF[name], mk = (fs, tex, x = {}) => new THREE.ShaderMaterial({uniforms:Object.assign({uFace:{value:0}, uSize:{value:size}, uSeed:{value:new V3(...seedV)}, uP:{value:new THREE.Vector4()}, tEq:{value:tex}, uLod:{value:Math.max(0, Math.log2(tex.image.width/(4*size)))}, uHm:{value:new THREE.Vector4(...hm)}, uGK:{value:hold.gk}}, x), vertexShader:G.BAKE_VS, fragmentShader:fs, depthTest:false, depthWrite:false});
    const mh = mk(G.realHeightFS(name), td), mg = mk(G.realGradFS(name), td), mc = mk(G.realColFS, tc), rh = cubeRT(size, true), rg = cubeRT(size, false), rc = cubeRT(size, false);
    for (const [r, m] of [[rh, mh], [rg, mg], [rc, mc]]) for (const f of ALL6) jobs.push(() => bakeFaces(r, m, [f]));
    jobs.push(() => { hold.real = true; hold.H.value = rh.texture; hold.G.value = rg.texture; MAPS[name].value = rc.texture; HAVE[name] = 1; tc.dispose(); td.dispose(); for (const m of [mh, mg, mc]) m.dispose(); });
    jobsTotal += 19;
  }).catch(() => {});
}
realSurface('moon', MID, 'real/moon.jpg', 'real/moon-data.jpg', [5,2,9], [.5-9000/20000, 19800/20000, 26/4, 0]);
realSurface('mars', BIG, 'real/mars'+(big8 ? '' : '-2k')+'.jpg', 'real/mars-data.jpg', [12.4,6.1,2.2], [.45+(3800-8200)/24000, 20200/24000, 55/9, 0]);   // 0.45, where the film's sea stands, is 3800 m below Mars datum: the old shoreline round the northern plains

/* ---------- materials ---------- */
const FX_CR = {t:{value:DET.value}, on:{value:0}}; loadTex('fx/crater.webp', {colorSpace:THREE.NoColorSpace, anisotropy:8}).then(t => { FX_CR.t.value = t; FX_CR.on.value = 1; }).catch(() => {});
const ID3 = new THREE.Matrix3(), simU = () => ({tSim:{value:DET.value}, uSimM:{value:new THREE.Matrix3()}, uSimK:{value:0}, uSimR:{value:1}});
/* Today's Earth for the two events that show it: NASA's Blue Marble, a land mask made from it, and NASA's night lights. Until they have loaded the invented continents stand in. */
const REAL = {c:{value:DET.value}, d:{value:DET.value}, n:0, off14:0, off15:0};
{ const tl = new THREE.TextureLoader(), big = !small && (navigator.deviceMemory || 8) >= 6, done = (slot, srgb) => t => { if (srgb) t.colorSpace = SRGB; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; slot.value = t; REAL.n++; };
  tl.load('real/earth-'+(big ? '4k' : '2k')+'.jpg', done(REAL.c, true)); tl.load('real/earth-data.jpg', done(REAL.d, false)); }
function rockyMat(o){
  const s = SURF[o.surf];
  const u = { uTime:U.time, uSunE:U.sunE, tDetA:DET, tH:s.H, tG:s.G, tCl:CLOUD, tMap:MAPS[o.map] || CLOUD, uMap:{value:new THREE.Vector4(0,1,-1,0)},
    uSea:{value:0}, uLava:{value:0}, uIce:{value:0}, uVeg:{value:0}, uCloud:{value:0}, uHaze:{value:0}, uDust:{value:0}, uLights:{value:0}, uBio:{value:0},
    uBump:{value:o.bump ?? .05}, uGK:{value:s.gk}, uSnow:{value:0}, uDustK:{value:1}, uRef:{value:o.ref ?? 0}, uBasin:{value:0}, uMare:{value:o.mare||0}, uRays:{value:o.rays||0}, uElev:{value:o.elev||.4}, uClMix:{value:.5}, uHeatAmt:{value:0}, uGlint:{value:1}, uFlowK:{value:o.flow||0}, uCr:{value:new THREE.Vector4(0,1,0,0)}, tCr:FX_CR.t, uCrOn:FX_CR.on, uCrK:{value:new V3()}, uDef:{value:new THREE.Vector4(0,1,0,0)}, uDefK:{value:new THREE.Vector4()}, uDefT:{value:new THREE.Vector4(0,1,0,0)}, tReal:REAL.c, tRealD:REAL.d, uReal:{value:0}, uRealLon:{value:0},
    uLandA:col(...(o.a||[.4,.38,.36])), uLandB:col(...(o.b||[.6,.58,.55])), uSeaCol:col(.02,.09,.25), uHazeCol:col(.93,.82,.58), uVegA:col(.42,.47,.22), uVegB:col(.13,.26,.10),
    uBeta:{value:new V3()}, uAH:{value:o.ah||.012},
    uImp:{value:Array.from({length:8},()=>new THREE.Vector4(0,1,0,-1))}, uImpS:{value:new Float32Array(8).fill(.05)}, uHeat:{value:new THREE.Vector4(0,1,0,0)}, uDustF:{value:new THREE.Vector4(0,1,0,0)},
    uClRot:{value:new THREE.Matrix3()}, uClRot2:{value:new THREE.Matrix3()} };
  Object.assign(u, simU()); return new THREE.ShaderMaterial({uniforms:u, vertexShader:G.BODY_VS, fragmentShader:G.ROCKY_FS});
}
const GAS = {}; for (const n of ['jupiter','saturn','neptune']) { GAS[n] = {t:{value:DET.value}, k:{value:0}}; loadTex('real/'+n+'.jpg', {colorSpace:SRGB, anisotropy:8}).then(t => { GAS[n].t.value = t; GAS[n].k.value = 1; }).catch(() => {}); }   // cloud bands stirred by Gaseous Giganticus
function gasMat(o){
  const u = { uTime:U.time, uSunE:U.sunE, tDetA:DET, uStorm:{value:o.storm||0}, tGas:o.map ? GAS[o.map].t : DET, uGasK:o.map ? GAS[o.map].k : {value:0}, uGlow:{value:0}, uScr:{value:0}, uDef:{value:new THREE.Vector4(0,1,0,0)}, uDefK:{value:new THREE.Vector4()}, uDefT:{value:new THREE.Vector4(0,1,0,0)}, uRingOn:{value:0},
    uC1:col(...o.c1), uC2:col(...o.c2), uC3:col(...o.c3), uPole:col(...o.pole), uHaze:col(...(o.haze||[.45,.65,1])), uRing:{value:new V3(1.24,2.3,.85)},
    uP:{value:new THREE.Vector4(o.bands,o.turb,o.spin||.002,o.gain||1.15)}, uShock:{value:new THREE.Vector4(0,1,0,0)} };
  Object.assign(u, simU()); return new THREE.ShaderMaterial({uniforms:u, vertexShader:G.BODY_VS, fragmentShader:G.GAS_FS});
}
function spriteMat(){ return new THREE.ShaderMaterial({uniforms:{uCol:{value:new THREE.Color(1,1,1)}, uAlpha:{value:0}, uStreak:{value:0}}, vertexShader:G.UV_VS, fragmentShader:G.SPRITE_FS, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false}); }
function ringMat(o){
  return new THREE.ShaderMaterial({uniforms:{ tDetA:DET, uSunE:U.sunE, uRing:{value:new V3(o.inner,o.outer,o.op||.9)}, uC1:col(...o.c1), uC2:col(...o.c2), uGain:{value:o.gain||1}, uGrow:{value:1}, uOpacity:{value:0}, uUnit:{value:o.unit} },
    vertexShader:G.RING_VS, fragmentShader:G.RING_FS, transparent:true, side:THREE.DoubleSide, depthWrite:false});
}
const ptsFS = pw => `precision highp float; varying vec4 vCol; void main(){ float d = length(gl_PointCoord-0.5)*2.0; gl_FragColor = vec4(vCol.rgb*pow(max(1.0-d,0.0),${pw}), vCol.a); }`;
const ptsMat = (uniforms, vs, pw='1.7') => new THREE.ShaderMaterial({uniforms:Object.assign({uTime:U.time, uPix:U.pix}, uniforms), vertexShader:vs, fragmentShader:ptsFS(pw), transparent:true, blending:THREE.AdditiveBlending, depthWrite:false});
function points(n, attrs, mat, parent){ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n*3),3));
  for (const k in attrs) g.setAttribute(k, new THREE.BufferAttribute(attrs[k][0], attrs[k][1])); const p = new THREE.Points(g, mat); p.frustumCulled = false; (parent||scene).add(p); return p; }

/* ---------- geometry ---------- */
const sphereHi = new THREE.SphereGeometry(1, 128, 80);
const sphereLo = new THREE.SphereGeometry(1, 40, 28);
const quad = new THREE.PlaneGeometry(1,1);
const FX = makeFx({scene, U, quad, small, loadTex, blank:DET.value});   // Blender's smoke, the dust disks and the rocks
const circlePts = []; for (let i=0;i<256;i++){ const a=i/256*Math.PI*2; circlePts.push(Math.cos(a),0,Math.sin(a)); }
const circleGeo = new THREE.BufferGeometry(); circleGeo.setAttribute('position', new THREE.Float32BufferAttribute(circlePts,3));

/* ---------- sky ---------- */
const SKYT = {value:DET.value}, SKYON = {value:0}; loadTex('real/sky.jpg', {colorSpace:THREE.NoColorSpace}).then(t => { SKYT.value = t; SKYON.value = 1; }).catch(() => {});   // the real Milky Way (NASA), turned so that Andromeda stands where the film needs it
const MW_AXIS = new V3(0.35,0.8,0.48).normalize();
const skyMat = new THREE.ShaderMaterial({uniforms:{tSky:SKYT, uOn:SKYON, uK:{value:.05}}, vertexShader:G.SKY_VS, fragmentShader:G.SKY_FS, side:THREE.BackSide, depthWrite:false, depthTest:false});
const sky = new THREE.Mesh(new THREE.SphereGeometry(6000, 48, 32), skyMat); sky.renderOrder = -20; sky.frustumCulled = false; scene.add(sky);
(function stars(){
  const n = small ? 4200 : 6500, pos = new Float32Array(n*3), colr = new Float32Array(n*3), size = new Float32Array(n);
  const ax1 = new V3(1,0,0).cross(MW_AXIS).normalize(), ax2 = MW_AXIS.clone().cross(ax1);
  for (let i=0;i<n;i++){
    let v;
    if (i < n*0.4) { const a=rnd()*Math.PI*2, lat=gauss()*0.14; v = ax1.clone().multiplyScalar(Math.cos(a)*Math.cos(lat)).addScaledVector(ax2,Math.sin(a)*Math.cos(lat)).addScaledVector(MW_AXIS,Math.sin(lat)); }
    else { const z=rnd()*2-1, a=rnd()*Math.PI*2, r=Math.sqrt(1-z*z); v = new V3(r*Math.cos(a), z, r*Math.sin(a)); }
    v.multiplyScalar(5000); pos.set([v.x,v.y,v.z], i*3);
    const t = rnd(), m = Math.pow(rnd(),5), b = 0.25+1.0*Math.pow(rnd(),2)+m*7;
    colr.set([b*(0.7+0.5*t), b*0.85, b*(1.15-0.5*t)], i*3);
    size[i] = 1.0 + m*2.4;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos,3)); g.setAttribute('color', new THREE.BufferAttribute(colr,3)); g.setAttribute('aSize', new THREE.BufferAttribute(size,1));
  const m = new THREE.ShaderMaterial({uniforms:{uDpr:U.dpr}, vertexColors:true, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
    vertexShader:`attribute float aSize; uniform float uDpr; varying vec3 vC; void main(){ vC = color; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_PointSize = aSize*uDpr; }`,
    fragmentShader:`precision highp float; varying vec3 vC; void main(){ float d = length(gl_PointCoord-0.5)*2.0; gl_FragColor = vec4(vC*pow(max(1.0-d,0.0),1.5),1.0); }`});
  const p = new THREE.Points(g,m); p.frustumCulled = false; p.renderOrder = -10; scene.add(p);
  // the invented stars stand in until the 7000 brightest real ones have loaded (NASA Deep Star Maps, from the Hipparcos, Tycho and Gaia catalogues)
  fetch('real/stars.bin').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => { const N0 = Math.floor(b.byteLength/10), D = new DataView(b), k = small ? Math.min(N0, 5200) : N0, P = new Float32Array(k*3), C = new Float32Array(k*3), Z = new Float32Array(k);
    for (let i=0;i<k;i++){ const o = i*10, m = D.getUint8(o+9)/25, f = .22*Math.pow(10, .24*m); for (let j=0;j<3;j++){ P[i*3+j] = D.getInt16(o+j*2,true)/32767*5000; C[i*3+j] = f*Math.pow(D.getUint8(o+6+j)/255, 1.3); } Z[i] = 1.05+.42*m; }
    const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.BufferAttribute(P,3)); h.setAttribute('color', new THREE.BufferAttribute(C,3)); h.setAttribute('aSize', new THREE.BufferAttribute(Z,1)); p.geometry.dispose(); p.geometry = h; }).catch(() => {});
})();
const A_DIR = new V3(0.4803,0.5497,-0.6834).normalize();   // Andromeda's true place against these stars
const galaxyMat = new THREE.ShaderMaterial({uniforms:{uAlpha:{value:0.5}, tDetA:DET}, vertexShader:G.UV_VS, fragmentShader:G.GALAXY_FS, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false});   // depth-tested: it is drawn after the planets, which must hide it
const galaxy = new THREE.Mesh(quad, galaxyMat); galaxy.position.copy(A_DIR).multiplyScalar(3000); galaxy.lookAt(0,0,0); galaxy.renderOrder = -9; scene.add(galaxy);

/* ---------- sun ---------- */
const sunMat = new THREE.ShaderMaterial({uniforms:{uTime:U.time, uCell:{value:6}, uBright:{value:1}, uGiant:{value:0}, uCol:col(1,.9,.7)}, vertexShader:G.BODY_VS, fragmentShader:G.SUN_FS});
const sun = new THREE.Mesh(sphereHi, sunMat); scene.add(sun);
const glowMat = spriteMat(); const glow = new THREE.Mesh(quad, glowMat); glow.renderOrder = 5; scene.add(glow);
const flashMat = spriteMat(); const flash = new THREE.Mesh(quad, flashMat); flash.renderOrder = 6; scene.add(flash);

/* ---------- planets ---------- */
const planets = {}; const ORDER = ['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune'];
const KEP = 6.5;
function addPlanet(name, d){
  const g = new THREE.Group(), tilt = new THREE.Group(); tilt.rotation.z = (d.tilt||0)*DEG;
  const mesh = new THREE.Mesh(sphereHi, d.mat); tilt.add(mesh); g.add(tilt); scene.add(g);
  const orbit = new THREE.LineLoop(circleGeo, new THREE.LineBasicMaterial({color:0x8fa6d8, transparent:true, opacity:0, depthWrite:false}));
  scene.add(orbit);
  planets[name] = {name, g, tilt, mesh, mat:d.mat, u:d.mat.uniforms, R:d.R, a:d.a, th0:d.th, spin:d.spin, tiltDeg:d.tilt||0, orbit, vis:0, label:name[0].toUpperCase()+name.slice(1)};
}
addPlanet('mercury',{a:10,R:.42,th:5.814,spin:.02,mat:rockyMat({surf:'mercury',a:[.34,.32,.31],b:[.56,.53,.5],rays:.8,bump:.07,elev:.25})});
addPlanet('venus',{a:14,R:.92,th:4.873,spin:-.012,tilt:3,mat:rockyMat({surf:'venus',a:[.5,.4,.3],b:[.68,.58,.46],ah:.02,ref:.48})});
addPlanet('earth',{a:19,R:1,th:1.536,spin:.03,tilt:23,mat:rockyMat({surf:'earth',a:[.33,.30,.27],b:[.5,.47,.42],bump:.05,ref:.51})});
addPlanet('mars',{a:25,R:.6,th:0.6,spin:.03,tilt:25,mat:rockyMat({surf:'mars',map:'mars',a:[.42,.36,.30],b:[.55,.5,.44],bump:.07,elev:.45,mare:.85,ref:.44})});
addPlanet('jupiter',{a:40,R:3.6,th:6.0,spin:.05,tilt:3,mat:gasMat({map:'jupiter',bands:9,turb:1.7,storm:1,c1:[.62,.44,.30],c2:[.90,.82,.68],c3:[.48,.27,.17],pole:[.42,.36,.32],haze:[.75,.7,.6]})});
addPlanet('saturn',{a:55,R:3.0,th:5.291,spin:.05,tilt:27,mat:gasMat({map:'saturn',bands:7,turb:.8,c1:[.78,.66,.44],c2:[.92,.85,.66],c3:[.66,.52,.33],pole:[.52,.5,.42],haze:[.8,.75,.6]})});
addPlanet('uranus',{a:70,R:1.9,th:5.345,spin:.04,tilt:0,mat:gasMat({bands:3,turb:.3,c1:[.52,.80,.84],c2:[.66,.88,.90],c3:[.44,.72,.80],pole:[.6,.84,.86],haze:[.6,.9,1]})});
addPlanet('neptune',{a:84,R:1.8,th:0.866,spin:.04,tilt:28,mat:gasMat({map:'neptune',bands:5,turb:.7,storm:.5,c1:[.14,.28,.78],c2:[.26,.44,.90],c3:[.08,.18,.60],pole:[.12,.22,.6],haze:[.4,.6,1]})});
const E = planets.earth, M = planets.mars, VN = planets.venus, SA = planets.saturn, UR = planets.uranus, NE = planets.neptune, JU = planets.jupiter;

function atmo(pl, shell){
  const m = new THREE.ShaderMaterial({uniforms:{uSunE:U.sunE, uBeta:pl.u.uBeta, uAH:pl.u.uAH, uShell:{value:shell}, uStr:{value:1}}, vertexShader:G.ATMO_VS, fragmentShader:G.ATMO_FS, side:THREE.BackSide, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false});
  const mesh = new THREE.Mesh(sphereHi, m); pl.g.add(mesh); pl.atmoMesh = mesh; pl.shell = shell; pl.atmoU = m.uniforms;
}
atmo(E,1.085); atmo(M,1.085); atmo(VN,1.14);

const moonMat = rockyMat({surf:'moon',map:'moon',a:[.30,.30,.30],b:[.55,.55,.53],mare:1,rays:.9,bump:.08,elev:.25,flow:.75});
const moon = new THREE.Mesh(sphereHi, moonMat); E.g.add(moon);
function smallBody(o){ const m = new THREE.Mesh(sphereLo, rockyMat(o)); m.visible = false; scene.add(m); return m; }
const theia = smallBody({surf:'mercury',a:[.3,.28,.26],b:[.5,.45,.4],bump:.07,elev:.25});
const striker = smallBody({surf:'moon',a:[.5,.56,.62],b:[.78,.83,.9],bump:.07,elev:.25});
const moonlet = smallBody({surf:'moon',a:[.62,.64,.68],b:[.9,.92,.95],bump:.08,elev:.25});
const phobos = smallBody({surf:'mercury',a:[.16,.15,.14],b:[.32,.29,.27],bump:.1,elev:.25});
// Phobos is not a sphere: a lumpy body with one huge crater (Stickney) at one end
{ const g = new THREE.IcosahedronGeometry(1, 5), p = g.attributes.position, v = new V3(), c = new V3(.86,.3,.4).normalize();
  for (let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i).normalize(); const d = v.dot(c);
    const r = 1+.16*Math.sin(v.x*2.3+1.1)*Math.sin(v.y*2.9+.4)+.12*Math.sin(v.z*3.7+v.x*2.1+2.)+.07*Math.sin(v.y*6.1+v.z*5.3)-.26*ss(.78,.97,d);
    p.setXYZ(i, v.x*r, v.y*r, v.z*r); }
  g.computeVertexNormals(); phobos.geometry = g; }
const rock = smallBody({surf:'mercury',a:[.3,.28,.26],b:[.5,.46,.42],bump:.1,elev:.25});

const satRingMat = ringMat({inner:1.24, outer:2.3, unit:3.0, c1:[.86,.78,.64], c2:[.62,.60,.60], gain:1.0});
const satRingGeo = new THREE.RingGeometry(3.0*1.24, 3.0*2.3, 200, 1); satRingGeo.rotateX(-Math.PI/2);
const satRing = new THREE.Mesh(satRingGeo, satRingMat); SA.tilt.add(satRing);
const marsRingMat = ringMat({inner:1.62, outer:1.98, unit:.6, c1:[.70,.61,.52], c2:[.52,.46,.41], gain:1.8, op:.85});
const marsRingGeo = new THREE.RingGeometry(.6*1.62, .6*1.98, 160, 1); marsRingGeo.rotateX(-Math.PI/2);
const marsRing = new THREE.Mesh(marsRingGeo, marsRingMat); M.tilt.add(marsRing);

const axisMat = new THREE.LineBasicMaterial({color:0xcfe8ee, transparent:true, opacity:0, depthWrite:false});
const axisGeo = new THREE.BufferGeometry(); axisGeo.setAttribute('position', new THREE.Float32BufferAttribute([0,-2.0*1.9,0, 0,2.0*1.9,0],3));
UR.tilt.add(new THREE.Line(axisGeo, axisMat));
const eq = new THREE.LineLoop(circleGeo, axisMat); eq.scale.setScalar(1.9*1.6); UR.tilt.add(eq);
// ghost orbits: where the giants started, shown while they migrate
const ghostMat = new THREE.LineDashedMaterial({color:0xffc27a, transparent:true, opacity:0, depthWrite:false, dashSize:1.6, gapSize:1.6});
const ghosts = [43,50,57,63].map(r => { const l = new THREE.LineLoop(circleGeo.clone(), ghostMat); l.geometry.scale(r,1,r); l.computeLineDistances(); scene.add(l); return l; });

/* ---------- particle systems ---------- */
const ND = small ? 19000 : 30000;
const diskMat = ptsMat({uCollapse:{value:0}, uOpacity:{value:.3}, uGaps:{value:0}, uGapJ:{value:0}, uClearR:{value:0}, uSize:{value:2.6}, uShock:{value:-1}, uGain:{value:1}, uWave:{value:new THREE.Vector4(1,0,0,-999)}}, `
attribute vec3 aCloud; attribute vec3 aDisk; attribute vec3 aRnd;
uniform float uTime,uCollapse,uOpacity,uPix,uGaps,uGapJ,uClearR,uSize,uShock,uGain; uniform vec4 uWave; varying vec4 vCol;
void main(){
  float c = clamp(uCollapse+(aRnd.x-0.5)*0.5*sin(3.14159*clamp(uCollapse,0.0,1.0)),0.0,1.0); c = c*c*(3.0-2.0*c);
  float ca = uTime*0.012+c*1.6;
  vec3 pc = aCloud*mix(1.0,0.3,c);
  pc = vec3(pc.x*cos(ca)-pc.z*sin(ca), pc.y*mix(1.0,0.25,c), pc.x*sin(ca)+pc.z*cos(ca));
  float r = aDisk.x; float ang = aDisk.y+uTime*${KEP.toFixed(1)}*pow(r,-1.5)+ca;
  vec3 pd = vec3(cos(ang)*r,aDisk.z,-sin(ang)*r); pc.z = -pc.z;
  vec3 p = mix(pc,pd,c);
  vec4 mv = modelViewMatrix*vec4(p,1.0); gl_Position = projectionMatrix*mv;
  float big = step(.86,aRnd.z);
  gl_PointSize = clamp(uSize*aRnd.y*mix(1.,3.2,big*(1.-c))*uPix/max(-mv.z,1.0),1.0,mix(90.0,11.0,c)*uPix/900.0);
  vec3 cloudCol = mix(vec3(0.55,0.20,0.22),vec3(0.16,0.24,0.55),aRnd.z);
  vec3 diskCol = mix(vec3(1.0,0.62,0.30)*2.2,vec3(0.42,0.30,0.34),smoothstep(6.0,60.0,r));
  diskCol = mix(diskCol,vec3(0.28,0.36,0.62),smoothstep(55.0,125.0,r)*0.7);
  float gap = 1.0-uGapJ*exp(-pow((r-43.0)/3.4,2.0))-uGaps*(exp(-pow((r-50.0)/2.2,2.0))+0.8*exp(-pow((r-60.0)/2.0,2.0))+0.8*exp(-pow((r-66.0)/2.0,2.0)));
  float a = uOpacity*mix(mix(1.,.35,big), clamp(gap,0.0,1.0)*smoothstep(uClearR-8.0,uClearR+8.0,r)*mix(1.5,0.8,smoothstep(6.0,90.0,r)), c);
  float shock = uShock>0. ? exp(-pow((length(p)-uShock)/(4.+uShock*.08),2.))*exp(-uShock*.012) : 0.;
  float wave = uWave.w>-900. ? exp(-pow((dot(pc,uWave.xyz)-uWave.w)/20.,2.)) : 0.;
  vCol = vec4(mix(cloudCol,diskCol,c)*uGain*(1.+10.*shock+5.*wave)+vec3(1.,.8,.6)*shock*2.+vec3(.6,.75,1.)*wave*.8,a);
}`);
(function(){
  const ac = new Float32Array(ND*3), ad = new Float32Array(ND*3), ar = new Float32Array(ND*3);
  const blobs = []; for (let i=0;i<18;i++){ const d=new V3(gauss(),gauss()*0.6,gauss()).multiplyScalar(48); blobs.push({c:d, s:16+rnd()*34}); }
  for (let i=0;i<ND;i++){
    const b = blobs[(rnd()*blobs.length)|0];
    ac.set([b.c.x+gauss()*b.s, b.c.y+gauss()*b.s*0.75, b.c.z+gauss()*b.s], i*3);
    const r = 5.5+128*Math.pow(rnd(),0.8);
    ad.set([r, rnd()*6.283, gauss()*r*0.028], i*3);
    ar.set([rnd(), 0.5+rnd(), rnd()], i*3);
  }
  points(ND, {aCloud:[ac,3], aDisk:[ad,3], aRnd:[ar,3]}, diskMat);
})();

const more = (a, k, n, m, fn) => { const b = new Float32Array((n+m)*k); b.set(a.subarray(0, n*k)); for (let i=n;i<n+m;i++) b.set(fn(i), i*k); return b; };   // extra ones, drawn with the smoke's own random numbers
const GASL = { uL1:{value:new THREE.Vector4(0,0,0,1)}, uC1:{value:new THREE.Color(0,0,0)}, uFall:{value:60}, uL2:{value:new V3(1,0,0)}, uC2:{value:new THREE.Color(0,0,0)} };   // the birth cloud is lit from inside by the forming Sun and from outside by its neighbours
const gasU = (function(){ const n = small ? 110 : 150, a = new Float32Array(n*3), b = new Float32Array(n*3), r = new Float32Array(n*4);
  for (let i=0;i<n;i++){ const d = new V3(gauss(),gauss()*.6,gauss()).multiplyScalar(52); a.set([d.x+gauss()*24, d.y+gauss()*18, d.z+gauss()*24], i*3);
    const rr = 5+125*Math.pow(rnd(),.8); b.set([rr, rnd()*6.283, gauss()*rr*.02], i*3); r.set([rnd(), .6+rnd()*.8, rnd(), rnd()], i*4); }
  const {r01, g01} = FX, m = small ? 70 : 130, blobs = Array.from({length:14}, () => [g01()*46, g01()*26, g01()*46]);
  const A = more(a, 3, n, m, i => { const q = blobs[i%14]; return [q[0]+g01()*15, q[1]+g01()*12, q[2]+g01()*15]; }), B = more(b, 3, n, m, () => { const rr = 6+120*Math.pow(r01(),.8); return [rr, r01()*6.283, g01()*rr*.03]; }), R = more(r, 4, n, m, () => [r01(), .35+r01()*.55, r01(), r01()]);
  return FX.puffs(n+m, {aA:[A,3], aB:[B,3], aR:[R,4]}, 'uniform float uCollapse,uOpacity,uGapJ,uClearR,uGain; uniform vec4 uWave;', `
    float c0 = clamp(uCollapse+(aR.x-0.5)*0.5*sin(3.14159*clamp(uCollapse,0.0,1.0)),0.0,1.0); c0 = c0*c0*(3.0-2.0*c0);
    float ca = uTime*0.012+c0*1.6; vec3 pc = aA*mix(1.0,0.3,c0); pc = vec3(pc.x*cos(ca)-pc.z*sin(ca), pc.y*mix(1.0,0.25,c0), pc.x*sin(ca)+pc.z*cos(ca));
    float r = aB.x; float ang = aB.y+uTime*${KEP.toFixed(1)}*pow(r,-1.5)+ca; vec3 pd = vec3(cos(ang)*r,aB.z,-sin(ang)*r); pc.z = -pc.z;
    float dark = step(.62,fract(aR.w*13.7+aR.x*5.1));
    c = mix(pc,pd,c0); size = mix(mix(92.,64.,dark)*aR.y,(7.+r*.24)*aR.y,c0); stretch = mix(vec2(1.),vec2(1.7,.42),c0); rot *= 1.-c0;
    vec3 cloudCol = mix(vec3(0.62,0.24,0.22),vec3(0.20,0.27,0.58),aR.z); cloudCol = mix(cloudCol,vec3(.17,.09,.075),dark);
    vec3 diskCol = mix(vec3(1.0,0.62,0.32)*1.3,vec3(0.42,0.30,0.30),smoothstep(6.0,60.0,r)); diskCol = mix(diskCol,vec3(0.26,0.32,0.50),smoothstep(55.0,125.0,r)*0.7);
    float wave = uWave.w>-900. ? exp(-pow((dot(pc,uWave.xyz)-uWave.w)/24.,2.)) : 0.;
    colr = mix(cloudCol,diskCol,c0)*mix(1.,uGain,c0); amb = mix(mix(.15,.012,dark),.10,c0)+.9*wave*(1.-dark*.6); lite = 1.; soft = mix(.40,.2,c0); occ = mix(mix(.45,.92,dark),.5,c0);
    alpha = uOpacity*mix(mix(.75,.95,dark),(1.-uGapJ*exp(-pow((r-43.0)/3.6,2.0)))*smoothstep(uClearR-8.,uClearR+8.,r)*.42*(1.-smoothstep(.28,.60,abs(normalize(cameraPosition-pd).y))),c0);`,
    {uCollapse:{value:0}, uOpacity:{value:0}, uGapJ:{value:0}, uClearR:{value:0}, uGain:{value:1}, uWave:{value:new THREE.Vector4(1,0,0,-999)}}, {light:GASL, order:-3}).u; })();
/* the disk itself: layers of dust with the gaps the giants open in it, lit by the young Sun */
const diskS = FX.sheet({ccw:1, r0:4.6, r1:134, h:.052, w:KEP, layers:9, tau:1.5, near:[4,26], a:[1.,.66,.36], b:[.50,.34,.25], c:[.20,.24,.36], order:-2,
  decls:'uniform float uGaps,uGapJ,uClearR,uShock;', uniforms:{uGaps:{value:0}, uGapJ:{value:0}, uClearR:{value:0}, uShock:{value:-1}},
  gaps:'gap = 1.0-uGapJ*.96*exp(-pow((r-43.0)/3.6,2.0))-uGaps*(exp(-pow((r-50.0)/2.4,2.0))+0.85*exp(-pow((r-60.0)/2.2,2.0))+0.85*exp(-pow((r-66.0)/2.2,2.0))); gap = clamp(gap,0.,1.)*smoothstep(uClearR-8.0,uClearR+8.0,r);',
  extra:'if (uShock > 0.) { float sh = exp(-pow((r-uShock)/(3.+uShock*.07),2.))*exp(-uShock*.012); e += (c*3.+vec3(1.,.8,.6)*.6)*sh*(.4+d); }'});
const NEBL = { uL1:{value:new THREE.Vector4(0,0,0,1)}, uC1:{value:new THREE.Color(1.3,1.35,1.5)}, uFall:{value:0}, uL2:{value:new V3(1,0,0)}, uC2:{value:new THREE.Color(0,0,0)} };
const nebPuffU = (function(){ const n = 120, a = new Float32Array(n*3), b = new Float32Array(n*3), r = new Float32Array(n*4);
  for (let i=0;i<n;i++){ const v = new V3(gauss(),gauss(),gauss()).normalize(), q = rnd(), sh = q<.55 ? .93 : q<.85 ? .7 : .35+rnd()*.4; v.multiplyScalar((1+.45*Math.abs(v.y))*sh);
    a.set([v.x,v.y,v.z], i*3); r.set([sh, .6+rnd()*.8, rnd(), rnd()], i*4); }
  const {r01, g01} = FX, m = small ? 60 : 130, A = more(a, 3, n, m, () => { const v = new V3(g01(),g01(),g01()).normalize(), q = r01(), sh = q<.6 ? .95+.05*g01() : q<.85 ? .70 : .3+r01()*.4; v.multiplyScalar((1+.45*Math.abs(v.y))*sh); return [v.x,v.y,v.z]; }), R = more(r, 4, n, m, i => [Math.hypot(A[i*3],A[i*3+1]/(1.2),A[i*3+2]), .25+r01()*.5, r01(), r01()]);
  return FX.puffs(n+m, {aA:[A,3], aB:[more(b,3,n,m,()=>[0,0,0]),3], aR:[R,4]}, 'uniform float uRadius,uOpacity;', `
    c = aA*uRadius; size = uRadius*(.30+.34*aR.y); dir = normalize(aA); stretch = vec2(1.25,.9);
    colr = mix(vec3(0.05,0.62,0.60),vec3(0.95,0.17,0.11),smoothstep(0.62,0.93,aR.x)); colr = mix(colr,vec3(.25,.42,.95),.25*aR.z); amb = .75; lite = 1.15; occ = .10; soft = .25; alpha = uOpacity*.85;`, {uRadius:{value:1}, uOpacity:{value:0}}, {light:NEBL}).u; })();

const NB = small ? 9000 : 14000;
const beltMat = ptsMat({uOpacity:{value:0}, uScatter:{value:0}, uSweep:{value:0}, uThin:{value:0}, uExpand:{value:1}, uCap:{value:4.5}, uOrb:{value:0}}, `
attribute vec4 aA; attribute vec4 aB; uniform float uTime,uPix,uOpacity,uScatter,uSweep,uThin,uExpand,uCap,uOrb; varying vec4 vCol;
void main(){
  float type = aA.w; float rn = aB.z;
  float sc = type>1.5 ? smoothstep(rn*0.6,rn*0.6+0.4,uScatter) : 0.0;
  float r = mix(aA.x,aB.x,sc*sc)*uExpand; float y = mix(aA.z,aB.y,sc)*uExpand;
  float ang = aA.y+uOrb*pow(aA.x,-1.5)*mix(1.0,0.45,sc)+uTime*.2*pow(aA.x,-1.5);
  vec4 mv = modelViewMatrix*vec4(cos(ang)*r,y,-sin(ang)*r,1.0); gl_Position = projectionMatrix*mv;
  gl_PointSize = clamp(aB.w*0.5*uPix/max(-mv.z,1.0),1.4,uCap*uPix/900.0);
  float a = uOpacity;
  if(type<0.5) a *= 1.0-smoothstep(rn*0.7,rn*0.7+0.3,uSweep);
  else if(type<1.5) a *= mix(1.0,step(rn,0.4),uThin);
  else a *= mix(1.0,step(aB.x,300.0),smoothstep(.6,1.,sc));
  float hot = type>1.5 ? sin(3.14159*sc) : 0.;
  if(type>1.5 && aB.x<40.){ a *= 1.-smoothstep(.86,1.,sc); hot += 2.5*smoothstep(.62,.84,sc)*(1.-smoothstep(.86,1.,sc)); }   // those thrown inwards do not pile up near the Sun: each ends in a flash
  vCol = vec4((type>1.5 ? vec3(0.45,0.60,0.95) : vec3(0.85,0.62,0.42))*(1.+7.*hot)+vec3(1.,.9,.8)*hot*1.5, a);
}`, '1.4');
(function(){
  const a = new Float32Array(NB*4), b = new Float32Array(NB*4);
  for (let i=0;i<NB;i++){
    const u = i/NB; let type, r0, r1, y1;
    if (u < 0.22) { type=0; r0=7+rnd()*20; r1=r0; y1=0; }
    else if (u < 0.33) { type=1; r0=29.5+rnd()*5; r1=r0; y1=0; }
    else { type=2; r0=60+rnd()*30; const k=rnd(); if (k<0.22) { r1=900; y1=gauss()*40; } else if (k<0.36) { r1=4+rnd()*26; y1=gauss()*.8; } else { r1=98+Math.pow(rnd(),1.5)*52; y1=gauss()*r1*0.07; } }
    a.set([r0, rnd()*6.283, gauss()*r0*0.018, type], i*4);
    b.set([r1, y1, rnd(), 0.5+rnd()*0.9], i*4);
  }
  points(NB, {aA:[a,4], aB:[b,4]}, beltMat);
})();

const NN = small ? 10000 : 16000;
const nebMat = ptsMat({uRadius:{value:1}, uOpacity:{value:0}}, `
attribute vec3 aDir; attribute vec3 aRnd; uniform float uRadius,uPix,uOpacity,uTime; varying vec4 vCol;
void main(){ vec3 p = aDir*uRadius*aRnd.x; vec4 mv = modelViewMatrix*vec4(p,1.0); gl_Position = projectionMatrix*mv;
  float big = step(0.55,aRnd.z);
  gl_PointSize = max(aRnd.y*uRadius*mix(0.016,0.07,big)*uPix/max(-mv.z,1.0),1.5);
  vec3 c = mix(vec3(0.08,0.75,0.70),vec3(1.0,0.20,0.14),smoothstep(0.74,0.95,aRnd.x)); c = mix(c,vec3(0.35,0.5,1.0),aRnd.z*0.25);
  vCol = vec4(c*1.5,uOpacity*mix(1.0,0.16,big)); }`, '2.0');
(function(){
  const d = new Float32Array(NN*3), r = new Float32Array(NN*3);
  for (let i=0;i<NN;i++){
    let v = new V3(gauss(),gauss(),gauss()).normalize();
    const q = rnd(), shell = q<0.5 ? 0.93+gauss()*0.025 : q<0.82 ? 0.70+gauss()*0.03 : 0.3+rnd()*0.65;
    v.multiplyScalar(1+0.45*Math.abs(v.y)); v.x += 0.06*Math.sin(v.y*9); v.z += 0.06*Math.cos(v.y*7);
    d.set([v.x,v.y,v.z], i*3); r.set([clamp(shell,0.3,1.05), 0.5+rnd(), rnd()], i*3);
  }
  points(NN, {aDir:[d,3], aRnd:[r,3]}, nebMat);
})();

const iceR = (function(){ const {r01, g01} = FX, n = small ? 520 : 1500, A = new Float32Array(n*4), B = new Float32Array(n*4), Q = new Float32Array(n*4), u = beltMat.uniforms;   // the same paths as the icy points of the belt, as solid bodies
  for (let i=0;i<n;i++) { const k = r01(); A.set([60+r01()*30, r01()*6.283, g01()*1.4, 2], i*4); let r1, y1; if (k < .22) { r1 = 900; y1 = g01()*40; } else if (k < .30) { r1 = 40+r01()*20; y1 = g01()*.8; } else { r1 = 98+Math.pow(r01(),1.5)*52; y1 = g01()*r1*.07; } B.set([r1, y1, r01(), .035+.05*r01()+.20*Math.pow(r01(),8)], i*4); Q.set([r01(),r01(),r01(),r01()], i*4); }
  return FX.rocks(n, {aP:[A,4], aS:[Q,4], aB:[B,4]}, 'attribute vec4 aB; uniform float uScatter,uExpand,uOrb;', 'float sc = smoothstep(aB.z*.6,aB.z*.6+.4,uScatter), r = mix(aP.x,aB.x,sc*sc)*uExpand, y = mix(aP.z,aB.y,sc)*uExpand, a = aP.y+uOrb*pow(aP.x,-1.5)*mix(1.,.45,sc)+uTime*.2*pow(aP.x,-1.5); c = vec3(cos(a)*r,y,-sin(a)*r); size = aB.w; tint = .7+.6*aS.x;', {uScatter:u.uScatter, uExpand:u.uExpand, uOrb:u.uOrb}, {col:[.62,.70,.80]}); })();

// protostellar jets
const jetMat = ptsMat({uOpacity:{value:0}, uLen:{value:150}}, `
attribute vec4 aJ; uniform float uTime,uPix,uOpacity,uLen; varying vec4 vCol;
void main(){ float u = fract(aJ.y+uTime*(.10+.08*aJ.w)); float y = u*uLen; float rad = (.25+y*.03)*aJ.w; float a = aJ.z+u*3.;
  vec4 mv = modelViewMatrix*vec4(cos(a)*rad,aJ.x*(3.+y),sin(a)*rad,1.0); gl_Position = projectionMatrix*mv;
  gl_PointSize = clamp((.7+1.6*u)*uPix/max(-mv.z,1.0),1.2,14.);
  vCol = vec4(mix(vec3(1.,.85,.7),vec3(.35,.55,1.),smoothstep(0.,.5,u))*(2.-1.6*u), uOpacity*.5*pow(1.-u,1.3)); }`);
(function(){ const n = 2600, a = new Float32Array(n*4); for (let i=0;i<n;i++) a.set([i%2?1:-1, rnd(), rnd()*6.283, Math.pow(rnd(),.7)], i*4); points(n, {aJ:[a,4]}, jetMat); })();

const jetP = (function(){ const {r01} = FX, n = small ? 90 : 150, A = new Float32Array(n*3), R = new Float32Array(n*4); for (let i=0;i<n;i++) { A.set([i%2?1:-1, r01(), r01()*6.283], i*3); R.set([r01(), .6+.7*r01(), r01(), r01()], i*4); }
  return FX.puffs(n, {aA:[A,3], aB:[A,3], aR:[R,4]}, 'uniform float uOpacity;', `
    float u = fract(aA.y+uTime*(.055+.02*aR.x)), y = u*170., knot = pow(.5+.5*sin(y*.16-uTime*1.6),3.), rad = (.12+y*.022)*(aR.z-.5)*2.; c = vec3(cos(aA.z)*rad,aA.x*(2.2+y),sin(aA.z)*rad);
    size = (1.6+y*.16)*aR.y; dir = vec3(0.,1.,0.); stretch = vec2(2.6,.62); colr = mix(vec3(1.,.80,.60)*1.5,vec3(.42,.50,1.),smoothstep(0.,.45,u))*(1.+1.4*knot); amb = 1.1; lite = 0.; occ = 0.; alpha = uOpacity*.55*smoothstep(0.,.03,u)*pow(1.-u,1.5);`, {uOpacity:{value:0}}, {light:GASL}).u; })();

// debris disk after the giant impact (around Earth)
const debrisMat = ptsMat({uOpacity:{value:0}, uSpread:{value:1}, uHeat:{value:1}}, `
attribute vec4 aP; uniform float uTime,uPix,uSpread,uOpacity,uHeat; varying vec4 vCol;
void main(){ float r = mix(1.1,aP.x,uSpread); float a = aP.y+uTime*2.2*pow(aP.x,-1.5); vec3 p = vec3(cos(a)*r,aP.z*uSpread,-sin(a)*r);
  vec4 mv = modelViewMatrix*vec4(p,1.0); gl_Position = projectionMatrix*mv; gl_PointSize = clamp(aP.w*0.085*uPix/max(-mv.z,0.5),1.3,22.);
  vec3 c = mix(vec3(.5,.12,.03),vec3(1.,.55,.2)*2.2,uHeat*(.3+.7*fract(aP.w*7.))); vCol = vec4(c, uOpacity*(.5+.5*aP.w)); }`, '1.6');
(function(){ const n = small ? 2600 : 4200, a = new Float32Array(n*4); for (let i=0;i<n;i++) a.set([1.4+Math.pow(rnd(),1.5)*3.2, rnd()*6.283, gauss()*0.07, 0.3+rnd()], i*4);
  points(n, {aP:[a,4]}, debrisMat, E.g); })();

const debG = new THREE.Group(); E.g.add(debG);   // the disk left by the impact, in the plane of the collision
const debS = FX.sheet({parent:debG, r0:1.12, r1:5.2, h:.06, w:-2.2, layers:7, tau:1.5, near:[.3,2], a:[.85,.55,.36], b:[.55,.38,.29], c:[.42,.32,.28]});
const debrisVS = debrisMat.vertexShader;
const mdebMat = ptsMat({uOpacity:{value:0}, uSpread:{value:1}, uHeat:{value:1}}, debrisVS, '1.6');   // the swarm that gathers into Mercury, and later its stripped mantle
const mdeb = (function(){ let sd = 7; const r = () => (sd = (sd*16807)%2147483647)/2147483647, n = small ? 2200 : 3600, a = new Float32Array(n*4);   // its own random numbers, so nothing else in the film shifts
  for (let i=0;i<n;i++) a.set([1.5+Math.pow(r(),1.2)*5.5, r()*6.283, (r()+r()+r()-1.5)*0.12, 0.3+r()], i*4); return points(n, {aP:[a,4]}, mdebMat, planets.mercury.g); })();
const mdebS = FX.sheet({ccw:1, parent:planets.mercury.g, r0:1.35, r1:7.4, h:.075, w:2.2, layers:7, tau:1.1, near:[.15,1.2], a:[.95,.66,.42], b:[.62,.44,.32], order:-1});
const ROCK_ORB = 'float r = mix(1.1,aP.x,uSpread); float a = aP.y+uTime*2.2*pow(aP.x,-1.5); c = vec3(cos(a)*r,aP.z*uSpread,-sin(a)*r); size = aP.w; heat = uHeat*(.25+.75*fract(aP.w*97.));';
const rockSet = (n, fp) => { const P = new Float32Array(n*4), Q = new Float32Array(n*4); for (let i=0;i<n;i++) { P.set(fp(i), i*4); Q.set([FX.r01(),FX.r01(),FX.r01(),FX.r01()], i*4); } return {aP:[P,4], aS:[Q,4]}; };
const mdebR = (function(){ const {r01, g01} = FX, n = small ? 420 : 900; return FX.rocks(n, rockSet(n, () => [1.5+Math.pow(r01(),1.2)*5.7, r01()*6.283, g01()*.10, .012+.016*r01()+.085*Math.pow(r01(),9)]), 'uniform float uSpread,uHeat;', ROCK_ORB, {uSpread:{value:1}, uHeat:{value:0}}, {parent:planets.mercury.g, col:[.36,.29,.24]}); })();
const debR = (function(){ const {r01, g01} = FX, n = small ? 380 : 800; return FX.rocks(n, rockSet(n, () => [1.5+Math.pow(r01(),1.3)*3.4, r01()*6.283, g01()*.06, .008+.012*r01()+.060*Math.pow(r01(),9)]), 'uniform float uSpread,uHeat;', ROCK_ORB, {uSpread:{value:1}, uHeat:{value:0}}, {parent:debG, col:[.34,.27,.23]}); })();
const jdiskMat = ptsMat({uOpacity:{value:0}, uSpread:{value:1}, uHeat:{value:1}}, debrisVS, '1.6');
const jdisk = (function(){ const n = small ? 2600 : 4200, a = new Float32Array(n*4); for (let i=0;i<n;i++) a.set([1.35+Math.pow(rnd(),1.3)*2.6, rnd()*6.283, gauss()*0.035, 0.3+rnd()], i*4);
  return points(n, {aP:[a,4]}, jdiskMat, JU.g); })();
const jdiskS = FX.sheet({ccw:1, parent:JU.g, r0:1.12, r1:4.3, h:.055, w:2.2, layers:6, tau:1.6, near:[.6,4], a:[1.,.70,.42], b:[.62,.40,.28], c:[.34,.30,.34]});
const STREAM_PH = QO.sp ?? 1.6;   // how the two streams lie in the picture
const streamS = FX.sheet({ccw:1, parent:JU.g, r0:3.3, r1:21, h:.085, w:0, wind:2.5, layers:7, tau:2.4, near:[1.5,7], a:[1.,.60,.34], b:[.62,.44,.40], c:[.30,.34,.50], decls:'uniform float uRp;', uniforms:{uRp:{value:1}}, occ:.6,
  gaps:`float x = (ang-(${STREAM_PH.toFixed(3)}))*2.+5.*log(r/18.); x -= 6.2831853*floor(x/6.2831853+.5); x *= .5; float wd = .13+.30*smoothstep(4.,18.,r); d += .55*exp(-x*x/(wd*wd))-.42; gap = exp(-x*x/(wd*wd*1.9))*smoothstep(uRp*.98,uRp*1.25,r)*1.25;`,
  extra:'e *= 1.+2.2*smoothstep(12.,4.,r); e += vec3(1.,.45,.16)*smoothstep(9.,3.6,r)*d*1.2;'}); streamS.u.uFlow.value = .045;
const jmoons = [1.9,2.45,3.05,3.75].map((r,i) => { const m = spriteMat(); m.uniforms.uCol.value.set(2.6,1.9,1.2); const o = new THREE.Mesh(quad, m); o.visible = false; scene.add(o); return {o, m, r, ph:i*2.1+.4}; });   // the four large moons condense out of Jupiter's own disk
const vapM = spriteMat(), vap = new THREE.Mesh(quad, vapM); vap.visible = false; vap.renderOrder = 5; scene.add(vap);   // rock vapour round Earth after the giant impact
const washes = ['earth','mars','jupiter','saturn','uranus'].map(nm => { const m = spriteMat(); m.uniforms.uCol.value.set(1.3,1.9,2.2); const o = new THREE.Mesh(quad, m); o.visible = false; scene.add(o); return {o, m, nm}; });   // the glow on each planet as the Sun's cast-off shell passes over it
const streamMat = ptsMat({uOpacity:{value:0}, uRp:{value:1}}, `
attribute vec4 aS; uniform float uTime,uPix,uOpacity,uRp; varying vec4 vCol;
void main(){ float u = fract(aS.y+uTime*.07); float r = mix(18.,uRp*1.03,pow(u,.75)); float a = ${STREAM_PH.toFixed(3)}+aS.x*3.14159-2.5*log(r/18.)+aS.z*.35*(1.-u);
  vec4 mv = modelViewMatrix*vec4(cos(a)*r,aS.z*.6*(r/18.),-sin(a)*r,1.0); gl_Position = projectionMatrix*mv;
  gl_PointSize = clamp(aS.w*.3*uPix/max(-mv.z,1.0),1.3,9.*uPix/900.);
  vCol = vec4(mix(vec3(.40,.46,.75),vec3(1.,.55,.25)*3.2,u*u), uOpacity*smoothstep(0.,.12,u)*(1.-smoothstep(.93,1.,u))); }`, '1.5');
(function(){ const n = small ? 3200 : 5200, a = new Float32Array(n*4); for (let i=0;i<n;i++) a.set([i%2, rnd(), gauss(), .5+rnd()], i*4); points(n, {aS:[a,4]}, streamMat, JU.g); })();
const jcore = smallBody({surf:'mercury',a:[.20,.21,.24],b:[.46,.50,.56],bump:.12,elev:.25,rays:.5});
const snMat = spriteMat(); const sn = new THREE.Mesh(quad, snMat); sn.renderOrder = -8; scene.add(sn);
const SN_DIR = (function(){ const az = 35*DEG, el = 18*DEG, v = new V3(-Math.cos(el)*Math.cos(az), -Math.sin(el), Math.cos(el)*Math.sin(az)), r = v.clone().cross(new V3(0,1,0)).normalize();
  return v.addScaledVector(new V3(0,1,0), .10).addScaledVector(r, window.innerWidth < window.innerHeight ? .40 : .85).normalize(); })();   // beside the cloud, or on a phone in its upper right
sn.position.copy(SN_DIR).multiplyScalar(3000);

// ejecta thrown out by an impact; local +Z points out of the impact site
const ejMat = ptsMat({uDots:{value:1}, uAge:{value:0}, uScale:{value:1}, uOpacity:{value:0}, uColA:{value:new THREE.Color(1,.7,.4)}, uColB:{value:new THREE.Color(.5,.1,.03)}, uSpeed:{value:1}}, `
attribute vec3 aDir; attribute vec3 aRnd; uniform float uAge,uScale,uPix,uOpacity,uSpeed,uDots; uniform vec3 uColA,uColB; varying vec4 vCol;
void main(){ float t = max(uAge,0.); float travel = aRnd.x*uSpeed*(1.-exp(-t*.5))/.5;
  vec3 p = vec3(0.,0.,1.)+aDir*travel; float r = length(p);
  float fall = smoothstep(2.5,8.,t+aRnd.z*4.)*step(aRnd.z,.55); p = p/r*mix(r,1.,fall);
  vec4 mv = modelViewMatrix*vec4(p*uScale,1.0); gl_Position = projectionMatrix*mv;
  gl_PointSize = clamp(aRnd.y*uScale*.03*uPix/max(-mv.z,.3),1.3,9.*uPix/900.);
  float heat = exp(-t*.22*(.4+aRnd.z)); vCol = vec4(mix(uColB,uColA,heat)*(.5+1.6*heat), uOpacity*uDots*.55*step(.35,fract(aRnd.y*17.3))*(1.-fall)*smoothstep(0.,.12,t)); }`, '1.6');
const ejecta = (function(){ const n = small ? 4500 : 7500, d = new Float32Array(n*3), r = new Float32Array(n*3);
  for (let i=0;i<n;i++){ const jet = rnd()<.12, th = jet ? rnd()*.25 : (35+gauss()*14)*DEG, ph = rnd()*6.283; d.set([Math.sin(th)*Math.cos(ph), Math.sin(th)*Math.sin(ph), Math.cos(th)], i*3);
    r.set([(jet?1.5:1)*(.25+Math.pow(rnd(),1.6)*1.9), .4+rnd()*1.2, rnd()], i*3); }
  return points(n, {aDir:[d,3], aRnd:[r,3]}, ejMat); })();

const ejP = (function(){ const {r01, g01} = FX, n = small ? 90 : 150, A = new Float32Array(n*3), B = new Float32Array(n*3), R = new Float32Array(n*4);
  for (let i=0;i<n;i++) { const jet = i%7 === 0, th = jet ? r01()*.22 : (36+g01()*11)*DEG, ph = r01()*6.283; A.set([Math.sin(th)*Math.cos(ph), Math.sin(th)*Math.sin(ph), Math.cos(th)], i*3); B.set([(jet?1.5:1)*(.10+Math.pow(r01(),1.3)*1.5), r01(), r01()], i*3); R.set([r01(), .6+.8*r01(), r01(), r01()], i*4); }
  const eu = ejMat.uniforms; return FX.puffs(n, {aA:[A,3], aB:[B,3], aR:[R,4]}, 'uniform float uAge,uScale,uOpacity,uSpeed,uSmoke,uKeep; uniform vec3 uColA,uColB,uCold;', `
    float t = max(uAge,0.), travel = aB.x*uSpeed*(1.-exp(-t*.5))/.5; vec3 p = vec3(0.,0.,1.)+aA*travel; float r = length(p), fall = smoothstep(2.5,8.,t+aR.z*4.)*step(aR.z,.55); p = p/r*mix(r,1.,fall); c = p*uScale;
    size = uScale*(.05+.05*uSpeed+.30*travel+.02*t*uSpeed)*aR.y*1.3; dir = aA; stretch = vec2(1.35,.85); { vec3 q = (modelViewMatrix*vec4(c,1.)).xyz, o = modelViewMatrix[3].xyz; float h = dot(q-o,-normalize(q))/uScale; lift = max(.6,(1.03-h)*uScale*smoothstep(-.35,.1,h)/max(size,1e-4)); } soft = .35;
    float heat = exp(-t*.75*(.45+aR.z)); colr = mix(uSmoke*uCold+(1.-uSmoke)*uColB*1.4,mix(uColB,uColA,heat),smoothstep(.0,.35,heat)); amb = .04+4.2*heat*heat+(1.-uSmoke)*.5; lite = 1.-.8*heat; occ = .75*uSmoke*(1.-.6*heat);
    alpha = uOpacity*.95*(1.-fall)*smoothstep(0.,.10,t)*exp(-t*uKeep);`, {uAge:eu.uAge, uScale:eu.uScale, uOpacity:eu.uOpacity, uSpeed:eu.uSpeed, uColA:eu.uColA, uColB:eu.uColB, uSmoke:{value:1}, uKeep:{value:.24}, uCold:{value:new THREE.Color(.20,.155,.125)}}, {parent:ejecta, order:3}).u; })();

// fragments of a broken moon shearing into a ring (in the planet's tilted frame)
const fragVS = `
attribute vec3 aF; uniform float uR0,uW,uAge,uTheta,uShear,uPix,uOpacity,uPt; uniform vec3 uCol; varying vec4 vCol;
void main(){ float t = max(uAge,0.); float r = uR0+aF.x*uW*smoothstep(0.,7.,t); float ang = uTheta+aF.y*(.05+t*.03)+(pow(r/uR0,-1.5)-1.)*t*uShear;
  vec4 mv = modelViewMatrix*vec4(cos(ang)*r,aF.z*uW*.03,-sin(ang)*r,1.0); gl_Position = projectionMatrix*mv;
  gl_PointSize = clamp(uPt*(.5+aF.z*aF.z)*uPix/max(-mv.z,.5),1.3,14.); vCol = vec4(uCol*(.35+1.2*exp(-t*.6))*.45, uOpacity); }`;
function fragCloud(parent, colr){ const n = 4200, a = new Float32Array(n*3); for (let i=0;i<n;i++) a.set([gauss()*.5, gauss(), gauss()], i*3);
  const m = ptsMat({uR0:{value:1}, uW:{value:1}, uAge:{value:0}, uTheta:{value:0}, uShear:{value:1}, uOpacity:{value:0}, uPt:{value:.05}, uCol:{value:new THREE.Color(...colr)}}, fragVS, '1.4');
  const {r01, g01} = FX, u = m.uniforms, nr = small ? 260 : 620, P = new Float32Array(nr*4), Q = new Float32Array(nr*4), ORB = 'float t = max(uAge,0.), r = uR0+PX.x*uW*smoothstep(0.,7.,t), a = uTheta+PX.y*(.05+t*.03)+(pow(r/uR0,-1.5)-1.)*t*uShear; c = vec3(cos(a)*r,PX.z*uW*.03,-sin(a)*r);', DEC = 'uniform float uR0,uW,uAge,uTheta,uShear;', un = {uR0:u.uR0, uW:u.uW, uAge:u.uAge, uTheta:u.uTheta, uShear:u.uShear};
  for (let i=0;i<nr;i++) { P.set([g01()*.5, g01(), g01(), .25+.5*r01()+1.9*Math.pow(r01(),8)], i*4); Q.set([r01(),r01(),r01(),r01()], i*4); }
  const rk = FX.rocks(nr, {aP:[P,4], aS:[Q,4]}, DEC+'uniform float uSz;', ORB.replaceAll('PX','aP')+'size = aP.w*uSz;', {...un, uSz:{value:.02}}, {parent, col:colr.map(x => x*.75)});
  const np = small ? 60 : 110, A = new Float32Array(np*3), E4 = new Float32Array(np*4); for (let i=0;i<np;i++) { A.set([g01()*.45, g01(), g01()], i*3); E4.set([r01(), .6+.8*r01(), r01(), r01()], i*4); }
  const du = FX.puffs(np, {aA:[A,3], aB:[A,3], aR:[E4,4]}, DEC+'uniform float uOpacity,uSz; uniform vec3 uCol;', ORB.replaceAll('PX','aA')+'size = uW*(.14+.16*smoothstep(0.,6.,t))*aR.y*2.; dir = vec3(-sin(a),0.,-cos(a)); stretch = vec2(1.7,.55); colr = uCol*.55; amb = .05; lite = .8; occ = .35; alpha = uOpacity*.42*smoothstep(0.,.3,t)*exp(-t*.16);', {...un, uOpacity:u.uOpacity, uCol:u.uCol, uSz:{value:1}}, {parent, order:2});
  return {m, rk, du, p:points(n, {aF:[a,3]}, m, parent)}; }
const satFrag = fragCloud(SA.tilt, [.95,.9,.8]), marsFrag = fragCloud(M.tilt, [.42,.36,.3]);

// incoming asteroids: bright streaks
const NST = 10; const stPos = new Float32Array(NST*6), stCol = new Float32Array(NST*6);
const stGeo = new THREE.BufferGeometry(); stGeo.setAttribute('position', new THREE.BufferAttribute(stPos,3)); stGeo.setAttribute('color', new THREE.BufferAttribute(stCol,3));
const streaks = new THREE.LineSegments(stGeo, new THREE.LineBasicMaterial({vertexColors:true, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false})); streaks.frustumCulled = false; scene.add(streaks);

// Sputnik
let SPUT_MAP = 0; const SPUT_TURN = QO.st ?? -2.5;   // turns the ground under the close-up: it flies from the Pacific over Peru and Brazil to the Atlantic
const SPUT_AZ = 148;   // the launch site, in degrees round from the noon point: just on the night side, as on the night of 4 October 1957
const sputMat = spriteMat(); sputMat.uniforms.uCol.value.set(3,2.9,2.6);
const sput = new THREE.Mesh(quad, sputMat); sput.scale.setScalar(0.1); scene.add(sput);
const SPUT_INCL = 65, sputAxis = new V3(), sputEast = new V3();   // the orbit Sputnik flew: 65 degrees to the equator, launched to the north-east
const padMat = spriteMat(); padMat.uniforms.uCol.value.set(2.8,2.3,1.6);   // the light at the launch site
const pad = new THREE.Mesh(quad, padMat); pad.scale.setScalar(0.055); pad.visible = false; scene.add(pad);
const TRAIL = 90; const trailPos = new Float32Array(TRAIL*3), trailCol = new Float32Array(TRAIL*3);
const trailGeo = new THREE.BufferGeometry(); trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos,3)); trailGeo.setAttribute('color', new THREE.BufferAttribute(trailCol,3));
const trail = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({vertexColors:true, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false})); trail.frustumCulled = false; scene.add(trail);

/* ---------- keyframes over the story position s = event index + progress ---------- */
const K = {
  collapse: tr([[0,0],[0.95,0.5],[1.42,1]]),
  diskA: tr([[0,.30],[1.0,.34],[1.6,.30],[2.9,.26],[4,.14],[6.2,.05],[6.7,0]]),
  diskGain: tr([[0,.9],[1.4,1.0],[1.5,1.8],[3,1.5]]),
  diskSize: tr([[0,2.8],[1.42,1.3]]),
  gaps: tr([[2.9,0],[3.4,1]]), gapJ: tr([[2.36,0],[2.78,1]]),
  clearR: tr([[2.6,-10],[4,24],[6.6,160]]),
  jets: tr([[1.30,0],[1.47,.9],[2.0,.5],[2.6,0]]),
  sunR: tr([[0.4,0],[1.0,3.4],[1.38,4.9],[1.6,4.5],[18,4.5],[19.05,4.8],[19.75,16.8],[20.0,16.8],[20.12,18.2],[20.32,.42],[21,.42]]),
  sunCol: trc([[0.5,[1,.25,.08]],[1.35,[1,.45,.18]],[1.46,[1,.97,.88]],[1.8,[1,.93,.76]],[18,[1,.93,.76]],[19.05,[1,.86,.62]],[19.45,[1,.6,.3]],[19.75,[1,.42,.2]],[20.12,[1,.46,.24]],[20.32,[.78,.87,1]],[21,[.66,.76,.98]]]),
  sunBright: tr([[0.5,1.5],[1.35,3],[1.46,40],[1.8,16],[18,17],[19.05,12],[19.3,2.4],[19.5,1.5],[19.75,1.25],[20.12,1.5],[20.32,30],[21,14]]),
  sunCell: tr([[0,3],[1.5,7],[19.05,7],[19.75,2.4],[20.12,2.4],[20.32,9]]),
  glowK: tr([[0.5,4],[1.4,5],[1.46,15],[1.8,7],[19.05,7],[19.75,3.2],[20.12,3.5],[20.32,26],[21,34]]),
  glowA: tr([[0.5,0],[0.9,.25],[1.4,.4],[1.46,1.2],[1.8,.3],[19.05,.3],[19.75,.25],[20.32,1.4],[21,.8]]),
  lum: tr([[1,.4],[1.5,1],[17,1],[18,1.1],[19.1,1.15],[19.75,1.7],[20.12,1.7],[20.35,.5],[21,.2]]),
  expand: tr([[19.2,1],[19.75,1.2],[20.3,1.85]]),
  warpT: tr([[6.05,1],[6.2,5],[6.8,5],[6.95,1]]),
  aJ: tr([[6.15,43],[6.85,40]]), aS: tr([[6.15,50],[6.85,55]]), aU: tr([[6.15,63],[6.45,64.5],[6.85,70]]), aN: tr([[6.15,57],[6.42,67],[6.85,84]]),   // in about half the Nice-model runs Neptune starts inside Uranus
  ghost: tr([[6.0,0],[6.08,.55],[6.9,.55],[7,0]]),
  vis: { jupiter:s => s < 2.3 ? 0 : lerp(.26,1,ss(2.3,2.64,s)), saturn:tr([[2.9,0],[3.2,1]]), uranus:tr([[3.0,0],[3.3,1]]), neptune:tr([[3.05,0],[3.35,1]]),
         mercury:tr([[2.96,0],[3.0,1]]), venus:tr([[3.1,0],[3.45,1]]), earth:tr([[3.0,0],[3.35,1]]), mars:tr([[3.15,0],[3.5,1]]) },
  gasGlow: tr([[3,1],[4.6,0]]), jGlow: tr([[2.3,2.0],[2.64,1.0],[3.0,.7],[4.0,0]]),
  beltA: tr([[2.6,0],[3.1,.85],[19.3,.85],[20.3,.5]]), sweep: tr([[3.0,0],[3.9,1]]), scatter: tr([[6.15,0],[6.9,1]]),
  uTilt: tr([[5.24,0],[5.70,1.08],[5.80,.97],[5.9,1]]), axisA: tr([[5.02,0],[5.1,.85],[5.95,.85],[6.1,0]]),
  moonVis: tr([[4.66,0],[4.97,1]]), moonR: tr([[4.6,2.1],[8,2.4],[17,3.0],[18,3.15],[19,3.8],[19.6,4.06]]),   // it recedes: by the red giant about 40% wider than in 1957
  satRing: tr([[13.40,0],[13.62,1],[19.2,1],[19.7,0]]), satGrow: tr([[13.38,.25],[13.8,1]]),
  marsRing: tr([[16.6,0],[16.8,1],[17.2,1],[17.6,0]]), marsGrow: tr([[16.6,.3],[16.95,1]]),
  galScale: tr([[0,80],[17.5,100],[18.05,130],[18.9,5600],[21,5600]]),
  galA: tr([[0,.9],[18,1.1],[18.9,2.2],[19.2,.5],[21,.4]]),
  nebR: tr([[20.1,6],[20.6,85],[21,150]]), nebA: tr([[20.1,0],[20.26,.5],[20.68,.26],[20.82,.06],[21,.015]]),   // the shell thins away as the last shot goes in: a planetary nebula lasts only some ten thousand years
  sput: tr([[15.1,0],[15.22,1],[15.96,1],[16.0,0]]),
  earth: {
    lava: tr([[3,1],[4.3,.75],[4.36,.5],[4.9,1.1],[5.5,.8],[6.6,.5],[7.0,.32],[7.5,0],[19.3,0],[19.75,.85],[20.3,.6],[21,.15]]),
    sea: tr([[6.9,.2],[7.34,.5],[8.0,.53],[17.15,.53],[17.8,.2]]),
    cloud: tr([[6.9,0],[7.15,.9],[7.5,.6],[8.2,.58],[17.1,.6],[17.45,.85],[17.9,.03],[19.3,0]]),
    ice: tr([[7.6,0],[8.5,.10],[12.08,.12],[12.42,1],[12.64,1],[12.93,.14],[17.0,.14],[17.4,0]]),
    snow: tr([[8,0],[9,1],[17.2,1],[17.6,0]]),
    veg: tr([[13.2,0],[13.8,1],[14.42,1],[14.7,.4],[15.0,1],[17.15,1],[17.55,0]]),
    bio: tr([[10.15,0],[10.8,1],[11.3,1],[11.9,.3],[17.2,.3],[17.6,0]]),
    lights: tr([[15.02,0],[15.2,1],[15.98,1],[16.2,0]]),
    impact: tr([[3.0,1],[4.3,.6],[6.9,.5],[7.0,1],[7.75,1],[7.95,0]]),
    beta: tr([[6.9,0],[7.4,.45],[11.2,.45],[11.85,1],[17.9,1],[18.2,.6],[19.4,.25],[19.8,0]]),
    betaCol: trc([[7,[.9,.55,.3]],[11.2,[.9,.55,.3]],[11.85,[.17,.40,1]],[17.4,[.17,.40,1]],[17.9,[.6,.5,.4]]]),
    seaCol: trc([[7,[.04,.17,.18]],[11.2,[.04,.17,.18]],[11.85,[.03,.15,.42]]]),
    landA: trc([[7,[.30,.27,.25]],[11.3,[.30,.27,.25]],[11.9,[.50,.38,.24]],[17.2,[.50,.38,.24]],[17.8,[.62,.44,.28]]]),
    landB: trc([[7,[.46,.43,.40]],[11.9,[.46,.43,.40]],[13.5,[.46,.40,.33]],[17.2,[.46,.40,.33]],[17.8,[.72,.56,.40]]]),
  },
  mars: {
    lava: tr([[3,1],[5,.5],[6.5,0]]), sea: tr([[7.2,.2],[7.9,.45],[8.5,.45],[8.93,.2]]), cloud: tr([[7.2,0],[7.9,.4],[8.5,.4],[8.93,.03]]),   // Mars comes on screen at 8.38, after Venus and Earth, and dries from there
    ice: tr([[7.5,0],[8,.08],[8.9,.11]]), beta: tr([[7,.1],[7.9,.8],[8.5,.8],[8.95,.16]]), impact: tr([[3.0,.8],[6.9,.5],[7.15,1],[7.95,.1],[8.1,0]]),
    betaCol: trc([[8.45,[.2,.42,1]],[8.95,[.9,.55,.3]]]), landA: trc([[8.5,[.40,.34,.28]],[8.95,[.62,.28,.13]]]), landB: trc([[8.5,[.55,.5,.44]],[8.95,[.82,.50,.30]]]),
  },
  venus: {
    lava: tr([[3,1],[5,.5],[6.5,0]]), sea: tr([[7.2,.2],[7.9,.5],[9.5,.5],[9.8,.2]]), cloud: tr([[7.2,0],[7.9,.42],[9.42,.42],[9.7,.95]]),
    haze: tr([[9.62,0],[9.93,1]]), beta: tr([[7,.2],[8,.8],[9.55,.8],[9.95,2.2]]), betaCol: trc([[9.5,[.2,.42,1]],[9.9,[.8,.62,.3]]]),
  },
  mercLava: tr([[3,1.05],[3.42,.9],[3.6,.4],[3.95,.08],[4.6,0]]), moonLava: tr([[4.6,1.2],[6,.5],[7.6,0],[19.3,0],[19.75,1.15],[20.3,.8],[21,.2]]),
  moonMare: tr([[7.7,0],[8,.3],[10,1]]),   // the dark seas are lava that filled the big impact basins, mostly 3.8 to 3.1 billion years ago: after the bombardment, not during it
};
function semiMajor(name, s){
  const f = K.expand(s);
  switch(name){ case 'jupiter': return K.aJ(s)*f; case 'saturn': return K.aS(s)*f; case 'uranus': return K.aU(s)*f; case 'neptune': return K.aN(s)*f; default: return planets[name].a*f; }
}
/* Orbital angles are tabulated against timeline time, so every moment of the film is reproducible. */
const STEP = 0.25, NT = Math.ceil(TOTAL/STEP)+3;
function buildTables(){ for (const name of ORDER) { const pl = planets[name], tb = pl.table = pl.table || new Float32Array(NT); let acc = pl.th0;
  for (let i=0;i<NT;i++){ tb[i] = acc; const s = locate(Math.min(i*STEP, TOTAL-.01)).s; acc += KEP*Math.pow(semiMajor(name,s),-1.5)*STEP*K.warpT(s); } } }
buildTables();
let beltOrb = 0; const beltTable = new Float32Array(NT); (function(){ let acc = 0; for (let i=0;i<NT;i++){ beltTable[i] = acc; acc += KEP*STEP*K.warpT(locate(Math.min(i*STEP,TOTAL-.01)).s); } })();
/* While Sputnik is seen from afar (the first 20 s of event 16, which is also what the cold open shows) the planets stand still on their orbits: it is one night in 1957. Before, Earth went
   a quarter of the way round the Sun in that time, so the stars swept past, the ground slid under the satellite about four times too fast and the plane of its orbit kept tilting.
   Earth still turns on its axis. The angles move on at the cut to the close-up, which is as it was. (Andreas, 25 December 2026) */
let holdFree = false; const HOLD = 15, HOLD_S = 20, orbT = T => !holdFree && T > CUM[HOLD] && T < CUM[HOLD]+HOLD_S ? CUM[HOLD] : T;
const tableAt = (tb, T) => { const x = clamp(orbT(T)/STEP,0,NT-1.001), i = Math.floor(x); return lerp(tb[i], tb[i+1], x-i); };
function posAt(name, T, out){ const a = semiMajor(name, locate(Math.min(T,TOTAL-.01)).s), th = tableAt(planets[name].table, T); return out.set(Math.cos(th)*a, 0, -Math.sin(th)*a); }   // y points north: seen from there everything goes round counter-clockwise, so z runs against the angle
const _qz = new THREE.Quaternion(), _qy = new THREE.Quaternion(), ZAX = new V3(0,0,1), YAX = new V3(0,1,0);
function tiltOf(name, T){ return name === 'uranus' ? K.uTilt(locate(Math.min(T,TOTAL-.01)).s)*97.8*DEG : planets[name].tiltDeg*DEG; }
function quatAt(name, T, out){ _qz.setFromAxisAngle(ZAX, tiltOf(name,T)); _qy.setFromAxisAngle(YAX, spinAt(name,T)); return out.copy(_qz).multiply(_qy); }
/* The giant impact leaves Earth turning fast; the extra turn dies away over the following minute of film. */
let _tTh; function spinAt(name, T){ const a = name === 'earth' ? T-(_tTh === undefined ? _tTh = timeOf(4,.37) : _tTh) : 0; const x = name === 'earth' ? T-CUM[15]-20 : -1;
  return planets[name].spin*T+(name === 'venus' ? 0 : 2*tableAt(planets[name].table, T))+(a > 0 ? .2*13*(1-Math.exp(-a/13)) : 0)+(x >= 0 && T < CUM[16] ? SPUT_TURN-SPUT_MAP-.24*x : 0); }   // the orbit is part of it: the camera goes round the Sun with the planet, and seen from there the ground must still turn eastwards (on Venus westwards). In the close-up of Sputnik, which flies east faster than the ground turns, the ground falls back

/* ---------- camera: each event is a list of shots; "cut" jumps, otherwise values run on from the previous shot ---------- */
const SHOTS = [
  [{p:0,k:'wide',d:[300,185],az:[20,50],el:[22,15]}],
  [{p:0,k:'wide',d:[185,58],az:[50,82],el:[15,9]},{p:.52,k:'wide',d:[58,120],az:[82,112],el:[9,30]}],
  [{p:0,k:'body',b:'jupiter',d:[6.2,4.4],az:[60,46],el:[8,5],disk:1},{p:.30,cut:1,k:'body',b:'jupiter',d:[19,13],az:[50,30],el:[30,20],disk:1,pf:1.4},{p:.66,cut:1,k:'wide',d:[112,150],az:[-24,-6],el:[46,56],azOf:'jupiter',labels:1}],
  [{p:0,k:'body',b:'mercury',d:[4.6,2.2],az:[74,44],el:[16,7],belt:1,disk:1},{p:.52,cut:1,k:'body',b:'mercury',d:[2.1,3.4],az:[126,98],el:[5,12],belt:1,disk:1}],
  [{p:0,k:'body',b:'earth',chase:1,d:[5.6,3.5],az:[32,24],el:[11,8],lk:.85},{p:.31,cut:1,k:'body',b:'earth',d:[6.8,5.6],az:[36,30],el:[6,4]},{p:.50,k:'body',b:'earth',d:[5.6,15],az:[30,6],el:[4,24]}],
  [{p:0,k:'body',b:'uranus',abs:1,d:[24,12.5],az:[104,92],el:[10,6],pf:1.3},{p:.30,k:'body',b:'uranus',abs:1,d:[12.5,11],az:[92,88],el:[6,6],pf:1.3},{p:.78,k:'body',b:'uranus',abs:1,d:[11,30],az:[88,58],el:[6,24],pf:1.3,orbits:.5}],
  [{p:0,k:'wide',d:[150,215],az:[165,186],el:[64,50],orbits:.55,labels:1},{p:.46,cut:1,k:'body',b:'neptune',d:[15,9],az:[76,44],el:[9,5],pf:1.3,belt:1},{p:.76,cut:1,k:'wide',d:[255,300],az:[200,216],el:[36,32],orbits:.4,labels:1}],
  [{p:0,k:'body',b:'earth',d:[5.6,4.6],az:[64,54],el:[12,9]},{p:.36,cut:1,k:'body',b:'earth',site:'crater',d:[2.05,1.72],az:[-15,-8],el:[13,9]}],
  [{p:0,k:'body',b:'venus',d:[4.05,4.05],az:[40,38],el:[9,9],nm:'Venus'},{p:.27,cut:1,k:'body',b:'earth',d:[4.4,4.4],az:[40,38],el:[9,9],nm:'Earth'},{p:.38,cut:1,k:'body',b:'mars',d:[2.64,2.9],az:[40,30],el:[9,14]}],   // three worlds in one frame, each scaled to fill it alike, then the first of the two that were lost
  [{p:0,k:'body',b:'venus',d:[4.45,4.0],az:[30,20],el:[14,10]}],   // opens on the frame Mars was left in
  [{p:0,k:'body',b:'earth',d:[4.4,3.6],az:[40,30],el:[9,10]}],   // Earth's home frame: 4.4 radii out, 40 degrees off the Sun, 9 up. Life, oxygen and ice are one unbroken move that leaves it and comes back
  [{p:0,k:'body',b:'earth',d:[3.6,4.4],az:[30,40],el:[10,9]}],
  [{p:0,k:'body',b:'earth',d:[4.4,4.3],az:[40,50],el:[9,18]}],
  [{p:0,k:'body',b:'saturn',d:[24,18],az:[40,52],el:[24,20],pf:1.4,frame:'ring'},{p:.5,k:'body',b:'saturn',d:[18,15],az:[52,80],el:[20,13],pf:1.4,frame:'ring'}],
  [{p:0,k:'body',b:'earth',d:[4.4,4.2],az:[40,38],el:[9,9]},{p:.45,k:'body',b:'earth',d:[4.2,5.4],az:[38,72],el:[9,16]}],
  [{p:0,k:'body',b:'earth',d:[4.2,3.3],az:[126,108],el:[14,8]},{p:2/3,cut:1,k:'sput',b:'earth',d:[9.4,6.6],az:[0,0],el:[0,0],cue:'close beside Sputnik over the edge of the night: the Earth is mirrored in its shell'}],   // the close-up begins after the part the cold open shows
  [{p:0,k:'body',b:'mars',d:[4.0,3.2],az:[54,36],el:[22,16],frame:'ring'}],
  [{p:0,k:'body',b:'earth',d:[4.4,4.0],az:[40,30],el:[9,12]}],
  [{p:0,k:'sky'}],
  [{p:0,k:'wide',d:[70,108],az:[200,226],el:[17,22],orbits:.32,labels:1},{p:.40,cut:1,k:'body',b:'venus',d:[7.2,4.6],az:[204,172],el:[5,10],sunK:1},{p:.66,cut:1,k:'body',b:'earth',d:[7.0,5.2],az:[190,170],el:[6,9],sunK:1}],
  [{p:0,k:'wide',d:[100,170],az:[235,256],el:[24,30],orbits:.25,labels:1},{p:.42,k:'wide',d:[170,330],az:[256,276],el:[30,36],orbits:.25,labels:1,cue:'pull back over the whole system'},{p:.70,cut:1,k:'wide',d:[30,6.5],az:[300,316],el:[10,6],cue:'the shell thins away; slow push in on the white dwarf, alone'},{p:.92,k:'wide',d:[6.5,6.2],az:[316,318],el:[6,6],cue:'the push in ends; the white dwarf is held to the end'}],   // the last shot goes in on what is left and stays there
];
/* when each sentence of an event's text comes up in the tour, as a fraction of the event; without an entry the sentences share the time by length */
/* When each sentence comes, in seconds after its event begins, for the captions and the narrator. The sentences keep clear of the strong places of the score:
   HUSH lists those as [event, from, to]; nothing is said there, and a caption is gone before one begins. */
const SAY = [[4.9,11.6],[1.2,6.8,28.8],[1.4,22.5],[1.6,11.2,22.4],[4.9,24.4,27.3],[9.8,16.5],[1.2,7.6,25.6],[1.2,18.4],[9.6,15.3],[.8,6.8],[4.7,11.2],[1.2,8.9],[3,11.2],[.9,19.3],[5,16.4,26.2],[5.5,13],[4.6,10.6],[1.4],[1.2,14.9],[1.5,10.8,28.3],[17.2,31]];
const HUSH = [[1,14,28.5],[2,9.5,22.3],[3,16.5,22.2],[4,13.5,24.2],[5,5.2,9.7],[6,11.7,25.4],[7,13.6,17.6],[9,14.2,20],[12,19,22],[13,5.8,19],[14,11.5,16.2],[14,22.5,26],[19,14.5,28],[19,31.3,44],[20,0,17]];
const UP = new V3(0,1,0), ORIGIN = new V3();
let portrait = false;
const _a = new V3(), _b = new V3(), _c = new V3();
function shotAt(e, p){ const L = SHOTS[e]; let i = 0; while (i+1 < L.length && p >= L[i+1].p) i++; const p0 = L[i].p, p1 = i+1 < L.length ? L[i+1].p : 1; return {sh:L[i], q:(p-p0)/(p1-p0)}; }
/* the close-up of Sputnik: where it is, and the frame round it (up, towards the Sun, across). It drifts out of the night into the morning */
const SPR = .012, sputF = {s:new V3(), a:new V3(), b:new V3(), P:new V3()};
function sputFrame(T){ const x = T-CUM[15]-20; dirAround('earth', T, -77+2.2*x, .42, sputF.s); posAt('earth', T, sputF.P); sputF.a.copy(sputF.P).multiplyScalar(-1).normalize(); sputF.a.addScaledVector(sputF.s, -sputF.a.dot(sputF.s)).normalize(); sputF.b.copy(sputF.s).cross(sputF.a); sputF.P.addScaledVector(sputF.s, 1.17); return sputF; }
function shotPose(e, p, out){
  const {sh, q:qq} = shotAt(e, p), q = qq*qq*(3-2*qq);
  if (sh.k === 'sput') { const F = sputFrame(timeOf(e,p)), d = lerp(sh.d[0],sh.d[1],qq)*SPR*(portrait ? 1.35 : 1), h = (118-16*qq)*DEG, v = .33-.05*qq;
    out.focus.copy(F.P); out.pos.copy(F.P).addScaledVector(F.a, d*Math.cos(v)*Math.cos(h)).addScaledVector(F.b, d*Math.cos(v)*Math.sin(h)).addScaledVector(F.s, d*Math.sin(v)); out.look.copy(F.P).addScaledVector(F.s, portrait ? -d*.16 : -d*.10).addScaledVector(_a.copy(F.s).cross(_b.copy(out.pos).sub(F.P)).normalize(), portrait ? d*.08 : d*.02); out.up = F.s; return sh; }
  out.up = null;
  if (sh.k === 'sky') {
    out.focus.copy(E.g.position);
    _a.copy(UP).cross(A_DIR).normalize(); _b.copy(UP).addScaledVector(A_DIR,-A_DIR.dot(UP)).normalize();
    out.pos.copy(E.g.position).addScaledVector(A_DIR,-(portrait ? 8.5 : 5.6)).addScaledVector(_a, portrait ? 0.9 : 2.0-0.5*q).addScaledVector(_b, portrait ? -3.0 : 1.3);
    out.look.copy(out.pos).addScaledVector(A_DIR,100);
    return sh;
  }
  const d = lerp(sh.d[0],sh.d[1],q) * (portrait ? (sh.pf || (sh.k==='wide' ? 1.5 : 1)) : 1);
  let az = lerp(sh.az[0],sh.az[1],q)*DEG;
  const el = lerp(sh.el[0],sh.el[1],q)*DEG;
  if (sh.k === 'wide') {
    if (sh.azOf) { const P = planets[sh.azOf].g.position; az += Math.atan2(-P.z, P.x); }
    out.focus.copy(ORIGIN);
    out.pos.set(Math.cos(el)*Math.cos(az), Math.sin(el), -Math.cos(el)*Math.sin(az)).multiplyScalar(d);
    out.look.copy(ORIGIN);
  } else {
    const P = planets[sh.b].g.position;
    if (sh.site) {   // low over one place on the surface, turning with the planet
      quatAt(sh.b, CUM[e]+p*DUR[e], _qt); _a.copy(SITE[sh.site]).applyQuaternion(_qt); _b.copy(UP).cross(_a).normalize(); _c.copy(_a).cross(_b);
      out.focus.copy(P); out.look.copy(P).addScaledVector(_a, planets[sh.b].R*.98);
      out.pos.copy(_a).addScaledVector(_b, Math.tan(az)).addScaledVector(_c, Math.tan(el)).normalize().multiplyScalar(d*planets[sh.b].R).add(P); return sh; }
    if (sh.chase) {   // behind Theia, looking past it at Earth
      theiaAt(CUM[e]+p*DUR[e], out.look); _a.copy(out.look).sub(P).normalize(); _b.copy(UP).cross(_a).normalize(); _c.copy(_a).cross(_b);
      out.focus.copy(P); out.pos.copy(out.look).addScaledVector(_a, d*Math.cos(el)*Math.cos(az)).addScaledVector(_b, d*Math.cos(el)*Math.sin(az)).addScaledVector(_c, d*Math.sin(el));
      out.look.lerp(P, sh.lk || .7); return sh; }
    _a.copy(P).multiplyScalar(-1).normalize(); _c.copy(UP);
    if (sh.frame === 'ring') { const tl = planets[sh.b].tilt.rotation.z; _c.set(-Math.sin(tl), Math.cos(tl), 0); _a.addScaledVector(_c, -_a.dot(_c)).normalize(); }
    _b.copy(_c).cross(_a).normalize();
    if (sh.abs) { _a.set(1,0,0); _b.set(0,0,P.z < 0 ? 1 : -1); }   // a fixed side view from the sunlit side, square to the plane in which Uranus tips
    out.focus.copy(P);
    out.pos.copy(P).addScaledVector(_a, d*Math.cos(el)*Math.cos(az)).addScaledVector(_b, d*Math.cos(el)*Math.sin(az)).addScaledVector(_c, d*Math.sin(el));
    out.look.copy(P);
  }
  return sh;
}
const pose = {pos:new V3(), look:new V3(), focus:new V3()};
let orbitsA = 0, labelsOn = 0, shake = 0;
function updateCamera(e, p, t){
  const sh = shotPose(e, p, pose);
  const near = sh.k === 'sput' ? .012 : .1; if (camera.near !== near) { camera.near = near; camera.updateProjectionMatrix(); }
  camera.up.copy(pose.up || UP); camera.position.copy(pose.pos); camera.lookAt(pose.look);
  if (shake > 0.0005) { const dist = camera.position.distanceTo(pose.look), k = shake*dist*0.012;
    camera.translateX(k*(Math.sin(t*41.3)+.6*Math.sin(t*77.1))); camera.translateY(k*(Math.sin(t*53.7+1.3)+.6*Math.sin(t*91.4))); camera.rotateZ(shake*0.006*Math.sin(t*33.1)); }
  orbitsA = sh.orbits || 0; labelsOn = sh.labels ? 1 : 0;
}

/* ---------- state for timeline time T ---------- */
const tmp = new V3(), tmp2 = new V3(), tmp3 = new V3(), moonDir = new V3(1,0,0), moonT = new V3();
const qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), m4 = new THREE.Matrix4();
/* a direction around a body, given relative to the Sun, at timeline time T */
function dirAround(name, T, azDeg, upK, out){ posAt(name, T, tmp); _a.copy(tmp).multiplyScalar(-1).normalize(); _b.copy(UP).cross(_a).normalize();
  return out.copy(_a).multiplyScalar(Math.cos(azDeg*DEG)).addScaledVector(_b, Math.sin(azDeg*DEG)).addScaledVector(UP, upK).normalize(); }
/* the surface point (in the body's own frame) that faces a given world direction at time T */
function siteAt(name, T, azDeg, upK, out){ dirAround(name, T, azDeg, upK, out); quatAt(name, T, qA).invert(); return out.applyQuaternion(qA); }
const SITE = { theia:new V3(), uranus:new V3(), chix:new V3() }, CR_AZ = QO.crAz ?? -58, CR_UP = QO.crUp ?? -.1, CR_R = .1;
const T_SUN = timeOf(1,.46), T_MERC = timeOf(3,.665), T_THEIA = timeOf(4,.37), T_UR = timeOf(5,.22), T_SAT = timeOf(13,.24), T_CHIX = timeOf(14,.36), T_PHO = timeOf(16,.5), T_SHED = timeOf(20,.165), T_CR = timeOf(7,.44);
siteAt('earth', T_THEIA, -8, 0, SITE.theia); siteAt('uranus', T_UR, 40, .35, SITE.uranus);
const TONG = {};   // where each giant impact throws out a tongue of the planet: downrange of the glancing blow, in the body's own frame
for (const [nm,Ti,st,k] of [['earth',T_THEIA,SITE.theia,-.95],['uranus',T_UR,SITE.uranus,.95]]) { quatAt(nm, Ti, qA); const w = st.clone().applyQuaternion(qA), d = w.clone().addScaledVector(new V3().copy(UP).cross(w).normalize(), k).normalize(); TONG[nm] = d.applyQuaternion(qA.invert()); } siteAt('earth', T_CHIX, 14, .32, SITE.chix);
SITE.merc = new V3(); siteAt('mercury', T_MERC, 104, .2, SITE.merc);
/* On the real map the Chicxulub impact lands on Yucatan and Sputnik rises from Baikonur: each site keeps the place it had in the frame and takes its true latitude; the map is turned to fit. */
/* when the swelling Sun reaches Mercury and Venus */
/* where on their orbits the two moons break up, so that the camera sees it */
const thAt = (nm, T) => tableAt(planets[nm].table, T), PH_SAT = 2*thAt('saturn',T_SAT)-(T_SAT*.22+5), PH_PHO = 2*thAt('mars',T_PHO)-(T_PHO*.8+8);
const swallowT = nm => { for (let T=CUM[19]; T<CUM[20]; T+=.05) { const s = locate(T).s, sE = Math.min(s,19.75); if (ss(K.sunR(sE), K.sunR(sE)*1.12, semiMajor(nm,sE)) < .5) return T; } return CUM[20]; }, T_SWM = swallowT('mercury'), T_SWV = swallowT('venus');
const T_LIFT = CUM[15]+4, LL = (lat, phi, out) => out.set(-Math.cos(phi)*Math.cos(lat*DEG), Math.sin(lat*DEG), Math.sin(phi)*Math.cos(lat*DEG));
{ const phi = Math.atan2(SITE.chix.z, -SITE.chix.x); LL(21.3, phi, SITE.chix); REAL.off14 = (-89.5+180)/360-phi/(2*Math.PI); }
SITE.baik = new V3(); siteAt('earth', T_LIFT, SPUT_AZ, .12, SITE.baik); { const phi = Math.atan2(SITE.baik.z, -SITE.baik.x); holdFree = true; siteAt('earth', T_LIFT, SPUT_AZ, .12, SITE.baik); holdFree = false; SPUT_MAP = phi-Math.atan2(SITE.baik.z, -SITE.baik.x);   // the planets stand still until the close-up, so the map sits a little differently on the globe: the close-up is turned back by as much and shows the ground it showed before
  LL(45.9, phi, SITE.baik); REAL.off15 = (63.3+180)/360-phi/(2*Math.PI); }
SITE.crater = new V3(); siteAt('earth', T_CR, CR_AZ, CR_UP, SITE.crater);   // the one impact of the bombardment that is watched from close by
/* Theia's path, as a function of time: the camera rides along behind it */
const _qt = new THREE.Quaternion(), _tw = new V3(), _ts = new V3();
let SPM = null; loadSputnik({scene, U, earth:E.u}).then(x => { SPM = x; }).catch(e => console.info('no Sputnik model:', e.message));
let TH = null; const THQ = new THREE.Quaternion();   // the simulated impact and how it is turned: it strikes on the side facing the camera, and the plane of the collision leans a little towards the viewer
loadTheia({FX, U, parent:E.g, small}).then(h => { const c = h.centre(0, new V3()), f = Math.atan2(c.y, c.x), w = dirAround('earth', T_THEIA, -8, 0, new V3()).clone(), Z = dirAround('earth', T_THEIA, 33, 0, new V3()).clone().multiplyScalar(Math.sin(.26)).addScaledVector(UP, Math.cos(.26)).normalize();
  w.addScaledVector(Z, -w.dot(Z)).normalize(); const y = Z.clone().cross(w), X = w.clone().multiplyScalar(Math.cos(f)).addScaledVector(y, -Math.sin(f)), Y = Z.clone().cross(X); m4.makeBasis(X, Y, Z); THQ.setFromRotationMatrix(m4);
  h.g.quaternion.copy(THQ); debG.quaternion.copy(THQ).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(1,0,0), Math.PI/2)); quatAt('earth', T_THEIA, qA).invert(); SITE.theia.copy(w).applyQuaternion(qA);
  h.r0 = c.length(); h.falls = (h.H.falls || []).map(a => new V3(...a)); TH = h; }).catch(e => console.info('no impact simulation:', e.message));
function theiaAt(T, out){ const u = clamp((T_THEIA-T)/(T_THEIA-CUM[4]), 0, 1);
  if (TH) { const [l, pe] = TH.H.par, r = Math.max(TH.r0+u*3+u*u*26, l*.5001), a = pe-Math.acos(clamp(l/r-1, -1, 1)); out.set(Math.cos(a)*r, Math.sin(a)*r, 0); const g = T-T_THEIA; if (g > TH.H.a0) out.lerp(TH.centre(g, _ts), ss(TH.H.a0, 0, g)); return out.applyQuaternion(THQ).add(E.g.position); } quatAt('earth', T, _qt); _tw.copy(SITE.theia).applyQuaternion(_qt); _ts.copy(UP).cross(_tw).normalize();
  return out.copy(E.g.position).addScaledVector(_tw, 1.35+u*u*26+u*3).addScaledVector(_ts, u*u*9); }
/* scheduled small impacts: the growing core of Jupiter, the young Mercury, Earth before Theia and during the bombardment */
const HITS = {earth:[], mercury:[], core:[]};
(function(){ const add = (body, T, az, up, size, skip) => { const d = new V3(); if (body === 'core') dirAround('jupiter', T, az, up, d); else siteAt(body, T, az, up, d); if (!skip) HITS[body].push({T, d, size}); };
  for (let i=0;i<10;i++) add('core', CUM[2]+(.03+.026*i)*DUR[2]+rnd()*.3, 50+(rnd()-.5)*120, (rnd()-.5)*1.2, .03+rnd()*.04);
  for (let i=0;i<13;i++) add('mercury', CUM[3]+(.04+.037*i)*DUR[3]+rnd()*.4, 58+(rnd()-.5)*120, (rnd()-.5)*1.2, .035+rnd()*.06, i < 6 || i % 3 !== 0);   // only three of them remain: the weight is on the gathering swarm and the one late impact
  for (let i=0;i<6;i++) add('earth', CUM[4]+(.03+.042*i)*DUR[4]+rnd()*.4, 55+(rnd()-.5)*100, (rnd()-.5)*1.1, .03+rnd()*.05, true);   // skipped: this event belongs to the one big impact
  for (let i=0;i<17;i++) add('earth', CUM[7]+(.05+.045*i)*DUR[7]+rnd()*.5, 40+(rnd()-.5)*120, (rnd()-.5)*1.3, .018+rnd()*rnd()*.07, i > 6);   // the later ones are skipped: from then on the film watches one impact from close by
  for (const k in HITS) HITS[k].sort((a,b) => a.T-b.T); })();

function setCloudRot(u, t){ m4.makeRotationY(t*0.004); u.uClRot.value.setFromMatrix4(m4); m4.makeRotationFromEuler(new THREE.Euler(0.4, -t*0.006+2.1, 0.3)); u.uClRot2.value.setFromMatrix4(m4); u.uClMix.value = .5+.5*Math.sin(t*.03); }
const flTmpA = new V3(), flTmpB = new V3(); let flashAmt = 0, mercR = .42; const TMPS = new V3(), TMPT = new V3();
function applyState(T, t){
  const {e, p, s, t:tEv} = locate(T);
  // Sun
  const sr = K.sunR(s);
  const shS = shotAt(e, p).sh, wideS = shS.k === 'wide', sunK = shS.sunK || (wideS || s < 3.0 ? 1 : .34), dimK = 1;
  const beltK = wideS || shS.belt ? 1 : 0, diskK = wideS || shS.disk ? 1 : 0;
  sun.visible = sr > 0.02; sun.scale.setScalar(Math.max(sr,0.02)*sunK); sun.rotation.y = t*0.01;
  const sc = K.sunCol(s); setC(sunMat.uniforms.uCol, sc);
  sunMat.uniforms.uBright.value = K.sunBright(s)*dimK; sunMat.uniforms.uCell.value = K.sunCell(s); sunMat.uniforms.uGiant.value = ss(19.05,19.4,s)*(1-ss(20.14,20.3,s));
  glow.scale.setScalar(Math.max(sr,0.3)*K.glowK(s)*sunK); setC(glowMat.uniforms.uCol, sc); glowMat.uniforms.uAlpha.value = K.glowA(s)*dimK; glowMat.uniforms.uStreak.value = 1;
  glow.quaternion.copy(camera.quaternion); flash.quaternion.copy(camera.quaternion); sput.quaternion.copy(camera.quaternion); pad.quaternion.copy(camera.quaternion); for (const j of jmoons) j.o.quaternion.copy(camera.quaternion); for (const w of washes) w.o.quaternion.copy(camera.quaternion);
  U.sunE.value.setRGB(lerp(1,sc[0],.55), lerp(1,sc[1],.55), lerp(1,sc[2],.55), SRGB).multiplyScalar(2.0*K.lum(s));

  // particles
  diskMat.uniforms.uCollapse.value = K.collapse(s); diskMat.uniforms.uOpacity.value = K.diskA(s)*diskK*(FX.SMOKE.on.value ? lerp(.10,.20,K.collapse(s)) : 1); diskMat.uniforms.uGaps.value = K.gaps(s); diskMat.uniforms.uGapJ.value = K.gapJ(s);
  gasU.uCollapse.value = K.collapse(s); gasU.uOpacity.value = K.diskA(s)*diskK*.6; gasU.uGapJ.value = K.gapJ(s); gasU.uClearR.value = K.clearR(s); gasU.uGain.value = K.diskGain(s);
  { const c = K.collapse(s), gl = Math.min(K.lum(s),1.4), u = diskS.u, jp = JU.g.position; gasU.uOpacity.value = K.diskA(s)*diskK*(FX.SMOKE.on.value ? 1.5 : .6);
    u.uOpacity.value = Math.min(K.diskA(s)*diskK*3.2,1)*ss(.45,.97,c)*FX.SWIRL.on.value; diskS.mesh.visible = u.uOpacity.value > .004; u.uGain.value = K.diskGain(s); u.uSide.value = camera.position.y < 0 ? -1 : 1; u.uSunK.value = .25+.75*gl; u.uHeat.value = .55*ss(.5,.9,c)*(1-ss(1.35,1.75,s));
    u.uGaps.value = K.gaps(s); u.uGapJ.value = K.gapJ(s); u.uClearR.value = K.clearR(s); u.uWake.value.set(Math.hypot(jp.x,jp.z), Math.atan2(-jp.z,jp.x), ss(2.1,2.5,s), 0);
    const ps = ss(.3,.85,s)*(1-ss(1.4,2,s)*.4); GASL.uC1.value.setRGB(1,lerp(.62,.88,ss(1.3,1.6,s)),lerp(.36,.74,ss(1.3,1.6,s))).multiplyScalar(ps*lerp(2.2,5,ss(1.3,1.55,s))); GASL.uFall.value = lerp(26,60,ss(.6,1.5,s)); }
  // a supernova lights the birth cloud and its blast sweeps through
  { const u = e === 0 ? tEv : 99, w = u > 2.5 && u < 16 ? 230-(u-2.5)*38 : -999; diskMat.uniforms.uWave.value.set(SN_DIR.x,SN_DIR.y,SN_DIR.z,w); gasU.uWave.value.copy(diskMat.uniforms.uWave.value);
    const a = e === 0 ? ss(1.2,2.6,u)*(.25+7*Math.exp(-Math.max(u-2.6,0)*.45)) : (s < 1.4 ? .25*(1-ss(1,1.4,s)) : 0); snMat.uniforms.uAlpha.value = a*1.6; snMat.uniforms.uStreak.value = 1; sn.visible = a > .003; sn.scale.setScalar(170+160*ss(1.2,9,u)); setC(snMat.uniforms.uCol,[.8,.9,1]); sn.quaternion.copy(camera.quaternion);
    GASL.uL2.value.copy(SN_DIR); GASL.uC2.value.setRGB(.62,.76,1).multiplyScalar(lerp(.62,.10,ss(.5,1.6,s))+a*.26); }
  diskMat.uniforms.uClearR.value = K.clearR(s); diskMat.uniforms.uSize.value = K.diskSize(s); diskMat.uniforms.uGain.value = K.diskGain(s);
  const ign = T-T_SUN; diskMat.uniforms.uShock.value = ign > 0 && ign < 14 ? 4+ign*22 : -1;
  diskS.u.uShock.value = diskMat.uniforms.uShock.value; jetMat.uniforms.uOpacity.value = K.jets(s)*.35; jetP.uOpacity.value = K.jets(s);
  beltMat.uniforms.uOpacity.value = K.beltA(s)*beltK; beltMat.uniforms.uSweep.value = K.sweep(s); beltMat.uniforms.uScatter.value = K.scatter(s);
  beltMat.uniforms.uThin.value = K.scatter(s); beltMat.uniforms.uExpand.value = K.expand(s); beltMat.uniforms.uOrb.value = tableAt(beltTable, T);
  const nearNep = e === 6 && p > .46 && p < .76; beltMat.uniforms.uCap.value = nearNep ? 3.2 : 4.5; if (nearNep) beltMat.uniforms.uOpacity.value *= .45; iceR.u.uOpacity.value = nearNep ? 1 : 0; iceR.mesh.visible = nearNep;
  nebMat.uniforms.uRadius.value = K.nebR(s); nebMat.uniforms.uOpacity.value = K.nebA(s)*.7; nebPuffU.uRadius.value = K.nebR(s); nebPuffU.uOpacity.value = K.nebA(s)*.5;
  galaxy.scale.setScalar(K.galScale(s)); galaxyMat.uniforms.uAlpha.value = K.galA(s);
  skyMat.uniforms.uK.value = lerp(.07,.14,ss(17.9,18.6,s));
  ghostMat.opacity = K.ghost(s); for (const g of ghosts) g.visible = ghostMat.opacity > .004;

  // planets
  const sE = Math.min(s, 19.75), rE = K.sunR(sE);
  for (const name of ORDER) {
    const pl = planets[name], a = semiMajor(name, s);
    posAt(name, T, pl.g.position);
    let v = K.vis[name](s);
    if (name==='mercury' || name==='venus') v *= ss(rE*1.0, rE*1.12, semiMajor(name, sE));
    const far = 1, shown = wideS || shS.others || shS.b === name || (shS.k === 'sky' && name === 'earth');
    pl.vis = v; pl.g.visible = v > 0.002 && shown; pl.mesh.scale.setScalar(pl.R*Math.max(v,0.002)); pl.tilt.scale.setScalar(far);
    pl.tilt.rotation.z = tiltOf(name, T); pl.mesh.rotation.y = spinAt(name, T);
    pl.orbit.scale.setScalar(a); pl.orbit.material.opacity = orbitsA*Math.min(1,v); pl.orbit.visible = pl.orbit.material.opacity > 0.004;
    if (pl.atmoMesh) pl.atmoMesh.scale.setScalar(pl.R*pl.shell*Math.max(v,0.002)*far);
  }
  for (const w of washes) { const pl = planets[w.nm], x = e === 20 ? K.nebR(s)-semiMajor(w.nm, s) : -99, a = x < 0 ? Math.exp(-x*x/9) : Math.exp(-x/16), R = Math.max(pl.R, 1.6);   // quick to rise as the front arrives, slow to fade
    w.o.visible = a > .01 && pl.g.visible; if (w.o.visible) { tmp.copy(camera.position).sub(pl.g.position).normalize(); w.o.position.copy(pl.g.position).addScaledVector(tmp, pl.R*1.4); w.o.scale.setScalar(R*(7+7*ss(0,24,x))); w.m.uniforms.uAlpha.value = 1.3*a; } }   // in front of the planet, so the planet itself does not hide it
  const gg = K.gasGlow(s); JU.u.uGlow.value = K.jGlow(s); SA.u.uGlow.value = gg*1.4; UR.u.uGlow.value = gg; NE.u.uGlow.value = gg;
  axisMat.opacity = K.axisA(s);

  // Earth
  const ke = K.earth, ue = E.u;
  ue.uLava.value = ke.lava(s); ue.uSea.value = ke.sea(s); ue.uCloud.value = ke.cloud(s); ue.uIce.value = ke.ice(s); ue.uVeg.value = ke.veg(s); ue.uSnow.value = ke.snow(s);
  ue.uBio.value = ke.bio(s); ue.uLights.value = ke.lights(s); ue.uBasin.value = ss(17.3,17.8,s)*.85; M.u.uBasin.value = ss(8.5,8.85,s)*.5; VN.u.uBasin.value = ss(9.6,9.8,s)*.6;
  let bc = ke.betaCol(s), bk = ke.beta(s)*21; ue.uBeta.value.set(bc[0]*bk, bc[1]*bk, bc[2]*bk); E.atmoMesh.visible = bk > .05;
  setC(ue.uSeaCol, ke.seaCol(s)); setC(ue.uLandA, ke.landA(s)); setC(ue.uLandB, ke.landB(s)); setCloudRot(ue, t);
  // Mars
  const km = K.mars, um = M.u;
  um.uLava.value = km.lava(s); um.uSea.value = km.sea(s); um.uCloud.value = km.cloud(s); um.uIce.value = km.ice(s); um.uSnow.value = 0;
  bc = km.betaCol(s); bk = km.beta(s)*14; um.uBeta.value.set(bc[0]*bk, bc[1]*bk, bc[2]*bk); M.atmoMesh.visible = bk > .05;
  setC(um.uLandA, km.landA(s)); setC(um.uLandB, km.landB(s)); setCloudRot(um, t+500); um.uMap.value.set(HAVE.mars*lerp(.18,1,ss(8.45,8.92,s)), 1.5, -1, 0); um.uMare.value = HAVE.mars ? 0 : .85; if (HAVE.mars) um.uBasin.value = .4*ss(8.5,8.7,s)*(1-.8*ss(8.75,8.98,s));
  // Venus
  const kv = K.venus, uv = VN.u;
  uv.uLava.value = kv.lava(s); uv.uSea.value = kv.sea(s); uv.uCloud.value = kv.cloud(s); uv.uHaze.value = kv.haze(s);
  bc = kv.betaCol(s); bk = kv.beta(s)*12; uv.uBeta.value.set(bc[0]*bk, bc[1]*bk, bc[2]*bk); VN.atmoMesh.visible = bk > .05; setCloudRot(uv, t+900);
  planets.mercury.u.uLava.value = K.mercLava(s);

  // small impacts: glowing craters on the surface, bright streaks for the bodies still on their way in
  for (let i=0;i<NST*6;i++) stCol[i] = 0;
  let si = 0;
  const doHits = (list, u, quatName, center, R, on) => { let k = 0; const imp = u.uImp.value, impS = u.uImpS.value;
    if (on) for (const h of list) { const age = T - h.T; if (age < -1.2 || age > 16) continue;
      if (age >= 0) { if (k < 8) { imp[k].set(h.d.x, h.d.y, h.d.z, age); impS[k] = h.size; k++; } }
      else if (si < NST-1) { if (quatName) { quatAt(quatName, T, qA); tmp.copy(h.d).applyQuaternion(qA); } else tmp.copy(h.d);
        tmp2.copy(tmp).addScaledVector(UP,.5).addScaledVector(_b.set(tmp.z,0,-tmp.x),.6).normalize();
        const head = (-age)*5.5*R, tail = head+(1.6+h.size*14)*R, o = si*6;
        tmp3.copy(center).addScaledVector(tmp,R).addScaledVector(tmp2, head); stPos[o]=tmp3.x; stPos[o+1]=tmp3.y; stPos[o+2]=tmp3.z;
        tmp3.copy(center).addScaledVector(tmp,R).addScaledVector(tmp2, tail); stPos[o+3]=tmp3.x; stPos[o+4]=tmp3.y; stPos[o+5]=tmp3.z;
        stCol[o]=9; stCol[o+1]=6; stCol[o+2]=3.5; si++; } }
    for (; k < 8; k++) imp[k].w = -1; };
  const imp = ue.uImp.value, impS = ue.uImpS.value, umc = planets.mercury.u, ucore = jcore.material.uniforms;
  doHits(HITS.earth, ue, 'earth', E.g.position, 1, ke.impact(s) > .01 && shS.b === 'earth');
  doHits(HITS.mercury, umc, 'mercury', planets.mercury.g.position, .42, e === 3);
  doHits(HITS.core, ucore, null, JU.g.position, .85, e === 2 && p < .3);
  ue.uHeat.value.w = 0; ue.uHeatAmt.value = 0; ue.uDustF.value.w = 0; ue.uDust.value = 0; ue.uDustK.value = 1; UR.u.uShock.value.w = 0; umc.uHeat.value.w = 0; umc.uHeatAmt.value = 0;

  // Moon: kept on the far side of each Earth close-up
  const mv = K.moonVis(s), mr = K.moonR(s), {sh:shM, q:qM0} = shotAt(e, p), qM = qM0*qM0*(3-2*qM0);
  moon.visible = mv > 0.002 && E.vis > 0.5 && shM.k !== 'sput'; moon.scale.setScalar(0.27*Math.max(mv,0.002));
  if (shM.k === 'body' && shM.b === 'earth') { const az = lerp(shM.az[0],shM.az[1],qM); const off = mr > 3 ? 180-Math.asin(2.78/mr)*57.2958 : 112; dirAround('earth', T, az+(shM.az[0] > 90 ? off : -off), .1, moonT); }   // a wider orbit swings further behind, so it stays in frame
  else if (shM.k === 'sky') { tmp.copy(UP).cross(A_DIR).normalize(); moonT.copy(A_DIR).multiplyScalar(0.75).addScaledVector(tmp,-0.66).normalize(); }
  else moonT.set(Math.cos(T*0.2),0.06,-Math.sin(T*0.2)).normalize();
  moonDir.copy(moonT); moon.position.copy(moonDir).multiplyScalar(mr); moon.rotation.y = Math.atan2(-moonDir.z, moonDir.x);   // the same side always faces Earth
  moonMat.uniforms.uLava.value = K.moonLava(s); moonMat.uniforms.uMare.value = HAVE.moon ? 0 : K.moonMare(s); moonMat.uniforms.uRays.value = HAVE.moon ? 0 : .9; moonMat.uniforms.uMap.value.set(HAVE.moon, 1.35, K.moonMare(s), 0);

  // rings
  satRingMat.uniforms.uOpacity.value = K.satRing(s); satRingMat.uniforms.uGrow.value = K.satGrow(s); satRing.visible = K.satRing(s) > 0.002; SA.u.uRingOn.value = K.satRing(s);
  marsRingMat.uniforms.uOpacity.value = K.marsRing(s); marsRingMat.uniforms.uGrow.value = K.marsGrow(s); marsRing.visible = K.marsRing(s) > 0.002;

  // event staging
  let fA = 0, fS = 1; const dust = FX.SWIRL.on.value; shake = 0; flashAmt = 0; flashMat.uniforms.uCol.value.setRGB(1,.85,.6); flashMat.uniforms.uStreak.value = 0;
  theia.visible = striker.visible = moonlet.visible = phobos.visible = rock.visible = jcore.visible = false; for (const j of jmoons) j.o.visible = false;
  jdiskMat.uniforms.uOpacity.value = 0; streamMat.uniforms.uOpacity.value = 0; jdiskS.u.uOpacity.value = streamS.u.uOpacity.value = mdebS.u.uOpacity.value = mdebR.u.uOpacity.value = debS.u.uOpacity.value = debR.u.uOpacity.value = 0; ue.uSimK.value = theia.material.uniforms.uSimK.value = 0; if (TH) TH.P.mesh.visible = false; ejP.uSmoke.value = 1; ejMat.uniforms.uDots.value = e === 14 ? .75*(1-ss(.5,3.2,T-T_CHIX)) : e === 5 ? .55 : 1; ejP.uKeep.value = e === 14 ? .62 : e === 7 ? .42 : .24; if (e === 5) ejP.uCold.value.setRGB(.33,.41,.47); else ejP.uCold.value.setRGB(.20,.155,.125);
  debrisMat.uniforms.uOpacity.value = 0; mdebMat.uniforms.uOpacity.value = 0; ejMat.uniforms.uOpacity.value = 0;
  { const pm = planets.mercury, mk = ss(0,6,T-T_MERC), grow = e === 3 ? lerp(.3,1,ss(.02,.5,p)) : (s < 3 ? .3 : 1), dk = 1-.3*mk; mercR = .42*grow*(1-.1*mk);   // Mercury grows as the swarm gathers; after the late impact it is a little smaller and darker
    pm.mesh.scale.setScalar(mercR*Math.max(pm.vis,.002)); umc.uLandA.value.setRGB(.34*dk,.32*dk,.31*dk,SRGB); umc.uLandB.value.setRGB(.56*dk,.53*dk,.5*dk,SRGB); } satFrag.m.uniforms.uOpacity.value = 0; marsFrag.m.uniforms.uOpacity.value = 0; satFrag.rk.u.uOpacity.value = marsFrag.rk.u.uOpacity.value = 0;
  if (e === 1) { const a = T-T_SUN; if (a > 0) { flashAmt = .55*Math.exp(-a*2.2); shake = .5*Math.exp(-a*.9); } }
  if (e === 2) {   // Jupiter: a core gathers solids, then gas pours in along two spiral streams and a disk forms around the planet
    if (p < .3) { jcore.visible = true; jcore.position.copy(JU.g.position); jcore.scale.setScalar(.85*lerp(.6,1,ss(0,.3,p))); ucore.uLava.value = .5; shake = 0; for (const h of HITS.core) { const a = T-h.T; if (a > 0 && a < 1.5) shake = Math.max(shake, .25*Math.exp(-a*3)); } }
    else { const rp = JU.R*JU.vis; streamMat.uniforms.uRp.value = rp; streamMat.uniforms.uOpacity.value = (dust ? .22 : .85)*ss(.30,.36,p)*(1-ss(.60,.78,p));
      streamS.u.uRp.value = rp; streamS.u.uOpacity.value = dust*ss(.30,.36,p)*(1-ss(.60,.78,p)); jdiskS.u.uOpacity.value = dust*ss(.36,.5,p)*(1-ss(.88,1,p)); jdiskS.u.uHeat.value = .9-.6*ss(.6,1,p); jdiskS.mesh.scale.setScalar(rp); jdiskS.u.uSide.value = streamS.u.uSide.value = camera.position.y < JU.g.position.y ? -1 : 1;
      for (const j of jmoons) { const k = ss(.47,.6,p)*(1-ss(.9,1,p)), a = j.ph+T*1.1*Math.pow(j.r,-1.5); j.o.visible = k > .003; j.m.uniforms.uAlpha.value = k*1.8; j.o.scale.setScalar(rp*(.1+.07*ss(.47,.66,p)));
        tmp.set(Math.cos(a)*j.r*rp, 0, -Math.sin(a)*j.r*rp); JU.tilt.localToWorld(tmp); j.o.position.copy(tmp); }
      jdisk.scale.setScalar(rp); jdiskMat.uniforms.uOpacity.value = (dust ? .16 : .6)*ss(.36,.5,p)*(1-ss(.88,1,p)); jdiskMat.uniforms.uSpread.value = 1; jdiskMat.uniforms.uHeat.value = 1-.6*ss(.6,1,p); }
  }
  if (e === 3) {   // Mercury: a swarm gathers into the planet, then one late, large impact on the side facing the camera
    { const a0 = T-T_MERC; mdeb.scale.setScalar(.42); mdebMat.uniforms.uHeat.value = a0 > 0 ? Math.exp(-a0*.18) : .55;
      if (a0 <= 0) { mdebMat.uniforms.uSpread.value = 1-.86*ss(.02,.5,p); mdebMat.uniforms.uOpacity.value = .75*ss(0,.05,p)*(1-ss(.38,.56,p))*(.3+.7*mdebMat.uniforms.uSpread.value); }   // dimmer as it packs together, or the points add up to white
      else { mdebMat.uniforms.uSpread.value = .12+.42*a0*Math.exp(-a0*.04); mdebMat.uniforms.uOpacity.value = .6*ss(.2,1.2,a0)*(1-ss(6,11.5,a0)); }
      const mu = mdebMat.uniforms, mo = mu.uOpacity.value; if (dust) { mdebS.u.uOpacity.value = Math.min(mo*(a0 > 0 ? 1.3 : 1.5),1); mdebS.u.uSpread.value = Math.max(mu.uSpread.value,.16); mdebS.mesh.scale.setScalar(.42); mdebS.u.uHeat.value = a0 > 0 ? Math.exp(-a0*.3) : .10; mdebS.u.uSide.value = camera.position.y < planets.mercury.g.position.y ? -1 : 1;
        mdebR.mesh.scale.setScalar(.42); mdebR.u.uSpread.value = mu.uSpread.value; mdebR.u.uOpacity.value = Math.min(mo*2.2,1); mdebR.u.uHeat.value = a0 > 0 ? Math.exp(-a0*.16) : .12*ss(.1,.4,p); mu.uOpacity.value *= .16; } }
    const age = T - T_MERC, pm = planets.mercury; quatAt('mercury', T, qA); const W = tmp2.copy(SITE.merc).applyQuaternion(qA);
    if (age < 0.15 && age > -7) { const u = -age/7; rock.visible = true; rock.scale.setScalar(.085*(1-ss(0,.15,age))); dirAround('mercury', T, 40, .5, tmp); rock.position.copy(pm.g.position).addScaledVector(W,.44).addScaledVector(tmp, u*u*6+u*1.5); rock.material.uniforms.uLava.value = .3; }
    if (age > 0) { umc.uHeat.value.set(SITE.merc.x, SITE.merc.y, SITE.merc.z, .12+Math.min(age*.3,1.5)); umc.uHeatAmt.value = 1.1*Math.exp(-age*.09);
      fA = 4*Math.exp(-age*1.0); fS = 1.4+age*.5; flash.position.copy(pm.g.position).addScaledVector(W,.43); flashMat.uniforms.uCol.value.setRGB(1,.82,.55);
      flashAmt = .55*Math.exp(-age*2.8); shake = 1.0*Math.exp(-age*.7);
      ejecta.position.copy(pm.g.position); ejecta.quaternion.setFromUnitVectors(ZAX, W); ejMat.uniforms.uAge.value = age; ejMat.uniforms.uScale.value = .42; ejMat.uniforms.uSpeed.value = 1.8;
      ejMat.uniforms.uOpacity.value = .8*(1-ss(7,13,age)); ejMat.uniforms.uColA.value.setRGB(1,.72,.4); ejMat.uniforms.uColB.value.setRGB(.6,.1,.02); }
  }
  if (e === 19) {   // the red giant swallows Mercury, far off, and Venus, seen from close by: it glows, its outer layers stream away, and it is gone in a flash
    const am = T-T_SWM, av = T-T_SWV, vp = VN.g.position;
    if (am > -.3 && am < 4) { const k = Math.max(am,0); fA = 3.2*ss(-.3,0,am)*Math.exp(-k*1.3); fS = 3+k*2.5; flash.position.copy(planets.mercury.g.position); flashMat.uniforms.uCol.value.setRGB(1,.7,.4); shake = .25*Math.exp(-k*1.2); }
    if (shS.b === 'venus') { uv.uLava.value = Math.max(uv.uLava.value, 1.25*ss(-13,-4,av)); uv.uCloud.value *= 1-ss(-12,-5,av); uv.uHaze.value *= 1-ss(-12,-5,av);
      const w = av+11; if (w > 0) { tmp.copy(vp).normalize(); ejecta.position.copy(vp); ejecta.quaternion.setFromUnitVectors(ZAX, tmp); ejMat.uniforms.uAge.value = w*.55; ejMat.uniforms.uScale.value = VN.R; ejMat.uniforms.uSpeed.value = .55;
        ejMat.uniforms.uOpacity.value = .6*ss(0,2.5,w)*(1-ss(.5,3,av)); ejMat.uniforms.uColA.value.setRGB(1,.6,.3); ejMat.uniforms.uColB.value.setRGB(.8,.2,.05); }
      if (av > -.4) { const k = Math.max(av,0); fA = 6*ss(-.4,0,av)*Math.exp(-k*.9); fS = 4+k*4; flash.position.copy(vp); flashMat.uniforms.uCol.value.setRGB(1,.72,.42); flashAmt = .5*ss(-.4,0,av)*Math.exp(-k*2.2); shake = .9*Math.exp(-k*.6); } }
  }
  ue.uReal.value = REAL.n >= 2 && (e === 14 || e === 15) ? 1 : 0; ue.uRealLon.value = e === 14 ? REAL.off14 : REAL.off15;
  ue.uDef.value.w = 0; UR.u.uDef.value.w = 0; ue.uDefT.value.w = 0; UR.u.uDefT.value.w = 0; UR.u.uScr.value = 0; vap.visible = false;
  ue.uCr.value.w = 0; ue.uGlint.value = shS.site ? .03 : shS.k === 'sput' ? .5 : 1;   // from this close the Sun's glint off the sea would be a white blob
  if (e === 7) {   // the bombardment, seen from close by: one large impact on land; its crater glows, cools and fills with water
    const age = T - T_CR; quatAt('earth', T, qA); const W = tmp2.copy(SITE.crater).applyQuaternion(qA);
    if (age < 0 && age > -5) { const u = -age/5; rock.visible = true; rock.scale.setScalar(.045); _b.copy(UP).cross(W).normalize(); rock.position.copy(E.g.position).addScaledVector(W, 1+u*u*3.2+u*.5).addScaledVector(_b, u*2.2).addScaledVector(UP, u*.8); rock.material.uniforms.uLava.value = .2+.8*ss(.5,0,u);
      fA = 1.6*ss(.6,0,u); fS = .25; flash.position.copy(rock.position); flashMat.uniforms.uCol.value.setRGB(1,.85,.6); }
    if (age > 0) { ue.uCr.value.set(SITE.crater.x, SITE.crater.y, SITE.crater.z, CR_R); ue.uCrK.value.set(ss(0,.5,age), Math.exp(-age*.15)*(1-ss(.58,.74,p)), ss(.7,.95,p));   // formed; molten, cold before the water comes; filled
      fA = 3.2*Math.exp(-age*1.3); fS = .7+age*.25; flash.position.copy(E.g.position).addScaledVector(W,1.0); flashMat.uniforms.uCol.value.setRGB(1,.86,.6);
      flashAmt = .7*Math.exp(-age*2.6); shake = 1.2*Math.exp(-age*.7);
      ejecta.position.copy(E.g.position); ejecta.quaternion.setFromUnitVectors(ZAX, W); ejMat.uniforms.uAge.value = age; ejMat.uniforms.uScale.value = 1; ejMat.uniforms.uSpeed.value = .2;
      ejMat.uniforms.uOpacity.value = .4*(1-ss(4,9,age)); ejMat.uniforms.uColA.value.setRGB(1,.72,.4); ejMat.uniforms.uColB.value.setRGB(.6,.1,.02); }
  }
  if (e === 4) {
    const age = T - T_THEIA; quatAt('earth', T, qA); const W = tmp2.copy(SITE.theia).applyQuaternion(qA);
    { const a0 = Math.max(age,0), f = a0*.55, fr = Math.PI-Math.abs((f % (2*Math.PI))-Math.PI);   // Earth takes the blow as a liquid: dent, a wave that runs round it and back, and a stretch that rings for a quarter of a minute
      ue.uDef.value.set(SITE.theia.x, SITE.theia.y, SITE.theia.z, age > -.15 && !TH ? 1 : 0); ue.uDefK.value.set(fr, .11*ss(0,.4,age)*Math.exp(-a0*.2), .26*ss(-.15,.3,age)*Math.exp(-a0*.4), .17*ss(0,.5,age)*Math.exp(-a0*.18)*Math.cos(a0*1.5)); }
    if (TH) { const tu = theia.material.uniforms, k = ss(-.35,0,age)*(1-ss(TH.end-3,TH.end,age)); TH.update(age, camera, age > 0 ? ss(.05,.5,age)*(1-ss(TH.end-2.6,TH.end-.1,age)) : 0); TH.P.u.uCool.value = 1-.48*ss(1.6,4.6,age);
      ue.tSim.value = TH.TE.t; ue.uSimK.value = k; ue.uSimM.value.setFromMatrix4(m4.makeRotationFromQuaternion(qB.copy(THQ).invert().multiply(qA)));
      if (age < 2.4) { theia.visible = true; theiaAt(T, theia.position); theia.quaternion.copy(THQ); theia.scale.setScalar(.52*(1-ss(1.5,2.4,age))); tu.tSim.value = TH.TT.t; tu.uSimK.value = ss(TH.H.a0,TH.H.a0+.4,age); tu.uSimR.value = .52; tu.uLava.value = .16+.34*ss(-1.2,0,age)+.7*ss(-.1,.8,age); } }
    else if (age < 1.2) { theia.visible = true; theiaAt(T, theia.position); const k = ss(-.3,.45,age), gone = 1-ss(.45,1.2,age);   // Theia does not vanish: it flattens against Earth, glowing, and sinks into it
      tmp.copy(theia.position).sub(E.g.position).normalize(); theia.quaternion.setFromUnitVectors(ZAX, tmp); theia.scale.set(.52*(1+.55*k)*gone, .52*(1+.55*k)*gone, .52*(1-.6*k)*gone);
      if (age > 0) theia.position.copy(E.g.position).addScaledVector(tmp, 1.3-.62*ss(0,.5,age));
      theia.material.uniforms.uLava.value = .35+.5*ss(-2.5,0,age)+1.4*ss(-.25,.3,age); }
    ue.uDefT.value.set(TONG.earth.x, TONG.earth.y, TONG.earth.z, TH ? 0 : .5*ss(.15,1.1,age)*(1-ss(1.6,4.6,age)));   // a molten tongue is thrown out downrange: the root of the arm that becomes the disk
    if (age > .3 && age < 20) { vap.visible = true; vap.quaternion.copy(camera.quaternion); vap.position.copy(E.g.position); vap.scale.setScalar(5+age*.14); vapM.uniforms.uCol.value.setRGB(1,.52,.22); vapM.uniforms.uAlpha.value = (TH ? .2 : .4)*ss(.3,2.5,age)*(1-ss(9,20,age)); }
    if (age > 0) {
      ue.uHeat.value.set(SITE.theia.x, SITE.theia.y, SITE.theia.z, .15+age*(TH ? .26 : .42)); ue.uHeatAmt.value = 1.2*Math.exp(-Math.max(age-9,0)*.12);
      fA = 5*Math.exp(-age*.9); fS = 4+age*1.5; flash.position.copy(E.g.position).addScaledVector(W,1.0); flashMat.uniforms.uCol.value.setRGB(1,.82,.55);
      flashAmt = .95*Math.exp(-age*2.6); shake = 1.6*Math.exp(-age*.55);
      ejecta.position.copy(E.g.position); ejecta.quaternion.setFromUnitVectors(ZAX, W); ejMat.uniforms.uAge.value = age; ejMat.uniforms.uScale.value = 1; ejMat.uniforms.uSpeed.value = TH ? 1.1 : 1.5;
      ejMat.uniforms.uOpacity.value = TH ? .22*(1-ss(.8,3,age)) : .6*(1-ss(10,20,age)); ejMat.uniforms.uColA.value.setRGB(1,.72,.4); ejMat.uniforms.uColB.value.setRGB(.6,.1,.02);
      if (TH) [3.0,4.7,6.6].forEach((tc, i) => { const a = age-tc, d = TH.falls[i]; if (a < 0 || a > 1.4 || !d) return; _c.copy(d).applyQuaternion(THQ);   // the simulation's own debris falls back; the flash marks where most of it strikes
        const f = 3.0*Math.exp(-a*2.4); if (f > fA) { fA = f; fS = 1.8+a*1.6; flash.position.copy(E.g.position).addScaledVector(_c, 1.12); } flashAmt += .18*Math.exp(-a*5); shake = Math.max(shake, .55*Math.exp(-a*2.2)); });
      else for (const [tc,ax,ay] of [[3.0,.95,.3],[4.7,-.55,.6],[6.6,.35,-.8]]) { const a = age-tc; if (a < -1.6 || a > 1.4) continue;   // parts of the arm fall back and strike again
        _a.copy(YAX).cross(SITE.theia).normalize(); _b.copy(SITE.theia).cross(_a); _c.copy(SITE.theia).addScaledVector(_a, ax).addScaledVector(_b, ay).normalize().applyQuaternion(qA);
        if (a < 0) { theia.visible = true; theia.quaternion.identity(); theia.scale.setScalar(.15); theia.material.uniforms.uLava.value = 1.7; theia.position.copy(E.g.position).addScaledVector(_c, 1.08-a*1.5).addScaledVector(_a.applyQuaternion(qA), a*a*.5); }
        else { const f = 3.4*Math.exp(-a*2.4); if (f > fA) { fA = f; fS = 1.8+a*1.6; flash.position.copy(E.g.position).addScaledVector(_c, 1.02); } flashAmt += .22*Math.exp(-a*5); shake = Math.max(shake, .55*Math.exp(-a*2.2)); } }
      debrisMat.uniforms.uOpacity.value = ss(1.5,6,age)*(1-ss(.74,.99,p))*.55; debrisMat.uniforms.uSpread.value = ss(1.5,12,age); debrisMat.uniforms.uHeat.value = Math.exp(-age*.07);
      if (dust) { const o = debrisMat.uniforms.uOpacity.value/.55, late = TH ? ss(6.3,10.6,age) : 1; debrisMat.uniforms.uOpacity.value *= TH ? 0 : .3; debS.u.uOpacity.value = o*late; debS.u.uHeat.value = .12+1.05*Math.exp(-Math.max(age-6,0)*.10); debS.u.uSunK.value = .30+.45*ss(10,24,age); debS.u.uSide.value = TMPS.copy(camera.position).sub(E.g.position).dot(TMPT.set(0,1,0).applyQuaternion(debG.quaternion)) < 0 ? -1 : 1;
        debR.u.uOpacity.value = o*late; debR.u.uHeat.value = Math.min(debS.u.uHeat.value,1); }
    }
  } else if (e === 5) {
    const age = T - T_UR; quatAt('uranus', T_UR, qA); const W = tmp2.copy(SITE.uranus).applyQuaternion(qA);
    { const a0 = Math.max(age,0), f = a0*.42, fr = Math.PI-Math.abs((f % (2*Math.PI))-Math.PI);   // Uranus is gas and ice: a deep dent, a slow wave, and sloshing that outlasts the tipping
      UR.u.uDef.value.set(SITE.uranus.x, SITE.uranus.y, SITE.uranus.z, age > -.15 ? 1 : 0); UR.u.uDefK.value.set(fr, .13*ss(0,.5,age)*Math.exp(-a0*.16), .34*ss(-.15,.35,age)*Math.exp(-a0*.3), .2*ss(0,.6,age)*Math.exp(-a0*.13)*Math.cos(a0*1.15)); }
    if (age < 1.2) { const u = clamp(-age/(T_UR-CUM[5]), 0, 1), k = ss(-.3,.45,age), gone = 1-ss(.45,1.2,age); striker.visible = true;
      striker.position.copy(UR.g.position).addScaledVector(W, 2.3+u*u*40+u*4-1.1*ss(0,.6,age)).addScaledVector(_b.copy(UP).cross(W).normalize(), -u*u*12);
      tmp.copy(striker.position).sub(UR.g.position).normalize(); striker.quaternion.setFromUnitVectors(ZAX, tmp); striker.scale.set(.8*(1+.5*k)*gone, .8*(1+.5*k)*gone, .8*(1-.6*k)*gone); }
    UR.u.uDefT.value.set(TONG.uranus.x, TONG.uranus.y, TONG.uranus.z, .7*ss(.25,1.5,age)*(1-ss(2.4,7,age)));   // a tongue of gas is thrown out and falls back
    UR.u.uScr.value = .9*ss(.3,2.5,age)*(1-ss(9,18,age));
    if (age > 0) {
      UR.u.uShock.value.set(SITE.uranus.x, SITE.uranus.y, SITE.uranus.z, .05+age*.5);
      fA = 5*Math.exp(-age*.9); fS = 7+age*2; flash.position.copy(UR.g.position).addScaledVector(W,1.9); flashMat.uniforms.uCol.value.setRGB(.75,.9,1);
      flashAmt = .45*Math.exp(-age*2.8); shake = .7*Math.exp(-age*.6);
      ejecta.position.copy(UR.g.position); ejecta.quaternion.setFromUnitVectors(ZAX, W); ejMat.uniforms.uAge.value = age; ejMat.uniforms.uScale.value = 1.9; ejMat.uniforms.uSpeed.value = 1.3;
      ejMat.uniforms.uOpacity.value = .5*(1-ss(8,15,age)); ejMat.uniforms.uColA.value.setRGB(.8,.95,1); ejMat.uniforms.uColB.value.setRGB(.15,.4,.55);
    }
  } else if (e === 6 && shS.b === 'neptune') {   // icy bodies that come too close end on Neptune: small flashes on its face
    const k = Math.floor(tEv/1.3), a = tEv-k*1.3, h1 = Math.sin(k*12.9898)*43758.5453, h2 = Math.sin(k*78.233)*12543.21; dirAround('neptune', T, 20+((h1-Math.floor(h1))-.5)*110, ((h2-Math.floor(h2))-.5)*1.3, tmp);
    fA = 2.2*Math.exp(-a*5); fS = 1.1+a*1.5; flash.position.copy(NE.g.position).addScaledVector(tmp, NE.R*1.02); flashMat.uniforms.uCol.value.setRGB(.8,.92,1);
  } else if (e === 13) {
    const age = T - T_SAT, r0 = 3.0*1.78, th = (T-T_SAT)*.22+PH_SAT-5;
    const q = ss(0.02,0.24,p), r = lerp(3.0*3.4, r0, q), a = th + q*5;
    if (age < .4) { moonlet.visible = true; moonlet.scale.setScalar(0.3*(1-ss(-.2,.4,age))); tmp.set(Math.cos(a)*r, 0, -Math.sin(a)*r); SA.tilt.localToWorld(tmp); moonlet.position.copy(tmp); flash.position.copy(tmp); }
    if (age > 0) { const fu = satFrag.m.uniforms; fu.uR0.value = r0; fu.uW.value = 3.0*.5; fu.uAge.value = age; fu.uTheta.value = th+5; fu.uShear.value = .9; fu.uPt.value = .12;
      fu.uOpacity.value = .9*(1-ss(.42,.68,p)); satFrag.rk.u.uSz.value = .055; satFrag.rk.u.uOpacity.value = 1-ss(.46,.70,p); fA = 7*Math.exp(-age*1.6); fS = 5; tmp.set(Math.cos(th+5)*r0, 0, -Math.sin(th+5)*r0); SA.tilt.localToWorld(tmp); flash.position.copy(tmp); flashMat.uniforms.uCol.value.setRGB(.9,.95,1); shake = .3*Math.exp(-age*1.2); }
  } else if (e === 14 || (e === 15 && p < .08)) {
    const age = T - T_CHIX; quatAt('earth', T, qA); const W = tmp2.copy(SITE.chix).applyQuaternion(qA);
    if (age < 0) { const u = clamp(-age/6, 0, 1.4); rock.visible = u < 1.4; rock.scale.setScalar(0.03);
      dirAround('earth', T, -78, .5, tmp);
      rock.position.copy(E.g.position).addScaledVector(W,1).addScaledVector(tmp, u*9); flash.position.copy(rock.position); fA = 2.5*ss(1.4,1.1,u)*(1+3*ss(.25,0,u)); fS = .35+.5*ss(.3,0,u);
      flashMat.uniforms.uCol.value.setRGB(1,.9,.7);
      const o = (NST-1)*6; tmp3.copy(rock.position); stPos[o]=tmp3.x; stPos[o+1]=tmp3.y; stPos[o+2]=tmp3.z; tmp3.addScaledVector(tmp, 2.2*ss(1.4,.9,u)); stPos[o+3]=tmp3.x; stPos[o+4]=tmp3.y; stPos[o+5]=tmp3.z;
      stCol[o]=12; stCol[o+1]=9; stCol[o+2]=6; }
    else {
      imp[7].set(SITE.chix.x, SITE.chix.y, SITE.chix.z, age); impS[7] = .05;
      ue.uDustF.value.set(SITE.chix.x, SITE.chix.y, SITE.chix.z, .1+age*.34); ue.uDustK.value = 1-.82*ss(.72,.97,p);
      if (e === 15) ue.uDustF.value.w = 0;
      fA = 4*Math.exp(-age*1.1); fS = 2+age*.5; flash.position.copy(E.g.position).addScaledVector(W,1.0); flashMat.uniforms.uCol.value.setRGB(1,.9,.72);
      flashAmt = .6*Math.exp(-age*3); shake = 1.1*Math.exp(-age*.7);
      ejecta.position.copy(E.g.position); ejecta.quaternion.setFromUnitVectors(ZAX, W); ejMat.uniforms.uAge.value = age; ejMat.uniforms.uScale.value = 1; ejMat.uniforms.uSpeed.value = .32;
      ejMat.uniforms.uOpacity.value = .5*(1-ss(6,12,age)); ejMat.uniforms.uColA.value.setRGB(1,.75,.45); ejMat.uniforms.uColB.value.setRGB(.5,.12,.03);
    }
  } else if (e === 16) {
    const age = T - T_PHO, r0 = .6*1.8, th = (T-T_PHO)*.8+PH_PHO-8;
    const q = ss(0.02,0.5,p), r = lerp(.6*2.7, r0, q), a = th + q*8;
    if (age < .3) { phobos.visible = true; phobos.scale.set(0.105,0.07,0.066).multiplyScalar(1-ss(-.1,.3,age)); tmp.set(Math.cos(a)*r, 0, -Math.sin(a)*r); M.tilt.localToWorld(tmp); phobos.position.copy(tmp); phobos.rotation.y = T; }
    if (age > 0) { const fu = marsFrag.m.uniforms; fu.uR0.value = r0; fu.uW.value = .6*.16; fu.uAge.value = age; fu.uTheta.value = th+8; fu.uShear.value = 2.2; fu.uPt.value = .014; fu.uOpacity.value = .6*(1-ss(.7,.92,p))*clamp((.05+age*.03)/.42,.1,1); marsFrag.rk.u.uSz.value = .0065; marsFrag.rk.u.uOpacity.value = 1-ss(.72,.94,p); }   // a tight pile of points adds up to a white blob: dim until it has spread
  } else if (e === 19 || e === 20) { { const a = T-T_SHED; shake = e === 20 ? .10*Math.exp(-Math.max(a,0)*.7)*ss(-.6,0,a) : 0; } }
  { const L = e === 2 && p < .3 ? HITS.core : e === 3 ? HITS.mercury : e === 7 && !shS.site ? HITS.earth : null;   // small impacts get a plume and a flash of their own, when no large event is using them
    if (L && ejMat.uniforms.uOpacity.value === 0) { let best = null; for (const h of L) { const a = T-h.T; if (a >= 0 && a < 3.2 && (!best || h.T > best.T)) best = h; }
      if (best) { const a = T-best.T, body = L === HITS.core ? null : L === HITS.mercury ? 'mercury' : 'earth', R = !body ? jcore.scale.x : body === 'mercury' ? mercR : 1, C = !body ? JU.g.position : planets[body].g.position;
        if (body) { quatAt(body, T, qA); tmp2.copy(best.d).applyQuaternion(qA); } else tmp2.copy(best.d);
        ejecta.position.copy(C); ejecta.quaternion.setFromUnitVectors(ZAX, tmp2); ejMat.uniforms.uAge.value = a*1.7; ejMat.uniforms.uScale.value = R; ejMat.uniforms.uSpeed.value = .2+best.size*3.5;
        ejMat.uniforms.uOpacity.value = .55*(1-ss(1.6,3.2,a)); ejMat.uniforms.uColA.value.setRGB(1,.72,.4); ejMat.uniforms.uColB.value.setRGB(.6,.1,.02);
        if (fA < .01) { fA = (1.3+best.size*22)*Math.exp(-a*4.5); fS = R*(.45+best.size*7); flash.position.copy(C).addScaledVector(tmp2, R*1.03); flashMat.uniforms.uCol.value.setRGB(1,.85,.6); } } } }
  for (const q of [jdiskS, streamS, mdebS, debS, mdebR, debR, satFrag.rk, marsFrag.rk]) q.mesh.visible = q.u.uOpacity.value > .004;
  FX.LIGHT.uC1.value.copy(U.sunE.value).multiplyScalar(1.1);
  flashMat.uniforms.uAlpha.value = fA; flash.scale.setScalar(fS); flash.visible = fA > 0.003;
  { const B = e === 3 ? planets.mercury : e === 5 ? planets.uranus : e === 4 || e === 7 || e === 14 ? planets.earth : null; if (B && flash.visible) { const R = B.R || 1; flTmpA.subVectors(flash.position, B.g.position); const d = flTmpA.length(); flTmpB.subVectors(camera.position, flash.position); const cd = flTmpB.length(); flTmpB.divideScalar(cd);
    if (d < R*1.35) { const h = flTmpA.dot(flTmpB)/R, l = Math.min((1.04-h)*R*ss(-.3,.12,h), cd*.5); if (l > 0) { flash.position.addScaledVector(flTmpB, l); flash.scale.multiplyScalar(1-l/cd); } } } }   // the card stands clear of the planet's near side, or the globe would cut a round hole in it
  stGeo.attributes.position.needsUpdate = true; stGeo.attributes.color.needsUpdate = true;

  // Sputnik: lift-off just on the night side of the day-night line, then orbit
  const closeUp = shS.k === 'sput', sa = closeUp ? 0 : K.sput(s); sput.visible = trail.visible = sa > 0.003;
  if (SPM) { SPM.mesh.visible = closeUp; if (closeUp) { const F = sputFrame(T), x = tEv-20; SPM.mesh.position.copy(F.P); SPM.mesh.scale.setScalar(SPR); tmp.copy(camera.position).sub(F.P).normalize(); tmp2.copy(F.s).cross(tmp).normalize();   // the nose points left and a little towards us, the antennas trail away to the right
    tmp3.copy(tmp2).multiplyScalar(-.80).addScaledVector(F.s, .34).addScaledVector(tmp, .34).normalize(); SPM.mesh.quaternion.setFromUnitVectors(ZAX, tmp3).multiply(qB.setFromAxisAngle(ZAX, .35+x*.06));
    posAt('earth', T, SPM.u.uEP.value); SPM.u.uL.value.copy(SPM.u.uEP.value).multiplyScalar(-1).normalize(); quatAt('earth', T, qA).invert(); SPM.u.uE.value.setFromMatrix4(m4.makeRotationFromQuaternion(qA)); SPM.u.uBeep.value = Math.exp(-(tEv-Math.floor(tEv))*5); } }
  if (sa > 0.003) {
    const u0 = tEv-4; quatAt('earth', T_LIFT, qA); tmp2.copy(SITE.baik).applyQuaternion(qA);
    // one fixed circle through the place the launch site had at lift-off: east is the way the ground turns, and the heading follows from the inclination and the site's latitude
    sputAxis.set(0,1,0).applyQuaternion(qA); sputEast.copy(sputAxis).cross(tmp2).normalize(); tmp3.copy(tmp2).cross(sputEast);
    { const hz = Math.min(1, Math.cos(SPUT_INCL*DEG)/Math.sqrt(1-Math.pow(tmp2.dot(sputAxis),2))); tmp3.multiplyScalar(Math.sqrt(1-hz*hz)).addScaledVector(sputEast, hz).normalize(); }
    // The foot of the trail stays on the launch site: what was laid down in the first 2.5 s of the flight, low in the air, turns on with the ground, and the trail fades out towards the site.
    // Before, the foot stayed where the site had been at lift-off and the site's light slid away from under it. (Andreas, 25 December 2026)
    for (let i=0;i<TRAIL;i++){ const age = i*0.05, uu = Math.max(u0 - age, 0), a = .42*uu, r = 1.004+.166*ss(0,7,uu);
      tmp.copy(tmp2).multiplyScalar(Math.cos(a)*r).addScaledVector(tmp3, Math.sin(a)*r); if (i && uu < 2.5) tmp.applyAxisAngle(sputAxis, (1-ss(0,2.5,uu))*planets.earth.spin*Math.min(age, Math.max(u0,0)));
      tmp.add(E.g.position); trailPos[i*3]=tmp.x; trailPos[i*3+1]=tmp.y; trailPos[i*3+2]=tmp.z;
      const f = u0 - age > 0 ? Math.pow(1-i/TRAIL,2)*ss(0,1,uu)*sa*1.6 : 0; trailCol[i*3]=f; trailCol[i*3+1]=f*.92; trailCol[i*3+2]=f*.8;
      if (i===0) sput.position.copy(tmp); }
    trailGeo.attributes.position.needsUpdate = true; trailGeo.attributes.color.needsUpdate = true;
    // in the score Sputnik beeps once a second from lift-off: the satellite pulses with each beep
    const beep = u0 > 0 ? Math.exp(-(u0-Math.floor(u0))*5) : 0;
    sputMat.uniforms.uAlpha.value = u0 > 0 ? sa*(0.7+0.8*beep+3*Math.exp(-u0*.45)) : 0; sput.scale.setScalar(.1+.03*beep+.12*Math.exp(-Math.max(u0,0)*.5));
  }
  // the launch site: a light blinks on the three beats before lift-off, flares at ignition and dies away
  pad.visible = e === 15 && tEv > .6 && tEv < 8;
  if (pad.visible) { quatAt('earth', T, qA); tmp2.copy(SITE.baik).applyQuaternion(qA); pad.position.copy(tmp2).multiplyScalar(1.01).add(E.g.position); tmp.copy(camera.position).sub(pad.position).normalize(); pad.position.addScaledVector(tmp, .08);   // lifted towards the camera so the globe does not cut the glow in half
    let a = 0; for (let n=1;n<=3;n++) a = Math.max(a, ss(n-.05,n+.02,tEv)*(1-ss(n+.3,n+.42,tEv)));
    const ig = tEv-4; if (ig > 0) a = 2.6*Math.exp(-ig*1.1)+.5*Math.exp(-ig*.45);
    padMat.uniforms.uAlpha.value = a; pad.scale.setScalar(ig > 0 ? .055+.07*Math.exp(-ig*1.4) : .055); }

  // fade through black between events; white-out on the big impacts
  const fin = chapStart(e) ? ss(0,.9,tEv) : RUN_ON.has(e) ? 1 : .25+.75*ss(0,.22,tEv), fout = e === N-1 ? (cine ? ss(0,1.6,DUR[e]-tEv) : 1) : chapStart(e+1) ? ss(0,.7,DUR[e]-tEv) : RUN_ON.has(e+1) ? 1 : .25+.75*ss(0,.22,DUR[e]-tEv);   // through black only between chapters; inside a chapter, a cut
  let cutDip = 1; for (const sh of SHOTS[e]) if (sh.cut) cutDip = Math.min(cutDip, ss(0,.22,Math.abs(T-timeOf(e,sh.p))));
  const dark = e === 14 ? 1-.9*ss(19.4,20.6,tEv)*(1-ss(24.4,25.8,tEv)) : 1;   // five seconds of darkness after the impact, before anything is said about what comes next
  grade.uniforms.uFade.value = cine ? fin*fout*dark*(.25+.75*cutDip) : dark;   // the fades belong to the tour: when exploring the film stands still, and would stand still in the dark grade.uniforms.uFlash.value = flashAmt;
}

/* ---------- labels ---------- */
const labelEls = {}, nameOf = name => (TEXTS.names && TEXTS.names[name]) || planets[name].label;
for (const name of ORDER) { const el = document.createElement('span'); el.textContent = nameOf(name); $('labels').appendChild(el); labelEls[name] = el; }
let W = 1, H = 1; const placed = [];
function updateLabels(){
  placed.length = 0; const dim = grade.uniforms.uFade.value;
  for (let i = ORDER.length-1; i >= 0; i--) {
    const name = ORDER[i], pl = planets[name], el = labelEls[name];
    let show = labelsOn && pl.vis > 0.5 && dim > .6;
    if (show) { tmp.copy(pl.g.position).project(camera); show = tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05;
      if (show) { const x = (tmp.x*.5+.5)*W, y = (-tmp.y*.5+.5)*H;
        for (const q of placed) if (Math.abs(q[0]-x) < 62 && Math.abs(q[1]-y) < 16) { show = false; break; }
        if (show) { placed.push([x,y]); el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; } } }
    el.style.opacity = show ? 0.85 : 0;
  }
}

/* ---------- timeline state ---------- */
const POST = 15; let postOn = false, postT = 0;   // the coda: after the white dwarf, a cloud like the first one
const PRE = 21; let preOn = false, preT = 0;   // the cold open: Sputnik's launch as a preview, then the clock runs back 4.6 billion years
let playT = 0, playing = false, simT = 0, curE = -1, started = false, editing = false, cine = false, barTimer = 0, heldByInfo = false;
const fmt = x => { x = Math.max(0,Math.floor(x)); return Math.floor(x/60)+':'+String(x%60).padStart(2,'0'); };
const esc = x => String(x).replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const num = e => String(e+1).padStart(2,'0')+' / '+N;
const cap1 = x => x[0].toUpperCase()+x.slice(1);

/* ---------- the tour's captions: a title card, then the text a sentence at a time ---------- */
const cEl = {tag:$('cTag'), title:$('cTitle'), k:$('cK'), b:$('cB')};
function capSet(el, html){
  if (el._want === html) return; el._want = html; clearTimeout(el._t);
  const set = () => { el.innerHTML = html; el.classList.toggle('in', !!html); };
  if (el.classList.contains('in')) { el.classList.remove('in'); el._t = setTimeout(set, 430); } else set();
}
const capNow = (el, html) => { el._want = html; clearTimeout(el._t); el.innerHTML = html; el.classList.toggle('in', !!html); };
const sentences = x => x.replace(/([.!?])\s+(?=[A-ZÄÖÜ0-9“„"‘(−+])/g, '$1\n').split('\n').filter(Boolean);
const T_TITLE = 4.3, T_CAP = 4.9;
/* Five chapters. Only a chapter opens with a title card and a fade through black; the events inside it are joined by cuts and named by a small line. */
const CHAP = [0,0,0,0, 1,1,1,1, 2,2, 3,3,3,3,3,3, 4,4,4,4,4];
const chapStart = e => e === 0 || CHAP[e] !== CHAP[e-1];
const RUN_ON = new Set([1]);   // events that begin without the dip in brightness, because the camera and the picture run on from the event before: the cloud into the birth of the Sun (Andreas, 20 December 2026)
/* The running clock: where each event stands, in years from 1957 (Venus has no date; its number is only used to run the clock on). It crawls within an event, races to the next one at its end, and stands still in 1957. */
const YR = [-4.6e9,-4.6e9,-4.598e9,-4.595e9,-4.5e9,-4.48e9,-4.45e9,-4.4e9,-3.8e9,-3.6e9,-3.5e9,-2.4e9,-7e8,-2e8,-6.6e7,0,3e7,1e9,4.5e9,5e9,8e9], YR_NONE = 9, CLOCK_RACE = 1.8;
const YR_END = {1:-4.598e9, 2:-4.595e9, 3:-4.5e9, 6:-4.4e9, 7:-3.8e9, 8:-3.5e9, 11:-2.1e9, 12:-6.4e8, 19:7.6e9};   // events that last long enough for the clock to run visibly
let clockOn = true; try { clockOn = localStorage.getItem('tby-clock') !== '0'; } catch (e) {}
const runYears = (x0, x1, u) => x0*x1 > 0 ? Math.sign(x0)*Math.exp(lerp(Math.log(Math.abs(x0)), Math.log(Math.abs(x1)), u)) : x0 === 0 ? x1*Math.pow(u,5) : x0*Math.pow(1-u,5)+x1*u;   // on one side of 1957 it runs through the orders of magnitude
function clockYears(e, tEv){ const a = YR[e], b2 = e < N-1 ? YR[e+1] : a, D = DUR[e], x0 = YR_END[e] !== undefined ? YR_END[e] : a === 0 ? 0 : a+(b2-a)*.02;
  if (tEv < D-CLOCK_RACE) return a+(x0-a)*clamp(tEv/(D-CLOCK_RACE),0,1);
  return runYears(x0, b2, ss(0,1,(tEv-(D-CLOCK_RACE))/CLOCK_RACE)); }
function clockText(v){ const y = Math.abs(v); if (y < .5) return say('<b>4 October 1957</b>', '<b>4. Oktober 1957</b>');
  if (lang === 'de') { const de = (x, d) => x.toLocaleString('de-DE', {minimumFractionDigits:d, maximumFractionDigits:d});
    const n = y >= 1e9 ? de(y/1e9, 2)+' Milliarden' : y >= 1e8 ? de(y/1e6, 0)+' Millionen' : y >= 1e6 ? de(y/1e6, 1)+' Millionen' : y >= 1e3 ? de(Math.round(y/1e3)*1e3, 0) : de(y, 0);
    return (v < 0 ? 'vor' : 'in')+' <b>'+n+'</b> Jahren'; }
  const n = y >= 1e9 ? (y/1e9).toFixed(2)+' billion' : y >= 1e8 ? Math.round(y/1e6)+' million' : y >= 1e6 ? (y/1e6).toFixed(1)+' million' : y >= 1e3 ? Math.round(y/1e3)+' thousand' : String(Math.round(y));
  return v < 0 ? '<b>'+n+'</b> years ago' : 'in <b>'+n+'</b> years'; }
let sched = null;
function schedule(e){
  const ss_ = sentences(EV[e].body), D = DUR[e], t1 = D-.6, starts = ss_.map((x,i) => SAY[e][i] ?? Math.max(t1-3, 0));   // an edited text may have a sentence too many
  return {e, ss:ss_, starts, end:t1, hold:ss_.map((x,i) => { const h = HUSH.find(h => h[0] === e && h[1] > starts[i]); return Math.min(clamp(2.6+x.length/15, 4, 10.5), h ? h[1]-starts[i] : 99); })};   // a caption leaves once it has been read; the picture then stands alone
}
function cineText(e, tEv, jump){
  if (!sched || sched.e !== e) sched = schedule(e);
  const ev = EV[e], set = jump ? capNow : capSet;
  const cs = chapStart(e), t0 = cs ? T_CAP : .6;
  cEl.title.classList.toggle('in', cs && tEv > .45 && tEv < T_TITLE);
  cEl.tag.classList.toggle('in', tEv >= t0);
  let i = -1; if (tEv < sched.end) for (let k=0;k<sched.ss.length;k++) if (tEv >= sched.starts[k]) i = k;
  if (i >= 0 && tEv > sched.starts[i]+sched.hold[i]) i = -1;
  const shS = shotAt(e, clamp(tEv/DUR[e],0,1)).sh, nmS = shS.nm && nameOf(shS.b); set(cEl.k, tEv >= t0 && tEv < sched.end ? (nmS ? esc(nmS) : esc(ev.title)+(clockOn ? '' : ' · '+esc(ev.date))) : ''); set(cEl.b, i >= 0 ? esc(sched.ss[i]) : '');
  const ck = $('cClock'), show = clockOn && tEv >= t0; ck.classList.toggle('in', show);
  if (show) { const txt = (e === YR_NONE && tEv < DUR[e]-CLOCK_RACE ? esc(ev.date) : clockText(clockYears(e, tEv)))+(ev.span && tEv < DUR[e]-CLOCK_RACE ? '<small>'+esc(ev.span)+'</small>' : ''); if (ck._t !== txt) { ck._t = txt; ck.innerHTML = txt; } }
}
/* the words and the clock of the cold open */
function postText(){ cEl.title.classList.remove('in'); capSet(cEl.k, ''); capSet(cEl.b, postT > 4.5 && postT < 11.5 ? esc(TEXTS.coda || '') : ''); $('cClock').classList.remove('in'); }
function preText(){ cEl.title.classList.remove('in'); capSet(cEl.k, !clockOn && preT > 3.2 && preT < 15.5 ? esc(EV[15].date) : ''); capSet(cEl.b, preT > 7 && preT < 14.5 ? esc(TEXTS.hook || '') : '');
  const ck = $('cClock'), show = clockOn && preT > 2.2 && preT < PRE-.3; ck.classList.toggle('in', show);
  if (show) { const txt = clockText(preT < 15.5 ? 0 : runYears(0, YR[0], ss(15.5, 20, preT))); if (ck._t !== txt) { ck._t = txt; ck.innerHTML = txt; } } }
const progEls = [];
(function(){ const P = $('cProg'); EV.forEach((ev,i) => { const el = document.createElement('i'); el.innerHTML = '<b></b>'; if (i && ev.group !== EV[i-1].group) el.className = 'gap';
  el.addEventListener('click', () => { cineBar(); jump(i); }); P.appendChild(el); progEls.push(el); }); })();

/* ---------- exploring: the log block and the timeline ---------- */
const fields = {title:$('lTitle'), date:$('lDate'), body:$('lBody'), note:$('nBody')};
const track = $('track'), ticks = [];
function fillLog(e){
  const ev = EV[e];
  $('lNum').textContent = num(e); $('lGroup').textContent = TEXTS.groups[ev.group];
  fields.title.textContent = ev.title; fields.date.textContent = ev.date; fields.body.textContent = ev.body; fields.note.textContent = ev.note || '';
  $('nTitle').textContent = num(e)+' · '+ev.title; $('nConf').className = 'c-'+ev.conf; $('nConf').textContent = TEXTS.confNames ? TEXTS.confNames[ev.conf] : cap1(ev.conf);   // how sure it is lives in the info panel, not on the picture
}
let swapT = 0;
/* the title card: as large as fits in two lines (three on a narrow screen) without breaking a word */
function fitTitle(){ const nm = $('cName'); if (!cine || !nm.offsetParent) return; let ts = 1;
  for (let i=0;i<16;i++){ nm.style.setProperty('--ts', ts.toFixed(3)); const lh = parseFloat(getComputedStyle(nm).fontSize); if (nm.scrollWidth <= nm.clientWidth+1 && nm.offsetHeight <= lh*(portrait ? 3.2 : 2.2)) break; ts *= .92; } }
function showEvent(e, first){
  const ev = EV[e];
  if (first || editing) fillLog(e); else { document.body.classList.add('swap'); clearTimeout(swapT); swapT = setTimeout(() => { fillLog(curE); document.body.classList.remove('swap'); }, 380); }
  if (editing) $('xSpan').value = ev.span || '';
  const cs = chapStart(e); $('cIdx').textContent = cs ? (CHAP[e]+1)+' / '+CHN.length : num(e); const nm = $('cName'); nm.textContent = cs ? CHN[CHAP[e]] : ev.title;
  fitTitle();
  $('cKind').textContent = cs ? '' : ev.date;
  cEl.tag.innerHTML = `<b>${CHAP[e]+1} / ${CHN.length}</b> · ${esc(CHN[CHAP[e]])}`;
  for (const k of ['k','b']) capNow(cEl[k], ''); cEl.title.classList.remove('in'); cEl.tag.classList.remove('in'); sched = null;
  ticks.forEach((tk,i) => { tk.classList.toggle('on', i===e); tk.classList.toggle('past', i<e); });
  progEls.forEach((el,i) => { el.classList.toggle('done', i<e); if (i !== e) el.firstChild.style.transform = 'scaleX(0)'; });
}
EV.forEach((ev,i) => { const b = document.createElement('button'); b.className = 'tick'; b.style.left = (CUM[i]+DUR[i]*0.02)/TOTAL*100+'%'; b.innerHTML = '<i></i>';
  b.addEventListener('click', ev2 => { ev2.stopPropagation(); jump(i); }); track.appendChild(b); ticks.push(b); });
let nowEl; const groupEls = [];
(function(){ const now = document.createElement('div'); now.className = 'now'; now.style.left = CUM[16]/TOTAL*100+'%'; now.innerHTML = '<b></b>'; nowEl = now.firstChild; track.appendChild(now);
  const firsts = [0,8,15,16]; TEXTS.groups.forEach((g,i) => { const sp = document.createElement('span'); groupEls.push(sp); sp.style.left = CUM[firsts[i]]/TOTAL*100+'%'; if (i===2) sp.className = 'g-blink'; if (i===3) sp.style.left = (CUM[16]/TOTAL*100+1.2)+'%'; $('groups').appendChild(sp); }); })();
/* everything that names an event, a group or a planet and is not written again in every frame */
function nameAll(){
  EV.forEach((ev,i) => { ticks[i].setAttribute('aria-label', (i+1)+'. '+ev.title); ticks[i].title = progEls[i].title = ev.title; });
  groupEls.forEach((el,i) => el.textContent = TEXTS.groups[i]); nowEl.textContent = say('NOW', 'HEUTE');
  for (const name of ORDER) labelEls[name].textContent = nameOf(name);
}
nameAll();
onLang(() => { fillTexts(); nameAll(); voiceLang(); if (curE >= 0) showEvent(curE, true); refreshJson(); if (editing) fillX(); });
function updateBar(){
  const f = playT/TOTAL*100; $('fill').style.width = f+'%';
  $('clock').textContent = fmt(playT)+' / '+fmt(TOTAL); track.setAttribute('aria-valuenow', Math.round(f));
  if (curE >= 0) progEls[curE].firstChild.style.transform = `scaleX(${clamp((playT-CUM[curE])/DUR[curE],0,1).toFixed(4)})`;
}

/* ---------- modes: the tour (cine) and exploring ---------- */
const cineBar = (ms = 2800) => { if (!cine) return; document.body.classList.add('cbar'); clearTimeout(barTimer); barTimer = setTimeout(() => { if (cine && playing) document.body.classList.remove('cbar'); }, ms); };
function setPlaying(v, ring){ playing = v; if (!v && AC && !ring) { musStop(); voiceStop(); } $('cPause').setAttribute('aria-pressed', v ? 'false' : 'true'); if (cine) cineBar(); }
function setCine(on){
  if (on && editing) setEditing(false);
  cine = on; document.body.classList.toggle('cine', on); if (!on) { document.body.classList.remove('cbar'); clearTimeout(barTimer); }
  $('panel').classList.remove('open'); heldByInfo = false; resize(); fitTitle(); if (curE >= 0) { sched = null; cineText(curE, locate(Math.min(playT,TOTAL-.002)).t, true); }
}
function startTour(){ if (playT >= TOTAL-0.01) goTo(0); if (playT < 0.01) { preOn = true; preT = 0; } $('outro').hidden = true; setCine(true); setPlaying(true); cineBar(4000); }
function leaveTour(ring){ preOn = postOn = false; setPlaying(false, ring === true); setCine(false); }
const goTo = t => { preOn = postOn = false; playT = t; if (AC) { musStop(.12); voiceStop(.1); } };   // every jump in time goes through here, so the score starts again from the new place
function jump(i){ preOn = postOn = false; i = clamp(i,0,N-1); goTo(CUM[i]+0.001); $('outro').hidden = true; }
function begin(play){ started = true; document.body.classList.remove('pre'); $('intro').classList.add('out'); setTimeout(() => $('intro').hidden = true, 900); if (play) { setSound(true); startTour(); } else { setCine(false); setPlaying(false); } }
$('btnStart').onclick = () => begin(true);
$('btnExplore').onclick = () => begin(false);
$('btnTour').onclick = startTour;
$('btnPrev').onclick = () => jump((locate(playT).p < 0.12 ? curE-1 : curE));
$('btnNext').onclick = () => jump(curE+1);
$('cPrev').onclick = () => { cineBar(); jump((locate(playT).p < 0.12 ? curE-1 : curE)); };
$('cNext').onclick = () => { cineBar(); jump(curE+1); };
$('cPause').onclick = () => setPlaying(!playing);
$('cExit').onclick = leaveTour;
const toggleFull = () => { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {} };
$('cFull').onclick = () => { cineBar(); toggleFull(); };
$('btnReplay').onclick = () => { goTo(0); startTour(); };
$('btnBrowse').onclick = () => { $('outro').hidden = true; jump(0); leaveTour(); };
function showEnd(){ leaveTour(true); const o = $('outro'); o.hidden = false; o.classList.remove('out'); }

let scrubbing = false;
function scrubTo(x){ const r = track.getBoundingClientRect(); goTo(clamp((x-r.left)/r.width,0,0.9999)*TOTAL); $('outro').hidden = true; }
track.addEventListener('pointerdown', ev => { if (ev.target.closest('.tick')) return; scrubbing = true; track.setPointerCapture(ev.pointerId); scrubTo(ev.clientX); });
track.addEventListener('pointermove', ev => { if (scrubbing) scrubTo(ev.clientX); });
track.addEventListener('pointerup', () => scrubbing = false); track.addEventListener('pointercancel', () => scrubbing = false);
track.addEventListener('keydown', ev => { if (ev.key==='ArrowRight') { jump(curE+1); ev.preventDefault(); ev.stopPropagation(); } if (ev.key==='ArrowLeft') { jump(curE-1); ev.preventDefault(); ev.stopPropagation(); } });

window.addEventListener('pointermove', () => { if (cine) cineBar(); });
window.addEventListener('pointerdown', () => { if (cine) cineBar(); });
window.addEventListener('keydown', ev => {
  if (ev.target.isContentEditable || ev.target.tagName === 'TEXTAREA') return;
  const k = ev.key.toLowerCase();
  if (ev.code === 'Space') { ev.preventDefault(); if (!started) begin(true); else if (cine) setPlaying(!playing); else startTour(); }
  else if (ev.key === 'ArrowRight') jump(curE+1); else if (ev.key === 'ArrowLeft') jump(curE-1);
  else if (ev.key === 'Escape') { if ($('panel').classList.contains('open')) setInfo(false); else if (cine) leaveTour(); }
  else if (k === 'f') toggleFull(); else if (k === 'm') setSound(!sndOn); else if (k === 'i' && started) setInfo(!$('panel').classList.contains('open')); else if (k === 'c') setClock(!clockOn); else if (k === 'v' && VOICE[lang]) setVoice(!voiceOn);
  if (cine) cineBar();
});

/* ---------- about panel and text editing ---------- */
/* the info panel: opened from the tour it holds the film, and closing it lets the film go on */
function setInfo(open){ const p = $('panel'); if (open === p.classList.contains('open')) return; p.classList.toggle('open', open); refreshJson();
  if (open) { p.scrollTop = 0; if (cine && playing) { heldByInfo = true; setPlaying(false); } } else if (heldByInfo) { heldByInfo = false; if (cine) setPlaying(true); } }
$('btnInfo').onclick = () => setInfo(!$('panel').classList.contains('open'));
$('cInfo').onclick = () => { cineBar(); setInfo(!$('panel').classList.contains('open')); };
$('btnClose').onclick = () => setInfo(false);
function setClock(on){ clockOn = on;   // the clock carries the date; without it the date joins the line above the captions
  $('optClock').checked = on; try { localStorage.setItem('tby-clock', on ? '1' : '0'); } catch (e) {} }
$('optClock').checked = clockOn; $('optClock').onchange = ev => setClock(ev.target.checked);
function payload(){ return JSON.stringify({lang, chapters:TEXTS.chapters, hook:TEXTS.hook, coda:TEXTS.coda, groups:TEXTS.groups, conf:TEXTS.conf, events:EV.map(({id,group,conf,title,date,span,body,note}) => ({id,group,conf,title,date,span:span||'',body,note}))}, null, 2); }
const xF = {span:$('xSpan'), hook:$('xHook'), coda:$('xCoda')};   // the three lines that have no place in the log block
function fillX(){ xF.span.value = (EV[Math.max(curE,0)].span || ''); xF.hook.value = TEXTS.hook || ''; xF.coda.value = TEXTS.coda || ''; }
function keep(){ try { localStorage.setItem(savedKey(), JSON.stringify(saved)); } catch (e) {} refreshJson(); }
xF.span.addEventListener('input', () => { const ev = EV[curE]; ev.span = xF.span.value.trim(); saved[ev.id] = Object.assign(saved[ev.id]||{}, {span:ev.span}); keep(); });
for (const k of ['hook','coda']) xF[k].addEventListener('input', () => { TEXTS[k] = xF[k].value.trim(); saved._top = Object.assign(saved._top||{}, {[k]:TEXTS[k]}); keep(); });
function refreshJson(){ $('jsonOut').value = payload(); }
function setEditing(v){ editing = v; document.body.classList.toggle('editing', v); $('btnEdit').setAttribute('aria-pressed', v); $('editBox').hidden = !v;
  for (const k in fields) { if (v) fields[k].setAttribute('contenteditable','plaintext-only'); else fields[k].removeAttribute('contenteditable'); }
  if (v) { setPlaying(false); refreshJson(); fillX(); $('panel').classList.add('open'); } }
$('btnEdit').onclick = () => setEditing(!editing);
{ const f = () => { $('btnEdit').style.display = location.hash === '#edit' ? '' : 'none'; }; f(); window.addEventListener('hashchange', f); }   // for the author: open the page with #edit at the end of the address
for (const k in fields) fields[k].addEventListener('input', () => { const ev = EV[curE]; ev[k] = fields[k].textContent.trim(); saved[ev.id] = Object.assign(saved[ev.id]||{}, {[k]:ev[k]}); sched = null;
  try { localStorage.setItem(savedKey(), JSON.stringify(saved)); } catch (e) {} refreshJson(); });
$('btnCopy').onclick = () => { refreshJson(); const b = $('btnCopy'); const done = ok => { b.textContent = ok ? say('Copied', 'Kopiert') : say('Select the text below', 'Text unten markieren'); setTimeout(() => b.textContent = say('Copy all texts', DE.ui['edit.copy']), 1800); };
  try { navigator.clipboard.writeText(payload()).then(() => done(true), () => { $('jsonOut').select(); done(false); }); } catch (e) { $('jsonOut').select(); done(false); } };
$('btnReset').onclick = () => { try { localStorage.removeItem(savedKey()); } catch (e) {} fillTexts(); fillX(); showEvent(curE, true); refreshJson(); };

/* ---------- resize ---------- */
function resize(){
  W = window.innerWidth; H = window.innerHeight; portrait = W/H < 0.8;
  renderer.setPixelRatio(DPR); renderer.setSize(W, H, false); composer.setPixelRatio(DPR); composer.setSize(W, H);
  camera.aspect = W/H;
  const hf = 40*DEG; camera.fov = portrait ? clamp(2*Math.atan(Math.tan(hf/2)/camera.aspect)/DEG, 50, 80) : 50;
  // keep the subject clear of the texts: in the tour they sit at the bottom, when exploring at the top left
  if (portrait) camera.setViewOffset(W, H, 0, cine ? H*0.13 : -H*0.10, W, H);
  else camera.setViewOffset(W, H, cine ? -W*0.06 : -W*(W > 1500 ? 0.10 : 0.15), cine ? H*0.11 : -H*0.02, W, H);
  camera.updateProjectionMatrix();
  U.pix.value = (H*DPR/2)/Math.tan(camera.fov*DEG/2); U.dpr.value = DPR;
}
window.addEventListener('resize', () => { resize(); fitTitle(); }); resize();

/* ---------- the score: a piece in seven parts, one file each: the cold open, the five chapters, the coda ----------
   Its times are film times: the cold open lies before 0 (its music begins half a second into it), the coda after TOTAL.
   Each file begins with the first bar of its part and rings on for 4 seconds after its last, under the beginning of the next one.
   They play through Web Audio, decoded in full (about 23 MB of memory a minute), so the film can start them at any moment; only the one that sounds and the next are kept.
   While a score plays, the film's clock follows it. While one loads, the film waits, for up to 20 seconds. With sound off, or for events without a score, the clock runs by itself. */
const SCORES = [ {file:'0-signal', t0:.5-PRE, t1:0}, {file:'1-out-of-dust', from:0, to:4}, {file:'2-the-violent-age', from:4, to:8}, {file:'3-three-worlds', from:8, to:10},
  {file:'4-the-living-planet', from:10, to:16}, {file:'5-what-comes-after', from:16, to:21}, {file:'6-dust', t0:TOTAL, t1:TOTAL+POST} ].map(x => ({t0:CUM[x.from], t1:CUM[x.to], ...x}));
let AC = null, BUS = null, sndOn = false, musWait = 0;   // BUS carries the music, so that it can step back while the narrator speaks
function audioOn(){ if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); BUS = AC.createGain(); BUS.connect(AC.destination); } AC.resume(); }
const musBufs = new Map(), musLive = new Map();   // score -> {buf, failed}; score -> {src, g, at}, at the context time of its beginning
const musBytes = sc => sc.bytes || (sc.bytes = fetch('music/'+sc.file+'.mp3').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }));
function musLoad(sc){
  let e = musBufs.get(sc);
  if (!e) { e = {buf:null, failed:false}; musBufs.set(sc, e);
    musBytes(sc).then(b => new Promise((ok, no) => { const r = AC.decodeAudioData(b, ok, no); if (r && r.catch) r.catch(() => {}); })).then(b => e.buf = b, () => e.failed = true).then(() => sc.bytes = null); }
  return e;
}
function musStart(sc, when, offset){
  const e = musBufs.get(sc), g = AC.createGain(), src = AC.createBufferSource();
  src.buffer = e.buf; src.connect(g); g.connect(BUS);
  if (offset > .02) { g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(1, when+.08); }
  src.start(when, offset); const p = {src, g, at:when-offset};
  src.onended = () => { if (musLive.get(sc) === p) musLive.delete(sc); };
  musLive.set(sc, p); return p;
}
function musStop(fade = .25){ for (const p of musLive.values()) { const t = AC.currentTime; p.g.gain.cancelScheduledValues(t); p.g.gain.setValueAtTime(p.g.gain.value, t); p.g.gain.linearRampToValueAtTime(0, t+fade); try { p.src.stop(t+fade+.05); } catch (e) {} } musLive.clear(); musWait = 0; }
/* how far the film may move on in this frame; T is the film time, which the cold open and the coda count on from before 0 and after TOTAL */
function musClock(dt, T = playT){
  if (!sndOn || !AC || AC.state !== 'running') return dt;
  const i = SCORES.findIndex(x => T >= x.t0 && T < x.t1), sc = SCORES[i], nx = SCORES.find(x => x.t0 > T);
  const near = nx && nx.t0-T < 45 ? nx : null;
  for (const k of [...musBufs.keys()]) if (k !== sc && k !== near && !musLive.has(k)) musBufs.delete(k);
  if (near) musLoad(near);
  if (!sc) return dt;
  const e = musLoad(sc); if (e.failed) return dt;
  if (!e.buf) { musWait += dt; return musWait < 20 ? 0 : dt; }
  musWait = 0;
  if (T-sc.t0 >= e.buf.duration) return dt;
  const p = musLive.get(sc) || musStart(sc, AC.currentTime+.02, T-sc.t0);
  if (near && near.t0 === sc.t1 && near.t0-T < 1.5 && !musLive.has(near) && musBufs.get(near).buf) musStart(near, p.at+near.t0-sc.t0, 0);
  const heard = sc.t0+AC.currentTime-clamp(AC.outputLatency || 0,0,.4)-p.at, err = heard-(T+dt);
  return Math.abs(err) > 1.5 ? Math.max(0, heard-T) : dt*(1+clamp(err*.5,-.25,.25));
}
function setSound(on){
  if (!SCORE_OK) { sndOn = false; return; }
  try { if (on) audioOn(); else if (AC) musStop(); sndOn = on; } catch (e) { sndOn = false; }
  $('cSnd').setAttribute('aria-pressed', sndOn ? 'true' : 'false');
}
$('cSnd').onclick = () => { cineBar(); setSound(!sndOn); };
document.addEventListener('visibilitychange', () => { if (AC) { if (document.hidden) AC.suspend(); else if (sndOn || voiceOn) AC.resume(); } });
/* ---------- the narrator ----------
   voice.js lists, for each language that has one, every sentence as [film time, seconds, dB the music steps back, file]. It is written by _dev/tby-blender/narration.
   The sentences are loaded shortly before they are due and played through the same clock as the score. The voice is a switch of its own: it also speaks when the music is off. */
let voiceOn = true, vLive = null, duckNow = 0; try { voiceOn = localStorage.getItem('tby-voice') !== '0'; } catch (e) {}
const vBufs = new Map(), vLines = {}; for (const k in VOICE) vLines[k] = VOICE[k].map(([at,s,duck,file]) => ({at, s, duck, file}));
function vLoad(l){ const e = {buf:null}; vBufs.set(l, e); fetch(new URL('voice/'+l.file, import.meta.url)).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => { const r = AC.decodeAudioData(b, ok, no); if (r && r.catch) r.catch(() => {}); })).then(b => e.buf = b).catch(() => {}); }
function voiceStop(fade = .12){ if (vLive) { const t = AC.currentTime, g = vLive.g.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t+fade); try { vLive.src.stop(t+fade+.03); } catch (e) {} vLive = null; } duckTo(0); }
function duckTo(dB){ if (dB === duckNow || !BUS) return; duckNow = dB; const t = AC.currentTime, g = BUS.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.setTargetAtTime(Math.pow(10, -dB/20), t, dB ? .15 : .45); }
function voiceClock(T){
  if (!AC || AC.state !== 'running' || musWait) return;
  const L = voiceOn && vLines[lang] || []; let duck = 0, due = null;
  for (const l of vBufs.keys()) if (!L.includes(l) || l.at < T-20 || l.at > T+45) vBufs.delete(l);
  for (const l of L) { if (l.at > T-l.s && l.at < T+30 && !vBufs.has(l)) vLoad(l); const e = vBufs.get(l); if (!e || !e.buf) continue;
    if (T > l.at-.5 && T < l.at+l.s+.1) duck = l.duck; if (T > l.at-.1 && T < l.at+l.s-.15) due = l; }
  if (vLive && (!L.includes(vLive.l) || T < vLive.l.at-.6 || T > vLive.l.at+vLive.l.s+.4)) voiceStop();
  duckTo(duck);
  if (due && (!vLive || vLive.l !== due)) { voiceStop(); duckTo(duck); const off = T-due.at > .15 ? T-due.at : 0, when = AC.currentTime+Math.max(.01, due.at-T), src = AC.createBufferSource(), g = AC.createGain();
    src.buffer = vBufs.get(due).buf; src.connect(g); g.connect(AC.destination); if (off) { g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(1, when+.08); } src.start(when, off); vLive = {l:due, src, g, at:when-off}; }
}
function setVoice(on){ voiceOn = on; if (on) { try { audioOn(); } catch (e) {} } else if (AC) voiceStop(); $('cVoice').setAttribute('aria-pressed', on); $('optVoice').checked = on; try { localStorage.setItem('tby-voice', on ? '1' : '0'); } catch (e) {} }
function voiceLang(){ if (AC) voiceStop(); document.body.classList.toggle('novoice', !VOICE[lang]); }
$('cVoice').onclick = () => { cineBar(); setVoice(!voiceOn); }; $('optVoice').onchange = ev => setVoice(ev.target.checked);
$('cVoice').setAttribute('aria-pressed', voiceOn); $('optVoice').checked = voiceOn; voiceLang();
/* what is said when, with the opening and the closing line: for making the narrator's files */
function lines(){ return [{id:'hook', at:-PRE+7, text:TEXTS.hook}, ...EV.flatMap((ev,e) => { const sc = schedule(e); return sc.ss.map((x,i) => ({id:ev.id+'-'+(i+1), at:CUM[e]+sc.starts[i], text:x})); }), {id:'coda', at:TOTAL+4.5, text:TEXTS.coda}]; }

if (SCORE_OK) musBytes(SCORES[0]).catch(() => {});   // the first score comes in while the opening screen stands

/* ---------- main loop ---------- */
let last = performance.now(), looping = true, acc = 0, frames = 0, jobsDone = 0;
function step(dt){
  if (jobs.length) { const n = QO.bakeAll ? jobs.length : 1; for (let i=0;i<n && jobs.length;i++) { jobs.shift()(); jobsDone++; } $('prep').style.opacity = jobs.length ? 1 : 0; if (jobs.length) $('prep').firstElementChild.style.width = (jobsDone/jobsTotal*100)+'%'; }
  simT += dt; U.time.value = simT; grade.uniforms.uTime.value = simT;
  if (preOn && cine) {   // cold open
    if (playing) { preT += musClock(dt, preT-PRE); voiceClock(preT-PRE); } if (preT >= PRE) { preOn = false; playT = 0; curE = -1; } else {
      const Ts = CUM[15]+clamp(preT-.5, .2, 17.5), Ls = locate(Ts); applyState(Ts, simT); updateCamera(Ls.e, Ls.p, simT); applyState(Ts, simT);
      grade.uniforms.uFade.value = ss(1,2.6,preT)*(1-ss(16.2,18.2,preT)); composer.render(dt); updateLabels(); updateBar(); preText(); return; } }
  if (postOn && cine) {   // coda
    if (playing) { postT += musClock(dt, TOTAL+postT); voiceClock(TOTAL+postT); } if (postT >= POST) { postOn = false; showEnd(); } else {
      const Ts = CUM[0]+1.5+postT*.35, Ls = locate(Ts); applyState(Ts, simT); updateCamera(Ls.e, Ls.p, simT); applyState(Ts, simT);
      grade.uniforms.uFade.value = ss(.6,3.5,postT)*(1-ss(POST-3.2,POST-.6,postT)); grade.uniforms.uFlash.value = 0; composer.render(dt); updateLabels(); updateBar(); postText(); return; } }
  if (playing) { playT += musClock(dt); if (cine) voiceClock(playT); if (playT >= TOTAL) { playT = TOTAL; if (cine) { postOn = true; postT = 0; } else showEnd(); } }
  const T = Math.min(playT, TOTAL-0.002), L = locate(T);
  let jumped = false;
  if (L.e !== curE) { const first = curE < 0; curE = L.e; showEvent(curE, first); jumped = true; }
  applyState(T, simT); updateCamera(L.e, L.p, simT); applyState(T, simT);
  composer.render(dt);
  updateLabels(); updateBar();
  if (cine) cineText(L.e, L.t, jumped && L.t > T_CAP);
}
let coarser = false;
function loop(now){
  if (!looping) return;
  const raw = (now-last)/1000; last = now; const dt = Math.min(0.1, raw);
  if (coarser) { coarser = false; DPR = Math.max(1, DPR-0.25); resize(); }   // before drawing: a new size empties the canvas, and after drawing that would show as one black frame
  step(dt);
  if (!jobs.length) { acc += raw; frames++; if (frames >= 50) { const avg = acc/frames; if (avg > 0.030 && DPR > 1) coarser = true; acc = 0; frames = 0; } }
  requestAnimationFrame(loop);
}
const hot = window.claude && window.claude.hot;
function boot(d){ if (d && typeof d.t === 'number' && d.t > 0) { playT = clamp(d.t,0,TOTAL-1); started = true; document.body.classList.remove('pre'); $('intro').hidden = true; } requestAnimationFrame(t => { last = t; loop(t); }); }
if (hot && hot.snapshot) hot.snapshot(() => ({t: started ? playT : 0}));
if (hot && hot.ready) hot.ready(boot); else boot((hot && hot.data) || {});
document.addEventListener('visibilitychange', () => { last = performance.now(); });
$('nogl').style.display = 'none';
/* Every timed moment of the film, in seconds from the start: for scoring and sound. Call __tby.cues() in the console. */
function cues(){ const out = [], add = (t, kind, label, e) => out.push({t:+t.toFixed(2), kind, event:e+1, label});   // times are film time: 0 is the first frame of event 1, PRE seconds after the tour starts
  [[-PRE,'pre','cold open begins in black'],[-PRE+1,'pre','fade in on the night side of Earth, 1957 (full by 2.6 s)'],[-PRE+1.5,'pre','the launch site blinks, again at 2.5 and 3.5 s; the first blink is still inside the fade-in'],[-PRE+3.2,'pre','date line: '+EV[15].date],[-PRE+4.5,'hit','cold open: Sputnik lifts off; from here its light pulses once a second, at 5.5, 6.5 and so on'],
   [-PRE+7,'text',TEXTS.hook],[-PRE+14.5,'text-out',''],[-PRE+15.5,'pre','the clock starts to run back from 1957 to 4.6 billion years ago; it arrives at 20 s'],[-PRE+16.2,'fade-out','the cold open fades to black, black from 18.2 s']].forEach(([t,k,l]) => add(t,k,l,-1));
  EV.forEach((ev,e) => { const t0 = CUM[e], D = DUR[e], cs = chapStart(e); add(t0,'event',ev.title+' ('+ev.date+')',e);
    if (cs) { add(t0,'chapter','chapter '+(CHAP[e]+1)+' of '+CHN.length+': '+CHN[CHAP[e]]+'; fade in from black over 0.9 s',e); add(t0+.45,'title-in',CHN[CHAP[e]],e); add(t0+T_TITLE,'title-out','',e); }
    const sc = schedule(e); sc.ss.forEach((x,i) => { add(t0+sc.starts[i],'text',x,e); add(Math.min(t0+sc.starts[i]+sc.hold[i], t0+sc.end),'text-out','',e); });
    SHOTS[e].forEach((sh,i) => { if (i) add(timeOf(e,sh.p), sh.cut ? 'cut' : 'camera', sh.cue || (sh.k === 'wide' ? 'whole system' : 'close on '+sh.b), e); });
    if (e < N-1 && !RUN_ON.has(e+1)) add(t0+D-(chapStart(e+1) ? .7 : .22), chapStart(e+1) ? 'fade-out' : 'join', chapStart(e+1) ? 'through black: the chapter ends' : 'a short dip into the next event, no black, no title', e); });
  const at = (e,p,label,kind) => add(timeOf(e,p), kind||'moment', label, e), hit = (T,label) => add(T,'hit',label,locate(T).e);
  add(CUM[0]+2.6,'hit','supernova flash in the background; its blast crosses the cloud over the next 11 s',0);
  hit(T_SUN,'the young Sun lights up: white-out, shake, shockwave through the disk'); at(1,.30,'jets begin to rise from the poles');
  at(2,.30,'gas starts pouring onto Jupiter along two spiral streams; the planet swells until 0.64'); at(2,.47,'four moons begin to glow in the disk around Jupiter'); at(2,.66,'view from above: the dark gap along the orbit');
  at(3,.02,'a swarm of dust and rock gathers into Mercury, which grows until 0.5'); hit(T_MERC,'large impact on Mercury: flash, shake; its outer layers leave as a spreading ring of debris');
  hit(T_THEIA,'Theia strikes Earth: white-out, strongest shake. Theia flattens and sinks in; Earth dents, a wave runs round it, and the globe rings for about 15 s inside a glowing halo'); at(4,.0,'the camera rides behind Theia towards Earth until the cut at 0.31');
  [3.0,4.7,6.6].forEach((a,i) => add(T_THEIA+a,'small-hit','a clump of the debris falls back on Earth ('+(i+1)+' of 3): flash, small shake',4));
  at(4,.50,'pull back: glowing debris disk'); at(4,.66,'the Moon gathers from the debris, complete by 0.97; no text from about 0.77 to the end');
  hit(T_UR,'impact on Uranus: flash, shake. The planet dents and sloshes, a tongue of gas rises and falls back within 7 s, its bands stay stirred for about 18 s'); at(5,.24,'Uranus begins to tip, seen side on; over on its side by 0.70, settled by 0.9'); at(5,.78,'pull back: Uranus rolling along its orbit');
  at(6,.15,'orbits begin to shift, the giants start packed close; Neptune overtakes Uranus by about 0.4; scattering until 0.9'); at(7,.20,'first oceans visible'); hit(T_CR,'one large impact on land, seen from close by: flash, shake'); at(7,.58,'the crater cools; dark by 0.74'); at(7,.70,'water rises in the crater; a lake by 0.95');
  at(8,0,'three worlds in the same frame: Venus with oceans under the chapter title, then Earth, then Mars'); at(8,.52,'the sea on Mars shrinks; dry and red by 0.94'); at(9,0,'Venus, in the frame Mars was left in'); at(9,.50,'the oceans of Venus go; cloud deck closes by 0.93');
  at(10,0,'Earth in its home frame; life, oxygen and Snowball are one unbroken camera move'); at(10,.15,'green tinge appears in the shallows'); at(11,.20,'air and sea turn from orange and green to blue, done by 0.85');
  at(12,.08,'ice advances from the poles; planet white from 0.42'); at(12,.64,'thaw; ice back at the poles by 0.93');
  hit(T_SAT,'the moon of Saturn breaks up; fragments shear into a ring, complete by 0.62; the rest of the event is the finished ring');
  hit(T_CHIX,'Chicxulub impact: flash, shake, dust front spreads over the globe in about 9 s'); add(CUM[14]+19.4,'moment','the picture goes dark: black from 20.6 to 24.4 s into the event, back by 25.8 s. No text. Meant as five seconds of near silence',14); at(14,.80,'the dust thins; clear by 0.97');
  add(CUM[15]+1,'moment','the launch site blinks at 1, 2 and 3 s into the event',15); add(CUM[15]+4,'hit','Sputnik lifts off; in orbit about 7 s later; its light pulses on every whole second from here',15); at(15,.02,'city lights come on across the night side');
  hit(T_PHO,'Phobos breaks up; ring complete by 0.95');
  at(17,.15,'clouds thicken, oceans shrink; gone by 0.8'); at(18,.05,'Andromeda starts to grow; fills the sky by 0.9');
  at(19,.05,'the Sun starts to swell'); at(19,.40,'Venus glows in front of the red giant; its outer layers stream away'); hit(T_SWM,'Mercury is swallowed: a flash at the edge of the Sun'); hit(T_SWV,'Venus is swallowed: flash and shake'); at(19,.66,'scorched Earth in front of the red giant'); at(19,.75,'the Sun at full size');
  hit(T_SHED,'the Sun throws off its outer layers: it blooms white over about a second and a half; shake'); at(20,.32,'the white dwarf is revealed; the shell keeps expanding and each planet glows as it passes');
  add(TOTAL-1.6,'fade-out','the last image fades to black',N-1);
  for (const k in HITS) HITS[k].forEach(h => add(h.T,'small-hit','small impact on '+(k === 'core' ? "Jupiter's core" : k), locate(h.T).e));
  add(TOTAL,'coda','film time ends; the coda begins in black',N); add(TOTAL+.6,'coda','fade in on a cloud like the first one (full by 3.5 s)',N); add(TOTAL+4.5,'text',TEXTS.coda,N); add(TOTAL+11.5,'text-out','',N); add(TOTAL+POST-3.2,'fade-out','the cloud fades to black, black from '+(POST-.6)+' s',N);
  add(TOTAL+POST,'end','end card',N);
  return out.sort((x,y) => x.t-y.t); }
window.__tby = { pre(t){ preOn = true; preT = t; }, post(t){ playT = TOTAL; postOn = true; postT = t; }, cues, lines, hush: HUSH.map(([e,a,b]) => [CUM[e]+a, CUM[e]+b]), total: TOTAL, pre_s: PRE, coda_s: POST, chap: CHAP, chapters: CHN, stop(){ looping = false; }, seek(t){ goTo(t); }, sound:setSound, music: () => ({on:sndOn, ctx:AC && AC.state, live:[...musLive].map(([sc,p]) => ({file:sc.file, t:+(sc.t0+AC.currentTime-p.at).toFixed(3)})), held:[...musBufs].map(([sc,e]) => [sc.file, e.failed ? 'failed' : e.buf ? +e.buf.duration.toFixed(2) : 'loading'])}), step, begin, startTour, leaveTour, state: () => ({playT, curE, DPR, cine, playing, jobs:jobs.length}), cum: CUM, dur: DUR, events: EV, sentences, SAY, voice: () => ({on:voiceOn, line:vLive && vLive.l.file, t:vLive && +(AC.currentTime-vLive.at).toFixed(2), duck:duckNow, held:vBufs.size}) };
