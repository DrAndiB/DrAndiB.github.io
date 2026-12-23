"""Makes the test page demos/chip-factory-blender/ from the listed page. Always starts from the listed files, so it can be run again."""
from pagetools import Page

P = Page('chip-factory', 'chip.js', 'ai-gigafactory'); sub, cut = P.sub, P.cut
sub("from './europe.js';", "from '../chip-factory/europe.js';\nimport { loadKit } from '../explainer-kit/kit.js';")

# ---- the parts and their colours
sub("/* ---------------- geometry bucket", """/* ---------------- parts modelled in Blender ---------------- */
const kit=await loadKit('chips',[
  // name, model colour, blueprint colour, glow, roughness, metalness
  ['white','#f4f2ed','#0b1424','#000000',.86,0],['light','#e3e0d9','#0a1221','#000000',.86,0],['grey','#c8c4bc','#0d182b','#000000',.86,0],['dark','#9a968e','#13213a','#000000',.8,0],
  ['metal','#cfccc6','#101b30','#000000',.42,.08],['gap','#948e83','#050b16','#000000',.85,0],['mirror','#d5d3e6','#1d3557','#9b7dff',.22,.15],['collector','#d9dbe3','#141e3a','#9b7dff',.25,.15],
  ['pod','#c3ccd4','#0f1d33','#000000',.5,0],['hero','#cf5f27','#3a1a10','#ffb35c',.5,0],['silicon','#bcc3ce','#13213a','#000000',.35,.1],['led','#58c48c','#0d3a2a','#59e0ff',.6,0],
  ['hbm','#d6d9de','#13213a','#59e0ff',.4,.1],['substrate','#a59f91','#0b1424','#000000',.7,0],['interposer','#bfc6cf','#0d1a30','#000000',.45,.1],['screen','#8aa3b5','#0c2438','#8fe6ff',.4,0],
],{picture:false}).catch(e=>{document.getElementById('veil').textContent='The 3D model could not be loaded. Please reload the page.';throw e;});
const at=(x,y,z,ry=0)=>new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z);
function put(parent,name,o,x=0,y=0,z=0,ry=0,how){const k=kit.part(name,emat,o,how);k.g.position.set(x,y,z);k.g.rotation.y=ry;parent.add(k.g);return k;}

/* ---------------- geometry bucket""")

# ---- cleanroom: tools, load ports, the two other scanners, wafer start
cut("function toolFace(g,w,h,em){", "/* ---------------- lights", "\n"); sub("  toolFront.emissiveIntensity=night*(1.0+0.3*beat);ffuMat", "  ffuMat")
cut("{const geo=box(1,1,1),m4=new THREE.Matrix4(),eg=[]", "/* overhead rail loop", """const toolK=kit.copies('tool',TOOLS.map(t=>new THREE.Matrix4().compose(V(t.x,FLOOR,t.z),new THREE.Quaternion().setFromAxisAngle(V(0,1,0),t.face>0?0:Math.PI),V(t.w,t.h,t.d))),emat);fab.add(toolK.g);

""")
cut("for(const z of [10.5,-0.5]){bx(FB", "// spur rail over", ""); sub("bx(FB,M.white,WS.x-2.2,FLOOR,30,WS.x+2.2,FLOOR+3.2,32.5);\nbx(FB,M.grey,WS.x-0.55,FLOOR,28.7,WS.x+0.55,FLOOR+1.0,29.9);\n", """const SIB=[10.5,-0.5],ROW=TOOLS.filter(t=>t.z===31).map(t=>t.x);
const roomK=[kit.copies('shell',SIB.map(z=>at(SC.x,FLOOR,z)),emat),kit.copies('shellsrc',SIB.map(z=>at(SC.x,FLOOR,z)),emat),
  kit.copies('port',[...SIB.map(z=>at(SC.x+5.3,FLOOR,z,-Math.PI/2)),...ROW.map(x=>at(x,FLOOR,29)),at(WS.x,FLOOR,29)],emat),
  kit.copies('pod',ROW.filter(x=>![10.4,29,47.6].some(s=>Math.abs(x-s)<1)&&x>3).map(x=>at(x,FLOOR+1.17,29)),emat)];roomK.forEach(k=>fab.add(k.g));
const startK=put(fab,'start',{},WS.x,FLOOR,WS.z);
""")

