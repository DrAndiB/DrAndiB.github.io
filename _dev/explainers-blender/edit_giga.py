"""Makes the test page demos/ai-gigafactory-blender/ from the listed page. Always starts from the listed files, so it can be run again."""
from pagetools import Page

P = Page('ai-gigafactory', 'gigafactory.js', 'ai-gigafactory'); sub, cut = P.sub, P.cut
sub("import LAND_B64 from './land.js';", "import LAND_B64 from '../ai-gigafactory/land.js';\nimport { loadKit } from '../explainer-kit/kit.js';")

# ---- the parts and their colours
sub("/* ---------------- geometry bucket", """/* ---------------- parts modelled in Blender ---------------- */
const kit=await loadKit('giga',[
  // name, model colour, blueprint colour, glow, roughness, metalness, share of the temperature tint
  ['white','#f4f2ed','#0b1424','#000000',.86,0,1],['light','#e3e0d9','#0a1221','#000000',.86,0,1],['grey','#c8c4bc','#0d182b','#000000',.86,0,1],['dark','#9a968e','#13213a','#000000',.8,0,1],
  ['metal','#cfccc6','#101b30','#000000',.42,.08,1],['plate','#e0cdb8','#161c2c','#000000',.5,.1,1],['board','#dcd8ca','#0a1426','#000000',.7,0,1],['gap','#948e83','#050b16','#000000',.85,0,1],
  ['cold','#2f7fc1','#0c2a48','#2f9be6',.5,0,0],['warm','#d9643a','#3a1a10','#ff7a3d',.5,0,0],['led','#58c48c','#0d3a2a','#59e0ff',.6,0,0],['chip','#aaa8a6','#13213a','#000000',.55,0,1],
  ['hbm','#d6d9de','#13213a','#59e0ff',.4,.1,0],['substrate','#a59f91','#0b1424','#000000',.7,0,0],['interposer','#bfc6cf','#0d1a30','#000000',.45,.1,0],['cable','#b4b2ab','#0d2036','#000000',.7,0,1],
]).catch(e=>{document.getElementById('veil').textContent='The 3D model could not be loaded. Please reload the page.';throw e;});
const SLOT=kit.extras,at=(x,y,z)=>new THREE.Matrix4().makeTranslation(x,y,z);

/* ---------------- geometry bucket""")

# ---- racks seen from afar: the same fronts, drawn
cut("function rackFace(g,w,h,em){", "const rackMap=", """const SLOT_KIND=[...Array(2).fill('p'),...Array(8).fill('c'),...Array(9).fill('s'),...Array(10).fill('c'),...Array(2).fill('p'),'n','b'];
function rackFace(g,w,h,em){
  g.fillStyle=em?'#000':'#f4f2ed';g.fillRect(0,0,w,h);const X=x=>(x+.5)*w,Y=y=>(1-y/2.3)*h,R=(x0,y0,x1,y1,c)=>{g.fillStyle=c;g.fillRect(X(x0),Y(y1),X(x1)-X(x0),Y(y0)-Y(y1));};
  if(!em)R(-.456,.09,.456,2.21,'#8d877d');
  SLOT_KIND.forEach((k,i)=>{const y=SLOT.slot0+i*SLOT.pitch,m=y+.029,led=()=>{for(const x of [-.392,-.372])R(x-.007,m+.006,x+.007,m+.017,em?'#bff3ff':'#58c48c');};
    if(em){led();return;}
    R(-.45,y,.45,y+.0576,{c:'#e3e0d9',s:'#9a968e',p:'#c8c4bc',n:'#c8c4bc',b:'#c8c4bc'}[k]);
    if(k==='c'){for(const x of [-.33,-.286,.286,.33])R(x-.014,m-.009,x+.014,m+.009,'#8a857c');for(let j=0;j<8;j++)R(-.0955+j*.025,m-.019,-.0795+j*.025,m+.019,'#c3bfb6');for(const s of [-.19,.19])R(s-.055,m-.018,s+.055,m+.018,'#b9b5ac');}
    if(k==='s')R(-.33,m-.014,.33,m+.014,'#7b776f');if(k==='p')for(let j=0;j<6;j++)R(-.385+j*.132,m-.018,-.275+j*.132,m+.018,'#aeaaa1');if(k==='n')R(-.3,m-.02,.3,m+.02,'#8a857c');led();});
}
""")
sub("canvasTex(128,256,(g,w,h)=>rackFace(g,w,h,false))", "canvasTex(512,1024,(g,w,h)=>rackFace(g,w,h,false))"); sub("canvasTex(128,256,(g,w,h)=>rackFace(g,w,h,true))", "canvasTex(256,512,(g,w,h)=>rackFace(g,w,h,true))")

