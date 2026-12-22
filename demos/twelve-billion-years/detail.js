/* Tileable CPU noise and the shared detail texture, taken from the Ten alien worlds engine. */
import * as THREE from 'three';
const TAU = Math.PI * 2;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
class Noise2 {
  constructor(seed) {
    const R = rng(seed), t = new Uint8Array(256), p = this.p = new Uint8Array(512);
    for (let i = 0; i < 256; i++) t[i] = i;
    for (let i = 255; i > 0; i--) { const j = (R() * (i + 1)) | 0, s = t[i]; t[i] = t[j]; t[j] = s; }
    for (let i = 0; i < 512; i++) p[i] = t[i & 255];
    this.gx = new Float32Array(256); this.gy = new Float32Array(256);
    for (let i = 0; i < 256; i++) { const a = R() * TAU; this.gx[i] = Math.cos(a); this.gy[i] = Math.sin(a); }
    this.dx = 0; this.dy = 0;
  }
  _c(a, b, c, d, fx, fy) {
    const gx = this.gx, gy = this.gy;
    const va = gx[a] * fx + gy[a] * fy, vb = gx[b] * (fx - 1) + gy[b] * fy, vc = gx[c] * fx + gy[c] * (fy - 1), vd = gx[d] * (fx - 1) + gy[d] * (fy - 1);
    const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
    const du = 30 * fx * fx * (fx * (fx - 2) + 1), dv = 30 * fy * fy * (fy * (fy - 2) + 1), k = va - vb - vc + vd;
    this.dx = (gx[a] + u * (gx[b] - gx[a]) + v * (gx[c] - gx[a]) + u * v * (gx[a] - gx[b] - gx[c] + gx[d]) + du * (vb - va + v * k)) * 1.5;
    this.dy = (gy[a] + u * (gy[b] - gy[a]) + v * (gy[c] - gy[a]) + u * v * (gy[a] - gy[b] - gy[c] + gy[d]) + dv * (vc - va + u * k)) * 1.5;
    return (va + u * (vb - va) + v * (vc - va) + u * v * k) * 1.5;
  }
  n(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), X = xi & 255, Y = yi & 255, p = this.p;
    return this._c(p[p[X] + Y], p[p[X + 1] + Y], p[p[X] + Y + 1], p[p[X + 1] + Y + 1], x - xi, y - yi);
  }
  np(x, y, per) {            // tileable with integer period `per`
    const xi = Math.floor(x), yi = Math.floor(y), X = ((xi % per) + per) % per, Y = ((yi % per) + per) % per, X1 = (X + 1) % per, Y1 = (Y + 1) % per, p = this.p;
    return this._c(p[p[X] + Y], p[p[X1] + Y], p[p[X] + Y1], p[p[X1] + Y1], x - xi, y - yi);
  }
  fbm(x, y, o, gain = .5, lac = 2) { let s = 0, a = 1, n = 0; for (let i = 0; i < o; i++) { s += a * this.n(x, y); n += a; a *= gain; x = x * lac + 17.3; y = y * lac - 9.1; } return s / n; }
  fbmp(x, y, per, o, gain = .5) { let s = 0, a = 1, n = 0, f = 1; for (let i = 0; i < o; i++) { s += a * this.np(x * f, y * f, per * f); n += a; a *= gain; f *= 2; } return s / n; }
  ridge(x, y, o, gain = .5, lac = 2) {   // 0..1, sharp crests
    let s = 0, a = 1, n = 0, w = 1;
    for (let i = 0; i < o; i++) { let v = 1 - Math.abs(this.n(x, y)); v *= v; s += a * v * w; w = clamp(v * 1.8, 0, 1); n += a; a *= gain; x = x * lac + 31.7; y = y * lac + 4.9; }
    return s / n;
  }
  ero(x, y, o, gain = .5) {              // derivative-damped fbm: slopes suppress detail, giving an eroded look
    let s = 0, a = 1, n = 0, dx = 0, dy = 0;
    for (let i = 0; i < o; i++) {
      const v = this.n(x, y); dx += this.dx; dy += this.dy; s += a * v / (1 + dx * dx + dy * dy); n += a; a *= gain;
      const nx = (1.6 * x - 1.2 * y), ny = (1.2 * x + 1.6 * y); x = nx + 3.1; y = ny - 7.7;
    }
    return s / n;
  }
  worleyp(x, y, per) {       // tileable cellular noise, returns [F1,F2]
    const xi = Math.floor(x), yi = Math.floor(y), p = this.p; let a = 9, b = 9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const X = (((xi + i) % per) + per) % per, Y = (((yi + j) % per) + per) % per, h = p[p[X] + Y], h2 = p[p[Y + 7] + X];
      const dx = xi + i + h / 255 - x, dy = yi + j + h2 / 255 - y, d = dx * dx + dy * dy;
      if (d < a) { b = a; a = d; } else if (d < b) b = d;
    }
    this.dx = Math.sqrt(b); return Math.sqrt(a);
  }
}

/* Square height field centred on the origin (optionally re-centred with ox,oz). */
/* R = soft fbm, G = ridged, B = cellular, A = fine grain; all tile. */
export function makeDetailTexture(renderer) {
  const n = 512, A = new Uint8Array(n * n * 4), N = new Noise2(1234);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const u = i / n, v = j / n, k = j * n + i, f = clamp(N.fbmp(u * 8, v * 8, 8, 5, .55) * .62 + .5, 0, 1);
    let r = 0, a = 1, nn = 0, fr = 1; for (let o = 0; o < 5; o++) { const q = 1 - Math.abs(N.np(u * 6 * fr + 11.3, v * 6 * fr + 4.1, 6 * fr)); r += a * q * q; nn += a; a *= .5; fr *= 2; } r /= nn;
    const w = N.worleyp(u * 28, v * 28, 28), g = clamp(N.fbmp(u * 64 + 3.7, v * 64 + 1.9, 64, 3, .6) * .7 + .5, 0, 1);
    A[k * 4] = f * 255; A[k * 4 + 1] = clamp(r, 0, 1) * 255; A[k * 4 + 2] = clamp(w * 1.15, 0, 1) * 255; A[k * 4 + 3] = g * 255;
  }
  const t = new THREE.DataTexture(A, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.needsUpdate = true;
  return t;
}