# ---- the scanner
cut("/* modules, each its own group", "const waferMat=", """/* modules, each its own group so the machine can come apart; box: a closed housing that fades once the light is on */
const MOD={};
for(const [n,box] of [['src','vessel'],['ill','illbox'],['ret'],['pob','pobcan'],['ws'],['wh'],['rh']]){const g=new THREE.Group();scn.add(g);MOD[n]={g,k:put(g,n),box:box&&put(g,box,{transparent:true})};}
put(MOD.wh.g,'port',{},5.3,0,0,-Math.PI/2);const postK=put(MOD.src.g,'posts',{transparent:true});   // front posts, which would stand before the light source
const retG=new THREE.Group();MOD.ret.g.add(retG);const maskK=put(retG,'mask');
const wafG=new THREE.Group();MOD.ws.g.add(wafG);wafG.position.set(WAF.x,0,0);const chuckK=[put(wafG,'chuck'),put(MOD.ws.g,'chuck',{},2.3)];
""")
sub("const waferMat=pmat('#5d6b86','#0b1730',{rough:.22,metal:.55,", "const waferMat=pmat('#6f7b91','#0b1730',{rough:.28,metal:.15,")
sub("{const b=new Bucket();b.add(cyl(.19,.19,.06,40),M.metal,0,1.07,0);b.add(cyl(.15,.15,.003,64),waferMat,0,1.1015,0,{edges:false});b.build(wafG);}\n", "for(const g of [wafG,chuckK[1].g]){const m=new THREE.Mesh(cyl(.15,.15,.003,96),waferMat);m.position.y=1.1015;m.receiveShadow=true;g.add(m);}\n")
cut("// wafer handler with its load port and a pod", "// the laser: an amplifier", """// the covers: these lift off
const shellK=['shell','shellsrc'].map(n=>put(scn,n,{transparent:true}));
""")
cut("{const b=new Bucket();\n bx(b,M.white,-12.5,-FLOOR+0.15", "const LASER_PTS=", "const laserK=put(scn,'laser');\n")

# ---- pods, carriers, crystal
cut("const podMat=pmat(", "const N_CAR=", "")
cut("const carriers=new THREE.InstancedMesh(", "const carSeed=", """const still=Array.from({length:N_CAR},()=>new THREE.Matrix4()),carK=kit.copies('car',still),podK=kit.copies('pod',still),carriers=carK.mesh,pods=podK.mesh;
carriers.frustumCulled=pods.frustumCulled=false;fab.add(carK.g,podK.g);
""")
cut("{const b=new Bucket();b.add(podGeo,heroPodMat,0,0,0)", "const cableMat=", "put(heroG,'hpod');put(heroCar,'car');const heroDoor=put(heroG,'hdoor').g;\n")
sub("heroPodMat.emissiveIntensity=night*0.7;", "")
cut("const siMat=pmat(", "const ingot=new THREE.Group()", ""); cut("{const b=new Bucket();b.add(cyl(.15,.15,1,40),siMat", "const N_WAF=25;", "put(ingot,'ingot');{const cone=new THREE.Group();ingotG.add(cone);put(cone,'seed');ingotG.userData.cone=cone;}\n")
sub("lerp(-0.6,-0.19,doorT)", "lerp(-0.6,-0.172,doorT)"); sub("clamp(wf*1.7-i*0.028,0,1)", "clamp(wf*1.96-i*0.04,0,1)")

# ---- one layer: copper and insulator lay in the same plane and flickered
sub("bx(b,cuMat,x-9,-32,-30,x+9,-6,30);", "bx(b,cuMat,x-9,-32,-30.25,x+9,-6,30.25);"); sub("bx(b,cuMat,x-7,-6,-7,x+7,0,7);", "bx(b,cuMat,x-7,-6,-7,x+7,.25,7);")