# ---- the open hall
sub("for(const z of ROWS) B.add(box(1,2.3,1.2),M.dark,HX+36.2,FLOOR+1.15,z);\n", "")
sub("  B.add(box(1.4,2.2,2.2),M.grey,HX-39.6,FLOOR+1.1,HZ+c);\n  for(const s of [-1,1]) B.add(box(70,0.08,0.55),M.light,HX,FLOOR+2.55,HZ+c+s*1.2,{edges:false});\n", "")
sub("B.add(cyl(.14,.14,HERO_IN_L,10),mat", "B.add(cyl(.14,.14,HERO_IN_L,28),mat")

# ---- racks near the open one are modelled; the plain box stays inside them as the thing that is clicked
sub("""if(r.hero){m4.makeScale(0,0,0);} else {m4.makeTranslation(r.x,FLOOR+1.15,r.z); eg.push""", """r.near=!r.hero&&r.z===HZ+11.7&&Math.abs(r.x-HX+4.5)<8.5;if(r.hero){m4.makeScale(0,0,0);} else if(r.near){m4.makeScale(.99,.925,.95).setPosition(r.x,FLOOR+1.15,r.z-.03);} else {m4.makeTranslation(r.x,FLOOR+1.15,r.z); eg.push""")
cut("/* hero rack, detailed */", "/* substation, pylons, buildings */", """/* the open rack, its tray and the GPU package */
const RACK=V(HX-4.5,FLOOR,HZ+11.7);
const heroRack=new THREE.Group();heroRack.position.copy(RACK);campus.add(heroRack);
const TRAY_Y=SLOT.slot0+SLOT.hero*SLOT.pitch,SLIDE=0.75,GPU_L=V(...SLOT.gpu);
const NEAR=RACKS.filter(r=>r.near),near=kit.copies('near',NEAR.map(r=>at(r.x,FLOOR,r.z)),emat);campus.add(near.g);NEAR.forEach((r,i)=>near.mesh.setColorAt(i,new THREE.Color(1,1,1)));
const rackK=kit.part('rack',emat);heroRack.add(rackK.g);
near.mesh.renderOrder=-3;rackK.g.children[0].renderOrder=-3;   // front row first, so that nothing behind it is painted for nothing
const tray=new THREE.Group();tray.position.set(0,TRAY_Y,0);heroRack.add(tray);
const trayK=['tray','boards','under'].map(n=>{const k=kit.part(n,emat,{},{pictured:n==='boards',cast:n==='tray'});tray.add(k.g);return k;});
const pkgG=new THREE.Group();pkgG.position.copy(GPU_L);tray.add(pkgG);
const pkgK=['pkg','base'].map(n=>{const k=kit.part(n,emat,{},{pictured:n==='base',cast:n==='pkg'});pkgG.add(k.g);return k;});
{const TB=new Bucket();for(const [x,y,z] of SLOT.die)TB.add(box(.0254,.0013,.0324),dieMat,x,y+.00065,z);TB.build(pkgG);}
const heroPlate=kit.part('plate',emat,{transparent:true});heroPlate.g.position.set(GPU_L.x,SLOT.plate,GPU_L.z);tray.add(heroPlate.g);
const GPU_W=RACK.clone().add(V(GPU_L.x,TRAY_Y+GPU_L.y+.0048,GPU_L.z+SLIDE));
const TRAY_W=RACK.clone().add(V(0,TRAY_Y,SLIDE));

/* hall fittings: hoses to the racks, pipe stands, flanges, cable trays, cooling units, leaf switches */
const FAR=PAIRS.slice(0,3),LAST=PAIRS.slice(3),span=(n,x0,dx,pairs=PAIRS)=>pairs.flatMap(c=>Array.from({length:n},(_,i)=>at(HX+x0+i*dx,FLOOR,HZ+c)));
const fittings=[['drop',span(35,-34,2,LAST)],['dropfar',span(35,-34,2,FAR)],['flangefar',span(6,-25,10,FAR)],['stand',span(7,-30,10)],['flange',span(6,-25,10,LAST)],['cdu',span(1,-39.6,0)],
  ['ctray',ROWS.flatMap(z=>Array.from({length:14},(_,i)=>at(HX-32.5+i*5,FLOOR,z)))],['leaf',ROWS.map(z=>at(HX+36.2,FLOOR,z))]].map(([n,m])=>{const k=kit.copies(n,m,emat,{},{cast:!n.startsWith('drop')});k.far=n.endsWith('far');k.mesh.renderOrder=-2;campus.add(k.g);return k;});
const tileMat=emat(0);
{const pts=[];for(let x=-41;x<=41;x+=1.2)pts.push(V(HX+x,FLOOR+.003,HZ-15),V(HX+x,FLOOR+.003,HZ+15.6));for(let z=-15;z<=15.6;z+=1.2)pts.push(V(HX-41.4,FLOOR+.003,HZ+z),V(HX+41.4,FLOOR+.003,HZ+z));campus.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),tileMat));}

""")

