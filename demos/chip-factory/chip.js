/* The Chip Factory: scroll-through 3D explainer. Andreas Braun, 2026. */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { DOTS, COAST, BORDERS } from './europe.js';
import { setupCopy } from './copy-edit.js';
const COPY=await setupCopy({url:new URL('copy.json',import.meta.url),demo:'chip-factory'});
const txt=COPY.t;
const escHtml=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

/* ---------------- helpers ---------------- */
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const softEase=t=>lerp(t,t*t*(3-2*t),0.75);
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const DEG=Math.PI/180;
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile=matchMedia('(max-width: 760px)').matches;
const QS=new URLSearchParams(location.search);

/* ---------------- renderer ---------------- */
const canvas=document.getElementById('gl');
let renderer;
try{ renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'}); }
catch(e){ document.getElementById('veil').textContent='This demo needs WebGL.'; throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio,isMobile?1.5:2));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.NeutralToneMapping;
renderer.toneMappingExposure=1.0;

const scene=new THREE.Scene();
const DAY_BG=new THREE.Color('#e7e4de'), NIGHT_BG=new THREE.Color('#040913');
scene.background=DAY_BG.clone();
scene.fog=new THREE.Fog(DAY_BG.clone(),200,2000);
const camera=new THREE.PerspectiveCamera(35,innerWidth/innerHeight,0.1,5000);

/* ---------------- palette: every material knows its model + blueprint colour ---------------- */
const pal=[];
function pmat(day,night,o={}){
  const m=new THREE.MeshStandardMaterial({color:day,roughness:o.rough??0.86,metalness:o.metal??0,
    polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1,...(o.extra||{})});
  pal.push({m,day:new THREE.Color(day),night:new THREE.Color(night)});
  return m;
}
const glow=(c)=>({emissive:new THREE.Color(c),emissiveIntensity:0});
const fade=(o={})=>({...o,transparent:true});
const M={
  white:pmat('#f4f2ed','#0b1424'),
  light:pmat('#e3e0d9','#0a1221'),
  grey:pmat('#c8c4bc','#0d182b'),
  dark:pmat('#8e8a83','#13213a'),
  pad:pmat('#ebe8e2','#060d19'),
  metal:pmat('#bdbab4','#101b30',{rough:.4,metal:.35}),
  glass:pmat('#dfe6ea','#0a1626',{rough:.2,metal:.1}),
  ffu:pmat('#f6f6f2','#0c1a30',{extra:glow('#7fdcff')}),
  pipeC:pmat('#2f7fc1','#0c2a48',{extra:glow('#2f9be6')}),
  pipeW:pmat('#d9643a','#3a1a10',{extra:glow('#ff7a3d')}),
  laser:pmat('#d9643a','#3a1a10',{extra:glow('#ff7a3d')}),
  led:pmat('#58c48c','#0d3a2a',{extra:glow('#59e0ff')}),
  tree:pmat('#d4d0c6','#0a1424'),
  water:pmat('#cfd8dc','#06101e'),
};
const groundMat=pmat('#dedad3','#050b16');groundMat.polygonOffset=false;

const edgeMats=[];
function emat(k=1){const m=new THREE.LineBasicMaterial({color:'#7d796f',transparent:true,opacity:.2,depthWrite:false});m.userData.k=k;edgeMats.push(m);return m;}
const E=emat(1);
const EDGE_DAY=new THREE.Color('#77736a'), EDGE_NIGHT=new THREE.Color('#46c8ff');

/* ---------------- geometry bucket: merges static parts + their edges ---------------- */
class Bucket{
  constructor(){this.parts=new Map();this.edges=[];}
  add(geo,mat,x=0,y=0,z=0,o={}){
    const g=geo.clone();
    if(o.sx||o.sy||o.sz) g.scale(o.sx||1,o.sy||1,o.sz||1);
    if(o.rx||o.ry||o.rz) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(o.rx||0,o.ry||0,o.rz||0,'YXZ')));
    if(o.q) g.applyQuaternion(o.q);
    g.translate(x,y,z);
    if(o.edges!==false) this.edges.push(new THREE.EdgesGeometry(g,o.thr||30));
    const ng=g.index?g.toNonIndexed():g;
    for(const k of Object.keys(ng.attributes)) if(!['position','normal','uv'].includes(k)) ng.deleteAttribute(k);
    if(!ng.attributes.uv) ng.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(ng.attributes.position.count*2),2));
    if(!this.parts.has(mat)) this.parts.set(mat,[]);
    this.parts.get(mat).push(ng);
  }
  build(parent,edgeMat=E,cast=true,recv=true){
    const out=[];
    for(const [mat,list] of this.parts){const m=new THREE.Mesh(mergeGeometries(list,false),mat);m.castShadow=cast;m.receiveShadow=recv;parent.add(m);out.push(m);}
    if(this.edges.length){const l=new THREE.LineSegments(mergeGeometries(this.edges,false),edgeMat);parent.add(l);out.push(l);}
    return out;
  }
}
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
const cyl=(rt,rb,h,s=16)=>new THREE.CylinderGeometry(rt,rb,h,s);
const tube=(a,c,b,r,seg=20)=>new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a,c,b),seg,r,6,false);
/* a box given by its min and max corners */
const bx=(B,mat,x0,y0,z0,x1,y1,z1,o)=>B.add(box(x1-x0,y1-y0,z1-z0),mat,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,o);

/* ---------------- textures ---------------- */
function canvasTex(w,h,draw,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
const dotTex=canvasTex(64,64,(g,w)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(255,255,255,.9)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,w);});
const starTex=canvasTex(128,128,(g,w)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.12,'rgba(255,255,255,.95)');r.addColorStop(.35,'rgba(255,255,255,.25)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,w);
  g.globalCompositeOperation='lighter';g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;g.beginPath();g.moveTo(4,64);g.lineTo(124,64);g.moveTo(64,4);g.lineTo(64,124);g.stroke();});
function toolFace(g,w,h,em){
  g.fillStyle=em?'#000':'#f6f5f1';g.fillRect(0,0,w,h);
  if(!em){g.fillStyle='#e4e1da';g.fillRect(8,8,w-16,h*0.38);g.fillStyle='#cfcbc3';g.fillRect(8,h*0.5,w-16,4);}
  g.fillStyle=em?'#9ff0ff':'#5fbf8a';g.fillRect(14,14,10,5);g.fillRect(30,14,10,5);
  g.fillStyle=em?'#bff3ff':'#8aa3b5';g.fillRect(w*0.55,16,w*0.35,h*0.22);
  if(!em){g.strokeStyle='#cfcbc3';g.lineWidth=3;g.strokeRect(2,2,w-4,h-4);}
}
const toolMap=canvasTex(128,128,(g,w,h)=>toolFace(g,w,h,false));
const toolEm=canvasTex(128,128,(g,w,h)=>toolFace(g,w,h,true));
const toolFront=pmat('#ffffff','#0c1628',{extra:{map:toolMap,emissiveMap:toolEm,...glow('#59e0ff')}});
const toolSide=pmat('#f5f3ee','#0b1424');

/* ---------------- lights ---------------- */
const hemi=new THREE.HemisphereLight('#ffffff','#d5d0c6',1.3);scene.add(hemi);
const sun=new THREE.DirectionalLight('#fff6ea',2.4);sun.castShadow=true;
sun.shadow.mapSize.set(isMobile?1024:2048,isMobile?1024:2048);sun.shadow.bias=-0.0004;
scene.add(sun);scene.add(sun.target);
const SUN_DIR=V(0.5,0.95,0.6).normalize();

/* moving points */
function pointsLayer(n,size,color,parent,add=false){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));
  const m=new THREE.PointsMaterial({size,map:dotTex,color,transparent:true,depthWrite:false,opacity:1});if(add)m.blending=THREE.AdditiveBlending;const p=new THREE.Points(g,m);p.frustumCulled=false;parent.add(p);return p;}
/* a polyline path you can walk along */
function mkPath(pts){const c=[0];for(let i=1;i<pts.length;i++)c.push(c[i-1]+pts[i].distanceTo(pts[i-1]));return {pts,c,len:c[c.length-1]};}
function along(path,u,out){const d=clamp(u,0,1)*path.len;let i=1;while(i<path.c.length-1&&d>path.c[i])i++;const t=(d-path.c[i-1])/Math.max(1e-12,path.c[i]-path.c[i-1]);return out.copy(path.pts[i-1]).lerp(path.pts[i],t);}
/* a glowing fat line */
const fatMats=[];
function fatLine(pts,color,width,parent){const g=new LineGeometry();g.setPositions(pts.flatMap(p=>[p.x,p.y,p.z]));
  const m=new LineMaterial({color,linewidth:width,transparent:true,opacity:0,depthWrite:false});fatMats.push(m);const l=new Line2(g,m);l.computeLineDistances();l.frustumCulled=false;parent.add(l);return l;}

/* ---------------- worlds: each at its own scale ---------------- */
// fab and package in metres, nano in nanometres, map in kilometres
const WORLDS={fab:new THREE.Group(),nano:new THREE.Group(),pkg:new THREE.Group(),map:new THREE.Group()};
const WSCALE={fab:1,nano:1e-9,pkg:1,map:1000};
for(const k in WORLDS){scene.add(WORLDS[k]);WORLDS[k].visible=k==='fab';}

/* ================= FAB: the campus, the building and the cleanroom (metres) ================= */
const fab=WORLDS.fab;
const FB=new Bucket();
const ground=new THREE.Mesh(new THREE.PlaneGeometry(6000,6000),groundMat);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;fab.add(ground);
const FLOOR=8.6, CEIL=20, ROOF=28;          // cleanroom floor, filter ceiling, roof
const BX0=-80,BX1=80,BZ0=-50,BZ1=50;
// building base plate, subfab slab, cleanroom floor
bx(FB,M.pad,BX0-3,0,BZ0-3,BX1+3,0.15,BZ1+3);
// campus: offices, central utility building, cooling towers, gas yard, substation, roads, trees
bx(FB,M.white,BX1+4,0,8,BX1+34,16,46);
for(let k=0;k<4;k++)bx(FB,M.glass,BX1+4.05,2+k*3.6,10,BX1+33.95,3.6+k*3.6,45.9,{edges:false});
bx(FB,M.white,-136,0,-34,-96,18,18);
for(let i=0;i<6;i++){bx(FB,M.light,-132+i*6,18,-28,-128+i*6,20.5,12);}
for(let i=0;i<5;i++){const x=-132+i*8.5;bx(FB,M.white,x,0,24,x+7.5,10,40);FB.add(cyl(3,3,1.2,24),M.grey,x+3.75,10.6,32);FB.add(cyl(2.4,2.4,0.3,24),M.dark,x+3.75,11.3,32,{edges:false});}
for(let i=0;i<4;i++)for(let j=0;j<2;j++){FB.add(cyl(2.6,2.6,15,24),M.white,104+i*7.5,7.5,-46+j*9);FB.add(new THREE.SphereGeometry(2.6,20,10,0,Math.PI*2,0,Math.PI/2),M.white,104+i*7.5,15,-46+j*9,{edges:false});}
bx(FB,M.light,98,0,-54,132,0.4,-22,{edges:true});
bx(FB,M.light,-60,0,-128,-12,0.3,-86);
for(let i=0;i<4;i++){bx(FB,M.grey,-56+i*11,0.3,-120,-49+i*11,5,-112);FB.add(cyl(.5,.5,3,10),M.white,-52.5+i*11,6.5,-116);}
for(let i=0;i<10;i++)FB.add(cyl(.25,.25,12,8),M.grey,-58+i*5,6,-98,{edges:false});
for(const [x0,z0,x1,z1] of [[-200,58,220,66],[-200,-74,220,-66],[140,-74,148,180],[-158,-74,-150,180],[-90,-74,-82,-140]])bx(FB,M.light,x0,0,z0,x1,0.06,z1,{edges:false});
bx(FB,M.light,-40,0,70,40,0.05,130,{edges:true});
for(let r=0;r<4;r++)for(let k=0;k<26;k++)bx(FB,M.grey,-37+k*2.9,0.05,76+r*14,-36.85+k*2.9,0.08,81+r*14,{edges:false});
seed=11;
for(let i=0;i<90;i++){let x,z;do{x=-240+rnd()*480;z=-200+rnd()*420;}while((x>-150&&x<145&&z>-130&&z<60)||(x>-45&&x<45&&z>60&&z<145)||Math.abs(z-62)<8||Math.abs(z+70)<8||Math.abs(x-144)<8||Math.abs(x+154)<8);
  const r=2.2+rnd()*1.6;FB.add(new THREE.IcosahedronGeometry(r,1),M.tree,x,r+2.2,z,{edges:false});FB.add(cyl(.3,.3,2.4,6),M.grey,x,1.2,z,{edges:false});}

