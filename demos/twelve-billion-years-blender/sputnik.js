/* Sputnik 1 close up: modelled in Blender to its real measures (_dev/tby-blender/sputnik.py). Its polished shell mirrors the Earth below it, the Sun and the thin line of air: the reflections are computed, ray by ray. */
import * as THREE from 'three';
export async function loadSputnik({scene, U, earth}){
  const r = await fetch('fx/sputnik.bin'); if (!r.ok) throw new Error('sputnik '+r.status); const b = await r.arrayBuffer(), [nv, ni] = new Uint32Array(b, 0, 2); let o = 8;
  const p = new Int16Array(b, o, nv*3); o += nv*6; const n = new Int8Array(b, o, nv*3); o += nv*3; const k = new Uint8Array(b, o, nv); o += nv; const ix = new Uint16Array(b.slice(o, o+ni*2));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(p, v => v/2000), 3)); g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(n, v => v/127), 3)); g.setAttribute('aK', new THREE.BufferAttribute(Float32Array.from(k), 1)); g.setIndex(new THREE.BufferAttribute(ix, 1));
  const u = {uSunE:U.sunE, uL:{value:new THREE.Vector3(1,0,0)}, uE:{value:new THREE.Matrix3()}, uEP:{value:new THREE.Vector3()}, tReal:earth.tReal, uRealLon:earth.uRealLon, uBeep:{value:0}};
  const m = new THREE.ShaderMaterial({uniforms:u, side:THREE.DoubleSide, vertexShader:`attribute float aK; varying vec3 vN,vW,vO; varying float vK; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix)*normal); vK = aK; vO = position; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader:`precision highp float; uniform sampler2D tReal; uniform float uRealLon,uBeep; uniform vec3 uSunE,uL,uEP; uniform mat3 uE; varying vec3 vN,vW,vO; varying float vK;
      vec3 env(vec3 o, vec3 d, float ro){ float b = dot(o,d), c = dot(o,o)-1., q = b*b-c; vec3 col = vec3(.0035,.0042,.0062)*(1.+1.4*exp(-pow(dot(d,normalize(vec3(.35,.8,.48)))/.25,2.)));
        float mis = sqrt(max(dot(o,o)-b*b,0.))-1.; vec3 tp = normalize(o-d*b); float sunUp = smoothstep(-.12,.25,dot(tp,uL));
        if (b < 0.) col += vec3(.22,.48,1.)*exp(-abs(mis)/(.010+ro*.05))*sunUp*.9*uSunE*(1.-ro*.6);
        if (q > 0. && b < 0.) { vec3 P = normalize(o+d*(-b-sqrt(q))), e = uE*P; float nl = dot(P,uL), mu = max(dot(P,-d),0.); vec2 uv = vec2(atan(e.z,-e.x)/6.2831853+uRealLon,asin(clamp(e.y,-1.,1.))/3.1415927+.5);
          vec3 t = textureLod(tReal,uv,2.+ro*5.).rgb; vec3 g = mix(t,vec3(.55,.60,.66),.16+.35*smoothstep(.25,.0,mu)); vec3 day = g*uSunE*pow(max(nl,0.),.8)*1.35+vec3(.05,.11,.24)*uSunE*pow(1.-mu,2.)*smoothstep(-.1,.3,nl); col = mix(col,day+vec3(.0008,.001,.002),smoothstep(.0,.004+ro*.05,-mis)); }
        float s = max(dot(d,uL),0.); col += uSunE*(pow(s,mix(9000.,40.,ro))*mix(90.,2.2,ro)+pow(s,mix(420.,14.,ro))*mix(.7,.35,ro)); return col; }
      void main(){ vec3 V = normalize(vW-cameraPosition), N = normalize(vN); if (dot(N,V) > 0.) N = -N; float ro = vK < .5 ? .02 : vK < 1.5 ? .42 : .34; vec3 o = vW-uEP;
        N = normalize(N+.004*vec3(sin(vO.y*31.+vO.x*17.),sin(vO.z*27.+vO.y*13.),sin(vO.x*23.+vO.z*19.))*step(vK,.5));                              // hand-polished, not perfect
        vec3 R = reflect(V,N); float f = mix(.82,1.,pow(1.-max(dot(N,-V),0.),5.)); vec3 c = env(o,R,ro)*f*(vK < .5 ? vec3(.97,.98,1.) : vec3(.80,.80,.82));
        c += uSunE*(.045*max(dot(N,uL),0.)+.010*pow(1.-max(dot(N,-V),0.),2.))*step(vK,.5); if (vK > .5) c += uSunE*max(dot(N,uL),0.)*.16*vec3(.8,.8,.83); if (vK < .5) c *= .55+.45*smoothstep(.0,.05,abs(abs(vO.z)-.030)+step(.06,abs(vO.z)));   // the joint's own shade
        if (vK > 1.5) c += vec3(1.,.82,.55)*uBeep*.55;
        gl_FragColor = vec4(c,1.); }`});
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.visible = false; scene.add(mesh); return {mesh, u};
}
