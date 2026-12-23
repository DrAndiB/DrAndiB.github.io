"""Turns the copy of the live page into the test page. Always starts from the live files, so it can be run again."""
import re, json, pathlib
S = pathlib.Path(__file__).resolve().parents[2] / 'demos' / 'quantum-computer'; D = S.parent / 'quantum-computer-blender'
q = (S / 'quantum.js').read_text(encoding='utf8')


def cut(a, b, new, keep_b=True):
    global q
    assert q.count(a) == 1, (q.count(a), a); i = q.index(a); j = q.index(b, i + len(a)); q = q[:i] + new + q[j if keep_b else j + len(b):]


def sub(a, b, n=1):
    global q
    assert q.count(a) == n, (q.count(a), a); q = q.replace(a, b)


sub("import { setupCopy } from './copy-edit.js';", "import { setupCopy } from './copy-edit.js';\nimport { loadKit } from './kit.js';")
# ---- frame, plates, cables, dilution unit: now modelled
sub("/* support frame */\nconst FR=0.8;\n", "const FR=0.8;   // half the width of the support frame\n")
cut("for(const sx of [-1,1])for(const sz of [-1,1]) B.add(box(0.09,3.1,0.09),M.grey", "/* cryostat: plates", "")
sub("PR=[0.34,0.29", "PR=[0.37,0.29")
cut("const GOLD=new THREE.Color('#dcc48f')", "const TCOL=", "")
cut("// per-stage materials, so cables", "// coaxial lines", """const kit=await loadKit(TCOL,THERM).catch(e=>{document.getElementById('veil').textContent='The 3D model could not be loaded. Please reload the page.';throw e;});
const kitPart=(name,o)=>{const p=kit.part(name,kit.material(o,name==='plates'),k=>emat(k));lab.add(p.g);return p;};
const FADE={transparent:true}, fridgeParts=['fridge','plates','frame'].map(n=>kitPart(n)), packageParts=['pkg','board'].map(n=>kitPart(n,FADE));
packageParts[1].g.children.forEach(c=>c.castShadow=false);
const PTX=0.215*Math.cos(215*DEG),PTZ=0.215*Math.sin(215*DEG);   // pulse tube cooler
""")
cut("for(const l of LINES){const mats=", "// umbilical, cable tray", "")
sub("// umbilical, cable tray, drop to the racks\nB.add(box(.16,.66,.16),M.dark,0.05,2.97,0.02);\n", "// cable tray, drop to the racks\n")
# ---- hoses end on the modelled fittings
sub("B.add(tube(V(GX+dx,FLOOR+1.8,GZ),V(-1.5,3.5,-0.1),V(-0.12+dx*1.4,PY[0]+0.02,0.2),.02,28),mat,0,0,0,{edges:false});",
    "{const e=V(...kit.extras.gas[dx<0?0:1]);B.add(hose(V(GX+dx,FLOOR+1.8,GZ),V(GX+dx+0.15,3.35,GZ),V(e.x,3.02,e.z),e,.02),mat,0,0,0,{edges:false});}")
sub("B.add(tube(V(KX+dx,FLOOR+0.75,KZ),V(2.0,3.75,-1.2),V(PTX+dx*0.7,3.02,PTZ),.022,28),M.metal,0,0,0,{edges:false});",
    "{const e=V(...kit.extras.helium[dx<0?0:1]);B.add(hose(V(KX+dx,FLOOR+0.75,KZ),V(KX+dx-0.2,3.1,KZ),V(e.x+1.5,3.02,e.z),e,.022),M.metal,0,0,0,{edges:false});}")