// subfab: pumps, chemical lines, the laser amplifier sits here too
for(let i=0;i<11;i++)for(let j=0;j<4;j++){const x=-70+i*13,z=-36+j*22;bx(FB,M.light,x,0.15,z,x+3.2,1.9,z+2);bx(FB,M.grey,x+4,0.15,z,x+5.6,1.4,z+1.4);}
for(let k=0;k<6;k++){FB.add(cyl(.18,.18,150,10),k%2?M.pipeC:M.pipeW,0,6.4,-40+k*15,{rz:Math.PI/2,edges:false});FB.add(cyl(.14,.14,150,10),M.metal,0,6.9,-40+k*15+0.6,{rz:Math.PI/2,edges:false});}
for(let i=0;i<9;i++)FB.add(box(.15,.15,96),M.grey,-72+i*18,7.6,0,{edges:false});
// waffle slab under the cleanroom, with its holes drawn on top
const slabMat=pmat('#e3e0d9','#0a1221',{extra:{transparent:true}});
{const b=new Bucket();bx(b,slabMat,BX0,7.95,BZ0,BX1,FLOOR,BZ1);b.build(fab,E,false,true);}
const holeMat=emat(.35);
{const pts=[];for(let x=BX0+1;x<BX1;x+=1.2)pts.push(V(x,FLOOR+0.01,BZ0),V(x,FLOOR+0.01,BZ1));for(let z=BZ0+1;z<BZ1;z+=1.2)pts.push(V(BX0,FLOOR+0.01,z),V(BX1,FLOOR+0.01,z));
 fab.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),holeMat));}
// back and side walls stay; front wall, roof and the ceiling come off
bx(FB,M.white,BX0,0.15,BZ0-0.6,BX1,ROOF,BZ0);
bx(FB,M.white,BX1,0.15,BZ0,BX1+0.6,ROOF,BZ1);
bx(FB,M.white,BX0-0.6,0.15,BZ0,BX0,ROOF,BZ1);
// return-air shafts along the back wall
for(let i=0;i<8;i++)bx(FB,M.light,-74+i*20,FLOOR,BZ0,-70+i*20,CEIL,BZ0+2.2);

/* cleanroom tools: rows of white boxes with a lit front panel */
const TOOLS=[];
seed=3;
const rowZ=[[31,-1],[15.5,1],[10,-1],[-5,1],[-10.5,-1],[-25.5,1],[-31,-1],[-45,1]];
for(const [z,face] of rowZ)for(let x=-2;x<=72;x+=6.2){
  if(z>25&&x<0)continue;
  const w=3.6+rnd()*1.6,h=2.4+rnd()*1.4,d=2.6+rnd()*1;TOOLS.push({x,z,face,w,h,d});}
for(const [z,face] of [[-25.5,1],[-31,-1],[-45,1],[-10.5,-1],[-5,1]])for(let x=-74;x<=-36;x+=6.2){const w=3.6+rnd()*1.6,h=2.4+rnd()*1.4,d=2.6+rnd()*1;TOOLS.push({x,z,face,w,h,d});}
{const geo=box(1,1,1),m4=new THREE.Matrix4(),eg=[],base=new THREE.EdgesGeometry(geo);
 for(const face of [1,-1]){const list=TOOLS.filter(t=>t.face===face);
  const mats=face>0?[toolSide,toolSide,toolSide,toolSide,toolFront,toolSide]:[toolSide,toolSide,toolSide,toolSide,toolSide,toolFront];
  const im=new THREE.InstancedMesh(geo,mats,list.length);im.castShadow=im.receiveShadow=true;
  list.forEach((t,i)=>{m4.compose(V(t.x,FLOOR+t.h/2,t.z),new THREE.Quaternion(),V(t.w,t.h,t.d));im.setMatrixAt(i,m4);eg.push(base.clone().applyMatrix4(m4));});
  fab.add(im);}
 fab.add(new THREE.LineSegments(mergeGeometries(eg,false),E));}
// load-port boxes in front of each tool on the north row (under the rail)
for(const t of TOOLS.filter(t=>t.z===31))bx(FB,M.grey,t.x-0.5,FLOOR,29.1,t.x+0.5,FLOOR+1.0,29.9);

/* overhead rail loop and its carriers */
const RAIL_Y=18.2, LOOP=[];
{const cr=4,xs=[-32,62],zs=[-36,29];
 // north edge west->east, east edge north->south, south edge east->west, west edge south->north
 LOOP.push(V(xs[0]+cr,RAIL_Y,zs[1]));LOOP.push(V(xs[1]-cr,RAIL_Y,zs[1]));
 for(let k=1;k<=5;k++){const a=(90-k*15)*DEG;LOOP.push(V(xs[1]-cr+cr*Math.cos(a),RAIL_Y,zs[1]-cr+cr*Math.sin(a)));}
 LOOP.push(V(xs[1],RAIL_Y,zs[1]-cr));LOOP.push(V(xs[1],RAIL_Y,zs[0]+cr));
 for(let k=1;k<=5;k++){const a=(-k*15)*DEG;LOOP.push(V(xs[1]-cr+cr*Math.cos(a),RAIL_Y,zs[0]+cr+cr*Math.sin(a)));}
 LOOP.push(V(xs[1]-cr,RAIL_Y,zs[0]));LOOP.push(V(xs[0]+cr,RAIL_Y,zs[0]));
 for(let k=1;k<=5;k++){const a=(-90-k*15)*DEG;LOOP.push(V(xs[0]+cr+cr*Math.cos(a),RAIL_Y,zs[0]+cr+cr*Math.sin(a)));}
 LOOP.push(V(xs[0],RAIL_Y,zs[0]+cr));LOOP.push(V(xs[0],RAIL_Y,zs[1]-cr));
 for(let k=1;k<=5;k++){const a=(180-k*15)*DEG;LOOP.push(V(xs[0]+cr+cr*Math.cos(a),RAIL_Y,zs[1]-cr+cr*Math.sin(a)));}
 LOOP.push(V(xs[0]+cr,RAIL_Y,zs[1]));}
const loopPath=mkPath(LOOP);
function railSeg(B,a,b,mat=M.grey){const d=b.clone().sub(a),L=d.length();if(L<1e-4)return;B.add(box(L+0.05,0.16,0.26),mat,(a.x+b.x)/2,a.y+0.2,(a.z+b.z)/2,{ry:-Math.atan2(d.z,d.x),edges:false});}
for(let i=1;i<LOOP.length;i++)railSeg(FB,LOOP[i-1],LOOP[i]);
// a cross rail and hangers
railSeg(FB,V(-32,RAIL_Y,8),V(62,RAIL_Y,8));
for(let x=-30;x<=60;x+=8){for(const z of [29,-36,8])FB.add(box(.06,CEIL-RAIL_Y-0.3,.06),M.grey,x,(CEIL+RAIL_Y)/2+0.15,z,{edges:false});}

/* the lithography bay: the hero scanner plus two simpler siblings */
const SC=V(-22,FLOOR,21.5);
for(const z of [10.5,-0.5]){bx(FB,M.white,SC.x-5.7,FLOOR,z-1.5,SC.x-2.9,FLOOR+3.5,z+1.5);bx(FB,M.white,SC.x-3,FLOOR,z-1.9,SC.x+4.9,FLOOR+5,z+1.9);bx(FB,M.grey,SC.x+5,FLOOR,z-0.4,SC.x+5.6,FLOOR+1,z+0.4);}
// spur rail over the scanner load port
const SPUR_X=SC.x+5.3;
railSeg(FB,V(SPUR_X,RAIL_Y,29),V(SPUR_X,RAIL_Y,SC.z));
railSeg(FB,V(SPUR_X,RAIL_Y,8),V(SPUR_X,RAIL_Y,SC.z));

/* the wafer start station: a stocker on the north row */
const WS=V(-8,FLOOR,29);
bx(FB,M.white,WS.x-2.2,FLOOR,30,WS.x+2.2,FLOOR+3.2,32.5);
bx(FB,M.grey,WS.x-0.55,FLOOR,28.7,WS.x+0.55,FLOOR+1.0,29.9);
FB.build(fab);

/* roof, front wall and the filter ceiling: these come off */
function fadeGroup(parent,build,cast=false){const mat=pmat('#f4f2ed','#0b1424',{extra:{transparent:true}}),ed=emat(1),g=new THREE.Group();parent.add(g);const b=new Bucket();build(b,mat);b.build(g,ed,cast,true);return {g,mat,ed,mats:[mat]};}
const roof=fadeGroup(fab,(b,m)=>{bx(b,m,BX0-0.6,ROOF,BZ0-0.6,BX1+0.6,ROOF+1.2,BZ1+0.6);
  for(let i=0;i<6;i++)bx(b,m,-66+i*24,ROOF+1.2,-30,-54+i*24,ROOF+5,-18);
  for(let i=0;i<8;i++){b.add(cyl(.9,.9,9,14),m,-70+i*20,ROOF+5.7,22);}
  for(let i=0;i<5;i++)bx(b,m,-60+i*28,ROOF+1.2,2,-50+i*28,ROOF+3,12);});
const front=fadeGroup(fab,(b,m)=>{bx(b,m,BX0,0.15,BZ1,BX1,ROOF,BZ1+0.6);
  for(let i=0;i<14;i++)bx(b,m,BX0+5+i*11.2,3,BZ1+0.6,BX0+7+i*11.2,ROOF-1,BZ1+0.9);});
const CZ=-2;   // the filter ceiling covers the back half only, so the cut shows the room under it
const ceil=fadeGroup(fab,(b,m)=>{bx(b,m,BX0,CEIL,BZ0,BX1,CEIL+0.4,CZ);bx(b,m,BX0,ROOF-0.6,BZ0,BX1,ROOF,CZ);
  for(let i=0;i<8;i++)bx(b,m,-75+i*20,CEIL+0.4,-40,-73+i*20,ROOF-0.6,CZ);});
// filter units: a grid of lit panels under the ceiling
const ffuMat=pmat('#ffffff','#0c1a30',{extra:{transparent:true,...glow('#7fdcff')}});
const ffuEdge=emat(.5);
{const b=new Bucket();for(let x=BX0+2;x<BX1-1;x+=4)for(let z=BZ0+3;z<CZ-1;z+=4)bx(b,ffuMat,x,CEIL-0.12,z,x+3.4,CEIL,z+3.4,{edges:false});b.build(ceil.g,ffuEdge,false,false);}
ceil.mats.push(ffuMat);

/* air: falling from the filters through the floor */
const AIR_N=isMobile?500:900;
const air=pointsLayer(AIR_N,1.5,'#2f7fc1',fab);
const airSeed=[];seed=19;for(let i=0;i<AIR_N;i++)airSeed.push([BX0+4+rnd()*(BX1-BX0-8),BZ0+4+rnd()*(CZ-BZ0-6),rnd()]);

/* night grid */
const gridMat=new THREE.LineBasicMaterial({color:'#46c8ff',transparent:true,opacity:0,depthWrite:false});
{const pts=[];for(let i=-60;i<=60;i++){pts.push(V(i*8,0.2,-480),V(i*8,0.2,480),V(-480,0.2,i*8),V(480,0.2,i*8));}
 fab.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),gridMat));}

/* ================= THE SCANNER (local frame: origin on the cleanroom floor, x along the machine) ================= */
const scn=new THREE.Group();scn.position.copy(SC);fab.add(scn);
const L=(x,y,z=0)=>V(x,y,z);
// the light path, in local coordinates
const P0=L(-4.0,1.6);                                   // plasma
const IF0=L(-2.8,2.4);                                  // intermediate focus
const FAX=IF0.clone().sub(P0).normalize();               // collector axis
const PERP=V(-FAX.y,FAX.x,0);
const CA=P0.clone().addScaledVector(FAX,-0.62);          // collector apex (laser comes through here)
const C1=CA.clone().addScaledVector(FAX,0.07).addScaledVector(PERP,0.27);
const FFM=L(-1.3,3.2),PFM=L(-2.3,3.9),GM=L(-0.2,4.15),RET=L(0.9,4.45);
const POBM=[L(1.45,3.3),L(0.35,3.65),L(1.2,2.75),L(0.4,2.3),L(1.4,1.95),L(0.55,1.6)];
const WAF=L(1.0,1.104);
const LPATH=[P0,C1,IF0,FFM,PFM,GM,RET,...POBM,WAF];
const REFL=[1,3,4,5,6,7,8,9,10,11,12];                   // path indices that are reflections
const lightPath=mkPath(LPATH);
const mirrorN=i=>{const a=LPATH[i-1].clone().sub(LPATH[i]).normalize(),b=LPATH[i+1].clone().sub(LPATH[i]).normalize();return a.add(b).normalize();};
const qUp=n=>new THREE.Quaternion().setFromUnitVectors(V(0,1,0),n);

/* modules, each its own group so the machine can come apart */
const MOD={};
const housingMat=pmat('#f1efea','#0b1424',{extra:{transparent:true}}),housingEdge=emat(1);
const mirMat=pmat('#d9dde4','#1d3557',{rough:.15,metal:.6,extra:{side:THREE.DoubleSide,...glow('#9b7dff')}});
const colMat=pmat('#d9dde4','#141e3a',{rough:.15,metal:.6,extra:{side:THREE.DoubleSide,...glow('#9b7dff')}});
function mod(name,build,housing){const g=new THREE.Group();scn.add(g);const b=new Bucket();build(b);b.build(g);
  if(housing){const h=new Bucket();housing(h);h.build(g,housingEdge,false,false);}MOD[name]={g};return g;}
