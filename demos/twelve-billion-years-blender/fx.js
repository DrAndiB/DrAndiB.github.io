/* Smoke, dust and rock for the film.
   The smoke is Blender's: clouds simulated with Mantaflow, stored as sprites that know how they look when lit from six sides (fx/smoke-*; made by _dev/tby-blender/atlas.py).
   The disks are stacks of thin layers cut from one map of stirred dust (fx/swirl). Everything here is a pure function of the film's time. */
import * as THREE from 'three';

export function makeFx({scene, U, quad, small, loadTex, blank}){
  const NC = {colorSpace:THREE.NoColorSpace, anisotropy:4};
  const holder = () => ({a:{value:blank}, b:{value:blank}, on:{value:0}});
  const SMOKE = holder(), SWIRL = {t:{value:blank}, on:{value:0}};
  const pair = (h, n) => Promise.all([loadTex('fx/'+n+'-a.webp', NC), loadTex('fx/'+n+'-b.webp', NC)]).then(([a, b]) => { h.a.value = a; h.b.value = b; h.on.value = 1; }).catch(() => {});
  const ready = Promise.all([pair(SMOKE, 'smoke'), loadTex('fx/swirl.webp', {...NC, anisotropy:8, wrapT:THREE.MirroredRepeatWrapping}).then(t => { SWIRL.t.value = t; SWIRL.on.value = 1; }).catch(() => {})]);

  /* Light for the smoke: L1 is a place or a direction (w = 1 or 0), L2 a direction; colours are linear. */
  const LIGHT = { uL1:{value:new THREE.Vector4(0,0,0,1)}, uC1:{value:new THREE.Color(1,1,1)}, uFall:{value:0}, uL2:{value:new THREE.Vector3(1,0,0)}, uC2:{value:new THREE.Color(0,0,0)} };
  const OVER = {transparent:true, depthWrite:false, blending:THREE.CustomBlending, blendEquation:THREE.AddEquation, blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcAlphaFactor};

  /* Smoke sprites. `code` places one sprite: it sets c (centre), size, colr, alpha, and may set occ (how much it hides what lies behind), lite (how strongly the lights act), amb (its own even glow),
     dir (a direction to line up with), stretch, rot and tile. */
  function puffs(n, attrs, decls, code, uniforms, o = {}){
    const g = new THREE.InstancedBufferGeometry(); g.index = quad.index; g.setAttribute('position', quad.attributes.position); g.setAttribute('uv', quad.attributes.uv);
    for (const k in attrs) g.setAttribute(k, new THREE.InstancedBufferAttribute(attrs[k][0], attrs[k][1]));
    g.instanceCount = n; const S = SMOKE, light = o.light || LIGHT;
    const m = new THREE.ShaderMaterial(Object.assign({uniforms:Object.assign({uTime:U.time, tA:S.a, tB:S.b, uOn:S.on}, light, uniforms), ...OVER,
      vertexShader:`attribute vec3 aA; attribute vec3 aB; attribute vec4 aR; uniform float uTime,uFall; uniform vec4 uL1; uniform vec3 uL2; ${decls}
        varying vec2 vUv; varying vec4 vCol; varying vec3 vL1; varying vec3 vL2; varying vec3 vP; varying vec4 vT;
        void main(){ vec3 c = vec3(0.); float size = 1.; vec3 colr = vec3(1.); float alpha = 1.; float occ = .5, lite = 1., amb = 1., lift = 0., soft = 0.; vec3 dir = vec3(0.); vec2 stretch = vec2(1.); float rot = aR.w*6.283+uTime*.03*(aR.w-.5); float tile = floor(fract(aR.w*7.31+aR.z*3.7)*16.);
          { ${code} }
          vec4 mv = modelViewMatrix*vec4(c,1.); { float dz = length(mv.xyz), l = min(lift*size,dz*.5); mv.xyz *= 1.-l/dz; size *= 1.-l/dz; } float near = clamp((-mv.z-size*.30)/(size*.80),0.,1.); alpha *= near*near;
          if (dot(dir,dir) > 0.) { vec4 m2 = modelViewMatrix*vec4(c+dir*.01*size,1.); vec2 q = m2.xy/-m2.z-mv.xy/-mv.z; rot = atan(q.y,q.x); }
          float cr = cos(rot), sr = sin(rot); vec2 e = position.xy*size*stretch; e = vec2(e.x*cr-e.y*sr,e.x*sr+e.y*cr);
          vec3 d1 = (viewMatrix*uL1).xyz-mv.xyz*uL1.w, l1 = normalize(d1), l2 = normalize((viewMatrix*vec4(uL2,0.)).xyz);
          float fall = uL1.w > .5 && uFall > 0. ? 1./(1.+dot(d1,d1)/(uFall*uFall)) : 1.;
          vL1 = vec3(l1.x*cr+l1.y*sr,-l1.x*sr+l1.y*cr,l1.z); vL2 = vec3(l2.x*cr+l2.y*sr,-l2.x*sr+l2.y*cr,l2.z); vP = vec3(occ,lite*fall,amb); vT = vec4(mod(tile,4.),3.-floor(tile/4.),lite,soft);
          mv.xy += e; gl_Position = alpha > .002 ? projectionMatrix*mv : vec4(2.,2.,2.,1.); vUv = uv; vCol = vec4(colr,alpha); }`,
      fragmentShader:`precision highp float; uniform sampler2D tA,tB; uniform float uOn; uniform vec3 uC1,uC2; varying vec2 vUv; varying vec4 vCol; varying vec3 vL1; varying vec3 vL2; varying vec3 vP; varying vec4 vT;
        void main(){ if (uOn < .5) { float r = max(1.-length(vUv-.5)*2.,0.); gl_FragColor = vec4(vCol.rgb*vP.z*r*r*vCol.a*.6,0.); return; }
          vec2 q = (vT.xy+clamp(vUv,.006,.994))*.25; vec4 A = texture2D(tA,q), B = texture2D(tB,q); float a = mix(A.a,A.a*A.a*1.1,vT.w)*vCol.a; if (a < .002) discard;
          vec3 p = max(vL1,0.), m = max(-vL1,0.); float l1 = dot(A.rgb,p*p)+dot(B.rgb,m*m); p = max(vL2,0.); m = max(-vL2,0.); float l2 = dot(A.rgb,p*p)+dot(B.rgb,m*m), am = dot(A.rgb+B.rgb,vec3(.1667));
          am = mix(am*am*1.7,.35+.35*am,vT.w);
          gl_FragColor = vec4(vCol.rgb*(uC1*(l1*vP.y)+uC2*(l2*vT.z)+vP.z*am)*a,a*vP.x); }`}, o.mat || {}));
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = o.order || 0; (o.parent || scene).add(mesh); return {u:m.uniforms, mesh, m};
  }

  /* A disk of dust: layers one above the other, each showing only the dust that reaches so high. Radius r0..r1 in the units of its parent, thickness h*r. The dust turns with the planets' law, w*r^-1.5, clockwise seen from above, or counter-clockwise with ccw. */
  function sheet(o){
    const L = small ? Math.max(3, o.layers-3) : o.layers, NA = 128, NR = 28, g = new THREE.BufferGeometry(), P = [], I = [];
    for (let l=0;l<L;l++) for (let i=0;i<=NR;i++) for (let j=0;j<=NA;j++) { const k = l*(NR+1)*(NA+1)+i*(NA+1)+j; P.push(i/NR, j/NA, L > 1 ? l/(L-1)*2-1 : 0); if (i < NR && j < NA) I.push(k,k+1,k+NA+1, k+1,k+NA+2,k+NA+1); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P,3)); g.setIndex(I);
    const u = Object.assign({ uTime:U.time, tS:SWIRL.t, uOn:SWIRL.on, uR:{value:new THREE.Vector4(o.r0,o.r1,o.h,o.w)}, uSide:{value:1}, uOpacity:{value:0}, uGain:{value:1}, uTau:{value:o.tau || 1}, uClear:{value:new THREE.Vector2(0,1)}, uWind:{value:o.wind || 0}, uNear:{value:new THREE.Vector2(...(o.near || [2,10]))},
      uCA:{value:new THREE.Color(...o.a)}, uCB:{value:new THREE.Color(...o.b)}, uCC:{value:new THREE.Color(...(o.c || o.b))}, uSunK:{value:1}, uHeat:{value:0}, uSpread:{value:1}, uWake:{value:new THREE.Vector4(1,0,0,0)}, uFlow:{value:0}, uFreq:{value:o.freq || .55} }, o.uniforms || {});
    const m = new THREE.ShaderMaterial({uniforms:u, ...OVER, side:THREE.DoubleSide, defines:o.defines || {},
      vertexShader:`uniform vec4 uR; uniform float uSide,uSpread; varying vec3 vP; varying vec4 vW; varying vec3 vD;
        void main(){ float r = uR.x*pow(uR.y/uR.x,position.x)*uSpread, a = position.y*6.2831853, y = position.z*uSide; vec3 p = vec3(cos(a)*r,y*uR.z*r,sin(a)*r); vP = vec3(p.x,y,p.z); vD = p-(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz; vec4 w = modelMatrix*vec4(p,1.); vW = vec4(w.xyz-cameraPosition,0.); gl_Position = projectionMatrix*viewMatrix*w; }`,
      fragmentShader:`precision highp float; uniform sampler2D tS; uniform float uTime,uOn,uOpacity,uGain,uTau,uWind,uSunK,uHeat,uSpread,uFlow,uFreq; uniform vec4 uR,uWake; uniform vec2 uClear,uNear; uniform vec3 uCA,uCB,uCC; varying vec3 vP; varying vec4 vW; varying vec3 vD; ${o.decls || ''}
        vec4 S(float th, float v, vec2 dx, vec2 dy){ return textureGrad(tS,vec2(th,v),dx,dy); }
        void main(){ vec3 D = normalize(vD); float r0 = length(vP.xz), jit = fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+fract(uTime*7.31)*5.588+floor((vP.y*.5+.5)*${(L > 1 ? L-1 : 1).toFixed(1)}+.5)*.61803)-.5, slab = ${(2/(L > 1 ? L-1 : 1)).toFixed(4)}*uR.z*r0, go = jit*slab/max(abs(D.y),.42); vec3 P = vec3(vP.x+D.x*go,clamp(vP.y+D.y*go/(uR.z*r0),-1.,1.),vP.z+D.z*go);${o.ccw ? ' P.z = -P.z;' : ''}
          float r = length(P.xz)/uSpread, ang = atan(P.z,P.x), lr = log(r/uR.x), LR = log(uR.y/uR.x), v = lr/LR; if (v < 0. || v > 1. || uOpacity < .003) discard;
          vec2 px = dFdx(vP.xz)/uSpread*1.6, py = dFdy(vP.xz)/uSpread*1.6;${o.ccw ? ' px.y = -px.y; py.y = -py.y;' : ''} { float kk = clamp(slab/max(abs(D.y),.42)*length(D.xz)*.30/max(max(length(px),length(py)),1e-6),1.,7.); px *= kk; py *= kk; } float ir = 1./(r*r); vec2 q = P.xz/uSpread;   // each layer is read as softly as it is thick, or the jitter shows as a grid of dots
         
          vec2 dx = vec2((q.x*px.y-q.y*px.x)*ir*.15915,dot(q,px)*ir*uFreq), dy = vec2((q.x*py.y-q.y*py.x)*ir*.15915,dot(q,py)*ir*uFreq);
          float w = uR.w*pow(max(r,uR.x*1.6),-1.5), T0 = 14., n = uTime/T0; vec4 s = vec4(0.); float fine = 0.;
          float sw = uWind*lr;
          for (int i=0;i<2;i++) { float f = n+.5*float(i), k = floor(f), ph = f-k, wt = 1.-abs(2.*ph-1.); float th = (ang-w*(ph-.5)*T0+sw)*.15915494; vec2 o2 = vec2(k*.371+float(i)*.53,k*.217+float(i)*.31);
            s += wt*S(th+o2.x,lr*uFreq+o2.y+uFlow*uTime,dx,dy);
            ${small ? 'fine += wt*.5;' : 'fine += wt*S(th*4.+o2.y,lr*uFreq*3.3+o2.x+uFlow*3.3*uTime,dx*vec2(4.,3.3),dy*vec2(4.,3.3)).r;'} }                                    // the pattern winds up and is renewed, one copy fading while the other is fresh
          float d = s.r*.58+s.b*.38+fine*.30-.13, h = abs(P.y); float gap = 1.; float cosv = abs(D.y); d = mix(.50,d,.25+.75*smoothstep(.03,.26,cosv));     // seen edge-on, the detail along the line of sight averages out
          ${o.gaps || ''}
          { float x = ang-uWake.y; x -= 6.2831853*floor(x/6.2831853+.5); float t = log(r/uWake.x), arm = 2.6*t*(1.+.25*abs(t)); float z = x+arm; z -= 6.2831853*floor(z/6.2831853+.5); d += uWake.z*.5*exp(-z*z*22.)*exp(-abs(t)*1.6)*smoothstep(0.,.12,abs(t)); }     // the wake a planet draws through the dust
          float lim = .14+.60*pow(h,1.15), dens = smoothstep(lim,lim+.48,d)*gap;
          dens *= smoothstep(0.,uClear.y*.12+.02,v)*(1.-smoothstep(.72,1.,v));
          cosv = max(cosv,.10); float dist = length(vW.xyz);
          float a = 1.-exp(-dens*uTau/${L.toFixed(1)}*min(1./cosv,4.)); a *= uOpacity*smoothstep(uNear.x,uNear.y,dist);
          float slope = (s.g-.5)*2., lit = clamp(.60+slope*1.1+.40*h*(d-.3),.08,2.)*(.62+.38*h), glow = pow(uR.x*1.5/max(r,uR.x),1.1);
          vec3 c = mix(uCA,uCB,smoothstep(.05,.62,v)); c = mix(c,uCC,smoothstep(.55,1.,v));
          vec3 e = c*lit*uSunK*(.55+1.6*glow); e += mix(vec3(.62,.07,.008),vec3(1.,.30,.05),clamp(uHeat*.7+.45*glow,0.,1.))*uHeat*(.10+1.35*smoothstep(.35,.95,d)*smoothstep(.35,.95,d))*(.6+.9*glow)*(1.-.5*h);
          ${o.extra || ''}
          if (uOn < .5) a *= .25;
          gl_FragColor = vec4(e*uGain*a,a*${(o.occ ?? .85).toFixed(2)}); }`});
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = o.order || -1; (o.parent || scene).add(mesh); return {u, mesh};
  }

  /* Rocks: one lumpy boulder with flat broken faces, drawn many times, lit by the Sun in the middle of the scene. `code` sets c, size and may set heat, fade and tint. */
  const rockGeo = det => { const g = new THREE.IcosahedronGeometry(1, det), p = g.attributes.position, v = new THREE.Vector3(); let sd = 41; const r = () => (sd = (sd*16807)%2147483647)/2147483647, cuts = [];
    for (let i=0;i<13;i++) { const z = r()*2-1, a = r()*6.283, q = Math.sqrt(1-z*z); cuts.push([new THREE.Vector3(q*Math.cos(a), z, q*Math.sin(a)), .62+r()*.3]); }
    for (let i=0;i<p.count;i++) { v.fromBufferAttribute(p, i); for (const [n, d] of cuts) { const x = v.dot(n)-d; if (x > 0) v.addScaledVector(n, -x*.92); }
      v.multiplyScalar(1+.05*Math.sin(v.x*7.+2.)*Math.sin(v.y*6.+1.)*Math.sin(v.z*8.)); p.setXYZ(i, v.x*1.12, v.y*.86, v.z); } g.computeVertexNormals(); return g; };
  function rocks(n, attrs, decls, code, uniforms, o = {}){
    const b = rockGeo(small ? 1 : 2), g = new THREE.InstancedBufferGeometry(); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('normal', b.attributes.normal); g.instanceCount = n;
    for (const k in attrs) g.setAttribute(k, new THREE.InstancedBufferAttribute(attrs[k][0], attrs[k][1]));
    const u = Object.assign({uTime:U.time, uSunE:U.sunE, uOpacity:{value:0}, uRock:{value:new THREE.Color(...(o.col || [.30,.26,.23]))}}, uniforms);
    const m = new THREE.ShaderMaterial({uniforms:u, vertexShader:`attribute vec4 aP; attribute vec4 aS; uniform float uTime,uOpacity; ${decls} varying vec3 vN; varying vec3 vL; varying vec4 vH; varying vec3 vO;
        mat3 rotA(vec3 k, float a){ float c = cos(a), s = sin(a), t = 1.-c; return mat3(t*k.x*k.x+c,t*k.x*k.y+s*k.z,t*k.x*k.z-s*k.y, t*k.x*k.y-s*k.z,t*k.y*k.y+c,t*k.y*k.z+s*k.x, t*k.x*k.z+s*k.y,t*k.y*k.z-s*k.x,t*k.z*k.z+c); }
        void main(){ vec3 c = vec3(0.); float size = 1., heat = 0., fade = 1., tint = 1.; ${code}
          size *= smoothstep(0.,.5,uOpacity*fade*(1.+aS.w)-aS.w); vec3 sq = vec3(1.,.72+.28*aS.y,.66+.34*aS.x); mat3 M = rotA(normalize(aS.xyz-.5+1e-3),aS.w*40.+uTime*(.3+1.4*aS.x)); vec3 lp = M*(position*sq);
          vec4 w = modelMatrix*vec4(c+lp*size,1.); vN = mat3(modelMatrix)*(M*(normal/sq)); vL = -w.xyz; vH = vec4(heat,tint,0.,0.); vO = position*1.7+aS.xyz*9.; gl_Position = size > 1e-5 ? projectionMatrix*viewMatrix*w : vec4(2.,2.,2.,1.); }`,
      fragmentShader:`precision highp float; uniform vec3 uSunE,uRock; varying vec3 vN; varying vec3 vL; varying vec4 vH; varying vec3 vO;
        void main(){ vec3 n = normalize(vN); float d = max(dot(n,normalize(vL)),0.); float m = .85+.3*sin(vO.x*3.1+sin(vO.y*4.3))*sin(vO.z*3.7+sin(vO.x*2.2));
          vec3 c = uRock*vH.y*m*(uSunE*d+.035); float h = vH.x*(.55+.9*smoothstep(.75,1.1,m)); c += vec3(1.8,.42,.07)*h+vec3(1.6,1.1,.5)*max(h-.7,0.)*1.5; gl_FragColor = vec4(c,1.); }`});
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; (o.parent || scene).add(mesh); return {u, mesh};
  }

  let sd = 90210; const r01 = () => (sd = (sd*16807)%2147483647)/2147483647, g01 = () => (r01()+r01()+r01()+r01()-2)/.577;   // its own random numbers, so nothing in the film shifts
  return {SMOKE, SWIRL, LIGHT, OVER, puffs, sheet, rocks, r01, g01, ready};
}