sub("const tube=(a,c,b,r,seg=20)=>new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a,c,b),seg,r,6,false);", "const hose=(a,b,c,d,r)=>new THREE.TubeGeometry(new THREE.CubicBezierCurve3(a,b,c,d),56,r,12,false);")
# ---- sample stage and package
sub("/* sample stage and chip package under the mixing chamber */\nconst STAGE_Y=0.992, PKG_TOP=1.005, CY=PKG_TOP+0.0006;\n", "const STAGE_Y=0.992, CY=1.0056;   // sample stage, top of the chip\n")
cut("B.add(cyl(.1,.1,.006,32),M.copper,0,STAGE_Y,0);", "B.build(lab);", "")
# ---- shields
cut("const CANS=[[0.345", "const LID_Y=", """const CANS=['can0','can1','can2'].map(n=>kitPart(n,FADE)), shield=kitPart('shield',FADE), lid=kitPart('lid',FADE);
""")
cut("  CANS.forEach((c,i)=>{const t=canT[i];", "  wallMat.opacity=", """  const detail=lerp(1,0.25,sstep(2.5,8,cam.d));
  CANS.forEach((c,i)=>{c.g.position.y=-canT[i]*0.55;c.set(1-canT[i],detail);});
  shield.g.position.y=-shieldT*0.2;shield.set(1-shieldT,detail);
  lid.g.position.y=LID_Y+lidT*0.025;lid.set(1-lidT,detail);
  // nothing above the chip is in view once the camera is this close
  fridgeParts.forEach((f,i)=>f.set(night>0.99&&cam.d<(i<2?0.11:0.06)?0:1,detail));
  // shadows depend on the scroll position alone, and at night there are none
  if(night<0.99&&(Math.abs(p-shadowP)>2e-5||cam.d!==shadowD)){renderer.shadowMap.needsUpdate=true;shadowP=p;shadowD=cam.d;}else if(night>=0.99)shadowP=-1;
  // the package stays out of the sphere's horizon
  for(const f of packageParts)f.set(1-sstep(.76,.80,p)*(1-sstep(.998,1.03,p)),1);
""")
# ---- colours
cut("  plateM.forEach((m,i)=>", "  for(const m of edgeMats)", "")
sub("  {const ci=night*lerp(0.1,0.42,sstep(0.25,1.6,cam.d))*(0.8+0.3*beat);for(const m of COAX)m.emissiveIntensity=ci;}\n", "  kit.update(thermal,night,night*lerp(0.1,0.42,sstep(0.25,1.6,cam.d))*(0.8+0.3*beat),night*0.16);\n")
cut("  coaxD:pmat(", "  led:pmat(", "")
# ---- signals follow the bent cables
cut("function linePath(l){", "const c=[0];", """LINES.forEach((l,i)=>l.crown=kit.extras.crown[i]);
function linePath(l){const pts=[V(0.05,3.3,RACK_Z),V(0.05,3.3,0.02),...l.crown.map(p=>V(...p)).reverse(),...kit.extras.way[l.kind].map(([r,y])=>V(r*Math.cos(l.a),y,r*Math.sin(l.a)))];""")
sub("LINES.push({x:LR*Math.cos(a),z:LR*Math.sin(a),kind,a});", "LINES.push({kind,a});")
# ---- labels sit on the new parts
sub("const onLine=(a,y)=>V(LR*Math.cos(a*DEG),y,LR*Math.sin(a*DEG));", "const onLine=(a,y,r=LR+0.023)=>V(r*Math.cos(a*DEG),y,r*Math.sin(a*DEG));")
sub("onLine(130,1.86)", "onLine(125,1.84)"); sub("onLine(30,1.57)", "onLine(25,1.56)"); sub("onLine(95,PY[3]+0.05)", "onLine(95,PY[3]+0.034,LR+0.006)")
sub("onLine(20,PY[2]+0.065)", "onLine(15,PY[2]+0.05,LR+0.015)"); sub("V(0.046,1.33,0)", "V(0.03,1.33,0.035)"); sub("V(0.115,1.1,0)", "V(0.15,1.1,0)"); sub("V(0.085,1.05,0.03)", "V(0.0953,1.0312,0.0262)")
# ---- the glowing qubits: drawn a little nearer, so that the chip does not cut them in half
sub("  p.frustumCulled=false;chipG.add(p);return p;})();\n// couplers", """  p.material.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <logdepthbuf_vertex>','{vec4 q=projectionMatrix*vec4(mvPosition.xyz*(1.-min(.5,.0024/length(mvPosition.xyz))),1.);gl_Position.z=q.z/q.w*gl_Position.w;}\\n#include <logdepthbuf_vertex>');};
  p.frustumCulled=false;chipG.add(p);return p;})();
// couplers""")
sub("let pS=FORCE_P??0,", "renderer.shadowMap.autoUpdate=false;let shadowP=-1,shadowD=0;\nlet pS=FORCE_P??0,")
(D / 'quantum.js').write_text(q, encoding='utf8', newline='\n')

# ---- page
h = (S / 'index.html').read_text(encoding='utf8')
def hs(a, b):
    global h
    assert h.count(a) >= 1, a; h = h.replace(a, b)
hs("script-src 'self' 'unsafe-inline';", "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval';")
hs('<meta name="viewport" content="width=device-width, initial-scale=1">', '<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="robots" content="noindex">')
hs('<title>The Quantum Computer: Andreas Braun</title>', '<title>The Quantum Computer (test page): Andreas Braun</title>')
NEW = 'three.js · refrigerator and chip package modelled in Blender · figures illustrative, as of late 2026'
hs('three.js · procedural geometry · figures illustrative, as of late 2026', NEW)
hs('<link rel="stylesheet" href="../ai-gigafactory/fonts/fonts.css">', '<link rel="stylesheet" href="../ai-gigafactory/fonts/fonts.css">\n<link rel="preload" href="kit.glb" as="fetch" crossorigin>')
h = re.sub(r'<script type="application/ld\+json">.*?</script>\n', '', h, flags=re.S)
(D / 'index.html').write_text(h, encoding='utf8', newline='\n')
c = (S / 'copy.json').read_text(encoding='utf8'); assert c.count('three.js · procedural geometry · figures illustrative, as of late 2026') == 1
(D / 'copy.json').write_text(c.replace('three.js · procedural geometry · figures illustrative, as of late 2026', NEW), encoding='utf8', newline='\n')
(D / 'copy-edit.js').write_bytes((S / 'copy-edit.js').read_bytes())
print('ok', q.count('\n'), 'lines; leftovers:', re.findall(r'plateM|coaxDg|rodM|cuAt|COAX|M\.coax\w|shieldMat|lidMat|shieldEdge|lidEdge|GOLD|PKG_TOP|tube\(', q))