// source: frame, vessel, collector, droplet generator and catcher
mod('src',b=>{
  for(const sx of [-5.6,-3.05])for(const sz of [-1.35,1.35])bx(b,M.grey,sx-0.06,0,sz-0.06,sx+0.06,3.4,sz+0.06);
  bx(b,M.grey,-5.66,0,-1.41,-2.99,0.18,1.41);bx(b,M.grey,-5.66,3.3,-1.41,-2.99,3.42,1.41);
  b.add(new THREE.SphereGeometry(0.62,40,12,0,Math.PI*2,0,0.56),colMat,P0.x,P0.y,0,{q:qUp(FAX.clone().negate()),edges:false});
  b.add(cyl(.05,.05,.32,12),M.metal,P0.x,2.42,0);b.add(cyl(.11,.11,.2,16),M.grey,P0.x,2.66,0);
  b.add(cyl(.09,.12,.22,16),M.grey,P0.x,0.86,0);
  {const n=CA.clone().addScaledVector(FAX,-0.3);b.add(cyl(.06,.06,.55,12),M.metal,n.x,n.y,0,{q:qUp(FAX),edges:false});}
},h=>{h.add(cyl(.45,.8,1.7,40),housingMat,-4.05,1.6,0,{rz:-Math.PI/2});});
// illuminator
mod('ill',b=>{
  for(const [p,i] of [[FFM,3],[PFM,4]]){b.add(new THREE.BoxGeometry(0.36,0.035,0.28,6,1,5),mirMat,p.x,p.y,p.z,{q:qUp(mirrorN(i))});bx(b,M.grey,p.x-0.05,p.y-0.36,-0.05,p.x+0.05,p.y-0.06,0.05,{edges:false});}
  b.add(cyl(.11,.11,.03,24),mirMat,GM.x,GM.y,0,{q:qUp(mirrorN(5))});
  b.add(new THREE.TorusGeometry(.07,.012,8,24),M.metal,IF0.x,IF0.y,0,{q:qUp(FAX)});
},h=>{bx(h,housingMat,-3.0,2.5,-1.0,0.1,4.35,1.0);});
// reticle stage and the mask
const retG=new THREE.Group();
mod('ret',b=>{bx(b,M.white,-0.4,4.52,-1.1,2.4,4.95,1.1);bx(b,M.grey,-0.4,4.95,-0.3,2.4,5.05,0.3);});
MOD.ret.g.add(retG);
{const b=new Bucket();bx(b,M.dark,RET.x-0.11,RET.y+0.004,-0.11,RET.x+0.11,4.52,0.11);
 b.add(box(.152,.006,.152),mirMat,RET.x,RET.y+0.003,0);b.build(retG);}
// projection optics: six mirrors in a tower
mod('pob',b=>{
  POBM.forEach((p,k)=>{const n=mirrorN(7+k);b.add(cyl(.17,.17,.05,32),mirMat,p.x,p.y,p.z,{q:qUp(n)});bx(b,M.grey,p.x-0.04,p.y-0.04,-0.6,p.x+0.04,p.y+0.04,-0.15,{edges:false});});
  b.add(new THREE.TorusGeometry(.86,.05,8,48),M.grey,0.9,4.25,0,{rx:Math.PI/2});b.add(new THREE.TorusGeometry(.86,.05,8,48),M.grey,0.9,1.28,0,{rx:Math.PI/2});
  for(let k=0;k<6;k++){const a=k*60*DEG;b.add(cyl(.035,.035,2.95,8),M.grey,0.9+0.86*Math.cos(a),2.77,0.86*Math.sin(a),{edges:false});}
},h=>{h.add(cyl(.9,.9,2.95,48,1),housingMat,0.9,2.77,0);});
// wafer stage: base, two chucks, the hero wafer with its exposure fields
const wafG=new THREE.Group();
mod('ws',b=>{bx(b,M.white,-0.7,0,-1.5,3.0,0.86,1.5);bx(b,M.grey,-0.7,0.86,-1.5,3.0,0.92,1.5,{edges:false});
  b.add(cyl(.19,.19,.06,40),M.metal,2.3,1.07,0);b.add(cyl(.15,.15,.003,48),pmat('#5d6b86','#0b1730',{rough:.25,metal:.5}),2.3,1.1015,0,{edges:false});
  bx(b,M.grey,2.1,1.12,-0.5,2.5,1.4,-0.42);});
MOD.ws.g.add(wafG);wafG.position.set(WAF.x,0,0);
const waferMat=pmat('#5d6b86','#0b1730',{rough:.22,metal:.55,extra:glow('#7fdcff')});
{const b=new Bucket();b.add(cyl(.19,.19,.06,40),M.metal,0,1.07,0);b.add(cyl(.15,.15,.003,64),waferMat,0,1.1015,0,{edges:false});b.build(wafG);}
const FIELDS=[];
for(let i=-6;i<=6;i++)for(let j=-5;j<=5;j++){const x=i*0.026,z=j*0.033;if(Math.hypot(Math.abs(x)+0.013,Math.abs(z)+0.0165)<0.147)FIELDS.push({x,z});}
FIELDS.sort((a,b)=>(a.z-b.z)||((Math.round(a.z/0.033)%2?-1:1)*(a.x-b.x)));
const fieldMesh=new THREE.InstancedMesh(box(0.0254,0.0006,0.0324),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false}),FIELDS.length);
{const o=new THREE.Object3D();FIELDS.forEach((f,k)=>{o.position.set(f.x,1.1035,f.z);o.updateMatrix();fieldMesh.setMatrixAt(k,o.matrix);fieldMesh.setColorAt(k,new THREE.Color(0,0,0));});}
fieldMesh.frustumCulled=false;wafG.add(fieldMesh);
// wafer handler with its load port and a pod, reticle handler
mod('wh',b=>{bx(b,M.white,2.95,0,-1.25,4.9,2.2,1.25);bx(b,M.grey,4.95,0,-0.45,5.6,1.0,0.45);});
mod('rh',b=>{bx(b,M.white,2.5,3.0,-1.0,3.8,4.9,1.0);});
// the shells: these lift off
const shellMain=fadeGroup(scn,(b,m)=>{bx(b,m,-3.0,0,-1.9,4.95,5.15,1.9);
  for(let k=0;k<6;k++)bx(b,m,-2.7+k*1.25,0.4,1.9,-2.0+k*1.25,4.6,1.96);
  bx(b,m,-0.8,5.15,-1.2,2.8,5.6,1.2);});
const shellSrc=fadeGroup(scn,(b,m)=>{bx(b,m,-5.75,0,-1.55,-2.95,3.6,1.55);
  for(let k=0;k<3;k++)bx(b,m,-5.5+k*0.9,0.4,1.55,-4.9+k*0.9,3.2,1.61);});
// the laser: an amplifier in the subfab and a beam duct up into the source
const LASER_B=CA.clone().addScaledVector(FAX,-0.9);
{const b=new Bucket();
 bx(b,M.white,-12.5,-FLOOR+0.15,-0.9,-2.5,-FLOOR+1.75,0.9);
 for(let k=0;k<5;k++)bx(b,M.light,-12+k*1.95,-FLOOR+1.75,-0.7,-10.6+k*1.95,-FLOOR+2.15,0.7);
 bx(b,M.grey,-6.2,-FLOOR+1.75,-0.2,-5.8,LASER_B.y+0.2,0.2);
 b.add(box(LASER_B.x+6.0,0.4,0.4),M.grey,(LASER_B.x-6.0)/2,LASER_B.y,0);
 b.build(scn);}
const LASER_PTS=[L(-12,-FLOOR+0.95),L(-6.0,-FLOOR+0.95),L(-6.0,LASER_B.y),LASER_B.clone(),P0.clone()];
const laserLine=fatLine(LASER_PTS,0xff7a3d,3,scn);
// light path as a fat glowing line, drawn progressively
const beam=fatLine(LPATH,0x9b7dff,4,scn);
const beamPrev=fatLine(LPATH,0x9b7dff,1.5,scn);

/* ================= PODS ON THE RAIL ================= */
const FOUP_Y=RAIL_Y-0.85, PORT_Y=FLOOR+1.17;
const podMat=pmat('#c3ccd4','#0f1d33',{rough:.5});
const heroPodMat=pmat('#cf5f27','#3a1a10',{rough:.5,extra:glow('#ffb35c')});
const carrierGeo=box(0.7,0.42,0.55),podGeo=box(0.42,0.34,0.36);
const N_CAR=isMobile?22:34;
const carriers=new THREE.InstancedMesh(carrierGeo,M.white,N_CAR),pods=new THREE.InstancedMesh(podGeo,podMat,N_CAR);
carriers.castShadow=pods.castShadow=true;carriers.frustumCulled=pods.frustumCulled=false;fab.add(carriers,pods);
const carSeed=[];seed=23;for(let i=0;i<N_CAR;i++)carSeed.push([i/N_CAR+rnd()*0.01,0.8+rnd()*0.4]);
// the hero pod
const heroG=new THREE.Group();fab.add(heroG);
const heroCar=new THREE.Group();fab.add(heroCar);
{const b=new Bucket();b.add(podGeo,heroPodMat,0,0,0);bx(b,M.dark,-0.18,0.17,-0.05,0.18,0.2,0.05);b.build(heroG);
 const c=new Bucket();c.add(carrierGeo,M.white,0,0,0);c.build(heroCar);}
const heroDoor=new THREE.Mesh(box(0.38,0.3,0.02),heroPodMat);heroG.add(heroDoor);
const cableMat=new THREE.LineBasicMaterial({color:'#5f5b54',transparent:true,opacity:.8});
const cable=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([V(-0.15,0,0),V(-0.15,1,0),V(0.15,0,0),V(0.15,1,0)]),cableMat);cable.frustumCulled=false;fab.add(cable);
// the route the hero pod takes: scanner, three tools, once round the loop, back to the scanner
const ROUTE=[];
{const up=(x,z)=>[V(x,FOUP_Y,z),V(x,PORT_Y,z),V(x,FOUP_Y,z)];
 const S=V(SPUR_X,PORT_Y,SC.z);
 ROUTE.push(S,V(SPUR_X,FOUP_Y,SC.z),V(SPUR_X,FOUP_Y,29));
 for(const x of [10.4,29,47.6])ROUTE.push(...up(x,29));
 for(let i=1;i<LOOP.length;i++)ROUTE.push(LOOP[i].clone().setY(FOUP_Y));
 ROUTE.push(V(SPUR_X,FOUP_Y,29),V(SPUR_X,FOUP_Y,SC.z),S.clone());}
// drop the stretch of the loop's north edge that runs before the first tool (it is the start point repeated)
const routePath=mkPath(ROUTE);
const ROUTE_U0=(routePath.c[2]+(WS.x-SPUR_X))/routePath.len;
const trail=fatLine(ROUTE,0xcf5f27,2.5,fab);

/* wafer start: an ingot sliced into wafers that fly into the open pod */
const IV=V(WS.x+0.2,FLOOR+2.4,27.2);
const ingotG=new THREE.Group();ingotG.position.copy(IV);fab.add(ingotG);
const siMat=pmat('#c2c9d3','#13213a',{rough:.35,metal:.15});
const ingot=new THREE.Group();ingotG.add(ingot);
{const b=new Bucket();b.add(cyl(.15,.15,1,40),siMat,0,0,0,{rz:Math.PI/2});b.build(ingot);
 const c=new Bucket();c.add(cyl(.02,.15,.22,40),siMat,-0.11,0,0,{rz:Math.PI/2});c.add(cyl(.012,.012,.12,8),M.metal,-0.28,0,0,{rz:Math.PI/2,edges:false});const cone=new THREE.Group();ingotG.add(cone);c.build(cone);ingotG.userData.cone=cone;}
const N_WAF=25;
const slices=new THREE.InstancedMesh(cyl(.15,.15,.003,40),waferMat,N_WAF);slices.frustumCulled=false;fab.add(slices);

/* ================= THE LIGHT SOURCE: droplets, two pulses, plasma ================= */
const N_DROP=16;
const drops=pointsLayer(N_DROP,0.035,'#c9cfd8',scn);
const plasma=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array([P0.x,P0.y,0]),3)),
  new THREE.PointsMaterial({size:0.5,map:starTex,color:'#d9ccff',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));