# ---- package
sub("{const b=new Bucket();b.add(new THREE.RingGeometry(0.19,0.23,64),M.metal,WC.x,0.001,WC.z,{rx:-Math.PI/2});b.add(cyl(.2,.2,.0006,64),pmat('#dfe3e8','#0a1426'),WC.x,0.0003,WC.z,{edges:false});\n b.add(cyl(.15,.15,.0005,64),waferMat,WC.x,0.0008,WC.z,{edges:false});b.build(pkg);}", "put(pkg,'ring',{},WC.x,0,WC.z);{const m=new THREE.Mesh(cyl(.15,.15,.0005,96),waferMat);m.position.set(WC.x,0.0008,WC.z);m.receiveShadow=true;pkg.add(m);}")
cut("const subMat=pmat(", "const ipG=", "put(pkg,'sub',{},PKC.x,0,PKC.z);\n"); cut("{const b=new Bucket();bx(b,ipMat", "const heroDies=", """put(ipG,'ip',{},PKC.x,0,PKC.z);
const HBM=kit.extras.hbm.map(([x,z])=>V(PKC.x+x,0.0055,PKC.z+z)),hbmG=HBM.map(p=>{const g=put(pkg,'hbm').g;g.userData.p=p;return g;});
""")
sub("waferMat.emissiveIntensity=night*0.03;", "waferMat.emissiveIntensity=night*(p<.2?.22:0.03);"); sub("hbmMat.emissiveIntensity=night*0.4;", ""); sub("HBM[0].clone().add(V(0,0.004,0))", "HBM[0].clone().add(V(0,0.0026,0))")

# ---- moving things
sub("  mirMat.emissiveIntensity=night*(0.06+0.12*runT);colMat.emissiveIntensity=night*(0.03+0.05*runT);", "  kit.update(0,night,{mirror:night*(0.06+0.12*runT),collector:night*(0.03+0.05*runT),hero:night*lerp(.22,.7,sstep(7,30,cam.d)),led:night*(2.4+0.6*beat),screen:night*.5,hbm:night*.08});\n  renderer.shadowMap.autoUpdate=night<.99||frames<2;   // no sun, no shadows to draw\n  ")
sub("    fadeTo(shellMain,shellT,V(0,1.4,0));fadeTo(shellSrc,shellT,V(0,1.4,0));\n", """    {const open=roofT>.01||frontT>.01,far=sstep(8,60,cam.d),fine=1-far,main=1-.55*far,inside=open&&shellT>.005?1:0,ghost=1-sstep(.445,.46,p),mist=sstep(.29,.325,p)*(1-sstep(.66,.672,p));
     for(const k of shellK){k.g.position.y=1.4*shellT;k.set(open?1-shellT:0,fine,main);k.g.children[0].castShadow=shellT<.3;}
     for(const n in MOD){const m=MOD[n];m.k.set(n==='wh'?+open:inside,(1-sstep(4,16,cam.d))*(n==='ill'?1-.75*night:1),main);if(m.box){m.box.set(inside*lerp(1,.1,housingT)*ghost,1-housingT,lerp(main,3.5,housingT));m.box.g.children[0].castShadow=housingT<.5;}}
     postK.set(inside*ghost,1,main);postK.g.children[0].castShadow=ghost>.5;maskK.set(inside,1,main);for(const k of chuckK)k.set(inside,1,main);laserK.set(+open,fine,main);startK.set(+open,1-sstep(6,30,cam.d),main);toolK.set(+open,fine*(1-.6*mist),(1-.2*far)*(1-.6*mist));roomK.forEach((k,i)=>{k.set(+open,fine*.6*(1-.6*mist),main*.8*(1-.6*mist));k.mat.userData.mist.value=.5*mist;});toolK.mat.userData.mist.value=.35*mist;}
""")
sub("    housingMat.opacity=lerp(1,0.1,housingT);housingMat.depthWrite=housingT<0.5;housingEdge.userData.k=lerp(1,0.55,housingT);\n", "")
sub("const EXP={src:V(-2.2,0,0)", "const EXP={src:V(-3.5,0,0)")          # clear of the duct of the laser
sub("m.visible=m.opacity>0.003;", "m.visible=m.opacity>0.045;")          # lines too faint to be seen still cost time on weak graphics
sub("[0.560,'fab',LW(V(-1.6,3.3,0)),3.4,18,10]", "[0.560,'fab',LW(V(-1.7,3.45,0)),2.9,-3,6]")          # between the two mirrors, so that both faces show

sub("sun.position.copy(cam.t).addScaledVector(SUN_DIR,L2);", "sun.position.copy(cam.t).addScaledVector(tmpV.copy(SUN_DIR).setZ(lerp(SUN_DIR.z,-SUN_DIR.z*1.3,sstep(.135,.15,p)*(1-sstep(.2,.222,p)))).normalize(),L2);")          # the wafer start is seen from the back, so the sun comes from there

P.write('The Chip Factory', 'procedural geometry', 'scanner, pods, tools and package modelled in Blender', ['chips.glb'])