# ---- moving things
sub("roofEdge.userData.k=1-roofT;plateEdge.userData.k=1-plateT;", "roofEdge.userData.k=1-roofT;")
sub("  /* palette */\n", """  /* modelled parts: shown only where the camera can see them; fine lines fade from afar */
  {const far=sstep(5,45,cam.d),mid=sstep(1.2,5,cam.d),open=roofT>.01,hall=open&&!(p>.625&&p<.835);
   near.set(open?1:0,.45*(1-far),1-.45*far);rackK.set(open?1:0,.8*(1-sstep(4,14,cam.d)));trayK.forEach((k,i)=>k.set(open&&cam.d<30&&(i===0||trayT>.001)?1:0,1-sstep(1.5,6,cam.d)));for(const k of pkgK)k.set(plateT>.001?1:0,1);heroPlate.set(open?1-plateT:0,1-sstep(1.5,6,cam.d));
   for(const k of fittings)k.set(hall&&!(k.far&&p>.57)||hall&&p>.8?1:0,.6*(1-far),1-.65*far);tileMat.userData.k=hall?.5*(1-far)*mid:0;}
  /* palette */
""")
sub("  M.tubeC.emissiveIntensity=M.tubeW.emissiveIntensity=night*0.12;", "  {const w=lerp(night*.12,pg*.7,sstep(1.5,4,cam.d));kit.update(thermal,night,{cold:w,warm:w,led:night*3,hbm:night*.10});}\n  ")
sub("  heroPlate.position.y=0.031+plateT*0.12;plateMat.opacity=1-plateT;heroPlate.visible=plateT<0.995;\n", """  heroPlate.g.position.y=SLOT.plate+plateT*0.12;
  // the shadows change only with the scroll position, or while the trucks are in view
  if(night<.99&&(Math.abs(p-shadowP)>2e-5||cam.d!==shadowD||p<.27||p>.98)){renderer.shadowMap.needsUpdate=true;shadowP=p;shadowD=cam.d;}else if(night>=.99)shadowP=-1;
""")
sub("  racks.instanceColor.needsUpdate=true;\n", "  racks.instanceColor.needsUpdate=true;\n  NEAR.forEach((r,i)=>{const k=RACKS.indexOf(r);racks.getColorAt(k,tmpC);near.mesh.setColorAt(i,tmpC);});near.mesh.instanceColor.needsUpdate=true;\n")
sub("let pS=FORCE_P??0,", "renderer.shadowMap.autoUpdate=false;let shadowP=-1,shadowD=0;\nlet pS=FORCE_P??0,")

sub('m.visible=m.opacity>0.003;', 'm.visible=m.opacity>0.055;')          # lines too faint to be seen still cost time on weak graphics
# ---- phones: the card hid the racks that its text asks to be tapped, so the picture moves up there
sub("(1-sstep(.81,.85,p))),0,w,h);}", "(1-sstep(.81,.85,p))),0,w,h);}\n  else if(isMobile)camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*.23*trainT,innerWidth,innerHeight);")

# ---- labels
sub("RACK.clone().add(V(0.25,0.15+3*TRAY_DY+0.05,0.57))", "RACK.clone().add(V(0.21,SLOT.slot0+6.8*SLOT.pitch,0.575))"); sub("RACK.clone().add(V(0.25,0.15+8.5*TRAY_DY+0.05,0.57))", "RACK.clone().add(V(0.21,SLOT.slot0+15.8*SLOT.pitch,0.575))")
sub("TL(-0.2,0.045,-0.18)", "TL(-0.2,0.034,-0.18)"); sub("TL(0.2,0.045,0.22)", "TL(0.2,0.034,0.22)"); sub("TL(-0.2,0.037,-0.43)", "TL(-0.2,0.034,-0.43)"); sub("TL(0.3,0.045,-0.43)", "TL(0.283,0.0135,-0.43)"); sub("TL(-0.17,0.052,0.0)", "TL(-0.118,0.053,0.0)")
sub("V(0.042,-0.0005,0.021)", "V(0.033,0.0005,0.0225)"); sub("V(-0.047,-0.002,-0.046)", "V(-0.046,-0.0015,-0.046)")
P.write('The AI Gigafactory', 'procedural geometry', 'racks, compute tray and GPU package modelled in Blender', ['giga.glb'])