plasma.frustumCulled=false;scn.add(plasma);
const pancake=new THREE.Mesh(cyl(.02,.02,.004,24),new THREE.MeshStandardMaterial({color:'#c9cfd8',roughness:.3,metalness:.6,emissive:new THREE.Color('#ffb35c'),emissiveIntensity:0}));
pancake.position.copy(P0);pancake.visible=false;scn.add(pancake);
const euvShell=new THREE.Mesh(new THREE.SphereGeometry(1,32,16),new THREE.MeshBasicMaterial({color:'#9b7dff',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
euvShell.position.copy(P0);euvShell.visible=false;scn.add(euvShell);
const pulseLine=fatLine([LASER_B,P0],0xffd08a,6,scn);

/* ================= NANO: one layer, one transistor, the wiring above it (nanometres) ================= */
const nano=WORLDS.nano;
const ndMat=pmat('#ece7dc','#0b1730',{extra:{transparent:true,opacity:1,...glow('#3f84d2')}});        // insulator (low-k)
const oldMat=pmat('#d9d4c9','#0a1426');
const cuMat=pmat('#d39a6a','#3a2410',{rough:.45,metal:.2,extra:glow('#ffb35c')});
const cuSigMat=pmat('#d39a6a','#0c2a48',{rough:.45,metal:.2,extra:glow('#4fd1ff')});
const resistMat=pmat('#e0a35a','#3a2a10',{extra:glow('#ffb35c')});
const resistExpMat=pmat('#e0a35a','#2a1840',{extra:glow('#b49bff')});
const siNMat=pmat('#9aa5b5','#13213a',{rough:.4,metal:.3,extra:glow('#7fdcff')});
const sdMat=pmat('#c7b79a','#1c2436',{extra:glow('#7fdcff')});
const gateMat=pmat('#7d8796','#1d2c4a',{rough:.4,metal:.4,extra:{transparent:true,...glow('#4fd1ff')}});
const hkMat=pmat('#e9b45f','#3a2a10',{extra:{transparent:true,...glow('#ffb35c')}});
const spMat=pmat('#e3e0d9','#0d182b',{extra:{transparent:true}});
const stiMat=pmat('#ece9e2','#08111f',{extra:{transparent:true}});
const powMat=pmat('#d9643a','#3a1a10',{rough:.45,metal:.2,extra:glow('#ff7a3d')});

/* --- one layer: a cross-section 240 nm wide --- */
const LB=new THREE.Group();nano.add(LB);
const TX=[-72,-24,24,72],TW=20,HD=34,HR=10;
const KEEP=[[-120,-82],[-62,-34],[-14,14],[34,62],[82,120]];
{const b=new Bucket();
 bx(b,oldMat,-120,-90,-30,120,-40,30);
 bx(b,ndMat,-120,-40,-30,120,0,30);
 for(const x of [-96,-48,0,48,96])bx(b,cuMat,x-9,-32,-30,x+9,-6,30);
 for(const x of [-72,24])bx(b,cuMat,x-7,-6,-7,x+7,0,7);
 b.build(LB);}
function slab(mat,x0,x1,parent=LB){const m=new THREE.Mesh(box(1,1,1),mat);const e=new THREE.LineSegments(new THREE.EdgesGeometry(box(1,1,1)),E);m.add(e);m.userData={x0,x1};m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
function setSlab(m,y0,y1,z0=-30,z1=30){const h=Math.max(1e-3,y1-y0);m.visible=y1-y0>0.05;m.scale.set(m.userData.x1-m.userData.x0,h,z1-z0);m.position.set((m.userData.x0+m.userData.x1)/2,(y0+y1)/2,(z0+z1)/2);}
const dKeep=KEEP.map(([a,b])=>slab(ndMat,a,b)),dTr=TX.map(x=>slab(ndMat,x-TW/2,x+TW/2));
const rKeep=KEEP.map(([a,b])=>slab(resistMat,a,b)),rExp=TX.map(x=>slab(resistExpMat,x-TW/2,x+TW/2));
const cuTr=TX.map(x=>slab(cuMat,x-TW/2,x+TW/2)),cuOver=slab(cuMat,-120,120);
const padG=slab(M.grey,-150,150);
const beamMat=new THREE.MeshBasicMaterial({color:'#9b7dff',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
const beams=TX.map(x=>{const m=new THREE.Mesh(box(TW,60,50),beamMat);m.position.set(x,HD+HR+30,0);LB.add(m);return m;});
const maskG=new THREE.Group();LB.add(maskG);
{const b=new Bucket();for(const [a,c] of KEEP)bx(b,M.dark,a,104,-30,c,110,30);b.build(maskG);}

/* --- the transistor and the stack above and below it --- */
const TR=V(1600,0,0);
const STACK_C=3400;                           // pivot for the flip, nm above the transistor
const stackPivot=new THREE.Group();stackPivot.position.set(TR.x,STACK_C,0);nano.add(stackPivot);
const stack=new THREE.Group();stack.position.set(0,-STACK_C,0);stackPivot.add(stack);
const trG=new THREE.Group();stack.add(trG);
{const b=new Bucket();
 bx(b,stiMat,-90,-24,-50,90,0,50);
 bx(b,siNMat,-90,-24,-16,90,2,16);
 bx(b,sdMat,-70,2,-18,-14,40,18);bx(b,sdMat,14,2,-18,70,40,18);
 bx(b,M.metal,-52,40,-8,-30,66,8);bx(b,M.metal,30,40,-8,52,66,8);bx(b,M.metal,-6,48,-6,6,66,6);
 b.build(trG);}
const sheets=new THREE.Group();trG.add(sheets);
{const b=new Bucket();for(const y of [9,20,31]){bx(b,siNMat,-14,y-2.5,-15,14,y+2.5,15);bx(b,hkMat,-8,y-3.4,-15.9,8,y+3.4,15.9,{edges:false});}b.build(sheets);}
const fin=new THREE.Group();trG.add(fin);
{const b=new Bucket();bx(b,siNMat,-14,2,-4,14,42,4);bx(b,hkMat,-8,2,-4.9,8,42.9,4.9,{edges:false});b.build(fin);}
const gateBack=new THREE.Group(),gateFront=new THREE.Group();trG.add(gateBack,gateFront);
const gateEdge=emat(1),gateEdgeF=emat(1);
{const b=new Bucket();bx(b,gateMat,-8,2,-24,8,48,0);bx(b,spMat,-14,2,-24,-8,48,0);bx(b,spMat,8,2,-24,14,48,0);b.build(gateBack,gateEdge,false,false);
 const f=new Bucket();bx(f,gateMat,-8,2,0,8,48,24);bx(f,spMat,-14,2,0,-8,48,24);bx(f,spMat,8,2,0,14,48,24);f.build(gateFront,gateEdgeF,false,false);}
const gateFrontMat=gateMat.clone();gateFrontMat.transparent=true;
gateFront.traverse(o=>{if(o.isMesh&&o.material===gateMat)o.material=gateFrontMat;});
pal.push({m:gateFrontMat,day:new THREE.Color('#7d8796'),night:new THREE.Color('#1d2c4a')});
const spFrontMat=spMat.clone();gateFront.traverse(o=>{if(o.isMesh&&o.material===spMat)o.material=spFrontMat;});
pal.push({m:spFrontMat,day:new THREE.Color('#e3e0d9'),night:new THREE.Color('#0d182b')});
// electrons through the channel
const N_EL=90;
const electrons=pointsLayer(N_EL,3.2,'#4fd1ff',trG,true);
const elSeed=[];seed=31;for(let i=0;i<N_EL;i++)elSeed.push([rnd(),rnd(),rnd(),Math.floor(rnd()*3)]);

/* wiring: twelve layers, each wider than the last */
const WL=[];{let y=66;for(let i=0;i<12;i++){const w=14*Math.pow(1.45,i),t=1.8*w,g=1.2*w;WL.push({i,w,t,y0:y,y1:y+t,along:i%2?'z':'x'});y+=t+g;}}
const WIRE_TOP=WL[11].y1;
const wireG=new THREE.Group();stack.add(wireG);
const wireLayers=WL.map((l,i)=>{const g=new THREE.Group();g.position.y=l.y0;wireG.add(g);const b=new Bucket(),n=7,R=2*l.w*n+40;
  for(let k=0;k<n;k++){const o=(k-3)*2*l.w,hw=l.w*0.32;
    if(l.along==='x')bx(b,cuSigMat,-R/2,0,o-hw,R/2,l.t,o+hw);else bx(b,cuSigMat,o-hw,0,-R/2,o+hw,l.t,R/2);}
  if(i<11){const nx=WL[i+1],off=(L,k)=>(k-3)*2*L.w;
    for(const [k,m] of [[1,2],[3,4],[5,1],[2,5]]){const x=l.along==='x'?off(nx,k):off(l,k),z=l.along==='x'?off(l,m):off(nx,m),vw=Math.min(l.w,nx.w)*0.9;
      bx(b,cuSigMat,x-vw/2,l.t,z-vw/2,x+vw/2,nx.y0-l.y0,z+vw/2,{edges:false});}}
  b.build(g);return g;});
// insulator ghosts around each wiring floor
const ghostMat=new THREE.LineBasicMaterial({color:'#7d796f',transparent:true,opacity:0,depthWrite:false});
{const eg=[];WL.forEach(l=>{const R=2*l.w*7+60;eg.push(new THREE.EdgesGeometry(box(R,l.y1-l.y0+1.2*l.w,R)).translate(0,(l.y0+l.y1)/2+0.6*l.w,0));});
 wireG.add(new THREE.LineSegments(mergeGeometries(eg,false),ghostMat));}
/* backside power: through the thinned silicon, then four wide floors */
const BL=[];{let y=-60;for(let j=0;j<4;j++){const w=30*Math.pow(2.2,j),t=1.6*w;BL.push({j,w,t,y1:y,y0:y-t,along:j%2?'x':'z'});y-=t+0.9*w;}}
const backG=new THREE.Group();stack.add(backG);
{const b=new Bucket();
 for(const x of [-41,41])bx(b,powMat,x-5,-60,-6,x+5,2,6);
 BL.forEach(l=>{const n=5,R=2*l.w*n+80,hw=l.w*0.34;for(let k=0;k<n;k++){const o=(k-2)*2*l.w;
   if(l.along==='x')bx(b,powMat,-R/2,l.y0,o-hw,R/2,l.y1,o+hw);else bx(b,powMat,o-hw,l.y0,-R/2,o+hw,l.y1,R/2);}});
 b.build(backG);}
const BACK_BOT=BL[3].y0;

/* ================= PACKAGE: test, cut, assemble (metres) ================= */
const pkg=WORLDS.pkg;
{const g=new THREE.Mesh(new THREE.PlaneGeometry(40,40),groundMat);g.rotation.x=-Math.PI/2;g.receiveShadow=true;pkg.add(g);}
function dieDraw(g,w,h,em){
  seed=42;
  g.fillStyle=em?'#000':'#aab2bf';g.fillRect(0,0,w,h);
  const cols=8,rows=10,pad=18,cw=(w-pad*2)/cols,ch=(h-pad*2)/rows;
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const x=pad+i*cw,y=pad+j*ch;
    if(em){g.strokeStyle=`rgba(140,230,255,${.25+rnd()*.35})`;g.lineWidth=1.5;g.strokeRect(x+3,y+3,cw-6,ch-6);
      g.fillStyle=`rgba(180,245,255,${rnd()<.35?.55+rnd()*.4:.06})`;g.fillRect(x+8,y+8,cw-16,ch-16);}
    else{g.fillStyle=`hsl(220,10%,${62+rnd()*14}%)`;g.fillRect(x+3,y+3,cw-6,ch-6);}
  }
  g.strokeStyle=em?'rgba(255,255,255,.9)':'rgba(220,226,235,.5)';g.lineWidth=em?3:2;
  for(let k=0;k<6;k++){const y=pad+rnd()*(h-pad*2);g.beginPath();g.moveTo(pad,y);g.lineTo(w-pad,y);g.stroke();}
  for(let k=0;k<4;k++){const x=pad+rnd()*(w-pad*2);g.beginPath();g.moveTo(x,pad);g.lineTo(x,h-pad);g.stroke();}
  g.strokeStyle=em?'rgba(120,220,255,.8)':'rgba(40,45,55,.6)';g.lineWidth=4;g.strokeRect(6,6,w-12,h-12);
}
const dieMap=canvasTex(256,320,(g,w,h)=>dieDraw(g,w,h,false));
const dieEm=canvasTex(256,320,(g,w,h)=>dieDraw(g,w,h,true));
const dieTop=pmat('#f2f3f6','#0b1730',{rough:.3,metal:.5,extra:{map:dieMap,emissiveMap:dieEm,...glow('#47d2ff')}});
const dieSide=pmat('#8e96a3','#0a1428');
const WC=V(-0.2,0,0);                                    // wafer on its frame
{const b=new Bucket();b.add(new THREE.RingGeometry(0.19,0.23,64),M.metal,WC.x,0.001,WC.z,{rx:-Math.PI/2});b.add(cyl(.2,.2,.0006,64),pmat('#dfe3e8','#0a1426'),WC.x,0.0003,WC.z,{edges:false});
 b.add(cyl(.15,.15,.0005,64),waferMat,WC.x,0.0008,WC.z,{edges:false});b.build(pkg);}
const DIES=FIELDS.map((f,k)=>({x:f.x,z:f.z,k,bad:false}));
{seed=5;for(const d of DIES)d.bad=rnd()<0.12;}
const HERO_D=[DIES.reduce((a,d)=>Math.hypot(d.x+0.013,d.z)<Math.hypot(a.x+0.013,a.z)?d:a,DIES[0])];
HERO_D.push(DIES.find(d=>Math.abs(d.x-HERO_D[0].x-0.026)<1e-6&&Math.abs(d.z-HERO_D[0].z)<1e-6)||DIES[1]);
const dieGeo=box(0.0254,0.0008,0.0324);
const dies=new THREE.InstancedMesh(dieGeo,[dieSide,dieSide,dieTop,dieSide,dieSide,dieSide],DIES.length);dies.castShadow=true;dies.frustumCulled=false;pkg.add(dies);
const dieTest=new THREE.InstancedMesh(cyl(0.0035,0.0035,0.0003,16),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false}),DIES.length);dieTest.frustumCulled=false;pkg.add(dieTest);
{const o=new THREE.Object3D();DIES.forEach((d,k)=>{o.position.set(0,0,0);o.updateMatrix();dieTest.setMatrixAt(k,o.matrix);dieTest.setColorAt(k,new THREE.Color(d.bad?'#ff3b30':'#58c48c'));});}
// the package: substrate, interposer, two compute dies, eight memory stacks
const PKC=V(0.16,0,0);
const subMat=pmat('#cfc8bd','#0b1424'),ipMat=pmat('#bfc6cf','#0d1a30',{rough:.4,metal:.3});
const hbmMat=pmat('#d6d9de','#13213a',{rough:.35,metal:.4,extra:glow('#59e0ff')});
{const b=new Bucket();bx(b,subMat,PKC.x-0.055,0,PKC.z-0.055,PKC.x+0.055,0.004,PKC.z+0.055);
 for(let i=0;i<10;i++)for(let j=0;j<10;j++)b.add(cyl(.0012,.0012,.0008,8),M.metal,PKC.x-0.045+i*0.01,0.0044,PKC.z-0.045+j*0.01,{edges:false});
 b.build(pkg);}
const ipG=new THREE.Group();pkg.add(ipG);
{const b=new Bucket();bx(b,ipMat,PKC.x-0.04,0.004,PKC.z-0.03,PKC.x+0.04,0.0055,PKC.z+0.03);b.build(ipG);}
const HBM=[];for(const sx of [-1,1])for(let k=0;k<4;k++)HBM.push(V(PKC.x+sx*0.0318,0.0055,PKC.z-0.0225+k*0.015));
const hbmG=HBM.map(p=>{const g=new THREE.Group();pkg.add(g);const b=new Bucket();
  for(let l=0;l<8;l++)bx(b,hbmMat,-0.0055,l*0.0005,-0.0042,0.0055,l*0.0005+0.00045,0.0042);b.build(g);g.userData.p=p;return g;});
const heroDies=HERO_D.map(()=>{const m=new THREE.Mesh(dieGeo,[dieSide,dieSide,dieTop,dieSide,dieSide,dieSide]);m.castShadow=true;pkg.add(m);return m;});
const DIE_SLOT=[V(PKC.x-0.0135,0.0059,PKC.z),V(PKC.x+0.0135,0.0059,PKC.z)];

/* ================= MAP: Europe in kilometres ================= */
const map=WORLDS.map;
const LAT0=50.5,LON0=8.5,KX=111.32*Math.cos(LAT0*DEG),KZ=111.32;
const ll=(lat,lon,y=0)=>V((lon-LON0)*KX,y,-(lat-LAT0)*KZ);
const dec=b64=>{const bin=atob(b64),a=new Int16Array(bin.length/2);for(let i=0;i<a.length;i++)a[i]=(bin.charCodeAt(2*i)|(bin.charCodeAt(2*i+1)<<8))<<16>>16;return a;};
{const g=new THREE.Mesh(new THREE.PlaneGeometry(20000,20000),groundMat);g.rotation.x=-Math.PI/2;g.position.y=-0.5;map.add(g);}
const landDots=(()=>{const a=dec(DOTS),pos=new Float32Array(a.length/2*3);for(let i=0;i<a.length/2;i++){const v=ll(a[2*i]/100,a[2*i+1]/100,0.2);pos.set([v.x,v.y,v.z],i*3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const m=new THREE.PointsMaterial({size:isMobile?11:9,map:dotTex,color:'#8d887f',transparent:true,depthWrite:false,opacity:.8});const p=new THREE.Points(g,m);p.frustumCulled=false;map.add(p);return p;})();
const segLayer=(b64,y,col,op)=>{const a=dec(b64),pos=new Float32Array(a.length/2*3);for(let i=0;i<a.length/2;i++){const v=ll(a[2*i]/100,a[2*i+1]/100,y);pos.set([v.x,v.y,v.z],i*3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));const m=new THREE.LineBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false});const l=new THREE.LineSegments(g,m);l.frustumCulled=false;map.add(l);return l;};
const coastL=segLayer(COAST,0.4,'#77736a',.55),borderL=segLayer(BORDERS,0.4,'#77736a',.3);
// the suppliers
const SUP=[
  {id:'asml',pins:[[51.42,5.40]],lab:[51.75,2.2],ch:'scanner'},
  {id:'zeiss',pins:[[48.78,10.10]],lab:[47.5,12.2],ch:'mirrors'},
  {id:'trumpf',pins:[[48.83,9.07]],lab:[47.25,7.2],ch:'light'},
  {id:'vdl',pins:[[51.44,5.48]],lab:[52.75,8.4],ch:'light'},
  {id:'asm',pins:[[52.37,5.21]],lab:[53.45,3.4],ch:'layer'},
  {id:'siltronic',pins:[[48.17,12.83],[50.91,13.34]],lab:[52.3,12.4],ch:'loop'},
  {id:'imec',pins:[[50.88,4.70]],lab:[50.15,2.0],ch:'scanner'},
];
const pinMat=new THREE.MeshBasicMaterial({color:'#cf5f27'});
const leadMat=new THREE.LineBasicMaterial({color:'#5f5b54',transparent:true,opacity:0,depthWrite:false});
const leadSel=new THREE.LineBasicMaterial({color:'#cf5f27',transparent:true,opacity:0,depthWrite:false});
for(const s of SUP){s.pinV=s.pins.map(([a,b])=>ll(a,b,0));s.labV=ll(s.lab[0],s.lab[1],60);
  s.g=new THREE.Group();map.add(s.g);
  for(const p of s.pinV){const m=new THREE.Mesh(cyl(4.5,4.5,3,20),pinMat);m.position.copy(p).setY(1.5);s.g.add(m);}
  const pts=[];for(const p of s.pinV)pts.push(p.clone().setY(2),s.labV.clone());
  s.lead=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),leadMat);s.g.add(s.lead);}
const pinRings=pointsLayer(SUP.reduce((n,s)=>n+s.pins.length,0),60,'#ffb35c',map,true);
{const a=pinRings.geometry.attributes.position.array;let k=0;for(const s of SUP)for(const p of s.pinV){a.set([p.x,3,p.z],k*3);k++;}}
// supply arcs into Veldhoven, and out to the fabs
const ASML_V=ll(51.42,5.40);
const arcPts=(a,b,h)=>{const pts=[];for(let i=0;i<=40;i++){const t=i/40;pts.push(a.clone().lerp(b,t).setY(2+Math.sin(Math.PI*t)*h));}return pts;};
const ARCS=[
  ...['zeiss','trumpf','vdl'].map(id=>({kind:'in',pts:arcPts(SUP.find(s=>s.id===id).pinV[0],ASML_V,id==='vdl'?25:120)})),
  {kind:'out',pts:arcPts(ASML_V,ll(56.5,34,0),420)},{kind:'out',pts:arcPts(ASML_V,ll(46,-14,0),380)},
  {kind:'out',pts:arcPts(SUP[4].pinV[0],ll(58,33,0),420)},{kind:'out',pts:arcPts(SUP[5].pinV[1],ll(55,34,0),330)},
];
const arcIn=new THREE.LineBasicMaterial({color:'#2f7fc1',transparent:true,opacity:0,depthWrite:false}),arcOut=new THREE.LineBasicMaterial({color:'#cf5f27',transparent:true,opacity:0,depthWrite:false});
for(const a of ARCS){const p=[];for(let i=1;i<a.pts.length;i++)p.push(a.pts[i-1],a.pts[i]);map.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(p),a.kind==='in'?arcIn:arcOut));a.path=mkPath(a.pts);}
const arcDots=pointsLayer(ARCS.length*3,26,'#ffffff',map,true);
const EAST_TAG=ll(56.5,32.5,30),WEST_TAG=ll(46,-12.5,30);

