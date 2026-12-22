/* The giant impact, from a simulation: 321,000 particles, SWIFT (planetary SPH) with the ANEOS equations of state, set up with WoMa; Theia with 0.13 and Earth with 0.89 of Earth's mass, a 45 degree blow at the speed at which they just escape each other.
   fx/theia.bin.gz holds the shapes and temperatures of both bodies and the paths of 10,000 of the pieces thrown out (made by _dev/tby-blender/theia.py). Lengths are Earth radii; x-y is the plane of the collision, which turns counter-clockwise about z. */
import * as THREE from 'three';

export async function loadTheia({FX, U, parent, small}){
  const r = await fetch('fx/theia.bin.gz'); if (!r.ok) throw new Error('theia '+r.status);
  let buf = await r.arrayBuffer(); const m = new Uint8Array(buf, 0, 2);
  if (m[0] === 0x1f && m[1] === 0x8b) buf = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();   // a server may have unpacked it already
  const hl = new Int32Array(buf, 0, 1)[0], H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), B = new Uint8Array(buf, 4+hl); let at = 0;
  const p16 = (f, n, un) => { const k = f*n, hi = B.subarray(at, at+k), lo = B.subarray(at+k, at+2*k), o = un ? new Uint16Array(k) : new Int16Array(k); at += 2*k; let d = new Int16Array(n);
    for (let j=0;j<f;j++) for (let i=0;i<n;i++) { const q = j*n+i, v = (hi[q]<<8)|lo[q]; if (j === 0) o[q] = v; else { d[i] = j === 1 ? v : d[i]+v; o[q] = o[q-n]+d[i]; } } return o; };
  const p8 = (f, n) => { const o = new Uint8Array(f*n); for (let q=0;q<f*n;q++) o[q] = B[at+q]+(q >= n ? o[q-n] : 0); at += f*n; return o; };
  const N = H.n, F = H.f, D = {r:p16(F,N,1), a:p16(F,N), z:p16(F,N), t:p8(F,N), h:p8(F,N)}, ne = H.e[0]*H.e[1], nt = H.t[0]*H.t[1], S = {er:p16(F,ne,1), et:p8(F,ne), tr:p16(H.tf,nt,1), tt:p8(H.tf,nt)};
  const n = small ? Math.min(N, 6000) : N, grow = Math.cbrt(N/n);

  const g = new THREE.Group(); parent.add(g);                                          // its axes are those of the simulation
  const A = new Float32Array(n*3), C = new Float32Array(n*3), R = new Float32Array(n*4), wx = new Float32Array(n), wy = new Float32Array(n), wz = new Float32Array(n), Q = new Float32Array(n*3), vx = new Float32Array(n), vy = new Float32Array(n), vz = new Float32Array(n), key = new Uint16Array(n), ord = new Uint32Array(n), cnt = new Uint32Array(2049);
  const P = FX.puffs(n, {aA:[A,3], aB:[C,3], aR:[R,4], aV:[Q,3]}, 'attribute vec3 aV; uniform float uOpacity,uCool;', `
      float T = aB.y*uCool; c = aA; float loose = smoothstep(.09,.24,aB.x), gas = step(.90,aR.x)*loose; size = mix(aB.x*2.7,mix(.050+.11*aR.z*aR.z,aB.x*4.2,gas),loose); alpha = uOpacity*mix(aB.z,mix(.95,.10,gas),loose); soft = mix(.75,1.,loose);
      // hot vapour that hugs the planet: a soft glowing haze, through which the molten ground shows
      float haze = (1.-smoothstep(1.25,1.9,length(c)))*smoothstep(3.2,5.2,aB.y); alpha *= mix(1.,.13,haze); size *= mix(1.,1.9,haze); soft = mix(soft,1.,haze);
      if (gas < .5) { dir = aV; stretch = mix(mix(vec2(1.25,.9),vec2(3.2,.62),loose),vec2(1.35,.9),haze); }
      vec3 k = mix(vec3(.07,.012,.004),vec3(.62,.085,.012),smoothstep(1.2,2.2,T)); k = mix(k,vec3(1.25,.34,.05),smoothstep(2.1,3.2,T)); k = mix(k,vec3(1.75,.72,.17),smoothstep(3.1,5.0,T)); k = mix(k,vec3(2.3,1.45,.62),smoothstep(5.0,9.,T)); { float q = fract(aR.w*91.7); k *= .38+1.05*q*q; } k = mix(k,vec3(.95,.40,.15)*(.25+.35*length(k)),gas*.85);
      colr = k; amb = 1.25; lite = .14; occ = 1.; lift = .15;`, {uOpacity:{value:0}, uCool:{value:1}}, {parent:g, order:2});
  for (const k of ['aA','aB','aR','aV']) P.mesh.geometry.attributes[k].setUsage(THREE.DynamicDrawUsage);
  const surf = (h, w) => { const d = new Uint16Array(h*w*4), t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.HalfFloatType); t.wrapS = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return {t, d, h, w, f:new Float32Array(h*w), q:new Float32Array(h*w)}; };
  const TE = surf(...H.e), TT = surf(...H.t), half = THREE.DataUtils.toHalfFloat, cat = (a, b, c, d, w) => .5*(2*b+(c-a)*w+(2*a-5*b+4*c-d)*w*w+(3*b-a-3*c+d)*w*w*w);
  function shape(o, rr, tt, fr, x){ x = Math.min(Math.max(x,0), fr-1.001); const i = Math.floor(x), w = x-i, m = o.h*o.w, a = Math.max(i-1,0)*m, b = i*m, c = Math.min(i+1,fr-1)*m, d = Math.min(i+2,fr-1)*m, s = 1/H.rad, ts = H.temp/1000;
    for (let k=0;k<m;k++) { o.f[k] = cat(rr[a+k],rr[b+k],rr[c+k],rr[d+k],w)*s; o.q[k] = (tt[b+k]*(1-w)+tt[c+k]*w)*ts; }
    for (let y=0;y<o.h;y++) { const st = Math.sin((y+.5)/o.h*Math.PI), y0 = Math.max(y-1,0)*o.w, y1 = Math.min(y+1,o.h-1)*o.w, gy = o.h/Math.PI/(Math.min(y+1,o.h-1)-Math.max(y-1,0)), gx = o.w/(4*Math.PI)/Math.max(st,.12);
      for (let k=0;k<o.w;k++) { const j = y*o.w+k, l = j*4; o.d[l] = half(o.f[j]); o.d[l+1] = half(o.q[j]); o.d[l+2] = half((o.f[y1+k]-o.f[y0+k])*gy); o.d[l+3] = half((o.f[y*o.w+(k+1)%o.w]-o.f[y*o.w+(k+o.w-1)%o.w])*gx); } }
    o.t.needsUpdate = true; }
  const v = new THREE.Vector3(), q = new THREE.Quaternion();
  /* age: film seconds since the touch. Places the pieces, sorted from far to near, and updates both surfaces. */
  let was = -99, wasT = -99;
  function update(age, camera, opacity){
    const x = Math.min(Math.max((age-H.a0)/H.da, 0), F-1.001), i = Math.floor(x), w = x-i, i0 = Math.max(i-1,0)*N, i1 = i*N, i2 = Math.min(i+1,F-1)*N, i3 = Math.min(i+2,F-1)*N, s = 1/H.pos, sa = 1/H.ang;
    P.u.uOpacity.value = opacity; P.mesh.visible = opacity > .003;
    if (age !== wasT) { shape(TE, S.er, S.et, F, x); if (x < H.tf-1) shape(TT, S.tr, S.tt, H.tf, x); wasT = age; }
    if (!P.mesh.visible) return;
    g.updateWorldMatrix(true, false); v.copy(camera.position); g.worldToLocal(v); let lo = 1e9, hi = -1e9;
    for (let k=0;k<n;k++) { const r = cat(D.r[i0+k],D.r[i1+k],D.r[i2+k],D.r[i3+k],w)*s, a = cat(D.a[i0+k],D.a[i1+k],D.a[i2+k],D.a[i3+k],w)*sa, z = cat(D.z[i0+k],D.z[i1+k],D.z[i2+k],D.z[i3+k],w)*s;
      const X = Math.cos(a)*r, Y = Math.sin(a)*r; wx[k] = X; wy[k] = Y; wz[k] = z; { const r2 = D.r[i2+k]*s, dr = (r2-D.r[i1+k]*s), da = (D.a[i2+k]-D.a[i1+k])*sa, ca = Math.cos(a), sn = Math.sin(a); vx[k] = ca*dr-sn*r*da; vy[k] = sn*dr+ca*r*da; vz[k] = (D.z[i2+k]-D.z[i1+k])*s; } const d = Math.sqrt((X-v.x)*(X-v.x)+(Y-v.y)*(Y-v.y)+(z-v.z)*(z-v.z)); C[k*3] = d; if (d < lo) lo = d; if (d > hi) hi = d; }
    hi = Math.min(hi, lo+40); const sc = 2047/Math.max(hi-lo,1e-6); cnt.fill(0); for (let k=0;k<n;k++) { const b = key[k] = 2047-Math.min(2047,((C[k*3]-lo)*sc)|0); cnt[b+1]++; } for (let b=0;b<2048;b++) cnt[b+1] += cnt[b]; for (let k=0;k<n;k++) ord[cnt[key[k]]++] = k;
    for (let j=0;j<n;j++) { const k = ord[j], h = (D.h[i1+k]*(1-w)+D.h[i2+k]*w)/H.size*grow, T = (D.t[i1+k]*(1-w)+D.t[i2+k]*w)*H.temp/1000; A[j*3] = wx[k]; A[j*3+1] = wy[k]; A[j*3+2] = wz[k]; { const l = 1/Math.max(Math.hypot(vx[k],vy[k],vz[k]),1e-6); Q[j*3] = vx[k]*l; Q[j*3+1] = vy[k]*l; Q[j*3+2] = vz[k]*l; }
      const hs = Math.min(Math.max(h,.05),.40); C[j*3] = hs; C[j*3+1] = T; C[j*3+2] = 1-Math.exp(-.020*grow/(h*h+.0008)); const e = (k*.61803)%1; R[j*4] = e; R[j*4+1] = .5; R[j*4+2] = (k*.7548777)%1; R[j*4+3] = (k*.5698403)%1; }
    const at2 = P.mesh.geometry.attributes; at2.aA.needsUpdate = at2.aB.needsUpdate = at2.aR.needsUpdate = at2.aV.needsUpdate = true;
  }
  const centre = (age, out) => { const x = Math.min(Math.max((age-H.a0)/H.da,0),F-1.001), i = Math.floor(x), w = x-i, a = H.tp[i], b = H.tp[i+1]; return out.set(a[0]*(1-w)+b[0]*w, a[1]*(1-w)+b[1]*w, a[2]*(1-w)+b[2]*w); };
  return {H, g, P, TE, TT, update, centre, end:H.a0+(F-1)*H.da};
}