/* ================= POST ================= */
const rt=new THREE.WebGLRenderTarget(innerWidth,innerHeight,{type:THREE.HalfFloatType,samples:4});
const composer=new EffectComposer(renderer,rt);
composer.addPass(new RenderPass(scene,camera));
const bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),0,0.55,0.9);composer.addPass(bloom);
const lens=new ShaderPass({uniforms:{tDiffuse:{value:null},amount:{value:1},res:{value:new THREE.Vector2(1,1)},vign:{value:.3},pr:{value:1}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D tDiffuse;uniform float amount,vign,pr;uniform vec2 res;varying vec2 vUv;
  void main(){vec4 c=texture2D(tDiffuse,vUv);float f=smoothstep(.16,.5,abs(vUv.y-.5));float r=amount*f*7.*pr;
   if(r>.25){vec4 acc=c;for(int i=0;i<16;i++){float a=float(i)*2.39996;float rr=sqrt((float(i)+.5)/16.)*r;acc+=texture2D(tDiffuse,vUv+vec2(cos(a),sin(a))*rr/res);}c=acc/17.;}
   vec2 q=vUv-.5;c.rgb*=1.-vign*dot(q,q)*1.7;gl_FragColor=c;}`});
composer.addPass(lens);
composer.addPass(new OutputPass());

/* ================= CHOREOGRAPHY ================= */
const LW=v=>SC.clone().add(v);
const TRW=(x,y,z)=>V(TR.x+x,y,z);
// [scroll, world, target, distance, azimuth°, elevation°]
const KEYS=[
  [0.000,'fab',V(-10,8,4),400,32,26],
  [0.045,'fab',V(-10,9,6),330,26,24],
  [0.090,'fab',V(-12,11,12),168,16,24],
  [0.125,'fab',V(-14,12,16),104,10,18],
  [0.150,'fab',V(-8,10.7,27.6),8.6,-156,12],
  [0.176,'fab',V(-7.9,10.5,28.2),5.6,-166,10],
  [0.198,'fab',V(-8,13.6,28.6),10.5,-172,8],
  [0.226,'fab',V(14,13,0),90,-146,44],
  [0.250,'fab',V(-14,12,16),46,-40,28],
  [0.276,'fab',LW(V(-0.5,2.6,0)),19,34,16],
  [0.322,'fab',LW(V(-0.6,3.6,0)),26,28,16],
  [0.356,'fab',LW(V(-0.8,3.2,0)),21,22,14],
  [0.396,'fab',LW(V(-1.2,2.8,0)),14,16,10],
  [0.426,'fab',LW(V(-3.4,2.0,0)),6.5,28,8],
  [0.456,'fab',LW(P0),1.8,30,8],
  [0.500,'fab',LW(P0),1.05,42,10],
  [0.536,'fab',LW(P0.clone().add(V(0.4,0.3,0))),2.0,24,10],
  [0.560,'fab',LW(V(-1.6,3.3,0)),3.4,18,10],
  [0.596,'fab',LW(V(0.9,3.0,0)),3.9,14,6],
  [0.626,'fab',LW(V(1.0,1.5,0)),2.0,20,18],
  [0.655,'fab',LW(WAF),0.5,22,42],
  [0.672,'fab',LW(WAF),0.12,22,58],
  [0.695,'nano',V(0,10,0),900,12,16],
  [0.715,'nano',V(0,24,0),400,10,16],
  [0.782,'nano',V(0,24,0),385,-6,16],
  [0.806,'nano',TRW(0,24,0),260,30,26],
  [0.836,'nano',TRW(0,22,0),190,36,24],
  [0.866,'nano',TRW(0,24,0),200,22,20],
  [0.890,'nano',TRW(0,160,0),760,26,10],
  [0.921,'nano',V(TR.x,STACK_C,0),21000,30,8],
  [0.950,'nano',V(TR.x,STACK_C,0),20500,40,10],
  [0.958,'nano',V(TR.x,STACK_C,0),17500,44,12],
  [0.978,'pkg',V(-0.17,0,0),0.75,24,48],
  [0.996,'pkg',V(-0.1,0,0),0.62,18,44],
  [1.022,'pkg',PKC.clone(),0.26,16,40],
  [1.046,'pkg',PKC.clone(),0.2,4,52],
  [1.066,'map',ll(50.4,6,0),3200,6,62],
  [1.086,'map',ll(50.2,7.0,0),1800,4,52],
  [1.136,'map',ll(50.2,7.0,0),1720,-6,50],
  [1.160,'map',ll(50.2,7.0,0),1900,-12,56],
];
const ZF=7;
function cameraAt(p,out){
  let i=0;while(i<KEYS.length-2&&p>KEYS[i+1][0])i++;
  const K0=KEYS[i],K1=KEYS[i+1];const raw=clamp((p-K0[0])/(K1[0]-K0[0]),0,1);
  const tA=K0[3]*WSCALE[K0[1]],tB=K1[3]*WSCALE[K1[1]];
  out.true=Math.exp(lerp(Math.log(tA),Math.log(tB),softEase(raw)));
  if(K0[1]!==K1[1]){                 // a zoom-through between two worlds
    const inward=tB<tA;out.warp=Math.max(sstep(0.15,0.5,raw)*(raw<0.5?1:0),raw>=0.5?1-sstep(0.5,0.85,raw):0);
    if(raw<0.5){out.world=K0[1];out.t.copy(K0[2]);out.d=K0[3]*Math.pow(inward?1/ZF:ZF,raw/0.5);out.az=K0[4];out.el=K0[5];}
    else{out.world=K1[1];out.t.copy(K1[2]);out.d=K1[3]*Math.pow(inward?ZF:1/ZF,(1-raw)/0.5);out.az=K1[4];out.el=K1[5];}
    return out;}
  const e=softEase(raw);out.world=K0[1];out.warp=0;
  const d=Math.exp(lerp(Math.log(K0[3]),Math.log(K1[3]),e));
  const w=Math.abs(K0[3]-K1[3])<1e-12?e:(K0[3]-d)/(K0[3]-K1[3]);
  out.t.copy(K0[2]).lerp(K1[2],w);out.d=d;out.az=lerp(K0[4],K1[4],e);out.el=lerp(K0[5],K1[5],e);return out;
}

/* ---------------- call-outs: [label, world, position, from, to] in scroll units ---------------- */
const EXP={src:V(-2.2,0,0),ill:V(-0.6,1.4,0),ret:V(0,2.4,0),pob:V(0,0.7,0),ws:V(1.4,0,0),wh:V(3.4,0,0),rh:V(2.4,2.0,0)};
const mp=(name,v)=>()=>SC.clone().add(MOD[name].g.position).add(v);
const stackPos=(x,y,z)=>()=>stack.localToWorld(V(x,y,z));
const CALLOUTS=[
  ['label.ffu','fab',V(10,CEIL,CZ),.07,.125],['label.cleanroom','fab',V(24,14.5,30),.07,.125],['label.subfab','fab',V(30,4.5,BZ1-6),.07,.125],
  ['label.slab','fab',V(8,FLOOR,BZ1-4),.07,.125],['label.returnAir','fab',V(-48,15,BZ0+1.2),.07,.125],['label.air','fab',V(-22,14,-6),.075,.125],
  ['label.ingot','fab',IV.clone().add(V(0,0.16,0)),.148,.182],['label.pod','fab',()=>heroG.position.clone().add(V(0,0.2,0)),.148,.246],
  ['label.rail','fab',V(36,RAIL_Y+0.3,29),.205,.246],['label.tools','fab',V(52,FLOOR+3.6,31),.205,.246],['label.scannerBay','fab',V(SC.x,FLOOR+5.4,SC.z),.212,.25],
  ['label.source','fab',mp('src',V(-4.2,3.5,0)),.282,.358],['label.illuminator','fab',mp('ill',V(-1.6,4.4,0)),.282,.358],['label.reticleStage','fab',mp('ret',V(1.2,5.05,0)),.282,.358],
  ['label.optics','fab',mp('pob',V(0.9,4.3,0.6)),.282,.358],['label.waferStage','fab',mp('ws',V(1.2,0.95,1.2)),.282,.358],['label.waferHandler','fab',mp('wh',V(4.0,2.2,0)),.282,.358],
  ['label.laser','fab',LW(V(-8,-FLOOR+2.2,0)),.296,.358],
  ['label.if','fab',LW(IF0),.40,.428],
  ['label.droplets','fab',LW(V(P0.x,2.5,0)),.458,.535],['label.collector','fab',LW(C1),.458,.535],['label.plasma','fab',LW(P0.clone().add(V(0,-0.06,0))),.458,.535],['label.laserIn','fab',LW(LASER_B),.458,.535],
  ['label.ffm','fab',LW(FFM),.562,.598],['label.pfm','fab',LW(PFM),.562,.598],['label.reticle','fab',LW(RET.clone().add(V(0,0.08,0))),.585,.62],['label.pob','fab',LW(POBM[2]),.585,.62],
  ['label.wafer','fab',LW(WAF.clone().add(V(-0.12,0,0.08))),.618,.664],
  ['label.insulator','nano',V(-100,HD,30),.712,.786],['label.resist','nano',V(100,HD+HR,30),.712,.786],['label.copperOld','nano',V(-96,-6,30),.712,.786],['label.mask','nano',()=>beams[0].visible?V(-72,HD+HR+52,0):V(9e9,0,0),.712,.786],
  ['label.sheets','nano',stackPos(-14,31,15),.812,.866],['label.gate','nano',stackPos(0,48,-12),.812,.866],['label.sd','nano',stackPos(-56,40,0),.812,.866],
  ['label.drain','nano',stackPos(56,40,0),.812,.866],['label.contact','nano',stackPos(-41,66,0),.812,.866],
  ['label.m0','nano',stackPos(0,WL[1].y1,0),.888,.905],['label.global','nano',stackPos(0,WL[11].y1,0),.908,.93],['label.backside','nano',stackPos(0,BACK_BOT,0),.936,.957],
  ['label.dies','pkg',WC.clone().add(V(0.08,0.002,-0.11)),.984,1.008],['label.computeDie','pkg',DIE_SLOT[0].clone().add(V(0,0.001,0)),1.03,1.047],['label.hbm','pkg',HBM[0].clone().add(V(0,0.004,0)),1.034,1.047],
  ['label.interposer','pkg',PKC.clone().add(V(0.035,0.0055,0.028)),1.034,1.047],
  ['label.toAsia','map',EAST_TAG,1.08,1.14],['label.toUS','map',WEST_TAG,1.08,1.14],
].map(([key,world,pos,a,b])=>({key,world,pos,a,b}));
const coLayer=document.getElementById('callouts');
CALLOUTS.forEach(c=>{c.el=document.createElement('div');c.el.className='callout';c.el.dataset.copy=c.key;c.el.textContent=txt(c.key);coLayer.appendChild(c.el);});
let labelsOn=true,labelsT=1;
const labelsBtn=document.getElementById('labelsBtn');
const setLabels=v=>{labelsOn=v;labelsBtn.setAttribute('aria-pressed',v);};
labelsBtn.onclick=()=>setLabels(!labelsOn);
addEventListener('keydown',e=>{const tg=e.target;if(tg&&(tg.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)))return;if((e.key==='l'||e.key==='L')&&!e.metaKey&&!e.ctrlKey&&!e.altKey)setLabels(!labelsOn);});

/* ---------------- UI state ---------------- */
let look=QS.get('look')||'auto';
const press=(sel,attr,val)=>document.querySelectorAll(sel).forEach(b=>b.setAttribute('aria-pressed',b.dataset[attr]===String(val)));
press('[data-look]','look',look);
document.querySelectorAll('[data-look]').forEach(b=>b.onclick=()=>{look=b.dataset.look;press('[data-look]','look',look);});
const U=1.16;
const maxScroll=()=>document.documentElement.scrollHeight-innerHeight;
const goTo=(p,smooth=true)=>scrollTo({top:p/U*maxScroll(),behavior:smooth?'smooth':'auto'});
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>goTo(parseFloat(b.dataset.go)));
document.getElementById('toTop').onclick=()=>scrollTo({top:0,behavior:'smooth'});
const cards=[...document.querySelectorAll('.card')].map(el=>({el,a:+el.dataset.a,b:+el.dataset.b}));
const navBtns=[...document.querySelectorAll('[data-go]')].filter(b=>b.closest('.nav'));
const scaleVal=document.getElementById('scaleVal'),hint=document.getElementById('hint'),warpEl=document.getElementById('warp');
const coarse=matchMedia('(pointer: coarse)').matches;
const nowS=()=>performance.now()/1000;
const CH_P={loop:0.176,scanner:0.322,light:0.5,mirrors:0.596,layer:0.75};
const CH_N={loop:'02',scanner:'03',light:'05',mirrors:'06',layer:'07'};

/* ---- interaction 1: fire one droplet ---- */
const fire={on:false,t0:0};
const fireBtn=document.getElementById('fireBtn'),fireStatus=document.getElementById('fireStatus'),fireTxt=fireStatus.querySelector('span');
fireBtn.onclick=()=>{if(fire.on)return;fire.on=true;fire.t0=nowS();};
const FIRE_PH=[[1.4,'drop'],[1.62,'pre'],[2.55,'flat'],[2.8,'main'],[4.3,'euv']];

/* ---- interaction 2: build one layer ---- */
const STEPS=8;
const layer={s:0,t0:-9,lastClick:-99,auto:0};
const layerStatus=document.getElementById('layerStatus'),layerTxt=layerStatus.querySelector('span');
function layerNext(user=true){const n=nowS();if(user)layer.lastClick=n;if(n-layer.t0<0.9&&user)return;layer.s=layer.s>=STEPS?0:layer.s+1;layer.t0=n;}
document.getElementById('layerNext').onclick=()=>layerNext(true);
document.getElementById('layerReset').onclick=()=>{layer.s=0;layer.t0=nowS();layer.lastClick=nowS();};

/* ---- interaction 3 lives in chapter 08: nanosheet or FinFET ---- */
let txMode=QS.get('tx')==='fin'?1:0,txT=txMode;
document.querySelectorAll('[data-tx]').forEach(b=>b.onclick=()=>{txMode=b.dataset.tx==='fin'?1:0;press('[data-tx]','tx',b.dataset.tx);});
press('[data-tx]','tx',txMode?'fin':'gaa');

/* ---- the suppliers on the map ---- */
const supLayer=document.getElementById('suppliers');
let supSel=QS.get('sup')||'asml';
SUP.forEach(s=>{const b=document.createElement('button');b.className='sup-tag';b.type='button';b.dataset.copy='sup.'+s.id+'.name';b.textContent=txt('sup.'+s.id+'.name');
  b.onclick=()=>selectSup(s.id);supLayer.appendChild(b);s.el=b;});
const supName=document.getElementById('supName'),supTown=document.getElementById('supTown'),supRole=document.getElementById('supRole'),supGo=document.getElementById('supGo');
function selectSup(id){supSel=id;const s=SUP.find(x=>x.id===id);
  supName.textContent=txt('sup.'+id+'.name');supTown.textContent=txt('sup.'+id+'.town');supRole.textContent=txt('sup.'+id+'.role');
  supGo.textContent=txt('sup.go',{n:CH_N[s.ch]});supGo.onclick=()=>goTo(CH_P[s.ch]);
  SUP.forEach(x=>x.el.setAttribute('aria-pressed',x.id===id));}
selectSup(supSel);
if(coarse){const h=document.getElementById('supHint');h.dataset.copy='europe.hint.touch';h.textContent=txt('europe.hint.touch');}
COPY.onChange(k=>{if(k.startsWith('label.'))CALLOUTS.forEach(c=>{if(c.key===k)c.w=0;});if(k.startsWith('sup.'))selectSup(supSel);});

/* ---- pointer ---- */
let ptx=0,pty=0,mx=0,my=0;
addEventListener('pointermove',e=>{ptx=(e.clientX/innerWidth-.5)*2;pty=(e.clientY/innerHeight-.5)*2;});

function resize(){const w=innerWidth,h=innerHeight;for(const m of fatMats)m.resolution.set(w,h);renderer.setSize(w,h,false);composer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();
  const pr=renderer.getPixelRatio();lens.uniforms.res.value.set(w*pr,h*pr);lens.uniforms.pr.value=pr;}
addEventListener('resize',resize);resize();

const FORCE_P=QS.has('p')?parseFloat(QS.get('p')):null;
let pS=FORCE_P??0,night=0,last=performance.now(),frames=0,loopT0=null;
const cam={t:V(0,0,0),d:1,az:0,el:0,world:'fab',warp:0,true:1};
const tmpC=new THREE.Color(),tmpV=V(0,0,0),pv=V(0,0,0),pv2=V(0,0,0),o3=new THREE.Object3D(),m4=new THREE.Matrix4();
const C_EXP=new THREE.Color('#9b7dff'),C_DONE_D=new THREE.Color('#2d2650'),C_DONE_N=new THREE.Color('#3b2f80'),BLACK=new THREE.Color(0,0,0);
let beamKey=-1;

function fmtLen(m){if(m>=1000)return (m/1000).toFixed(m>=1e5?0:1).replace(/\B(?=(\d{3})+(?!\d))/g,',')+' km';if(m>=1)return m.toFixed(m>=100?0:1)+' m';if(m>=0.01)return (m*100).toFixed(1)+' cm';
  if(m>=0.001)return (m*1000).toFixed(1)+' mm';if(m>=1e-6)return (m*1e6).toFixed(m>=1e-4?0:1)+' µm';return (m*1e9).toFixed(0)+' nm';}
const fadeTo=(f,t,lift=V(0,0,0))=>{f.g.position.copy(lift).multiplyScalar(t);for(const m of f.mats){m.opacity=1-t;m.depthWrite=t<0.5;}f.g.visible=t<0.995;f.ed.userData.k=1-t;};

function frame(now){
  const dt=Math.min(0.05,(now-last)/1000);last=now;const time=now/1000;
  const pT=FORCE_P??clamp(scrollY/Math.max(1,maxScroll()),0,1)*U;
  pS+=(pT-pS)*(1-Math.exp(-dt*(reduceMotion?20:4.5)));
  const p=pS,tt=reduceMotion?0:time;
  cameraAt(p,cam);
  for(const k in WORLDS)WORLDS[k].visible=k===cam.world;
  const W=cam.world;

  /* state curves */
  const nightAuto=sstep(.385,.41,p);
  const nightTarget=look==='auto'?nightAuto:(look==='blueprint'?1:0);
  night+=(nightTarget-night)*(1-Math.exp(-dt*(look==='auto'?14:3.5)));
  if(FORCE_P!==null) night=nightTarget;
  const roofT=sstep(.05,.09,p),frontT=sstep(.07,.105,p),ceilT=sstep(.128,.15,p);
  const airT=sstep(.07,.09,p)*(1-sstep(.125,.145,p));
  const explode=sstep(.29,.325,p)*(1-sstep(.36,.39,p)),shellT=sstep(.284,.31,p);
  const housingT=sstep(.39,.43,p);
  const runT=sstep(.39,.42,p)*(1-sstep(.66,.672,p));
  const srcT=sstep(.43,.455,p)*(1-sstep(.54,.56,p));
  const expT=sstep(.615,.66,p);
  const layerT=sstep(.695,.71,p)*(1-sstep(.788,.8,p));
  const trT=sstep(.79,.805,p),gateOpen=sstep(.812,.836,p);
  const backT=sstep(.915,.93,p),flip=sstep(.925,.952,p);
  const testT=sstep(.984,.996,p),cutT=sstep(.996,1.01,p),pickT=sstep(1.008,1.03,p),hbmT=sstep(1.02,1.04,p);
  const mapT=sstep(1.07,1.09,p);

  /* palette */
  for(const e of pal){e.m.color.copy(e.day).lerp(e.night,night);}
  for(const m of edgeMats){m.color.copy(EDGE_DAY).lerp(EDGE_NIGHT,night);m.opacity=lerp(.2,.85,night)*m.userData.k;m.visible=m.opacity>0.003;}
  scene.background.copy(DAY_BG).lerp(NIGHT_BG,night);scene.fog.color.copy(scene.background);
  document.body.classList.toggle('night',night>0.5);
  hemi.intensity=lerp(1.3,0.05,night);sun.intensity=lerp(2.4,0,night);
  const beat=0.5+0.5*Math.sin(time*5);
  toolFront.emissiveIntensity=night*(1.0+0.3*beat);ffuMat.emissiveIntensity=night*0.55;
  M.pipeC.emissiveIntensity=M.pipeW.emissiveIntensity=night*0.4;
  mirMat.emissiveIntensity=night*(0.06+0.12*runT);colMat.emissiveIntensity=night*(0.03+0.05*runT);waferMat.emissiveIntensity=night*0.03;heroPodMat.emissiveIntensity=night*0.7;
  cuMat.emissiveIntensity=night*0.3;cuSigMat.emissiveIntensity=night*0.1;powMat.emissiveIntensity=night*0.16;ndMat.emissiveIntensity=night*0.12;
  resistMat.emissiveIntensity=night*0.22;siNMat.emissiveIntensity=night*0.28;sdMat.emissiveIntensity=night*0.06;hkMat.emissiveIntensity=night*0.14;
  gateMat.emissiveIntensity=gateFrontMat.emissiveIntensity=night*0.14;hbmMat.emissiveIntensity=night*0.4;dieTop.emissiveIntensity=night*(0.3+0.08*Math.sin(time*2.2));
  gridMat.opacity=W==='fab'?night*0.07:0;
  bloom.strength=night*0.95;bloom.threshold=lerp(0.95,0.06,night);

  /* ---------------- FAB ---------------- */
  if(W==='fab'){
    fadeTo(roof,roofT,V(0,40,0));fadeTo(front,frontT,V(0,0,24));fadeTo(ceil,ceilT,V(0,14,0));
    slabMat.opacity=lerp(1,0.22,sstep(.3,.33,p)*(1-sstep(.64,.66,p)));slabMat.depthWrite=slabMat.opacity>0.5;
    holeMat.userData.k=0.35*slabMat.opacity;
    // air
    air.visible=airT>0.01;
    if(air.visible){const a=air.geometry.attributes.position.array;
      for(let i=0;i<AIR_N;i++){const [x,z,s]=airSeed[i];const u=(s+tt*0.07)%1;a.set([x,CEIL-0.3-u*(CEIL-0.6),z],i*3);}
      air.geometry.attributes.position.needsUpdate=true;air.material.opacity=airT*lerp(.55,.9,night);air.material.color.set(night>.5?'#7fdcff':'#2f7fc1');}
    // carriers round the loop
    {const sp=7/loopPath.len;
     for(let i=0;i<N_CAR;i++){const [s,v]=carSeed[i];const u=(s+tt*sp*v)%1;along(loopPath,u,pv);along(loopPath,(u+0.002)%1,pv2);
       const yaw=-Math.atan2(pv2.z-pv.z,pv2.x-pv.x);o3.position.set(pv.x,RAIL_Y-0.25,pv.z);o3.rotation.set(0,yaw,0);o3.updateMatrix();carriers.setMatrixAt(i,o3.matrix);
       o3.position.y=FOUP_Y;o3.updateMatrix();pods.setMatrixAt(i,o3.matrix);}
     carriers.instanceMatrix.needsUpdate=pods.instanceMatrix.needsUpdate=true;}
    // the hero pod: filled at the wafer start, hoisted, then round the route
    {const wf=sstep(.152,.18,p),doorT=sstep(.18,.186,p),hoist=sstep(.186,.2,p);
     if(p<.2){loopT0=null;heroG.position.set(WS.x,lerp(PORT_Y,FOUP_Y,hoist),WS.z);heroG.rotation.set(0,0,0);}
     else{if(loopT0===null)loopT0=time;const u=(ROUTE_U0+(reduceMotion?0:(time-loopT0))*8/routePath.len)%1;along(routePath,u,pv);heroG.position.copy(pv);}
     heroDoor.position.set(0,0,lerp(-0.6,-0.19,doorT));heroDoor.visible=doorT>0.01;
     heroCar.position.set(heroG.position.x,RAIL_Y-0.25,heroG.position.z);
     const ca=cable.geometry.attributes.position.array,hx=heroG.position.x,hz=heroG.position.z,y0=heroG.position.y+0.17,y1=RAIL_Y-0.46;
     ca.set([hx-0.15,y0,hz,hx-0.15,y1,hz,hx+0.15,y0,hz,hx+0.15,y1,hz]);cable.geometry.attributes.position.needsUpdate=true;cable.visible=y1-y0>0.05;
     cableMat.color.set(night>.5?'#46c8ff':'#5f5b54');
     // ingot and slices
     const vig=sstep(.14,.152,p)*(1-sstep(.186,.196,p));ingotG.visible=slices.visible=vig>0.01;
     if(ingotG.visible){ingotG.scale.setScalar(Math.max(1e-3,vig));const len=lerp(1,0.25,wf);ingot.scale.set(len,1,1);ingot.position.x=-0.5+len/2;ingotG.userData.cone.position.x=-0.5;
       for(let i=0;i<N_WAF;i++){const k=clamp(wf*1.7-i*0.028,0,1),e=k*k*(3-2*k);
         const from=pv.set(IV.x-0.5+lerp(1,0.25,clamp((i+1)/N_WAF,0,1)),IV.y,IV.z),to=pv2.set(WS.x,PORT_Y-0.12+i*0.0105,WS.z);
         o3.position.copy(from).lerp(to,e);o3.position.y+=Math.sin(Math.PI*e)*0.35;o3.rotation.set(0,0,lerp(Math.PI/2,0,e));
         o3.scale.setScalar(k>0&&doorT<0.5?vig:1e-4);o3.updateMatrix();slices.setMatrixAt(i,o3.matrix);}
       slices.instanceMatrix.needsUpdate=true;}}
    // the route trail
    {const tr=sstep(.2,.215,p)*(1-sstep(.252,.272,p));trail.visible=tr>0.01;trail.material.opacity=tr*lerp(.75,.95,night);trail.material.color.set(night>.5?0xffb35c:0xcf5f27);}
    // scanner: shells off, modules apart and back
    fadeTo(shellMain,shellT,V(0,1.4,0));fadeTo(shellSrc,shellT,V(0,1.4,0));
    for(const k in EXP)MOD[k].g.position.copy(EXP[k]).multiplyScalar(explode);
    housingMat.opacity=lerp(1,0.1,housingT);housingMat.depthWrite=housingT<0.5;housingEdge.userData.k=lerp(1,0.55,housingT);
    // the laser and the light path
    laserLine.visible=runT>0.01;laserLine.material.opacity=runT*lerp(.5,.85,night)*(0.75+0.25*Math.sin(time*40));
    {let D;if(p<.44)D=lightPath.len*sstep(.39,.425,p);else if(p<.555)D=lightPath.c[2];else D=lerp(lightPath.c[2],lightPath.len,sstep(.555,.64,p));
     const key=Math.round(D*400);
     if(key!==beamKey&&D>0.001){beamKey=key;const pts=[LPATH[0]];for(let i=1;i<LPATH.length;i++){if(lightPath.c[i]<=D)pts.push(LPATH[i]);else{pts.push(LPATH[i-1].clone().lerp(LPATH[i],(D-lightPath.c[i-1])/(lightPath.c[i]-lightPath.c[i-1])));break;}}
       if(pts.length<2)pts.push(LPATH[0].clone());beam.geometry.setPositions(pts.flatMap(v=>[v.x,v.y,v.z]));beam.computeLineDistances();}
     beam.visible=runT>0.01&&D>0.001;beam.material.opacity=runT*lerp(.8,1,night);beam.material.color.set(night>.5?0xb49bff:0x7a52d6);
     beamPrev.visible=runT>0.01;beamPrev.material.opacity=runT*0.28*sstep(.42,.45,p);beamPrev.material.color.copy(beam.material.color);
     // light left after each reflection
     const n=REFL.filter(i=>lightPath.c[i]<=D+1e-6).length;const left=Math.pow(0.7,n);
     if(p>.55&&p<.67){gaugeFill.style.width=(left*100).toFixed(1)+'%';const s=txt('mirrors.gauge.value',{pct:left>=0.1?Math.round(left*100):(left*100).toFixed(1),n});if(gaugeVal.textContent!==s)gaugeVal.textContent=s;}}
    // the source: droplets, pulses, plasma
    {const topY=2.26,botY=0.98;const fe=fire.on?nowS()-fire.t0:-1;if(fe>4.6)fire.on=false;
     const a=drops.geometry.attributes.position.array;
     for(let i=0;i<N_DROP;i++){let y=topY-((i/N_DROP+tt*0.55)%1)*(topY-botY);if(fire.on)y=i===0?lerp(topY,P0.y,sstep(0,1.4,fe)):-99;a.set([P0.x,y,0],i*3);}
     drops.geometry.attributes.position.needsUpdate=true;drops.visible=runT>0.01&&!(fire.on&&fe>1.55);
     drops.material.opacity=runT;drops.material.size=lerp(0.03,0.02,srcT);drops.material.color.set(night>.5?'#d2f7ff':'#7d8796');
     let pl=0,ps=0.32,pulse=0,pc=0xffd08a;
     if(fire.on){
       if(fe>1.4&&fe<1.62){pulse=Math.sin(Math.PI*(fe-1.4)/0.22);pc=0xffb35c;}
       if(fe>2.55&&fe<2.8){pulse=Math.sin(Math.PI*(fe-2.55)/0.25);pc=0xfff0c8;}
       const flat=sstep(1.55,2.5,fe)*(1-sstep(2.6,2.7,fe));pancake.visible=fe>1.55&&fe<2.7;pancake.scale.set(lerp(1,4.5,flat),lerp(1,0.25,flat),lerp(1,4.5,flat));
       pancake.material.emissiveIntensity=night*0.3+pulse;
       if(fe>2.6){const k=sstep(2.6,2.75,fe)*(1-sstep(2.9,4.2,fe));pl=k;ps=lerp(0.4,1.3,k);}
       const sh=sstep(2.7,4.0,fe);euvShell.visible=fe>2.7&&fe<4.1;euvShell.scale.setScalar(Math.max(1e-3,sh*0.62));euvShell.material.opacity=(1-sh)*0.35;
       let ph='run';for(const [t,k] of FIRE_PH){if(fe<t){ph=k;break;}}if(fe>=4.3)ph='run';
       const s=txt('light.status.'+ph);if(fireTxt.textContent!==s)fireTxt.textContent=s;fireStatus.className='status'+(ph==='run'?'':' warn');
     }else{pancake.visible=false;euvShell.visible=false;
       const fl=Math.random();pl=runT*(0.55+0.45*fl)*lerp(0.5,1,night);ps=0.26+0.1*fl;
       const s=txt('light.status.run');if(fireTxt.textContent!==s)fireTxt.textContent=s;fireStatus.className='status';}
     plasma.material.opacity=pl;plasma.material.size=ps;plasma.visible=pl>0.01;
     pulseLine.visible=pulse>0.01;pulseLine.material.opacity=pulse;pulseLine.material.color.setHex(pc);
     if(fire.on&&fe>2.55&&fe<3.2)bloom.strength+=night*1.2*(1-sstep(2.8,3.2,fe));}
    // exposure: the wafer races under the slit, field after field
    {const nLit=Math.floor(expT*FIELDS.length),cur=Math.min(FIELDS.length-1,nLit),active=expT>0.001&&expT<0.999;
     const f=FIELDS[cur],s=Math.sin(tt*6),on=sstep(.6,.618,p);
     wafG.position.set(WAF.x-f.x*on,0,(-f.z+s*0.0165*(active?1:0))*on);
     retG.position.z=-4*s*0.0165*(active?1:0)*on;
     FIELDS.forEach((q,k)=>{if(k<nLit)tmpC.copy(night>.5?C_DONE_N:C_DONE_D);else if(k===cur&&active)tmpC.copy(C_EXP).multiplyScalar(0.8+0.4*beat);else tmpC.copy(BLACK);fieldMesh.setColorAt(k,tmpC);});
     fieldMesh.instanceColor.needsUpdate=true;fieldMesh.material.opacity=on*lerp(.7,.95,night);fieldMesh.material.blending=night>.5?THREE.AdditiveBlending:THREE.NormalBlending;}
  }

  /* ---------------- NANO ---------------- */
  if(W==='nano'){
    // one layer, step by step
    LB.visible=layerT>0.01||cam.t.x<800;
    if(layerT>0.3){const n=nowS();if(n-layer.lastClick>5&&n-layer.t0>1.9&&document.visibilityState==='visible'&&!reduceMotion)layerNext(false);}
    const s=layer.s,k=clamp((nowS()-layer.t0)/0.85,0,1),e=k*k*(3-2*k);
    const at=(i)=>s>i?1:(s===i?e:0);
    const dep=at(1),coat=at(2),exposeA=s===3?Math.sin(Math.PI*e):0,exposed=at(3),dev=at(4),etch=at(5),strip=at(6),fill=at(7),pol=at(8);
    dKeep.forEach(m=>setSlab(m,0,HD*dep));dTr.forEach(m=>setSlab(m,0,HD*dep*(1-etch)));
    rKeep.forEach(m=>setSlab(m,HD,HD+HR*coat*(1-strip)));rExp.forEach(m=>setSlab(m,HD,HD+HR*coat*(1-dev)));
    resistExpMat.emissiveIntensity=night*0.22+exposed*(1-dev)*lerp(0.4,1.2,night);
    resistExpMat.color.copy(tmpC.set('#e0a35a').lerp(new THREE.Color('#9b7dff'),exposed*0.7)).lerp(new THREE.Color(night>.5?'#2a1840':'#9b7dff'),night*0.5);
    cuTr.forEach(m=>setSlab(m,HD*(1-fill),HD));setSlab(cuOver,HD,HD+8*fill*(1-pol));
    setSlab(padG,HD+8+60*(1-Math.sin(Math.PI*clamp(pol*1.2,0,1))),HD+18+60*(1-Math.sin(Math.PI*clamp(pol*1.2,0,1))));padG.visible=s===8&&k<1;padG.position.x=Math.sin(tt*8)*12;
    beamMat.opacity=exposeA*lerp(.35,.8,night);beams.forEach(b=>b.visible=exposeA>0.01);maskG.visible=false;
    const names=txt('layer.step.'+s);const st=txt('layer.status',{n:s,total:STEPS,name:names});if(layerTxt.textContent!==st)layerTxt.textContent=st;
    // transistor
    txT+=(txMode-txT)*(1-Math.exp(-dt*6));
    sheets.visible=txT<0.5;fin.visible=txT>=0.5;const pop=1-Math.abs(txT-0.5)*2;sheets.scale.setScalar(1-0.15*pop);fin.scale.setScalar(1-0.15*pop);
    gateFront.position.z=gateOpen*34;gateFrontMat.opacity=spFrontMat.opacity=1-gateOpen;gateFrontMat.depthWrite=spFrontMat.depthWrite=gateOpen<0.5;gateFront.visible=gateOpen<0.995;gateEdgeF.userData.k=1-gateOpen;
    gateMat.opacity=lerp(1,0.7,gateOpen);
    {const el=trT*(1-sstep(.875,.89,p));electrons.visible=el>0.01;
     if(electrons.visible){const a=electrons.geometry.attributes.position.array;
       for(let i=0;i<N_EL;i++){const [s1,s2,s3,s4]=elSeed[i];const x=-62+((s1+tt*0.3*(0.7+s2*0.6))%1)*124;
         let y,z;if(txT<0.5){y=[9,20,31][s4]+(s2-0.5)*3;z=(s3-0.5)*26;}else{y=4+s2*37;z=(s3-0.5)*6;}a.set([x,y,z],i*3);}
       electrons.geometry.attributes.position.needsUpdate=true;electrons.material.opacity=el*lerp(.6,1,night);electrons.material.color.set(night>.5?'#8fe6ff':'#2f7fc1');}}
    // wiring floors appear one after another, then the backside, then the flip
    wireLayers.forEach((g,i)=>{const s2=sstep(.872+i*0.0036,.879+i*0.0036,p);g.scale.set(1,Math.max(1e-3,s2),1);g.visible=s2>0.002;});
    ghostMat.opacity=sstep(.9,.915,p)*lerp(.12,.25,night);ghostMat.color.copy(EDGE_DAY).lerp(EDGE_NIGHT,night);
    backG.visible=backT>0.01;backG.scale.set(1,Math.max(1e-3,backT),1);
    stackPivot.rotation.z=Math.PI*flip;
  }

  /* ---------------- PACKAGE ---------------- */
  if(W==='pkg'){
    const gap=1+cutT*0.18;
    DIES.forEach((d,k)=>{const hero=HERO_D.includes(d);o3.position.set(WC.x+d.x*gap,0.0012,WC.z+d.z*gap);o3.rotation.set(0,0,0);o3.scale.setScalar(hero&&pickT>0.001?1e-4:1);o3.updateMatrix();dies.setMatrixAt(k,o3.matrix);
      o3.position.y=0.0018;o3.position.x+=0.006;o3.position.z+=0.009;o3.scale.setScalar(hero&&pickT>0.001?1e-4:1);o3.updateMatrix();dieTest.setMatrixAt(k,o3.matrix);});
    dies.instanceMatrix.needsUpdate=dieTest.instanceMatrix.needsUpdate=true;
    dieTest.material.opacity=sstep(0,.3,testT)*(1-sstep(.85,1,cutT))*0.9;dieTest.visible=dieTest.material.opacity>0.01;
    HERO_D.forEach((d,k)=>{const m=heroDies[k];m.visible=pickT>0.001;const e=softEase(clamp(pickT*1.15-k*0.15,0,1));
      pv.set(WC.x+d.x*gap,0.0012,WC.z+d.z*gap);m.position.copy(pv).lerp(DIE_SLOT[k],e);m.position.y+=Math.sin(Math.PI*e)*0.06;m.rotation.set(0,Math.sin(Math.PI*e)*0.6,0);});
    ipG.visible=pickT>0.05;ipG.scale.setScalar(Math.max(1e-3,sstep(0,.3,pickT)));ipG.position.set(PKC.x*(1-ipG.scale.x),0,0);
    hbmG.forEach((g,k)=>{const e=softEase(clamp(hbmT*1.5-k*0.06,0,1));g.visible=hbmT>0.01;g.position.copy(g.userData.p).add(tmpV.set(0,(1-e)*0.05,0));});
  }

  /* ---------------- MAP ---------------- */
  if(W==='map'){
    landDots.material.color.set(night>.5?'#3fb6ff':'#8d887f');landDots.material.opacity=mapT*lerp(.75,.55,night)+0.15;
    coastL.material.color.copy(EDGE_DAY).lerp(EDGE_NIGHT,night);borderL.material.color.copy(coastL.material.color);
    coastL.material.opacity=lerp(.5,.6,night);borderL.material.opacity=lerp(.25,.35,night);
    leadMat.opacity=mapT*0.7;leadMat.color.set(night>.5?'#8eb4cf':'#5f5b54');
    pinMat.color.set(night>.5?'#ffb35c':'#cf5f27');
    SUP.forEach(s=>{const sel=s.id===supSel;s.lead.material=sel?leadSel:leadMat;s.g.children.forEach(c=>{if(c.isMesh)c.scale.setScalar(sel?1.6+0.3*beat:1);});});
    leadSel.opacity=mapT;leadSel.color.set(night>.5?'#ffb35c':'#cf5f27');
    pinRings.material.opacity=mapT*(0.35+0.4*beat)*night;pinRings.material.size=(isMobile?80:60);
    arcIn.opacity=arcOut.opacity=mapT*lerp(.55,.8,night);arcIn.color.set(night>.5?'#4fd1ff':'#2f7fc1');arcOut.color.set(night>.5?'#ffb35c':'#cf5f27');
    const a=arcDots.geometry.attributes.position.array;ARCS.forEach((arc,k)=>{for(let j=0;j<3;j++){along(arc.path,(j/3+tt*0.12+k*0.17)%1,pv);a.set([pv.x,pv.y,pv.z],(k*3+j)*3);}});
    arcDots.geometry.attributes.position.needsUpdate=true;arcDots.material.opacity=mapT*night;arcDots.visible=night>0.05;
  }

  /* camera */
  cam.d*=clamp(Math.sqrt(1.5/camera.aspect),1,1.9);   // step back on narrow screens
  mx+=(ptx-mx)*(1-Math.exp(-dt*2));my+=(pty-my)*(1-Math.exp(-dt*2));
  const sway=reduceMotion?0:1;
  const az=(cam.az+sway*(Math.sin(time*.13)*1.2+mx*2.2))*DEG,el=clamp(cam.el+sway*(Math.sin(time*.1)*.6-my*1.6),1,88)*DEG;
  camera.position.set(cam.t.x+cam.d*Math.cos(el)*Math.sin(az),cam.t.y+cam.d*Math.sin(el),cam.t.z+cam.d*Math.cos(el)*Math.cos(az));
  camera.lookAt(cam.t);
  if(!isMobile&&!QS.has('noshift')){const w=innerWidth,h=innerHeight;camera.setViewOffset(w,h,-w*0.13,0,w,h);}
  else if(isMobile){const w=innerWidth,h=innerHeight;camera.setViewOffset(w,h,0,h*lerp(-0.15,0.17,sstep(0.03,0.08,p)),w,h);}
  camera.near=cam.d*0.02;camera.far=cam.d*60+60*(W==='fab'?1:0)+cam.d;camera.updateProjectionMatrix();
  {const fk=W==='fab'?sstep(0.02,0.6,cam.d):1;scene.fog.near=cam.d*1.6+2*fk*(W==='fab'?1:0);scene.fog.far=cam.d*(W==='map'?14:8)+(W==='fab'?40*fk:0);}

  /* shadow frustum follows the subject */
  {const s=W==='fab'?clamp(cam.d*1.1,0.5,320):cam.d*1.1;const L2=cam.d*3+(W==='fab'?12:cam.d);
   sun.target.position.copy(cam.t);sun.position.copy(cam.t).addScaledVector(SUN_DIR,L2);
   const sc=sun.shadow.camera;sc.left=-s;sc.right=s;sc.top=s;sc.bottom=-s;sc.near=Math.max(L2*0.001,L2-s*2.5);sc.far=L2+s*2.5;sc.updateProjectionMatrix();
   sun.shadow.normalBias=s*0.0015;sun.castShadow=W!=='map';}

  /* lens and the zoom-through veil */
  {const base=W==='fab'?0.3+0.35*sstep(4,14,cam.d):W==='map'?0.55:W==='pkg'?0.35:0.2;
   lens.uniforms.amount.value=base*(1-0.4*night)*(1-srcT*0.6);lens.uniforms.vign.value=lerp(.28,.65,night);}
  warpEl.style.opacity=cam.warp;warpEl.style.background='#'+scene.background.getHexString();

  /* call-outs */
  labelsT+=((labelsOn?1:0)-labelsT)*(1-Math.exp(-dt*8));
  const cardRects=cards.filter(c=>+c.el.style.opacity>0.3).map(c=>c.el.getBoundingClientRect());
  for(const c of CALLOUTS){
    let o=c.world===W?labelsT*sstep(c.a,c.a+0.012,p)*(1-sstep(c.b-0.012,c.b,p))*(1-cam.warp):0;
    if(o<0.01){if(c.vis){c.el.style.opacity=0;c.vis=false;}continue;}
    tmpV.copy(typeof c.pos==='function'?c.pos():c.pos).project(camera);
    if(tmpV.z>1||Math.abs(tmpV.x)>1.05||Math.abs(tmpV.y)>1.05){if(c.vis){c.el.style.opacity=0;c.vis=false;}continue;}
    const sx=(tmpV.x+1)/2*innerWidth,sy=(1-tmpV.y)/2*innerHeight;
    if(!c.w)c.w=c.el.offsetWidth||120;
    const Lx=sx-c.w/2-6,Rx=sx+c.w/2+6,T=sy-52,Bm=sy+6;
    let clash=T<62||Lx<8||Rx>innerWidth-8||(Rx>innerWidth-150&&Math.abs(sy-innerHeight/2)<130)||(Lx<230&&Bm>innerHeight-110);
    for(const r of cardRects){if(Rx>r.left&&Lx<r.right&&Bm>r.top&&T<r.bottom){clash=true;break;}}
    c.fade=(c.fade??1)+((clash?0:1)-(c.fade??1))*(1-Math.exp(-dt*10));o*=c.fade;
    c.vis=true;c.el.style.opacity=o;c.el.style.left=sx+'px';c.el.style.top=sy+'px';
  }
  /* supplier tags on the map */
  {const show=W==='map'?sstep(1.076,1.09,p)*(1-sstep(1.14,1.15,p)):0;
   supLayer.style.pointerEvents=show>0.5?'auto':'none';
   for(const s of SUP){if(show<0.01){s.el.style.opacity=0;continue;}tmpV.copy(s.labV).project(camera);s.el.style.left=((tmpV.x+1)/2*innerWidth)+'px';s.el.style.top=((1-tmpV.y)/2*innerHeight)+'px';s.el.style.opacity=show;}}
  /* HUD */
  for(const c of cards){const o=sstep(c.a,c.a+0.016,p)*(1-sstep(c.b-0.016,c.b,p));c.el.style.opacity=o;c.el.style.transform=`translateY(calc(${isMobile?'0px':'-50%'} + ${(1-o)*18}px))`;c.el.classList.toggle('on',o>.5);}
  hint.style.opacity=1-sstep(.005,.03,p);
  let on=0;navBtns.forEach((b,i)=>{if(p>=parseFloat(b.dataset.go)-0.03)on=i;});navBtns.forEach((b,i)=>b.classList.toggle('on',i===on));
  const fw=2*cam.true*Math.tan(camera.fov*Math.PI/360)*camera.aspect*clamp(Math.sqrt(1.5/camera.aspect),1,1.9);
  const sv='≈ '+fmtLen(fw);if(scaleVal.textContent!==sv)scaleVal.textContent=sv;

  composer.render(dt);
  if(++frames===3){document.getElementById('veil').classList.add('gone');window.__ready=true;
    if(QS.has('go')&&FORCE_P===null)setTimeout(()=>{pS=parseFloat(QS.get('go'));goTo(pS,false);},60);}
  requestAnimationFrame(frame);
}
const gaugeFill=document.getElementById('gaugeFill'),gaugeVal=document.getElementById('gaugeVal');
requestAnimationFrame(frame);
if(QS.has('debug')) window.__demo={fire,layer,layerNext,selectSup,cam};
