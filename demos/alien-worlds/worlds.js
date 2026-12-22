/* Ten Alien Worlds: generators, engine, the ten worlds and the interface, in that order. All text is in copy.json. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { SimplexNoise } from 'three/addons/math/SimplexNoise.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { setupCopy, mdToHtml } from './copy-edit.js';
import { loadArt } from './art.js';
/* ───────────── pure generation code: noise, height fields, craters, erosion, baked light ───────────── */
const TAU = Math.PI * 2, SQ2 = Math.SQRT2;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function ihash(x, y, s) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/* 2D gradient noise with analytic derivatives; n() returns about [-1,1] and leaves the gradient in dx,dy. */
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
class HF {
  constructor(n, size) { this.n = n; this.size = size; this.cell = size / (n - 1); this.d = new Float32Array(n * n); this.ox = 0; this.oz = 0; }
  fill(fn) { const n = this.n, s = this.size, d = this.d; for (let j = 0; j < n; j++) { const z = (j / (n - 1) - .5) * s; for (let i = 0; i < n; i++) d[j * n + i] = fn((i / (n - 1) - .5) * s, z, i, j); } return this; }
  wx(i) { return (i / (this.n - 1) - .5) * this.size - this.ox; }
  wz(j) { return (j / (this.n - 1) - .5) * this.size - this.oz; }
  at(x, z) {
    const n = this.n, m = n - 1, d = this.d; let gx = ((x + this.ox) / this.size + .5) * m, gz = ((z + this.oz) / this.size + .5) * m;
    gx = clamp(gx, 0, m - 1e-4); gz = clamp(gz, 0, m - 1e-4); const i = gx | 0, j = gz | 0, fx = gx - i, fz = gz - j, k = j * n + i;
    return (d[k] * (1 - fx) + d[k + 1] * fx) * (1 - fz) + (d[k + n] * (1 - fx) + d[k + n + 1] * fx) * fz;
  }
  cubic(x, z) {
    const n = this.n, m = n - 1, d = this.d; let gx = ((x + this.ox) / this.size + .5) * m, gz = ((z + this.oz) / this.size + .5) * m;
    gx = clamp(gx, 0, m); gz = clamp(gz, 0, m); const i = Math.min(gx | 0, m - 1), j = Math.min(gz | 0, m - 1), t = gx - i, u = gz - j;
    const a0 = ((-t + 2) * t - 1) * t * .5, a1 = ((3 * t - 5) * t * t + 2) * .5, a2 = ((-3 * t + 4) * t + 1) * t * .5, a3 = (t - 1) * t * t * .5;
    const b0 = ((-u + 2) * u - 1) * u * .5, b1 = ((3 * u - 5) * u * u + 2) * .5, b2 = ((-3 * u + 4) * u + 1) * u * .5, b3 = (u - 1) * u * u * .5;
    const i0 = i > 0 ? i - 1 : 0, i2 = i + 1, i3 = i + 2 > m ? m : i + 2; let s = 0;
    for (let q = 0; q < 4; q++) { let jj = j - 1 + q; jj = jj < 0 ? 0 : jj > m ? m : jj; const r = jj * n; s += (d[r + i0] * a0 + d[r + i] * a1 + d[r + i2] * a2 + d[r + i3] * a3) * (q === 0 ? b0 : q === 1 ? b1 : q === 2 ? b2 : b3); }
    return s;
  }
  minmax() { let a = 1e9, b = -1e9; const d = this.d; for (let i = 0; i < d.length; i++) { const v = d[i]; if (v < a) a = v; if (v > b) b = v; } return [a, b]; }
  upsample(n2) { const o = new HF(n2, this.size); o.fill((x, z) => this.cubic(x, z)); return o; }
}

/* Priority-flood depression filling so every cell drains to the border (or to cells flagged by isOutlet). */
function fillPits(hf, eps, isOutlet) {
  const n = hf.n, d = hf.d, N = n * n, closed = new Uint8Array(N), hk = new Float32Array(N + 1), hv = new Int32Array(N + 1); let hs = 0;
  const push = (k, v) => { let i = ++hs; while (i > 1) { const p = i >> 1; if (hk[p] <= k) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; } hk[i] = k; hv[i] = v; };
  const pop = () => { const top = hv[1], k = hk[hs], v = hv[hs--]; let i = 1; for (; ;) { let c = i << 1; if (c > hs) break; if (c < hs && hk[c + 1] < hk[c]) c++; if (hk[c] >= k) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = k; hv[i] = v; return top; };
  for (let i = 0; i < n; i++) for (const k of [i, (n - 1) * n + i, i * n, i * n + n - 1]) if (!closed[k]) { closed[k] = 1; push(d[k], k); }
  if (isOutlet) for (let k = 0; k < N; k++) if (!closed[k] && isOutlet(d[k], k)) { closed[k] = 1; push(d[k], k); }
  while (hs > 0) {
    const c = pop(), hc = d[c], ci = c % n, cj = (c / n) | 0;
    for (let q = 0; q < 8; q++) {
      const i = ci + NB[q * 2], j = cj + NB[q * 2 + 1]; if (i < 0 || j < 0 || i >= n || j >= n) continue; const k = j * n + i; if (closed[k]) continue;
      closed[k] = 1; if (d[k] <= hc) d[k] = hc + eps; push(d[k], k);
    }
  }
}
const NB = [-1, 0, 1, 0, 0, -1, 0, 1, -1, -1, 1, -1, -1, 1, 1, 1];

/* Stream-power fluvial erosion, implicit in time. Flow is routed over a pit-filled copy so rivers always reach an
   outlet; inside closed basins the same update deposits instead of eroding (scaled by `deposit`).
   Returns { area, filled } from the last routing pass. */
function erodeFluvial(hf, { iters = 30, k = .02, diff = 0, seaLevel = -1e9, routeEvery = 3, eps = .02, deposit = .5, hard = null } = {}) {
  const n = hf.n, d = hf.d, N = n * n, rec = new Int32Array(N), dg = new Uint8Array(N), area = new Float32Array(N), order = new Uint32Array(N), cnt = new Uint32Array(65538);
  const fh = new HF(n, hf.size), fz = fh.d, outlet = seaLevel > -1e8 ? h => h <= seaLevel : null;
  const route = () => {
    fz.set(d); fillPits(fh, eps, outlet); let mn = 1e9, mx = -1e9;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const c = j * n + i, h = fz[c]; if (h < mn) mn = h; if (h > mx) mx = h; let best = 0, r = c, g = 0;
      for (let q = 0; q < 8; q++) { const a = i + NB[q * 2], b = j + NB[q * 2 + 1]; if (a < 0 || b < 0 || a >= n || b >= n) continue; const kk = b * n + a, s = (h - fz[kk]) * (q < 4 ? 1 : .70710678); if (s > best) { best = s; r = kk; g = q < 4 ? 0 : 1; } }
      rec[c] = r; dg[c] = g;
    }
    const sc = 65535 / Math.max(mx - mn, 1e-6); cnt.fill(0);
    for (let c = 0; c < N; c++) cnt[(((fz[c] - mn) * sc) | 0) + 1]++;
    for (let b = 1; b < 65538; b++) cnt[b] += cnt[b - 1];
    for (let c = 0; c < N; c++) order[cnt[((fz[c] - mn) * sc) | 0]++] = c;
    area.fill(1);
    for (let q = N - 1; q >= 0; q--) { const c = order[q], r = rec[c]; if (r !== c) area[r] += area[c]; }
  };
  for (let it = 0; it < iters; it++) {
    if (it % routeEvery === 0) route();
    for (let q = 0; q < N; q++) {
      const c = order[q], r = rec[c]; if (r === c || d[c] <= seaLevel) continue;
      let f = k * Math.sqrt(area[c]) * (dg[c] ? .70710678 : 1) * (hard ? hard[c] : 1); if (d[r] > d[c]) f *= deposit;
      d[c] = (d[c] + f * d[r]) / (1 + f);
    }
    if (diff > 0) for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) { const c = j * n + i; if (d[c] > seaLevel) d[c] += diff * (d[c - 1] + d[c + 1] + d[c - n] + d[c + n] - 4 * d[c]); }
  }
  route();
  return { area, filled: fz };
}

/* Impact crater with raised rim, ejecta blanket and optional central peak. `mask` collects fresh-ejecta brightness. */
function stampCrater(hf, cx, cz, D, { depth = .2, rim = .045, age = 0, floor = 2.4, mask = null, fresh = 0, noise = null } = {}) {
  const R = D / 2, n = hf.n, m = n - 1, d = hf.d, ext = R * 3.2, toG = v => (v / hf.size + .5) * m;
  const i0 = Math.max(0, Math.floor(toG(cx + hf.ox - ext))), i1 = Math.min(m, Math.ceil(toG(cx + hf.ox + ext))), j0 = Math.max(0, Math.floor(toG(cz + hf.oz - ext))), j1 = Math.min(m, Math.ceil(toG(cz + hf.oz + ext)));
  if (i0 > i1 || j0 > j1) return;
  let href = 0; for (let q = 0; q < 8; q++) href += hf.at(cx + Math.cos(q * .785) * R, cz + Math.sin(q * .785) * R); href /= 8;
  const dp = D * depth * (1 - .7 * age), rh = D * rim * (1 - .8 * age), peak = D > 1400 ? D * .03 * (1 - age) : 0;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const x = hf.wx(i), z = hf.wz(j), dx = x - cx, dz = z - cz; let r = Math.sqrt(dx * dx + dz * dz) / R; if (r > 3.2) continue;
    if (noise) r *= 1 + .07 * noise.n(Math.atan2(dz, dx) * 2.5 + D, D * .01);
    const k = j * n + i;
    if (r < 1) {
      const w = smooth(1.02, .55, r) * (1 - .45 * age) * .94;
      d[k] = lerp(d[k], href, w) + rh - (dp + rh) * (1 - Math.pow(r, floor)) + peak * Math.exp(-r * r * 40);
    } else d[k] += rh * Math.pow(r, -3) * smooth(3.2, 2, r);
    if (mask && fresh > 0) { const ray = noise ? .55 + .45 * noise.n(Math.atan2(dz, dx) * 7 + D, 3.3) : 1; const v = r < 1.05 ? fresh * .85 : fresh * Math.pow(r, -2.3) * ray * smooth(3.2, 2.2, r); if (v > mask[k]) mask[k] = v; }
  }
}

/* Shadow of the terrain on itself for a fixed sun, marched on the grid. Returns n×n floats in [0,1]. */
let LAST_SHADOW = null;
function bakeShadowRows(hf, sx, sy, sz, R, softK, out, j0, j1) {
  const n = hf.n, m = n - 1, d = hf.d, cell = hf.cell, hl = Math.hypot(sx, sz);
  if (sy <= 0) { out.fill(0, j0 * n, j1 * n); return; } if (hl < 1e-5) { out.fill(1, j0 * n, j1 * n); return; }
  const ux = sx / hl / cell, uz = sz / hl / cell, tanE = sy / hl, inv2R = 1 / (2 * R), hmax = hf._mx ?? (hf._mx = hf.minmax()[1]);
  for (let j = j0; j < j1; j++) for (let i = 0; i < n; i++) {
    const h0 = d[j * n + i]; let s = 1, t = cell * 1.5;
    for (; ;) {
      const a = i + ux * t, b = j + uz * t; if (a < 0 || b < 0 || a > m || b > m) break;
      const hr = h0 + tanE * t + t * t * inv2R; if (hr > hmax) break;
      const dh = hr - d[((b + .5) | 0) * n + ((a + .5) | 0)]; if (dh < 0) { s = 0; break; }
      const p = dh / (t * softK); if (p < s) s = p; t = t * 1.07 + cell * .6;
    }
    out[j * n + i] = s;
  }
}
function bakeShadow(hf, sx, sy, sz, R, softK = .02) { const out = new Float32Array(hf.n * hf.n); LAST_SHADOW = { hf, R, softK }; bakeShadowRows(hf, sx, sy, sz, R, softK, out, 0, hf.n); return out; }
function bakeAO(hf, reach = 1500, steps = 9) {
  const n = hf.n, m = n - 1, d = hf.d, cell = hf.cell, out = new Float32Array(n * n), g = Math.pow(reach / (cell * 1.2), 1 / (steps - 1));
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const h0 = d[j * n + i]; let occ = 0;
    for (let q = 0; q < 8; q++) {
      const ux = NB[q * 2] / cell, uz = NB[q * 2 + 1] / cell; let t = cell * 1.2, mxs = 0;
      for (let s = 0; s < steps; s++) { const a = i + ux * t, b = j + uz * t; if (a < 0 || b < 0 || a > m || b > m) break; const sl = (d[((b + .5) | 0) * n + ((a + .5) | 0)] - h0) / (t * (q < 4 ? 1 : SQ2)); if (sl > mxs) mxs = sl; t *= g; }
      occ += mxs / Math.sqrt(1 + mxs * mxs);
    }
    out[j * n + i] = 1 - occ / 8;
  }
  return out;
}

/* Polar grid: rings grow exponentially so triangle size is roughly proportional to distance from the centre. */
function polarGrid(NR, NS, s0, Rmax) {
  let lo = 1e-5, hi = 1; for (let i = 0; i < 60; i++) { const b = (lo + hi) / 2; if (s0 / b * (Math.exp(b * NR) - 1) > Rmax) hi = b; else lo = b; }
  const b = (lo + hi) / 2, a = s0 / b, pos = new Float32Array((NR * NS + 1) * 3), idx = new Uint32Array((NS + (NR - 1) * NS * 2) * 3); let p = 3, q = 0;
  for (let r = 1; r <= NR; r++) { const rad = a * (Math.exp(b * r) - 1), off = (r & 1) * .5; for (let s = 0; s < NS; s++) { const an = (s + off) / NS * TAU; pos[p] = Math.cos(an) * rad; pos[p + 2] = Math.sin(an) * rad; p += 3; } }
  for (let s = 0; s < NS; s++) { idx[q++] = 0; idx[q++] = 1 + (s + 1) % NS; idx[q++] = 1 + s; }
  for (let r = 1; r < NR; r++) {
    const A = 1 + (r - 1) * NS, B = 1 + r * NS, odd = r & 1;
    for (let s = 0; s < NS; s++) {
      const s1 = (s + 1) % NS;
      if (odd) { idx[q++] = A + s; idx[q++] = B + s1; idx[q++] = B + s; idx[q++] = A + s; idx[q++] = A + s1; idx[q++] = B + s1; }
      else { idx[q++] = A + s; idx[q++] = A + s1; idx[q++] = B + s; idx[q++] = A + s1; idx[q++] = B + s1; idx[q++] = B + s; }
    }
  }
  return { pos, idx };
}

/* ───────────── three.js side: textures, sky, materials, world scaffolding ───────────── */
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const dir = (x, y, z) => new THREE.Vector3(x, y, z).normalize();
const rgb = (r, g, b) => new THREE.Color().setRGB(r, g, b);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler(), _c = new THREE.Color(), UP = V3(0, 1, 0);
const PX = { value: 1 }, DFAR = 150000, LIFE = { value: 1 };   // LIFE: 1 shows each world's life, 0 removes it
const px1 = (r, g, b, a) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, a]), 1, 1); t.needsUpdate = true; return t; };
const TEX_BLACK = px1(0, 0, 0, 255), TEX_WHITE = px1(255, 255, 255, 255), TEX_FLAT = px1(128, 128, 255, 255), TEX_STACK = new THREE.DataArrayTexture(new Uint8Array([128, 128, 128, 255]), 1, 1, 1); TEX_STACK.needsUpdate = true;
const DET = { A: { value: TEX_WHITE }, N: { value: TEX_FLAT }, C3: null };

function makeDetailTextures(renderer) {
  const n = 512, A = new Uint8Array(n * n * 4), Nn = new Uint8Array(n * n * 4), h1 = new Float32Array(n * n), h2 = new Float32Array(n * n), N = new Noise2(1234);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const u = i / n, v = j / n, k = j * n + i, f = clamp(N.fbmp(u * 8, v * 8, 8, 5, .55) * .62 + .5, 0, 1);
    let r = 0, a = 1, nn = 0, fr = 1; for (let o = 0; o < 5; o++) { const q = 1 - Math.abs(N.np(u * 6 * fr + 11.3, v * 6 * fr + 4.1, 6 * fr)); r += a * q * q; nn += a; a *= .5; fr *= 2; } r /= nn;
    const w = N.worleyp(u * 28, v * 28, 28), g = clamp(N.fbmp(u * 64 + 3.7, v * 64 + 1.9, 64, 3, .6) * .7 + .5, 0, 1);
    A[k * 4] = f * 255; A[k * 4 + 1] = clamp(r, 0, 1) * 255; A[k * 4 + 2] = clamp(w * 1.15, 0, 1) * 255; A[k * 4 + 3] = g * 255;
    h1[k] = f + g * .22 + r * .3; h2[k] = (1 - smooth(0, .6, w)) + g * .06;
  }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const k = j * n + i, l = j * n + ((i + n - 1) % n), r = j * n + ((i + 1) % n), u = ((j + n - 1) % n) * n + i, d = ((j + 1) % n) * n + i;
    Nn[k * 4] = 127.5 + 127.5 * clamp((h1[r] - h1[l]) * 7, -1, 1); Nn[k * 4 + 1] = 127.5 + 127.5 * clamp((h1[d] - h1[u]) * 7, -1, 1);
    Nn[k * 4 + 2] = 127.5 + 127.5 * clamp((h2[r] - h2[l]) * 4, -1, 1); Nn[k * 4 + 3] = 127.5 + 127.5 * clamp((h2[d] - h2[u]) * 4, -1, 1);
  }
  const mk = d => { const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.needsUpdate = true; return t; };
  DET.A.value = mk(A); DET.N.value = mk(Nn);
}
/* Tileable 3D noise for volumetric clouds: R = Perlin-Worley shape, G = fine Worley detail, B = coarse Worley billows. */
function cloudNoise3() {
  if (DET.C3) return DET.C3;
  const n = 64, R = rng(77), pm = new Uint8Array(512), t = new Uint8Array(256), data = new Uint8Array(n * n * n * 4);
  for (let i = 0; i < 256; i++) t[i] = i; for (let i = 255; i > 0; i--) { const j = (R() * (i + 1)) | 0, s = t[i]; t[i] = t[j]; t[j] = s; } for (let i = 0; i < 512; i++) pm[i] = t[i & 255];
  const G = new Float32Array(256 * 3); for (let i = 0; i < 256; i++) { const u = R() * 2 - 1, a = R() * TAU, s = Math.sqrt(1 - u * u); G[i * 3] = s * Math.cos(a); G[i * 3 + 1] = u; G[i * 3 + 2] = s * Math.sin(a); }
  const hsh = (x, y, z) => pm[pm[pm[x & 255] + (y & 255)] + (z & 255)], md = (a, p) => ((a % p) + p) % p, fade = f => f * f * f * (f * (f * 6 - 15) + 10);
  const pn = (x, y, z, per) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), fx = x - xi, fy = y - yi, fz = z - zi, u = fade(fx), v = fade(fy), w = fade(fz); let s = 0;
    for (let c = 0; c < 8; c++) { const a = c & 1, b = (c >> 1) & 1, d = c >> 2, g = hsh(md(xi + a, per), md(yi + b, per), md(zi + d, per)) * 3; s += (G[g] * (fx - a) + G[g + 1] * (fy - b) + G[g + 2] * (fz - d)) * (a ? u : 1 - u) * (b ? v : 1 - v) * (d ? w : 1 - w); }
    return s * 1.6;
  };
  const wn = (x, y, z, per) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); let m = 9;
    for (let c = -1; c <= 1; c++) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const X = md(xi + a, per), Y = md(yi + b, per), Z = md(zi + c, per), h = hsh(X, Y, Z), h2 = hsh(Y + 31, Z + 17, X + 5), h3 = hsh(Z + 59, X + 43, Y + 7), dx = xi + a + h / 255 - x, dy = yi + b + h2 / 255 - y, dz = zi + c + h3 / 255 - z, q = dx * dx + dy * dy + dz * dz; if (q < m) m = q; }
    return 1 - Math.min(1, Math.sqrt(m));
  };
  for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = i / n, y = j / n, z = k / n, o = (k * n * n + j * n + i) * 4;
    const p = clamp((pn(x * 4, y * 4, z * 4, 4) + .5 * pn(x * 8, y * 8, z * 8, 8) + .25 * pn(x * 16, y * 16, z * 16, 16)) / 1.75 * .5 + .5, 0, 1);
    const wa = wn(x * 4, y * 4, z * 4, 4), wb = wn(x * 8, y * 8, z * 8, 8), wc = wn(x * 16, y * 16, z * 16, 16), wf = wa * .625 + wb * .25 + wc * .125;
    data[o] = clamp((p + 1 - wf) / (2 - wf), 0, 1) * 255;
    data[o + 1] = clamp(wb * .5 + wc * .32 + wn(x * 24, y * 24, z * 24, 24) * .18, 0, 1) * 255; data[o + 2] = wa * 255; data[o + 3] = p * 255;
  }
  const tex = new THREE.Data3DTexture(data, n, n, n); tex.format = THREE.RGBAFormat; tex.wrapS = tex.wrapT = tex.wrapR = THREE.RepeatWrapping; tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.unpackAlignment = 1; tex.needsUpdate = true;
  return DET.C3 = tex;
}

/* ───────────── GLSL building blocks ───────────── */
const G_SKYTEX = /* glsl */`
vec4 skyTexA(vec3 d){return texture2D(tSky,vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5));}`;
/* Single scattering through a spherical shell: Rayleigh + Mie (per-channel anisotropy) + an absorbing layer. */
const G_ATMO = /* glsl */`
uniform float aRp,aRt,aHR,aHM,aMS,aCamH; uniform vec3 aBR,aBM,aBMa,aG,aBO,aSunE,aSun,aGround; uniform vec2 aO;
vec2 rsi(vec3 ro,vec3 rd,float r){float b=dot(ro,rd),c=dot(ro,ro)-r*r,h=b*b-c;if(h<0.)return vec2(1e12,-1e12);h=sqrt(h);return vec2(-b-h,-b+h);}
vec3 dens(float h){h=max(h,0.);return vec3(exp(-h/aHR),exp(-h/aHM),max(0.,1.-abs(h-aO.x)/aO.y));}
vec3 ext(vec3 od){return aBR*od.x+(aBM+aBMa)*od.y+aBO*od.z;}
vec3 phM(float mu){vec3 g=aG,g2=g*g;return (1.-g2)/(12.566371*pow(max(1.+g2-2.*g*mu,vec3(1e-4)),vec3(1.5)));}
vec3 odSun(vec3 p){vec2 t=rsi(p,aSun,aRt);float ds=t.y/8.;vec3 od=vec3(0.);for(int i=0;i<8;i++){vec3 q=p+aSun*(float(i)+.5)*ds;od+=dens(length(q)-aRp)*ds;}return od;}
vec4 scatter(vec3 ro,vec3 rd){
  vec2 ta=rsi(ro,rd,aRt),tg=rsi(ro,rd,aRp);float t0=max(ta.x,0.),t1=ta.y;bool hit=tg.x>0.;if(hit)t1=min(t1,tg.x);
  if(t1<=t0)return vec4(0.,0.,0.,1.);
  float mu=dot(rd,aSun),pr=.0596831*(1.+mu*mu);vec3 pm=phM(mu),od=vec3(0.),sum=vec3(0.);float tp=t0;
  for(int i=0;i<40;i++){float f=float(i+1)/40.;float tn=t0+(t1-t0)*f*f;float ds=tn-tp;vec3 p=ro+rd*(tp+ds*.5);tp=tn;
    vec3 d=dens(length(p)-aRp);od+=d*ds*.5;
    vec2 sg=rsi(p,aSun,aRp*.9998);
    if(!(sg.x>0.&&sg.y>0.)){vec3 os=odSun(p);vec3 T=exp(-ext(od+os));
      sum+=(T*(aBR*d.x*pr+aBM*d.y*pm)+exp(-ext(od)-ext(os)*.28)*(aBR*d.x+aBM*d.y)*aMS*.0795775)*ds;}
    od+=d*ds*.5;}
  vec3 Tv=exp(-ext(od));vec3 c=aSunE*sum;if(hit)c+=aGround*Tv;
  return vec4(c,hit?0.:dot(Tv,vec3(.3333)));}
vec4 skyBake(vec3 d){return scatter(vec3(0.,aRp+aCamH,0.),d);}`;
const G_COMMON = /* glsl */`
uniform sampler2D tDetA,tDetN,tHFN,tHFN2,tHFB,tHFH,tSky; uniform vec4 uHF; uniform vec2 uHB,uHFo; uniform vec3 uSunDir; uniform float uTime,uCurv,uShR,uLevel,uLife,uAge,uNight,uAlt;
uniform vec3 uFogB,uFog2,uFog2P,uFogTint; uniform float uFogH;
varying vec3 vWPos; varying vec3 vNw;
vec3 sAlb=vec3(.5),sNrm=vec3(0.,1.,0.),sEmi=vec3(0.); float sRgh=1.,sMet=0.,sSha=1.,sAO=1.;float sSpc=1.;
${G_SKYTEX}
vec2 hfG(vec2 xz){return (xz+uHFo)*uHF.x+.5;}
vec4 hfN4(vec2 xz){return texture2D(tHFN,hfG(xz)*uHF.y+uHF.z);}
vec3 hfNormal(vec2 xz){vec2 uv=hfG(xz)*uHF.y+uHF.z;vec2 n=mix(texture2D(tHFN,uv).xy,texture2D(tHFN2,uv).xy,clamp(uAlt,0.,1.))*2.-1.;return vec3(n.x,sqrt(max(1.-dot(n,n),0.)),n.y);}
vec4 hfBake(vec2 xz){return texture2D(tHFB,hfG(xz)*uHB.x+uHB.y);}
float hfH(vec2 xz){return texture2D(tHFH,hfG(xz)*uHF.y+uHF.z).r;}
vec3 bumpN(vec3 N,vec3 P,float h,float k){vec3 dpx=dFdx(P),dpy=dFdy(P);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dpy,N),r2=cross(N,dpx);float det=dot(dpx,r1);vec3 g=sign(det)*(hx*r1+hy*r2);return normalize(abs(det)*N-k*g);}
vec4 tri(sampler2D t,vec3 P,vec3 N,float s){vec3 w=pow(abs(N),vec3(4.));w/=w.x+w.y+w.z;return texture2D(t,P.zy*s)*w.x+texture2D(t,P.xz*s)*w.y+texture2D(t,P.xy*s)*w.z;}
vec3 slopeN(vec3 N,vec2 s){return normalize(N+vec3(-s.x,0.,-s.y));}
vec2 detS(vec2 uv){return texture2D(tDetN,uv).xy*2.-1.;}
vec2 detS2(vec2 uv){return texture2D(tDetN,uv).zw*2.-1.;}
uniform sampler2DArray tGr;
/* Modelled ground (art/g-*.webp): xy = slope, z = tone (.5 is neutral), w = how open the spot lies. k is a slow noise: it picks where in the tile to look and blends between two places, so the repeat does not show. */
vec4 gnd(vec2 p,float size,float lay,float k){vec2 u=p/size,gx=dFdx(u),gy=dFdy(u);k*=9.;float i=floor(k),f=k-i;vec4 a=textureGrad(tGr,vec3(u+sin(vec2(3.,7.)*i),lay),gx,gy),b=textureGrad(tGr,vec3(u+sin(vec2(3.,7.)*(i+1.)),lay),gx,gy);
  vec4 c=mix(a,b,smoothstep(.3,.7,f+(b.w-a.w)*.3));vec2 q=c.xy*2.-1.;c.xy=q/sqrt(max(1.-dot(q,q),.12));return c;}
/* the tile as it is, and farther out a larger, turned copy that takes over before the first one blurs away */
vec4 gnd2(vec2 p,float size,float lay,float k,float cd){vec4 a=gnd(p,size,lay,k),b=gnd(vec2(.8*p.x-.6*p.y,.6*p.x+.8*p.y),size*4.7,lay,1.-k);float w=smoothstep(3.,30.,cd)*.75;a.xy=a.xy*(1.-.4*w)+vec2(.8*b.x+.6*b.y,-.6*b.x+.8*b.y)*w;a.z+=(b.z-.5)*w*.7;a.w*=mix(1.,b.w,w*.7);return a;}
/* small hollows fall dark when the light comes in low */
float micro(vec3 n,float ao){return mix(1.,clamp(dot(n,uSunDir)+2.*ao*ao-.85,0.,1.),.85);}
uniform sampler2D tMid; uniform mat4 uMidM; uniform vec3 uMidP;
float unp(vec4 v){return dot(v,vec4(1.,1./255.,1./65025.,1./16581375.));}
float midTap(vec2 uv,float z){return step(z,unp(texture2D(tMid,uv)));}
float midShadow(vec3 P,vec3 N){vec4 c=uMidM*vec4(P+N*uMidP.y,1.);vec3 q=c.xyz*.5+.5;float res=1.;   // one exit per function: Direct3D's compiler warns about early returns
  if(q.x>=0.&&q.x<=1.&&q.y>=0.&&q.y<=1.&&q.z<=1.){vec2 f=fract(q.xy/uMidP.x-.5);vec2 b=q.xy-f*uMidP.x;float z=q.z-2e-6;float e=uMidP.x;
    res=mix(mix(midTap(b,z),midTap(b+vec2(e,0.),z),f.x),mix(midTap(b+vec2(0.,e),z),midTap(b+vec2(e),z),f.x),f.y);}
  return res;}
float terrShadow(vec3 P,vec3 N,float baked){float r=length(P.xz),nearK=smoothstep(uShR*.75,uShR,r),res=mix(1.,baked,nearK);
  if(uMidP.z>0.)res=mix(mix(1.,midShadow(P,N),nearK),baked,smoothstep(uMidP.z*.72,uMidP.z*.96,r));
  return res;}
float eint(float k){return abs(k)<1e-3?1.-.5*k:(1.-exp(-k))/k;}
vec3 atmoT(vec3 P,out vec3 hz){
  vec3 v=P-cameraPosition;float d=length(v);vec3 rd=v/max(d,1e-3);
  float y0=cameraPosition.y+dot(cameraPosition.xz,cameraPosition.xz)*uCurv,y1=P.y+dot(P.xz,P.xz)*uCurv,dy=y1-y0;
  float od=d*exp(-clamp(y0/uFogH,-6.,30.))*eint(clamp(dy/uFogH,-30.,30.));
  float od2=d*uFog2P.x*exp(-clamp((y0-uFog2P.y)/uFog2P.z,-6.,30.))*eint(clamp(dy/uFog2P.z,-30.,30.));
  hz=skyTexA(normalize(vec3(rd.x,max(rd.y,0.)*.4+.012,rd.z))).rgb*uFogTint;
  return exp(-uFogB*od-uFog2*od2);}
vec3 atmo(vec3 col,vec3 P){vec3 hz;vec3 T=atmoT(P,hz);return col*T+hz*(1.-T);}
`;
/* Solids from art/: the surface direction, hollow shading and tone are looked up by the direction in which a point lies from the middle of its stone. */
const G_KIT = /* glsl */`uniform sampler2DArray tKit;
vec4 kitMap(out vec3 Nn){vec3 d=normalize(vObj),e=d/(abs(d.x)+abs(d.y)+abs(d.z));vec2 u=e.xz;if(e.y<0.)u=(1.-abs(e.zx))*vec2(e.x>=0.?1.:-1.,e.z>=0.?1.:-1.);u=u*.5+.5;vec2 gx=dFdx(u),gy=dFdy(u);
  if(dot(gx,gx)>.04)gx=gy.yx;if(dot(gy,gy)>.04)gy=gx.yx;   // the map's outer edge is folded shut on the underside
  vec4 k=textureGrad(tKit,vec3(u,vLay),gx,gy);vec2 q=k.xy*2.-1.;float a=1./(1.+max(d.y,-.999));
  vec3 o=vec3(1.-d.x*d.x*a,-d.x,-d.x*d.z*a)*q.x+vec3(-d.x*d.z*a,-d.z,1.-d.z*d.z*a)*q.y+d*sqrt(max(1.-dot(q,q),.01));Nn=normalize(vIM*o);return k;}
`;
const WORLDS = [];
const mixv = (x, y, t) => Array.isArray(x) ? x.map((v, i) => lerp(v, y[i], t)) : lerp(x, y, t);
/* Piecewise-linear blend between per-age parameter sets; `a` is a continuous age index. */
function ageMix(stops, a) { const i = clamp(Math.floor(a), 0, stops.length - 2), t = clamp(a - i, 0, 1), o = {}; for (const k in stops[i]) o[k] = mixv(stops[i][k], stops[i + 1][k], t); return o; }
const lum3 = v => .3 * v.x + .6 * v.y + .1 * v.z;
const G_DOME_DEFAULT = `vec3 skyExtra(vec3 d,vec3 col,float tr){return col;}`;

/* ───────────── world scaffolding ───────────── */
class World {
  constructor(ctx, { planetR = 1e12, sunDir, level = 0 }) {
    this.ctx = ctx; this.scene = ctx.scene; this.T = ctx.T; this.R = planetR; this.sun = sunDir; this.ups = []; this.lifeObjs = []; this.lifeFns = []; this.age = ctx.age || 0; this.sunFns = []; this.ageFns = []; this.ageObjs = []; this.lights = []; this.sunT = V3(1, 1, 1); this.sunC = V3(10, 10, 10); this.sunE = rgb(10, 10, 10); this.sunVis = 1; this.sunDisc = 0; this.camH = 30; this.expoAge = 1; this.lumS = 1; this.level0 = level; this.sunRot = new THREE.Quaternion(); this.skyVecs = []; ctx.track({ dispose: () => { this.dead = true; } });
    this.U = {
      uTime: ctx.T, uLife: LIFE, tDetA: DET.A, tDetN: DET.N, tSky: { value: TEX_BLACK }, tHFN: { value: TEX_FLAT }, tHFN2: { value: TEX_FLAT }, tHFB: { value: TEX_WHITE }, tHFH: { value: TEX_BLACK },
      uHF: { value: new THREE.Vector4(1e-4, 1, 0, 400) }, uHB: { value: new THREE.Vector2(1, 0) }, uHFo: { value: new THREE.Vector2() }, uSunDir: { value: sunDir },
      uCurv: { value: 1 / (2 * planetR) }, uShR: { value: 250 }, uLevel: { value: level }, uAge: { value: this.age }, uAlt: { value: 0 }, uNight: { value: 0 },
      tGr: { value: ctx.art && ctx.art.ground || TEX_STACK }, tMid: { value: TEX_WHITE }, uMidM: { value: new THREE.Matrix4() }, uMidP: { value: V3(1, 1, 0) },
      uFogB: { value: V3(0, 0, 0) }, uFogH: { value: 8000 }, uFog2: { value: V3(0, 0, 0) }, uFog2P: { value: V3(1, 0, 100) }, uFogTint: { value: V3(1, 1, 1) },
    };
    this.far = new THREE.Group(); this.scene.add(this.far);
  }
  /* The sky is baked into an equirect HDR map that also drives image-based lighting and aerial perspective.
     Nothing is rendered here: finish() bakes once everything is set up, and again whenever the sun or the age changes. */
  sky({ atmo = null, bakeGLSL = null, bakeUniforms = {}, sunE = rgb(10, 10, 10), sunAng = .0047, sunDisc = 120, glare = .02, domeGLSL = G_DOME_DEFAULT, domeUniforms = {}, env = true, ground = rgb(.05, .05, .05), camH = 30, size = 1024 }) {
    size = Math.max(128, Math.round(size * (window.__q || 1)));
    const { track } = this.ctx; this.sunE = sunE; this.sunDisc = sunDisc; this.camH = camH; this.skyGround = ground;
    if (atmo || bakeGLSL) {
      const u = this.bakeU = { ...bakeUniforms, tDetA: DET.A, uSunDir: { value: this.sun }, uAge: this.U.uAge };
      if (atmo) {
        this.atmo = { Rp: this.R, top: 80000, bR: [5.8e-6, 13.5e-6, 33.1e-6], hR: 8000, bM: [4e-6, 4e-6, 4e-6], bMa: [4e-7, 4e-7, 4e-7], hM: 1200, g: [.76, .76, .76], bO: [0, 0, 0], O: [25000, 15000], ms: .25, ...atmo };
        Object.assign(u, { aRp: { value: 0 }, aRt: { value: 0 }, aHR: { value: 0 }, aHM: { value: 0 }, aMS: { value: 0 }, aCamH: { value: camH }, aBR: { value: V3() }, aBM: { value: V3() }, aBMa: { value: V3() }, aG: { value: V3() }, aBO: { value: V3() }, aO: { value: new THREE.Vector2() }, aSunE: { value: V3() }, aSun: { value: this.sun }, aGround: { value: V3() } });
        this.setAtmo({});
      }
      const rt = track(new THREE.WebGLRenderTarget(size, size / 2, { type: THREE.HalfFloatType, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, depthBuffer: false }));
      rt.texture.wrapS = THREE.RepeatWrapping; rt.texture.mapping = THREE.EquirectangularReflectionMapping;
      const fsq = new FullScreenQuad(new THREE.ShaderMaterial({
        uniforms: u, vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
        fragmentShader: `varying vec2 vUv;uniform sampler2D tDetA;uniform vec3 uSunDir;uniform float uAge;\n${atmo ? G_ATMO : ''}\n${bakeGLSL || ''}
          void main(){float lon=(vUv.x-.5)*6.2831853,lat=(vUv.y-.5)*3.14159265;vec3 d=vec3(cos(lat)*cos(lon),sin(lat),cos(lat)*sin(lon));gl_FragColor=${bakeGLSL ? 'skyCustom(d)' : 'skyBake(d)'};}`,
      }));
      const B = this.bk = { rt, fsq, env, envRT: null, lo: null, cp: null };
      track({ dispose: () => { fsq.material.dispose(); fsq.dispose(); if (B.envRT) B.envRT.dispose(); if (B.cp) { B.cp.material.dispose(); B.cp.dispose(); } } });
      this.U.tSky.value = rt.texture;
    }
    const du = this.domeU = { tSky: this.U.tSky, tDetA: DET.A, uTime: this.T, uLife: LIFE, uAge: this.U.uAge, uNight: this.U.uNight, uStarRot: { value: new THREE.Matrix3() }, uSunDir: { value: this.sun }, uSunAng: { value: sunAng }, uGlare: { value: glare }, uSunCol: { value: V3() }, ...domeUniforms };
    this.light();
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32), new THREE.ShaderMaterial({
      uniforms: du, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: `varying vec3 vDir;void main(){vDir=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p.xyww;}`,
      fragmentShader: `varying vec3 vDir;uniform sampler2D tSky,tDetA;uniform vec3 uSunDir,uSunCol;uniform float uSunAng,uTime,uGlare,uLife,uAge,uNight;uniform mat3 uStarRot;\n#define PI 3.14159265\n${G_SKYTEX}\n${domeGLSL}
        void main(){vec3 d=normalize(vDir);vec4 s=skyTexA(normalize(vec3(d.x,max(d.y,0.),d.z)));vec3 col=s.rgb;
          float sa=length(cross(d,uSunDir));if(dot(d,uSunDir)>0.){if(sa<uSunAng*1.03){float r=sa/uSunAng;float mu=sqrt(max(1.-r*r,0.));col+=uSunCol*(.38+.62*mu)*smoothstep(1.03,.97,r);}
            float q=sa/(uSunAng*2.);col+=uSunCol*uGlare/(1.+q*q*q)*smoothstep(-.02,.02,d.y+.0);}
          col=skyExtra(d,col,s.a);gl_FragColor=vec4(max(col,0.),1.);}`,
    }));
    dome.frustumCulled = false; dome.renderOrder = -10; this.scene.add(dome); this.dome = dome; return this;
  }
  /* Change atmosphere coefficients; the bake, the sun colour and the aerial perspective all read them. */
  setAtmo(p, fog = true) {
    const A = Object.assign(this.atmo, p), u = this.bakeU, g = this.skyGround;
    u.aRp.value = A.Rp; u.aRt.value = A.Rp + A.top; u.aHR.value = A.hR; u.aHM.value = A.hM; u.aMS.value = A.ms; u.aBR.value.set(...A.bR); u.aBM.value.set(...A.bM); u.aBMa.value.set(...A.bMa); u.aG.value.set(...A.g); u.aBO.value.set(...A.bO); u.aO.value.set(...A.O); u.aGround.value.set(g.r, g.g, g.b);
    if (fog) { this.U.uFogB.value.set(...A.bR); this.U.uFogH.value = A.hR; this.U.uFog2.value.set(A.bM[0] + A.bMa[0], A.bM[1] + A.bMa[1], A.bM[2] + A.bMa[2]); this.U.uFog2P.value.set(1, 0, A.hM); }
  }
  /* Render the sky map. While a slider is being dragged it is baked small and stretched; the full-size bake follows on release. */
  bakeSky(final = true) {
    const B = this.bk; if (!B) return; const { renderer: r, pmrem, track } = this.ctx, prev = r.getRenderTarget();
    if (final) { r.setRenderTarget(B.rt); B.fsq.render(r); }
    else {
      if (!B.lo) {
        B.lo = track(new THREE.WebGLRenderTarget(256, 128, { type: THREE.HalfFloatType, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, depthBuffer: false })); B.lo.texture.wrapS = THREE.RepeatWrapping;
        B.cp = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { t: { value: B.lo.texture } }, vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`, fragmentShader: `varying vec2 vUv;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,vUv);}` }));
      }
      r.setRenderTarget(B.lo); B.fsq.render(r); r.setRenderTarget(B.rt); B.cp.render(r);
    }
    r.setRenderTarget(prev);
    if (B.env) { B.envRT = pmrem.fromEquirectangular(B.rt.texture, B.envRT || null); this.scene.environment = B.envRT.texture; }
  }
  /* Cheap part of a sun or age change: sun colour after the atmosphere, light directions, whatever each world derives from them. */
  light() {
    const s = this.sun, ang = this.domeU ? this.domeU.uSunAng.value : .005, E = this.sunE;
    this.sunVis = smooth(-ang - .004, ang + .004, s.y);
    this.sunT = this.atmo ? this.sunTrans(s, this.camH) : V3(1, 1, 1);
    const c = this.sunC.set(E.r * this.sunT.x, E.g * this.sunT.y, E.b * this.sunT.z).multiplyScalar(this.sunVis);
    if (this.domeU) this.domeU.uSunCol.value.copy(c).multiplyScalar(this.sunDisc / 10);
    if (this.bakeU && this.bakeU.aSunE) this.bakeU.aSunE.value.set(E.r, E.g, E.b);
    // night: 0 by day, 1 once the sun is well down. Worlds can hang a dim fill light on it and read it in shaders as uNight
    const nf = this.U.uNight.value = smooth(.02, -.14, s.y); if (this.nl) { this.nl.l.intensity = this.nl.base * nf; if (this.nl.a) this.nl.a.intensity = this.nl.amb * nf; }
    this.lumS = lum3(c) * (Math.max(s.y, 0) + .1) + (.3 * E.r + .6 * E.g + .1 * E.b) * .012 * smooth(-.2, .1, s.y) + (this.nightL || 0) * nf;
    // stars come out as the sky darkens (on worlds that have a sky to brighten) and are held back as the exposure opens up
    if (this.starU) { const f = y => .04 + smooth(.3, -.08, y), k = this.atmo || this.starFade ? f(s.y) / f(this.sun0y ?? (this.sun0y = s.y)) : 1; this.starU.uB.value = this.starB * k * (this.starK ?? 1) / Math.pow(Math.max(this.expoRel(), 1), .8); }
    for (const f of this.sunFns) f(this);
    for (const L of this.lights) {
      this.placeLight(L);
      if (L.auto) { const m = Math.max(c.x, c.y, c.z, 1e-4); L.l.color.setRGB(c.x / m, c.y / m, c.z / m); L.l.intensity = m * L.auto * L.k; }
      else if (L.d === s) L.l.intensity = L.base * this.sunVis * L.k;
    }
  }
  expoRel() { return this.lum0 ? clamp(Math.pow(this.lum0 / Math.max(this.lumS, 1e-6), this.comp), .22, this.maxExpo) : 1; }
  /* A dim light that fades in after sunset: ring-shine, planet-shine or plain starlight. */
  nightLight(d, color, intensity, amb = 0) { const l = new THREE.DirectionalLight(color, 0); l.position.copy(d).multiplyScalar(1000); this.scene.add(l); this.nl = { l, base: intensity }; if (amb) { this.nl.a = new THREE.AmbientLight(color, 0); this.nl.amb = amb; this.scene.add(this.nl.a); } return this; }
  onLight(f) { this.sunFns.push(f); f(this); return this; }
  onAge(f) { this.ageFns.push(f); return this; }
  skyVec(v) { this.skyVecs.push({ v, v0: v.clone() }); return v; }   // a direction fixed among the stars: it turns with them from age to age
  ageVis(objs, f) { this.ageObjs.push({ o: objs, f }); return this; }
  setLevel(y) { this.U.uLevel.value = y; if (this.water) { this.water.position.y = y; this.water.material.uniforms.uWOff.value = y - this.level0; } }
  /* Transmittance from the ground to the sun, evaluated in JS so the directional light matches the baked sky. */
  sunTrans(d, h0 = 30) {
    const A = this.atmo, ro = A.Rp + h0, rt = A.Rp + A.top, b = ro * d.y, c = ro * ro - rt * rt, t1 = -b + Math.sqrt(b * b - c), n = 64, ds = t1 / n; let oR = 0, oM = 0, oO = 0;
    for (let i = 0; i < n; i++) { const t = (i + .5) * ds, h = Math.max(0, Math.sqrt(ro * ro + t * t + 2 * ro * t * d.y) - A.Rp); oR += Math.exp(-h / A.hR) * ds; oM += Math.exp(-h / A.hM) * ds; oO += Math.max(0, 1 - Math.abs(h - A.O[0]) / A.O[1]) * ds; }
    return V3(...[0, 1, 2].map(k => Math.exp(-(A.bR[k] * oR + (A.bM[k] + A.bMa[k]) * oM + A.bO[k] * oO))));
  }
  stars(n, seed, { size = 1.4, bright = 1, twinkle = 0, horizon = 0 } = {}) {
    const R = rng(seed), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), sz = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const u = R() * 2 - 1, a = R() * TAU, r = Math.sqrt(1 - u * u); pos.set([r * Math.cos(a), u, r * Math.sin(a)], i * 3);
      const m = Math.pow(R(), 9), t = R(); _c.setRGB(t < .15 ? 1 : .8 + .2 * R(), .82 + .18 * R(), t < .15 ? .7 : t > .7 ? 1 : .85); const b = (.25 + 2.6 * m);
      col.set([_c.r * b, _c.g * b, _c.b * b], i * 3); sz[i] = (1 + m * 2.4) * size;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aCol', new THREE.BufferAttribute(col, 3)); g.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
    this.starB = bright; const u = this.starU = { uTime: this.T, uPx: PX, uB: { value: bright }, uHz: { value: horizon }, uTw: { value: twinkle } };
    const p = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: u, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false,
      vertexShader: `attribute vec3 aCol;attribute float aSize;uniform float uPx,uHz,uTime,uTw;varying vec3 vCol;
        void main(){vec3 sd=mat3(modelMatrix)*position;vec4 p=projectionMatrix*viewMatrix*vec4(sd+cameraPosition,1.);gl_Position=p.xyww;gl_PointSize=aSize*uPx;
        vCol=aCol*mix(1.,smoothstep(0.,.35,sd.y),uHz)*(1.-uTw+uTw*sin(uTime*(2.+aSize)+position.x*90.));}`,
      fragmentShader: `varying vec3 vCol;uniform float uB;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.05,d);gl_FragColor=vec4(vCol*a*a*uB,1.);}`,
    }));
    p.frustumCulled = false; p.renderOrder = -9; this.scene.add(p); this.starPts = p; return p;
  }
  /* Put a body in the sky at a fixed direction and angular radius. */
  body(mesh, d, angR) { mesh.position.copy(d).multiplyScalar(DFAR); mesh.scale.setScalar(DFAR * Math.tan(angR)); mesh.updateMatrixWorld(); this.far.add(mesh); return mesh; }
  sunLight(color, intensity, { R = 250, hRange = 60, size = 4096, radius = 1.5, dist = 20000, target = [0, 0, 0], normalBias = .06, bias = .12, d = null, shadow = true } = {}) {
    const l = new THREE.DirectionalLight(color, intensity), L = { l, d: d || this.sun, R, hRange, dist, target, shadow, base: intensity, auto: 0, k: 1 }; l.userData.L = L;
    if (shadow) {
      l.castShadow = true; const c = l.shadow.camera; c.left = -R; c.right = R; c.near = 10; c.far = dist * 2;
      l.shadow.mapSize.set(size, size); l.shadow.bias = -bias / (dist * 2); l.shadow.normalBias = normalBias; l.shadow.radius = radius; if (!d) this.U.uShR.value = R * .92;
    }
    this.lights.push(L); this.placeLight(L); this.scene.add(l, l.target); return l;
  }
  placeLight(L) { const l = L.l, sd = L.d; l.position.set(...L.target).addScaledVector(sd, L.dist); l.target.position.set(...L.target); if (L.shadow) { const c = l.shadow.camera, v = L.R * Math.max(sd.y, .08) + L.hRange; c.top = v; c.bottom = -v; c.updateProjectionMatrix(); } }
  /* Sun light whose colour and strength follow the atmosphere. */
  sunAuto(o = {}) { const l = this.sunLight(0xffffff, 1, o); l.userData.L.auto = o.gain || 1; this.light(); return l; }
  /* Standard PBR material whose albedo, roughness, normal, baked shadow and emission come from a GLSL `surface()` function. */
  material(surf, { uniforms = {}, key = '', opts = {}, vert = '', vdecl = '', map = null } = {}) {
    const mdecl = map ? '\nvarying vec3 vObj;flat varying float vLay;flat varying mat3 vIM;\n' : '';
    const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, ...opts }), U = this.U;
    m.onBeforeCompile = sh => {
      // every material carries its own banding uniforms, so one rock set's values can never leak into another's
      Object.assign(sh.uniforms, U, { uLam: { value: new THREE.Vector4(0, 1, 0, 0) }, uLamCol: { value: new THREE.Vector3() } }, map ? { tKit: map } : {}, uniforms);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime,uAlt;attribute float aAlt,aAltI;attribute vec3 aAltN;varying vec3 vWPos;varying vec3 vNw;varying float vAlt;' + (map ? mdecl + 'attribute vec2 aLay;' : '') + vdecl)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          transformed.y+=aAlt*uAlt;vAlt=aAlt*uAlt;vec3 nrmA=mix(normal,aAltN,clamp(uAlt,0.,1.)*step(1e-4,dot(aAltN,aAltN)));
          ${vert}
          #ifdef USE_INSTANCING
            transformed+=inverse(mat3(instanceMatrix))*vec3(0.,aAltI*uAlt,0.);
          #endif
          #ifdef USE_INSTANCING
            mat4 mmI=modelMatrix*instanceMatrix;
          #else
            mat4 mmI=modelMatrix;
          #endif
          vWPos=(mmI*vec4(transformed,1.)).xyz;vec3 scI=vec3(dot(mmI[0].xyz,mmI[0].xyz),dot(mmI[1].xyz,mmI[1].xyz),dot(mmI[2].xyz,mmI[2].xyz));vNw=normalize(mat3(mmI)*(nrmA/scI));
          ${map ? 'vObj=vec3(position.x,position.y-aLay.y,position.z);vLay=aLay.x;vIM=mat3(mmI[0].xyz/scI.x,mmI[1].xyz/scI.y,mmI[2].xyz/scI.z);' : ''}`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAlt;\n' + G_COMMON + (map ? mdecl + G_KIT : '') + surf)
        .replace('#include <map_fragment>', 'surface(vWPos,normalize(vNw));diffuseColor.rgb=sAlb;')
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(sRgh,.03,1.);')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=sMet;')
        .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(sNrm,0.)).xyz);')
        .replace('#include <aomap_fragment>', 'reflectedLight.directDiffuse*=sSha;reflectedLight.directSpecular*=sSha*sSpc;reflectedLight.indirectDiffuse*=sAO;reflectedLight.indirectSpecular*=sAO*sSpc;totalEmissiveRadiance+=sEmi;')
        .replace('#include <fog_fragment>', 'gl_FragColor.rgb=atmo(gl_FragColor.rgb,vWPos);');
    };
    m.customProgramCacheKey = () => 'w' + this.ctx.id + key + (map ? 'm' : ''); return m;
  }
  /* Build the terrain: a polar mesh displaced by the height field plus fine detail, with the planet's curvature applied. */
  terrain({ hf, detail = null, NR = 420, NS = 512, s0 = .7, Rmax, surf, uniforms = {}, nearBlend = 500, shadow = null, ao = null, flow = null, mask = null, level = null, key = 't', receive = true, alt = null, altHF = null }) {
    const g = polarGrid(NR, NS, s0, Rmax), pos = g.pos, inv2R = 1 / (2 * this.R);
    const H = this.H = (x, z) => hf.cubic(x, z) + (detail ? detail(x, z, Math.hypot(x, z)) : 0), altF0 = alt;
    if (altHF || alt) alt = (x, z, r) => (altHF ? altHF.cubic(x, z) - hf.cubic(x, z) : 0) + (altF0 ? altF0(x, z, r) : 0);
    this.altFn = alt; this.shAlt = altHF ? halfHF(altHF) : null;
    this.ground = (x, z) => H(x, z) + (alt && this.U.uAlt.value ? alt(x, z, Math.hypot(x, z)) * this.U.uAlt.value : 0) - (x * x + z * z) * inv2R;
    for (let i = 0; i < pos.length; i += 3) { const x = pos[i], z = pos[i + 2]; pos[i + 1] = H(x, z) - (x * x + z * z) * inv2R; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(new THREE.BufferAttribute(g.idx, 1)); geo.computeVertexNormals();
    this.hfTextures(hf, { shadow, ao, flow, mask, level, altHF }); this.U.uHF.value.w = nearBlend;
    const mesh = new THREE.Mesh(geo, this.material(surf, { uniforms, key }));
    if (alt) {
      // a second shape for the same ground (a glacier, a filled trough, dunes blown away), blended in by uAlt
      const aA = new Float32Array(pos.length / 3), p2 = pos.slice();
      for (let i = 0, k = 0; i < pos.length; i += 3, k++) { aA[k] = alt(pos[i], pos[i + 2], Math.hypot(pos[i], pos[i + 2])); p2[i + 1] += aA[k]; }
      const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.BufferAttribute(p2, 3)); g2.setIndex(geo.index); g2.computeVertexNormals();
      geo.setAttribute('aAlt', new THREE.BufferAttribute(aA, 1)); geo.setAttribute('aAltN', g2.attributes.normal);
      const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
      dm.onBeforeCompile = sh => { sh.uniforms.uAlt = this.U.uAlt; sh.vertexShader = 'attribute float aAlt;uniform float uAlt;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y+=aAlt*uAlt;'); };
      mesh.customDepthMaterial = dm;
    }
    mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = receive; this.scene.add(mesh); this.hf = hf; this.terrainMesh = mesh; return mesh;
  }
  hfTextures(hf, { shadow, ao, flow, mask, level, altHF }) {
    const n = hf.n, d = hf.d, k = 1 / (2 * hf.cell), tr = this.ctx.track;
    const normals = d => { const nb = new Uint8Array(n * n * 4), [mn, mx] = (() => { let a = 1e9, b = -1e9; for (let i = 0; i < d.length; i++) { if (d[i] < a) a = d[i]; if (d[i] > b) b = d[i]; } return [a, b]; })();
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const c = j * n + i, dx = (d[j * n + Math.min(i + 1, n - 1)] - d[j * n + Math.max(i - 1, 0)]) * k, dz = (d[Math.min(j + 1, n - 1) * n + i] - d[Math.max(j - 1, 0) * n + i]) * k, l = 1 / Math.sqrt(dx * dx + dz * dz + 1);
        nb[c * 4] = 127.5 - 127.5 * dx * l; nb[c * 4 + 1] = 127.5 - 127.5 * dz * l; nb[c * 4 + 2] = (d[c] - mn) / (mx - mn + 1e-6) * 255; nb[c * 4 + 3] = 255;
      }
      return nb; };
    const nb = normals(d);
    const mk = (data, w, fmt = THREE.RGBAFormat, type = THREE.UnsignedByteType) => { const t = tr(new THREE.DataTexture(data, w, w, fmt, type)); t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; return t; };
    this.U.tHFN.value = mk(nb, n); this.U.tHFN2.value = altHF ? mk(normals(altHF.d), n) : this.U.tHFN.value; this.U.uHF.value.set(1 / hf.size, (n - 1) / n, .5 / n, 400); this.U.uHFo.value.set(hf.ox, hf.oz);
    const a = shadow || ao || flow || mask;
    if (a) {
      const m = Math.round(Math.sqrt(a.length)), bb = new Uint8Array(m * m * 4);
      for (let c = 0; c < m * m; c++) { bb[c * 4] = shadow ? clamp(shadow[c], 0, 1) * 255 : 255; bb[c * 4 + 1] = ao ? clamp(ao[c], 0, 1) * 255 : 255; bb[c * 4 + 2] = flow ? clamp(flow[c], 0, 1) * 255 : 0; bb[c * 4 + 3] = mask ? clamp(mask[c], 0, 1) * 255 : 0; }
      const tex = mk(bb, m); this.U.tHFB.value = tex; this.U.uHB.value.set((n - 1) / (Math.round(n / m) * m), .5 / m);
      if (shadow && LAST_SHADOW) { this.shSrc = LAST_SHADOW; LAST_SHADOW = null; this.bkB = { bb, tex }; this.farSun = this.sun.clone(); }
    }
    if (level !== null) { const hh = new Uint16Array(n * n); for (let c = 0; c < n * n; c++) hh[c] = THREE.DataUtils.toHalfFloat(clamp(d[c] - level, -60000, 60000)); this.U.tHFH.value = mk(hh, n, THREE.RedFormat, THREE.HalfFloatType); this.U.uLevel.value = level; this.level0 = level; }
  }
  /* Scatter instanced rocks around the origin; density falls with distance so detail sits where the camera is. */
  rocks({ geos, count, smin, smax, power = 2.2, radius = 240, inner = 0, center = [0, 0], surf, uniforms = {}, key = 'r', sink = .3, place = null, squash = [.55, .95], tint = .12, seed = 5, fall = 1.7, cast = true, tilt = 1.2, yaw = null, yawJ = 0, lift = .08, opts = {}, vert = '', vdecl = '', life = false }) {
    const R = rng(seed), mat = this.material(surf, { uniforms, key, opts, vert, vdecl, map: geos[0].map }), per = Math.ceil(count / geos.length), meshes = [], altF = this.altFn;
    // where the ground has a second shape, or the rocks reshape themselves, shadows need the same vertex changes
    let dm = null;
    if (altF || vert) {
      dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: opts.side ?? THREE.FrontSide });
      dm.onBeforeCompile = sh => { Object.assign(sh.uniforms, { uAlt: this.U.uAlt, uTime: this.T }, uniforms); sh.vertexShader = 'attribute float aAltI;uniform float uAlt,uTime;' + vdecl + '\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        ${vert}
        #ifdef USE_INSTANCING
          transformed+=inverse(mat3(instanceMatrix))*vec3(0.,aAltI*uAlt,0.);
        #endif`); };
      dm.customProgramCacheKey = () => 'd' + this.ctx.id + key;
    }
    for (const geo of geos) {
      // every instance is kept here; which of the shape's meshes shows it is decided by its size on the screen
      const M = new Float32Array(per * 16), C = new Float32Array(per * 3), A = altF ? new Float32Array(per) : null, set = { M, C, A, n: 0, pos: new Float32Array(per * 4) }; let k = 0;
      for (let t = 0; t < per * 6 && k < per; t++) {
        const a = R() * TAU, d = inner + (radius - inner) * Math.pow(R(), fall), x = center[0] + Math.cos(a) * d, z = center[1] + Math.sin(a) * d, s = smin * Math.pow(1 - R() * (1 - Math.pow(smin / smax, power)), -1 / power), y = this.ground(x, z);
        if (place && !place(x, z, y, s, R)) continue;
        _e.set((R() - .5) * tilt, yaw === null ? R() * TAU : yaw + (R() - .5) * 2 * yawJ, (R() - .5) * tilt, 'YXZ'); _q.setFromEuler(_e); const sy = s * lerp(squash[0], squash[1], R());
        _m.compose(_p.set(x, y - sy * sink + s * lift, z), _q, _s.set(s * (.8 + R() * .4), sy, s * (.8 + R() * .4))); _m.toArray(M, k * 16); set.pos.set([x, _p.y, z, Math.max(s, sy)], k * 4); if (A) A[k] = altF(x, z, Math.hypot(x, z));
        const v = 1 + (R() - .5) * 2 * tint; C.set([v, v * (1 + (R() - .5) * tint * .4), v * (1 + (R() - .5) * tint * .6)], k * 3); k++;
      }
      set.n = k; set.lods = geo.lods.map(g0 => {
        const g = new THREE.BufferGeometry(); g.setIndex(g0.index); for (const nm in g0.attributes) g.setAttribute(nm, g0.attributes[nm]); if (A) g.setAttribute('aAltI', new THREE.InstancedBufferAttribute(new Float32Array(k), 1));
        const im = new THREE.InstancedMesh(g, mat, k); if (dm) im.customDepthMaterial = dm; im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(k * 3), 3); im.userData.set = set; im.count = 0; im.castShadow = cast; im.receiveShadow = true; im.frustumCulled = false; this.scene.add(im); meshes.push(im); if (life) this.lifeObjs.push(im); return im;
      });
      if (!this.sets) { this.sets = []; this.lodP = V3(1e9, 0, 0); this.update(() => this.sortLod()); } this.sets.push(set); if (geo.map) this.ctx.track(geo.map.value);
    }
    return meshes;
  }
  /* Give each stone and plant the mesh that suits its size on the screen; done again once the camera has moved on or zoomed. */
  sortLod() {
    const c = this.ctx.camera.position, f = this.ctx.fovK.value * PX.value; if (c.distanceTo(this.lodP) < .6 && Math.abs(f / this.lodF - 1) < .08) return; this.lodP.copy(c); this.lodF = f;
    for (const { M, C, A, n, pos, lods } of this.sets) {
      const last = lods.length - 1, cnt = lods.map(() => 0);
      for (let i = 0, q = 0; i < n; i++, q += 4) {
        const dx = pos[q] - c.x, dy = pos[q + 1] - c.y, dz = pos[q + 2] - c.z, px = pos[q + 3] * f / Math.sqrt(dx * dx + dy * dy + dz * dz + .01), l = Math.min(px > 46 ? 0 : px > 11 ? 1 : 2, last), im = lods[l], k = cnt[l]++, a = im.instanceMatrix.array, o = i * 16, w = k * 16;
        for (let e = 0; e < 16; e++) a[w + e] = M[o + e]; const b = im.instanceColor.array; b[k * 3] = C[i * 3]; b[k * 3 + 1] = C[i * 3 + 1]; b[k * 3 + 2] = C[i * 3 + 2]; if (A) im.geometry.attributes.aAltI.array[k] = A[i];
      }
      lods.forEach((im, l) => { const k = im.count = cnt[l]; for (const [b, sz] of [[im.instanceMatrix, 16], [im.instanceColor, 3], [im.geometry.attributes.aAltI, 1]]) if (b && k) { b.clearUpdateRanges(); b.addUpdateRange(0, k * sz); b.needsUpdate = true; } });
    }
  }
  /* Planar mirror water: reflects the real scene, distorts by ripples, shows the bed through shallow water. */
  mirror({ level = 0, radius = 20000, segments = 96, deep = rgb(.01, .03, .05), absorb = .35, ripple = 1, rippleScale = 1, speed = 1, F0 = .02, res = 1024, extra = '', uniforms = {}, sun = 1, slack = 0 }) {
    const U = this.U, u = { uDeep: { value: deep }, uWP: { value: new THREE.Vector4(absorb, ripple, rippleScale, speed) }, uF0: { value: F0 }, uSunCol: { value: this.domeU ? this.domeU.uSunCol.value : V3(0, 0, 0) }, uSunK: { value: sun }, uWOff: { value: 0 }, uSlk: { value: slack }, ...uniforms };
    const shader = {
      name: 'MirrorWater', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
      vertexShader: `uniform mat4 textureMatrix;varying vec4 vUvP;varying vec3 vWPos;varying vec3 vNw;void main(){vUvP=textureMatrix*vec4(position,1.);vec4 wp=modelMatrix*vec4(position,1.);vWPos=wp.xyz;vNw=vec3(0.,1.,0.);gl_Position=projectionMatrix*viewMatrix*wp;}`,
      fragmentShader: `uniform sampler2D tDiffuse;uniform vec3 uDeep,uSunCol;uniform vec4 uWP;uniform float uF0,uSunK,uWOff,uSlk;varying vec4 vUvP;\n${G_COMMON}\n${extra || 'void waterExtra(inout vec3 col,inout float alpha,vec3 P,vec3 Nn,float depth){}'}
        void main(){vec3 P=vWPos;vec3 V=cameraPosition-P;float dist=length(V);V/=dist;float t=uTime*uWP.w;
          float depth=-hfH(P.xz)+uWOff;if(depth<-.02-uSlk)discard;if(uSlk>0.)depth=max(depth,.08);
          vec2 sl=(detS(P.xz*.11*uWP.z+vec2(t*.012,t*.007))+detS(P.xz*.37*uWP.z-vec2(t*.021,-t*.013))*.7+detS(P.xz*1.7*uWP.z+vec2(-t*.05,t*.04))*.35)*uWP.y;
          sl*=.25+.75*texture2D(tDetA,P.xz*.0031*uWP.z+t*.002).r;sl*=smoothstep(0.,.5,depth)*.7+.3;
          vec3 Nn=normalize(vec3(-sl.x,1.,-sl.y));float fr=uF0+(1.-uF0)*pow(1.-clamp(dot(Nn,V),0.,1.),5.);
          vec4 uv=vUvP;uv.xy+=sl*.9*uv.w/(1.+dist*.02);vec3 refl=texture2DProj(tDiffuse,uv).rgb;
          vec3 body=uDeep;float e=exp(-max(depth,0.)*uWP.x);float alpha=1.-(1.-fr)*e;vec3 col=(refl*fr+(1.-fr)*(1.-e)*body)/max(alpha,1e-3);
          waterExtra(col,alpha,P,Nn,depth);
          alpha*=smoothstep(-.02,.03,depth);
          gl_FragColor=vec4(atmo(col,P),alpha);}`,
    };
    const mir = new Reflector(new THREE.CircleGeometry(radius, segments), { shader, textureWidth: res, textureHeight: res, clipBias: .02, multisample: 4 });
    Object.assign(mir.material.uniforms, U, u); mir.material.transparent = true; mir.material.depthWrite = false;
    mir.rotation.x = -Math.PI / 2; mir.position.y = level; mir.renderOrder = 2; this.scene.add(mir); this.water = mir; return mir;
  }
  particles({ n, seed, box = [100, 40, 100], place, colors, motion = '', size = 1, bright = 1, blending = THREE.AdditiveBlending, uniforms = {}, vdecl = '', fdecl = '', shade = 'vec3 c=vCol;', maxPx = 64, soft = .05, depthTest = true }) {
    const R = rng(seed), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), rnd = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const p = place ? place(R, i) : [(R() - .5) * box[0], R() * box[1], (R() - .5) * box[2]]; pos.set(p, i * 3); const c = colors[(R() * colors.length) | 0]; col.set([c.r, c.g, c.b], i * 3); rnd.set([R(), R(), R(), R()], i * 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aCol', new THREE.BufferAttribute(col, 3)); g.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 4));
    const pts = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: { uTime: this.T, uPx: PX, uH: { value: box[1] }, uSize: { value: size }, uB: { value: bright }, uSunDir: { value: this.sun }, uFovK: this.ctx.fovK, ...uniforms }, blending, depthWrite: false, depthTest, transparent: true, fog: false,
      vertexShader: `attribute vec3 aCol;attribute vec4 aRnd;uniform float uTime,uPx,uH,uSize,uFovK;uniform vec3 uSunDir;varying vec3 vCol;varying float vA;varying vec3 vP;varying vec4 vR;${vdecl}
        void main(){vec3 p=position;float fade=1.;float sz=1.;vec3 c=aCol;
        ${motion}
        vec4 wp=modelMatrix*vec4(p,1.);vP=wp.xyz;vec4 mv=viewMatrix*wp;gl_Position=projectionMatrix*mv;float d=max(-mv.z,.1);
        gl_PointSize=clamp(uSize*sz*uPx*uFovK/d,0.,${maxPx.toFixed(1)}*uPx);vA=fade;vCol=c;vR=aRnd;}`,
      fragmentShader: `varying vec3 vCol;varying float vA;varying vec3 vP;varying vec4 vR;uniform float uB,uTime;uniform vec3 uSunDir;${fdecl}
        void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,${soft.toFixed(3)},d);${shade}gl_FragColor=vec4(c*uB,a*vA);}`,
    }));
    pts.frustumCulled = false; this.scene.add(pts); return pts;
  }
  /* Smoke: clouds simulated in Blender, kept as pictures that know how they look when lit from six sides (art/smoke-*). `code` places one of n sprites: p, size, alpha, albedo.
     Two lights: a glowing place near by (lamp, its colour and reach) and the star. */
  smoke({ n, seed, pics, uniforms = {}, code, vdecl = '' }) {
    const R = rng(seed), g = new THREE.InstancedBufferGeometry(), rnd = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) rnd[i] = R(); for (let i = 0; i < n; i++) rnd[i * 4] = (i + R() * .6) / n;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aRnd', new THREE.InstancedBufferAttribute(rnd, 4)); g.instanceCount = n;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: { uTime: this.T, tA: { value: pics[0] }, tB: { value: pics[1] }, uLamp: { value: new THREE.Vector4() }, uLampC: { value: V3() }, uStar: { value: V3(0, 1, 0) }, uStarC: { value: V3() }, uSkyC: { value: V3() }, ...uniforms },
      transparent: true, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec4 aRnd;uniform float uTime;uniform vec4 uLamp;uniform vec3 uStar;varying vec2 vUv,vT;varying vec3 vL1,vL2;varying vec4 vC;varying float vF;${vdecl}
        void main(){vec3 p=vec3(0.),albedo=vec3(.3);float size=1.,alpha=1.;${code}
          vec4 mv=viewMatrix*vec4(p,1.);float near=clamp((-mv.z-size*.35)/(size*.9),0.,1.);alpha*=near*near;float an=aRnd.w*6.283+uTime*.05*(aRnd.w-.5),cr=cos(an),sr=sin(an);vec2 e=position.xy*size;
          vec3 d=(viewMatrix*vec4(uLamp.xyz,1.)).xyz-mv.xyz,l1=normalize(d),l2=normalize((viewMatrix*vec4(uStar,0.)).xyz);vL1=vec3(l1.x*cr+l1.y*sr,-l1.x*sr+l1.y*cr,l1.z);vL2=vec3(l2.x*cr+l2.y*sr,-l2.x*sr+l2.y*cr,l2.z);vF=1./(1.+dot(d,d)/(uLamp.w*uLamp.w));
          mv.xy+=vec2(e.x*cr-e.y*sr,e.x*sr+e.y*cr);gl_Position=alpha>.002?projectionMatrix*mv:vec4(2.,2.,2.,1.);vUv=position.xy*.5+.5;float ti=floor(aRnd.z*15.99);vT=vec2(mod(ti,4.),floor(ti/4.));vC=vec4(albedo,alpha);}`,
      fragmentShader: `uniform sampler2D tA,tB;uniform vec3 uLampC,uStarC,uSkyC;varying vec2 vUv,vT;varying vec3 vL1,vL2;varying vec4 vC;varying float vF;
        void main(){vec2 q=(vT+clamp(vUv,.006,.994))*.25;q.y=1.-q.y;vec4 A=texture2D(tA,q),B=texture2D(tB,q);float a=A.a*vC.a;if(a<.003)discard;
          vec3 p=max(vL1,0.),m=max(-vL1,0.);float l1=dot(A.rgb,p*p)+dot(B.rgb,m*m);p=max(vL2,0.);m=max(-vL2,0.);float l2=dot(A.rgb,p*p)+dot(B.rgb,m*m),am=dot(A.rgb+B.rgb,vec3(.1667));
          gl_FragColor=vec4(vC.rgb*(uLampC*l1*vF+uStarC*l2+uSkyC*am)*a,a);}`,
    }));
    m.frustumCulled = false; m.renderOrder = 4; this.scene.add(m); return m;
  }
  /* A second, wider shadow map, redrawn only when the sun or the scene changes: carries terrain and boulder shadows from the edge of the live map out to R. */
  midShadow({ R = 1500, hRange = 400, size = 4096, dist = 24000, bias = 1 } = {}) {
    const cam = new THREE.OrthographicCamera(-R, R, 1, -1, 10, dist * 2), rt = this.ctx.track(new THREE.WebGLRenderTarget(size, size, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }));
    this.mid = { cam, rt, R, hRange, dist }; this.U.tMid.value = rt.texture; this.U.uMidP.value.set(1 / size, bias, R); this.placeMid(); return this;
  }
  placeMid() {
    const { cam, R, hRange, dist } = this.mid, sd = this.sun, v = R * Math.max(sd.y, .06) + hRange; cam.top = v; cam.bottom = -v;
    cam.position.copy(sd).multiplyScalar(dist); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); this.U.uMidM.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  }
  renderMid() {
    const { renderer } = this.ctx, { cam, rt } = this.mid, hidden = [];
    const mat = new THREE.ShaderMaterial({
      side: THREE.DoubleSide, uniforms: { uAlt: this.U.uAlt },
      vertexShader: `attribute float aAlt,aAltI;uniform float uAlt;varying float vD;void main(){vec3 p=position;p.y+=aAlt*uAlt;
        #ifdef USE_INSTANCING
          vec4 wp=modelMatrix*instanceMatrix*vec4(p,1.);wp.y+=aAltI*uAlt;
        #else
          vec4 wp=modelMatrix*vec4(p,1.);
        #endif
        gl_Position=projectionMatrix*viewMatrix*wp;vD=gl_Position.z*.5+.5;}`,
      fragmentShader: `varying float vD;void main(){float d=clamp(vD,0.,.99999);vec4 r=fract(d*vec4(1.,255.,65025.,16581375.));r-=r.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=r;}`,
    });
    this.scene.traverse(o => { if ((o.isMesh || o.isPoints || o.isSprite || o.isLine) && !o.castShadow && o.visible) { o.visible = false; hidden.push(o); } });
    const prev = renderer.getRenderTarget(), cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha();
    this.scene.overrideMaterial = mat; renderer.setRenderTarget(rt); renderer.setClearColor(0xffffff, 1); renderer.clear(); renderer.render(this.scene, cam);
    this.scene.overrideMaterial = null; renderer.setRenderTarget(prev); renderer.setClearColor(cc, ca); hidden.forEach(o => { o.visible = true; }); mat.dispose();
  }
  /* Far terrain shadows are traced on the CPU; after the sun has moved they are redone in slices so the page stays responsive. */
  bakeFar() {
    const S = this.shSrc, B = this.bkB, s = this.sun, al = this.shAlt ? clamp(this.U.uAlt.value, 0, 1) : 0; if (!S || !B || (this.farSun.distanceTo(s) < 1e-4 && Math.abs(al - (this.farAlt || 0)) < .02)) return; this.farSun.copy(s); this.farAlt = al;
    let hfb = S.hf; if (al > 0) { const a = S.hf.d, b = this.shAlt.d, d = new Float32Array(a.length); for (let i = 0; i < d.length; i++) d[i] = a[i] + (b[i] - a[i]) * al; hfb = Object.assign(Object.create(HF.prototype), S.hf, { d, _mx: undefined }); }
    const id = this.farJob = (this.farJob || 0) + 1, n = S.hf.n, out = new Float32Array(n * n), sx = s.x, sy = s.y, sz = s.z; let j = 0;
    const step = () => {
      if (this.dead || id !== this.farJob) return; const t0 = performance.now();
      while (j < n && performance.now() - t0 < 7) { const j1 = Math.min(n, j + 8); bakeShadowRows(hfb, sx, sy, sz, S.R, S.softK, out, j, j1); j = j1; }
      if (j < n) return setTimeout(step, 0);
      for (let c = 0; c < n * n; c++) B.bb[c * 4] = clamp(out[c], 0, 1) * 255; B.tex.needsUpdate = true;
    };
    step();
  }
  update(fn) { this.ups.push(fn); return this; }
  finish(o) {
    const far = this.far, cam = this.ctx.camera, ups = this.ups, day = o.day || {}, S0 = this.sun.clone(), RAD = Math.PI / 180;
    const managed = new Set(this.lifeObjs); for (const g of this.ageObjs) for (const m of g.o) managed.add(m);
    const vis = () => { const on = LIFE.value > .5; for (const m of managed) m.userData.v = 1; if (!on) for (const m of this.lifeObjs) m.userData.v = 0; for (const g of this.ageObjs) if (!g.f(this.age)) for (const m of g.o) m.userData.v = 0; for (const m of managed) m.visible = !!m.userData.v; };
    /* The day slider moves the sun along a tilted great circle through its default position, from just below one horizon to just below the other. */
    let path = null;
    if (!day.lock) {
      const e0 = Math.asin(clamp(S0.y, -1, 1)), E = Math.max((day.noon ?? 62) * RAD, e0 + .04), al = Math.atan2(S0.z, S0.x), q = Math.acos(clamp(-Math.tan(e0) / Math.tan(E), -1, 1)), be = al + (day.flip ? -q : q);
      const n = V3(Math.sin(E) * Math.cos(be), Math.cos(E), Math.sin(E) * Math.sin(be)), b = V3(0, 1, 0).addScaledVector(n, -Math.cos(E)).normalize(), a = V3().crossVectors(b, n);
      let p0 = Math.atan2(S0.dot(b), S0.dot(a)); if ((p0 > Math.PI / 2) !== !!day.pm) { a.negate(); p0 = Math.PI - p0; }
      const pm = Math.asin(clamp(Math.sin((day.min ?? -1.5) * RAD) / Math.sin(E), -1, 1)), span = Math.PI - 2 * pm;
      path = { a, b, p0, pm, span, u0: clamp((p0 - pm) / span, 0, 1), u: 0 }; path.u = path.u0;
    }
    const setSun = u => { if (!path) return; path.u = u = clamp(u, 0, 1); const p = path.pm + path.span * u; this.sun.copy(path.a).multiplyScalar(Math.cos(p)).addScaledVector(path.b, Math.sin(p)).normalize(); this.sunRot.setFromUnitVectors(S0, this.sun); this.light(); };
    /* Stars drift: ages that lie millions of years apart must not share a sky. Each age turns the star field, and anything fixed among the stars, to its own orientation. */
    const age0 = this.age, spin = a => { const k = (a - age0) * (this.starSpin ?? 1); _e.set(k * 1.9, k * 2.7, k * 1.1, 'XYZ'); if (this.starPts) this.starPts.rotation.copy(_e); for (const v of this.skyVecs) v.v.copy(v.v0).applyEuler(_e); if (this.domeU) this.domeU.uStarRot.value.setFromMatrix4(_m.makeRotationFromEuler(_e)); };
    const setAge = a => { this.age = a; this.U.uAge.value = a; for (const f of this.ageFns) f(a); spin(a); vis(); this.light(); };
    const refresh = (final = true) => { this.bakeSky(final); if (this.mid) { this.placeMid(); this.renderMid(); } if (final) this.bakeFar(); };
    /* Show or remove this world's life; the wide shadow map is static, so it is redrawn here. */
    const setLife = on => { vis(); for (const f of this.lifeFns) f(on); if (this.mid) this.renderMid(); };
    this.comp = day.comp ?? .5; this.maxExpo = day.maxExpo ?? 6; setAge(this.age); for (const f of this.lifeFns) f(LIFE.value > .5); if (this.sets) this.sortLod(); refresh(true); this.lum0 = this.lumS; this.light();
    const sun = path ? { u0: path.u0, get u() { return path.u; }, elev: () => Math.asin(clamp(this.sun.y, -1, 1)) / RAD,
      elevAt: u => { const p = path.pm + path.span * clamp(u, 0, 1), v = path.a.clone().multiplyScalar(Math.cos(p)).addScaledVector(path.b, Math.sin(p)).normalize(); return Math.asin(clamp(v.y, -1, 1)) / RAD; }, am: () => path.pm + path.span * path.u < Math.PI / 2 } : { lock: 1 };
    const gnd = o.ground || this.ground, pois = (o.pois || []).filter(Boolean).map(q => ({ ...q, pos: q.f || (q.p ? () => _p.set(q.p[0], gnd(q.p[0], q.p[1]) + (q.p[2] ?? 1.2), q.p[1]) : null) }));
    const lift = (x, z) => this.altFn ? this.altFn(x, z, Math.hypot(x, z)) * this.U.uAlt.value : 0;
    return { ground: this.ground, clearance: 1.7, ...o, lift, pois, setLife, setSun, setAge, refresh, sun, expo: () => this.expoRel() * this.expoAge, update: (t, dt) => { far.position.copy(cam.position); for (const f of ups) f(t, dt); } };
  }
}
/* Position of the instanced rock nearest to (x, z) but at least minD away from it: [x, z, height above ground for a marker]. */
function nearInst(meshes, x, z, minD = 0) { let b = null, bd = 1e9; for (const S of new Set(meshes.map(m => m.userData.set))) for (let k = 0; k < S.n; k++) { _m.fromArray(S.M, k * 16).decompose(_p, _q, _s); const d = Math.hypot(_p.x - x, _p.z - z); if (d >= minD && d < bd) { bd = d; b = [_p.x, _p.z, _s.y * 1.1 + .4]; } } return b; }
/* A direction from the ground toward the middle of a planet's ring arc: the highest sight line that meets the ring plane inside the rings. */
/* The middle of the densest patch of plants within reach of a place: [x, z, height to look at]. */
function densest(meshes, x, z, rmax, reach = 4) {
  const A = []; for (const S of new Set(meshes.map(m => m.userData.set))) for (let k = 0; k < S.n; k++) { const X = S.pos[k * 4], Z = S.pos[k * 4 + 2]; if (Math.hypot(X - x, Z - z) < rmax + reach) A.push([X, Z, S.pos[k * 4 + 3]]); }
  let b = null, bs = -1; for (const p of A) { const d = Math.hypot(p[0] - x, p[1] - z); if (d > rmax || p[2] < .3) continue; let v = 0; for (const q of A) { const e = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; if (e < reach * reach) v += q[2] * (1 - e / (reach * reach)); } v *= 1 - .4 * d / rmax; if (v > bs) { bs = v; b = [p[0], p[1], p[2] * .6]; } }
  return b;
}
function ringDir(axis, Rp, r0, r1, toward) { let b = null, bs = -9; for (let el = 8; el <= 80; el += 2) for (let az = 0; az < 360; az += 3) { const d = dir(Math.cos(az * Math.PI / 180) * Math.cos(el * Math.PI / 180), Math.sin(el * Math.PI / 180), Math.sin(az * Math.PI / 180) * Math.cos(el * Math.PI / 180)), da = d.dot(axis); if (da > -1e-3) continue; const t = -Rp * axis.y / da, X = V3(0, Rp, 0).addScaledVector(d, t), x = (X.length() / Rp - r0) / (r1 - r0); if (x < .25 || x > .75) continue; const sc = toward ? d.dot(toward) : el; if (sc > bs) { bs = sc; b = d; } } return b || dir(0, .5, -1); }
const cloneHF = (hf, d) => Object.assign(Object.create(HF.prototype), hf, { d: d || hf.d.slice(), _mx: undefined });
function blurHF(d, n, r) { const t = new Float32Array(d.length), o = new Float32Array(d.length), w = 1 / (2 * r + 1);
  for (let j = 0; j < n; j++) { let s = 0; for (let i = -r; i <= r; i++) s += d[j * n + clamp(i, 0, n - 1)]; for (let i = 0; i < n; i++) { t[j * n + i] = s * w; s += d[j * n + Math.min(i + r + 1, n - 1)] - d[j * n + Math.max(i - r, 0)]; } }
  for (let i = 0; i < n; i++) { let s = 0; for (let j = -r; j <= r; j++) s += t[clamp(j, 0, n - 1) * n + i]; for (let j = 0; j < n; j++) { o[j * n + i] = s * w; s += t[Math.min(j + r + 1, n - 1) * n + i] - t[Math.max(j - r, 0) * n + i]; } }
  return o; }
function halfHF(hf) { const m = (hf.n >> 1), o = new HF(m, hf.size * (m - 1) * 2 / (hf.n - 1)); for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) o.d[j * m + i] = hf.d[j * 2 * hf.n + i * 2]; o.ox = hf.ox; o.oz = hf.oz; return o; }

/* Shared rock surface: the stone's own map, a grain finer than the map can hold, dust on upward faces and in hollows. uRk = (texture scale, grain, dust amount, roughness). */
const SURF_ROCK = /* glsl */`
uniform vec3 uRockA,uRockB,uDust,uLamCol; uniform vec4 uRk,uLam;
void surface(vec3 P,vec3 N){
  vec3 Nk;vec4 k=kitMap(Nk);vec4 a=tri(tDetA,P,Nk,uRk.x*2.1),c=texture2D(tDetA,(P.xz+P.y*vec2(.7,.4))*uRk.x*.21);float to=(k.a-.5)*2.;
  vec3 alb=mix(uRockA,uRockB,clamp(smoothstep(.3,.75,c.r*.6+a.r*.4)+to*.55,0.,1.2))*(.82+.3*a.a)*(1.+to*.45);
  if(uLam.x>0.){float l=dot(P,normalize(vec3(uLam.z,1.,uLam.z*.6)))*uLam.y+(c.r-.5)*2.6+(a.r-.5)*1.1;float band=.5+.5*sin(l*6.2831853),fine=.5+.5*sin(l*23.2+a.g*4.);
    alb=mix(alb,uLamCol*(1.+to*.5),(smoothstep(.35,.75,band)*.65+fine*.25)*uLam.x);
    if(uLam.w>0.){vec4 f=tri(tDetA,P,N,uRk.x*2.3);float ring=smoothstep(.035,0.,abs(f.b-.3))+smoothstep(.03,0.,abs(f.b-.16))*.6;alb=mix(alb,alb*.42,ring*uLam.w);}}
  vec3 Nn=bumpN(Nk,P,a.g*.4+a.a*.045,uRk.y*.01/uRk.x);
  float dust=smoothstep(.45,.9,Nn.y+(a.a-.5)*.5-to*.35)*uRk.z;alb=mix(alb,uDust,dust);
  sAlb=alb;sNrm=Nn;sRgh=mix(uRk.w,1.,dust);sSha=terrShadow(P,N,1.)*micro(Nn,k.b);sAO=k.b*k.b*mix(.5,1.,smoothstep(-.6,.5,Nk.y));
}`;

/* Banded giant planet with turbulent zones, storms, limb darkening and the shadow of its rings. */
function giantMaterial(W, { sun, c1, c2, c3, pole, bands = 9, turb = 1.6, ring = [1.3, 2.3], ringOp = .85, spin = .002, additive = false, gain = 1.25, haze = rgb(.45, .65, 1), storm = 1 }) {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: W.T, tDetA: DET.A, uSun: { value: sun }, uC1: { value: c1 }, uC2: { value: c2 }, uC3: { value: c3 }, uPole: { value: pole }, uHaze: { value: haze }, uP: { value: new THREE.Vector4(bands, turb, spin, gain) }, uRing: { value: new THREE.Vector3(ring[0], ring[1], ringOp) }, uStorm: { value: storm } },
    vertexShader: `varying vec3 vO,vWN,vWP;void main(){vO=position;vWN=normalize(mat3(modelMatrix)*normal);vec4 wp=modelMatrix*vec4(position,1.);vWP=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`,
    fragmentShader: `varying vec3 vO,vWN,vWP;uniform sampler2D tDetA;uniform float uTime,uStorm;uniform vec3 uSun,uC1,uC2,uC3,uPole,uHaze,uRing;uniform vec4 uP;\n${G_RING}
      vec4 tg(vec2 uv,vec3 n,vec2 k){float rr=max(dot(n.xz,n.xz),1e-4);vec2 gx=vec2((n.x*dFdx(n.z)-n.z*dFdx(n.x))/rr*.15915*k.x,dFdx(n.y)*k.y),gy=vec2((n.x*dFdy(n.z)-n.z*dFdy(n.x))/rr*.15915*k.x,dFdy(n.y)*k.y);return textureGrad(tDetA,uv,gx,gy);}
      void main(){vec3 n=normalize(vO);float lat=asin(clamp(n.y,-1.,1.)),lon=atan(n.z,n.x)*.15915494;
        float jet=sin(lat*uP.x*1.1)*.6;float tm=uTime*uP.z;
        vec4 t1=tg(vec2(lon*3.+tm*(1.+jet),n.y*1.6),n,vec2(3.,1.6));
        vec4 t2=tg(vec2(lon*11.-tm*2.*(1.-jet)+t1.r*.12,n.y*6.+t1.a*.05),n,vec2(11.,6.));
        vec4 t3=tg(vec2(lon*37.+tm*3.,n.y*19.+t2.r*.06),n,vec2(37.,19.));
        float b=lat*uP.x+(t1.r-.5)*uP.y+(t2.r-.5)*uP.y*.45+(t3.r-.5)*.25;
        float band=.5+.5*sin(b*2.);float fine=.5+.5*sin(b*6.3+t2.g*3.);
        vec3 col=mix(uC1,uC2,smoothstep(.2,.8,band));col=mix(col,uC3,smoothstep(.55,.95,fine)*.45);
        col*=.86+.28*t2.g+.16*(t3.r-.5);
        vec2 q=(vec2(fract(lon+.31)-.5,lat+.36))/vec2(.035,.07);float st=exp(-dot(q,q)*1.4)*uStorm;col=mix(col,uC3*vec3(1.1,.7,.55),st*.8);
        float cell=smoothstep(.2,.05,t2.b)*smoothstep(.5,.7,band)*.35;col=mix(col,vec3(1.),cell*.5);
        col=mix(col,uPole,smoothstep(.7,1.2,abs(lat)));
        float nd=dot(n,uSun);float lit=smoothstep(-.06,.22,nd)*pow(clamp(nd,0.,1.)*.75+.25,.7);
        vec3 P=n;float t=-P.y/uSun.y;float sh=1.;
        if(t>0.){vec3 hp=P+uSun*t;float x=(length(hp.xz)-uRing.x)/(uRing.y-uRing.x);if(x>0.&&x<1.)sh=1.-uRing.z*ringD(x);}
        vec3 V=normalize(cameraPosition-vWP);float mu=clamp(dot(normalize(vWN),V),0.,1.);
        col*=.55+.45*pow(mu,.5);float fr=pow(1.-mu,3.5);
        col=col*lit*sh*uP.w+uHaze*fr*lit*.55;gl_FragColor=vec4(col,1.);}`,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: !additive, transparent: additive, fog: false,
  });
}
const G_RING = /* glsl */`
float ringD(float x){float d=.5+.5*sin(x*71.)*sin(x*27.+1.);d=mix(d,texture2D(tDetA,vec2(x*3.7,.37)).r,.55);d*=.6+.8*texture2D(tDetA,vec2(x*19.,.71)).a;
  d*=smoothstep(0.,.03,x)*smoothstep(1.,.95,x);d*=1.-.92*smoothstep(.02,.004,abs(x-.615));d*=1.-.7*smoothstep(.01,.002,abs(x-.3));d*=mix(.35,1.,smoothstep(.12,.2,x));return clamp(d*1.25,0.,1.);}`;
function ringMaterial(W, { sun, ring = [1.3, 2.3], c1 = rgb(.82, .74, .62), c2 = rgb(.6, .66, .74), additive = false, gain = 1.1, opacity = .92 }) {
  return new THREE.ShaderMaterial({
    uniforms: { tDetA: DET.A, uSun: { value: sun }, uRing: { value: new THREE.Vector3(ring[0], ring[1], opacity) }, uC1: { value: c1 }, uC2: { value: c2 }, uGain: { value: gain } },
    vertexShader: `varying vec3 vO,vWP;void main(){vO=position;vec4 wp=modelMatrix*vec4(position,1.);vWP=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`,
    fragmentShader: `varying vec3 vO,vWP;uniform sampler2D tDetA;uniform vec3 uSun,uRing,uC1,uC2;uniform float uGain;\n${G_RING}
      void main(){float x=(length(vO.xz)-uRing.x)/(uRing.y-uRing.x);float d=ringD(x);
        float b=dot(vO,uSun),c=dot(vO,vO)-1.,disc=b*b-c;float sh=(b<0.)?1.-smoothstep(0.,.06,disc):1.;
        vec3 col=mix(uC1,uC2,texture2D(tDetA,vec2(x*2.3,.13)).g)*(.05+sh)*uGain*(.7+.3*d);
        gl_FragColor=vec4(col*${additive ? 'd*uRing.z' : '1.'},${additive ? '1.' : 'd*uRing.z'});}`,
    transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
}
/* Rocky or icy moon: noise albedo, crater-like relief from the detail normals. */
function moonMaterial(W, { sun, color = rgb(.5, .48, .45), additive = false, gain = 1, rough = 1 }) {
  return new THREE.ShaderMaterial({
    uniforms: { tDetA: DET.A, tDetN: DET.N, uSun: { value: sun }, uCol: { value: color }, uGain: { value: gain }, uRough: { value: rough } },
    vertexShader: `varying vec3 vO;varying vec3 vN;void main(){vO=position;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 vO,vN;uniform sampler2D tDetA,tDetN;uniform vec3 uSun,uCol;uniform float uGain,uRough;
      void main(){vec3 n=normalize(vO);vec3 w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;
        vec4 a=texture2D(tDetA,n.zy*.9)*w.x+texture2D(tDetA,n.xz*.9)*w.y+texture2D(tDetA,n.xy*.9)*w.z;
        vec4 s=texture2D(tDetN,n.zy*1.7)*w.x+texture2D(tDetN,n.xz*1.7)*w.y+texture2D(tDetN,n.xy*1.7)*w.z;vec2 sl=(s.zw*2.-1.)*uRough;
        vec3 N=normalize(normalize(vN)+vec3(sl.x,sl.y,-sl.x)*.5);
        float l=smoothstep(-.02,.12,dot(N,uSun))*max(dot(N,uSun),0.);l=pow(l,.75);
        vec3 col=uCol*(.55+.75*a.r)*(.8+.3*a.g)*l*uGain;gl_FragColor=vec4(col,1.);}`,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: !additive, transparent: additive, fog: false,
  });
}
const G_MILKY = /* glsl */`
vec3 milky(vec3 d,vec3 ax,float k){float b=dot(d,ax);vec3 u=normalize(cross(ax,vec3(.3,.9,.2))),v=cross(ax,u);float lon=atan(dot(d,v),dot(d,u))*.15915494;
  float band=exp(-b*b*14.);float c=texture2D(tDetA,vec2(lon*3.,b*1.1+.5)).r;float f=texture2D(tDetA,vec2(lon*9.,b*3.3)).a;float dust=texture2D(tDetA,vec2(lon*5.+.3,b*2.+.2)).g;
  float core=exp(-b*b*60.)*(.5+.5*cos(lon*6.2831853));
  vec3 col=(vec3(.75,.8,1.)*band*(.35+c)+vec3(1.,.85,.65)*core*1.2)*(.55+.9*f)*(1.-.75*smoothstep(.35,.7,dust)*band);return col*k;}`;

/* ═════════════ 01 · RINGRISE — airless, cratered moon of a ringed gas giant ═════════════ */
function decimate(a, n) { const m = n >> 1, o = new Float32Array(m * m); for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) o[j * m + i] = a[j * 2 * n + i * 2]; return o; }
/* Small impact craters below the height-field resolution, three size classes on jittered grids. */
function microCraters(x, z, r, classes) {
  let h = 0;
  for (const [cs, seed, maxR] of classes) {
    if (r > maxR) continue; const gi = Math.floor(x / cs), gj = Math.floor(z / cs);
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const a = gi + di, b = gj + dj; if (ihash(a, b, seed) > .68) continue;
      const D = cs * (.2 + .62 * Math.pow(ihash(a, b, seed + 30), 1.6)), cx = (a + ihash(a, b, seed + 10)) * cs, cz = (b + ihash(a, b, seed + 20)) * cs, q = Math.hypot(x - cx, z - cz) / (D * .5); if (q > 2.6) continue;
      const age = ihash(a, b, seed + 40), dp = D * .19 * (1 - .75 * age), rh = D * .045 * (1 - .8 * age);
      h += q < 1 ? rh - (dp + rh) * (1 - q * q * Math.sqrt(q)) : rh * Math.pow(q, -3) * smooth(2.6, 1.6, q);
    }
  }
  return h;
}
function buildRingrise(ctx) {
  const R = rng(11), N = new Noise2(11), SUN = dir(.80, .25, -.46), PDIR = dir(-.52, .27, -.77), W = new World(ctx, { planetR: 6.2e5, sunDir: SUN });
  const n = 1024, hf = new HF(n, 24000).fill((x, z) => 160 * N.fbm(x / 7000, z / 7000, 4) + 30 * N.fbm(x / 1300 + 9, z / 1300, 4) + 4 * N.fbm(x / 260, z / 260 + 3, 3));
  const mask = new Float32Array(n * n), cr = [];
  for (let i = 0; i < 7500; i++) { const D = 46 * Math.pow(1 - R() * (1 - Math.pow(46 / 3400, 2.2)), -1 / 2.2), x = (R() - .5) * 25000, z = (R() - .5) * 25000; if (Math.hypot(x, z) < D * .5 + 70) continue; cr.push([x, z, D, Math.pow(R(), .55)]); }
  cr.push([-5200, -6900, 7800, .72], [6900, 3900, 5200, .6], [-1700, 2150, 1500, .45], [-380, 260, 430, .5], [2300, -900, 900, .2], [104, -82, 132, 0], [-900, -420, 260, .04]);
  cr.sort((a, b) => b[3] - a[3]);
  // 2.4 billion years earlier the ground was being resurfaced from below: only the oldest, most worn craters are older than that
  const hfO = cloneHF(hf);
  for (const c of cr) { const o = { age: c[3], mask, fresh: c[3] < .1 ? 1 - c[3] / .1 : 0, noise: N, floor: c[2] > 900 ? 3.4 : 2.3, rim: .05 }; stampCrater(hf, c[0], c[1], c[2], o); if (c[3] > .88 || c[2] > 5000 || (c[0] === -1700 && c[2] === 1500) || (c[0] === -380 && c[2] === 430)) stampCrater(hfO, c[0], c[1], c[2], { ...o, mask: null, fresh: 0, age: c[3] * .8 }); }
  const cls = [[150, 5, 6000], [62, 1, 4000], [24, 2, 1500], [9.5, 3, 500], [3.6, 4, 150]];
  const detail = (x, z, r) => N.fbm(x / 60, z / 60, 4) * 1.0 + (r < 600 ? N.fbm(x / 7, z / 7, 3) * .16 : 0) + microCraters(x, z, r, cls);
  const h2 = halfHF(hf), shadow = bakeShadow(h2, SUN.x, SUN.y, SUN.z, W.R, .012);

  const raU = { value: V3(0, 1, 0) };
  W.sky({ sunE: rgb(10, 10, 10), sunAng: .0052, sunDisc: 170, glare: .03, domeGLSL: `uniform vec3 uMW;${G_MILKY}\nvec3 skyExtra(vec3 d,vec3 col,float tr){return col+milky(d,uMW,.006);}`, domeUniforms: { uMW: { value: dir(.35, .75, .55) } } });
  W.stars(6500, 8, { size: 1.35, bright: .5 });

  // the giant and its rings
  const planet = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), null); planet.rotation.set(.3, .5, .4); planet.updateMatrixWorld();
  const sunObj = SUN.clone().applyQuaternion(planet.quaternion.clone().invert());
  const qInv = planet.quaternion.clone().invert(); W.onLight(() => sunObj.copy(SUN).applyQuaternion(qInv));
  const gm = planet.material = giantMaterial(W, { sun: sunObj, c1: rgb(.80, .64, .43), c2: rgb(.60, .43, .28), c3: rgb(.93, .85, .70), pole: rgb(.40, .44, .50), bands: 8.5, turb: 1.5, ring: [1.28, 2.32], gain: 1.5 });
  const rm = ringMaterial(W, { sun: sunObj, ring: [1.28, 2.32], gain: 1.45 }); planet.add(new THREE.Mesh(new THREE.RingGeometry(1.28, 2.32, 256, 1).rotateX(-Math.PI / 2), rm));
  W.body(planet, PDIR, .15); planet.scale.y *= .93;
  const MD = [dir(.12, .62, -.72), dir(-.84, .22, -.18)], MD0 = MD.map(v => v.clone());
  const moons = [W.body(new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), moonMaterial(W, { sun: SUN, color: rgb(.62, .6, .57), gain: 3 })), MD[0], .0085), W.body(new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), moonMaterial(W, { sun: SUN, color: rgb(.5, .55, .62), gain: 3 })), MD[1], .0032)];
  W.skyVec(W.domeU.uMW.value);

  W.terrain({
    hf, detail, Rmax: 11600, s0: .6, NR: 430, NS: 512, shadow, mask: decimate(mask, n), nearBlend: 1500, key: 'ring', altHF: hfO,
    uniforms: { uC1: { value: rgb(.115, .108, .10) }, uC2: { value: rgb(.20, .19, .175) }, uFac: { value: V3(104, -82, 66) }, uRa: raU },
    surf: /* glsl */`uniform vec3 uC1,uC2,uFac,uRa;
      void surface(vec3 P,vec3 N){
        float r=length(P.xz);vec4 bk=hfBake(P.xz);vec3 nf=hfNormal(P.xz);float wf=smoothstep(uHF.w*.4,uHF.w,r);vec3 Nb=normalize(mix(N,nf,wf));
        float cd=length(P-cameraPosition);
        vec4 a1=texture2D(tDetA,P.xz/2600.),a2=texture2D(tDetA,P.xz/330.),a3=texture2D(tDetA,P.xz/41.),g=gnd2(P.xz,2.4,0.,a2.r,cd);
        float v=a1.r*.5+a2.r*.32+a3.r*.18;
        vec3 alb=mix(uC1,uC2,smoothstep(.32,.68,v));alb*=.84+.32*a3.a;alb*=.35+1.3*g.z;
        alb=mix(alb,alb*1.7+.02,clamp(bk.a*1.5,0.,1.)*(1.-clamp(uAlt,0.,1.)));
        // bright salts from the frozen sea, exposed on the floor of the fresh crater
        float fd=length(P.xz-uFac.xy)/uFac.z;float fac=smoothstep(.85,.2,fd)*smoothstep(.36,.58,a3.r*.55+g.w*.25+(g.z-.5)*.5+.02+(.6-fd)*.32);alb=mix(alb,vec3(.6,.66,.72)*(.7+.6*g.z),fac*.9*uLife*uRa.y);
        // ages: fresh frost laid down by vents while the sea below was liquid; later, darkening by radiation and dust
        alb=mix(alb,vec3(.6,.67,.74)*(.8+.3*a3.a),uRa.x*smoothstep(.28,.62,a2.r*.5+a3.r*.3+Nb.y*.3)*.85);alb*=1.-.3*uRa.z;
        alb*=mix(1.,.82+.3*a2.g,.6);
        vec2 s=g.xy*.9+detS(P.xz/29.)*.3;
        sNrm=slopeN(Nb,s);
        // opposition surge: regolith brightens when lit from behind the viewer
        vec3 V=normalize(cameraPosition-P);float opp=pow(clamp(dot(V,uSunDir),0.,1.),10.);alb*=1.+.35*opp;
        sAlb=alb;sRgh=1.;sSha=terrShadow(P,Nb,bk.r)*micro(sNrm,g.w);sAO=g.w;}`,
  });
  const y0 = W.ground(0, 0);
  const ru = k => ({ uRockA: { value: rgb(.13, .125, .118) }, uRockB: { value: rgb(.25, .24, .225) }, uDust: { value: rgb(.17, .163, .15) }, uRk: { value: new THREE.Vector4(k, .55, .75, .96) } });
  const lam = (k, f) => { const u = { ...ru(k), uRockB: { value: rgb(.34, .33, .31) }, uLam: { value: new THREE.Vector4(.9, f, .32, .3) }, uLamCol: { value: rgb(.05, .048, .046) } }; W.lifeFns.push(on => { u.uLam.value.x = on ? .9 : 0; }); return u; };
  const { small, big } = ctx.art.shard;
  W.rocks({ geos: small, count: 3200, smin: .07, smax: .9, power: 2.3, radius: 150, surf: SURF_ROCK, uniforms: ru(1.3), key: 'rk', seed: 3 });
  W.rocks({ geos: big, count: 260, smin: .9, smax: 6, power: 2, radius: 900, inner: 6, surf: SURF_ROCK, uniforms: ru(.33), key: 'rk', seed: 4, fall: 1.5 });
  // blocks thrown out of the fresh crater
  const ej = W.rocks({ geos: small, count: 900, smin: .1, smax: 1.4, power: 2, radius: 150, inner: 50, center: [104, -82], surf: SURF_ROCK, uniforms: lam(1.1, 3.4), key: 'rk', seed: 6, fall: 1.4 });
  ej.push(...W.rocks({ geos: big, count: 46, smin: 1.2, smax: 7, power: 1.8, radius: 120, inner: 60, center: [104, -82], surf: SURF_ROCK, uniforms: lam(.3, 1.2), key: 'rk', seed: 7, fall: 1 }));
  ej.push(...W.rocks({ geos: big, count: 8, smin: 1.1, smax: 3.4, power: 1.4, radius: 30, inner: 8, center: [-8, -16], surf: SURF_ROCK, uniforms: lam(.42, 2.1), key: 'rk', seed: 9, fall: 1 }));
  W.ageVis(ej, a => a > .5);   // the fresh crater and its ejecta are younger than the first stop

  W.sunLight(0xffffff, 10, { R: 150, hRange: 60, size: 4096, radius: 1.2, dist: 16000, normalBias: .1 }); W.midShadow({ R: 1700, hRange: 260 });
  const shine = new THREE.DirectionalLight(rgb(1, .86, .68), .16); shine.position.copy(PDIR).multiplyScalar(100); W.scene.add(shine);
  W.scene.add(new THREE.AmbientLight(0xa8a49c, .09));
  W.nightL = .45;
  // deep time: the moon spirals outward from the giant, the sea below freezes, rings form and later rain out
  const AG = [{ gs: 2.3, ring: 0, frost: 1, salt: 0, dark: 0, shine: 1.1, old: 1 }, { gs: 1, ring: 1, frost: 0, salt: 1, dark: 0, shine: .16, old: 0 }, { gs: .68, ring: .04, frost: 0, salt: .4, dark: 1, shine: .07, old: 0 }];
  W.onAge(a => {
    const p = ageMix(AG, a), sc = DFAR * Math.tan(.15 * p.gs); planet.scale.set(sc, sc * .93, sc); planet.updateMatrixWorld();
    rm.uniforms.uRing.value.z = .92 * p.ring; gm.uniforms.uRing.value.z = .85 * p.ring; raU.value.set(p.frost, p.salt, p.dark); shine.intensity = p.shine; W.U.uAlt.value = p.old;
    moons.forEach((m, i) => { MD[i].copy(MD0[i]).applyAxisAngle(PDIR, (a - 1) * (i ? -2.6 : 1.7)); m.position.copy(MD[i]).multiplyScalar(DFAR); m.updateMatrixWorld(); });   // the giant's other moons, caught at other points of their orbits
  });
  const blk = nearInst(ej.slice(-2), 0, 0, 6);
  const pois = [
    { k: 'freshCrater', p: [104, -82, 3], dist: 105, el: .38, ta: 1 },
    blk && { k: 'bandedBlock', p: blk, dist: 13, el: .22, ta: 1 },
    { k: 'wornCrater', p: [-380, 260, 4], dist: 300, el: .32, ta: 1 },
    { k: 'theGiant', d: PDIR, fov: 30, ta: 1 },
    { k: 'innerMoon', d: MD[0], fov: 16 },
  ];
  return W.finish({ pois, day: { noon: 58, min: -12, maxExpo: 2.6 }, cam: [15, y0 + 2.2, 24], target: [0, y0 + 4.2, 0], fov: 52, orbit: { minDistance: 5, maxDistance: 240, maxPolarAngle: 1.63, autoRotateSpeed: .16 } });
}
WORLDS.push({ id: 'ringrise', art: { kits: ['shard'], ground: ['regolith'] }, accent: '#e8c9a0', bloom: [.22, .6, 3], exposure: 1.5, build: buildRingrise,
  ages: { now: 1, stops: [
    { k: 'tidalYouth', x: 1 },
    { k: 'today' },
    { k: 'ringRain' }] } });

/* ═════════════ 02 · THALASSA — ocean planet with rings ═════════════ */
const G_CLOUDCOV = /* glsl */`
float cloudCov(vec2 w){float c=texture2D(tDetA,w/61000.).r*.62+texture2D(tDetA,w/17000.+.37).r*.38;return smoothstep(uCov,uCov+.3,c);}`;
function buildThalassa(ctx) {
  const R = rng(5), SUN = dir(-.85, .40, .25), W = new World(ctx, { planetR: 6.4e6, sunDir: SUN });
  const LAT = .66, NH = dir(.2, 0, .98), AXIS = NH.clone().multiplyScalar(Math.cos(LAT)).addScaledVector(UP, Math.sin(LAT)).normalize(), MOON = dir(.55, .5, -.67);
    const CU = { tC3: { value: cloudNoise3() }, uCov: { value: .5 }, uDens: { value: .02 } }, ihU = { value: new THREE.Vector2() }, rgU = { value: new THREE.Vector4(1.28, 1.07, 1, 0) }, mrU = { value: .021 };
  W.sky({
    sunE: rgb(10, 9.8, 9.5), sunAng: .0052, sunDisc: 170, ground: rgb(.02, .05, .09),
    atmo: { bM: [5e-6, 5e-6, 5e-6], bMa: [5e-7, 5e-7, 5e-7], hM: 1300, g: [.78, .78, .78], bO: [.65e-6, 1.88e-6, .085e-6], ms: .32 },
    domeUniforms: { ...CU, uSunLit: { value: V3(1, 1, 1) }, uAxis: { value: AXIS }, uMoon: { value: MOON }, uRp: { value: W.R }, uRingLit: { value: 1 }, uRg: rgU, uMr: mrU },
    domeGLSL: /* glsl */`precision highp sampler3D;
      uniform sampler3D tC3;uniform vec3 uSunLit,uAxis,uMoon;uniform float uRp,uCov,uDens,uRingLit,uMr;uniform vec4 uRg;
      ${G_RING}${G_CLOUDCOV}${G_STARFIELD}
      const float C0=1150.,C1=3700.;
      float hg(float mu,float g){float g2=g*g;return (1.-g2)/(12.566371*pow(1.+g2-2.*g*mu,1.5));}
      float hash12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      float cloudD(vec3 p,float hn,bool fine){if(hn<0.||hn>1.)return 0.;
        vec2 w=p.xz+cameraPosition.xz+uTime*vec2(11.,4.);float cov=cloudCov(w);if(cov<.01)return 0.;
        float tall=mix(.42,.9,smoothstep(.45,1.,cov));float prof=smoothstep(0.,.06,hn)*smoothstep(tall,tall*.3,hn);
        float sh=texture(tC3,vec3(w.x,p.y,w.y)/5600.).r;float d=clamp((sh*prof-(1.-cov*.85))/(cov*.85),0.,1.);
        if(fine&&d>0.){float dt=texture(tC3,vec3(w.x,p.y,w.y)/1150.+.13).g;d=clamp(d-(1.-dt)*.35*(1.-d),0.,1.)*1.2;}
        return d;}
      vec3 skyExtra(vec3 d,vec3 col,float tr){
        // ring arc: intersect the view ray with the planet's equatorial plane
        float da=dot(d,uAxis);
        if(da<-1e-3&&d.y>-.01){float t=-uRp*uAxis.y/da;vec3 X=vec3(0.,uRp,0.)+d*t;float x=(length(X)/uRp-uRg.x)/uRg.y;
          if(x>0.&&x<1.){float b=dot(X,uSunDir);vec3 q=X-uSunDir*b;float sh=b<0.?smoothstep(.985,1.03,length(q)/uRp):1.;
            col+=mix(vec3(1.,.95,.86),vec3(.86,.9,1.),texture2D(tDetA,vec2(x*2.3,.13)).g)*ringD(x)*(1.-uRg.w*smoothstep(.2,.28,x)*smoothstep(.68,.6,x))*sh*uRingLit*uRg.z*tr;}}
        // a large moon, lit by the same sun
        float ma=length(cross(d,uMoon));if(dot(d,uMoon)>0.&&ma<uMr){vec3 mx=normalize(cross(uMoon,vec3(0.,1.,0.))),my=cross(mx,uMoon);vec2 q=vec2(dot(d,mx),dot(d,my))/uMr;
          float z=sqrt(max(1.-dot(q,q),0.));vec3 n=mx*q.x+my*q.y-uMoon*z;float l=max(dot(n,uSunDir),0.);
          float tx=texture2D(tDetA,q*.35+.3).r;col+=vec3(.95,.93,.9)*(.45+.6*tx)*l*1.15*tr*smoothstep(1.,.95,length(q));}
        if(uNight>0.&&d.y>0.)col+=starfield(uStarRot*d,.0012)*.3*uNight*smoothstep(0.,.1,d.y);
        if(d.y<.006)return col;
        vec3 ro=vec3(0.,uRp+max(cameraPosition.y,2.),0.);float b=dot(ro,d),rr=dot(ro,ro);
        float t0=-b+sqrt(max(b*b-rr+(uRp+C0)*(uRp+C0),0.)),t1=-b+sqrt(max(b*b-rr+(uRp+C1)*(uRp+C1),0.));t1=min(t1,t0+52000.);
        const int NSTEP=56;float ds=(t1-t0)/float(NSTEP),t=t0+ds*hash12(gl_FragCoord.xy);
        float Tr=1.,tm=0.,ws=0.,mu=dot(d,uSunDir);vec3 L=vec3(0.);
        vec3 ambT=skyTexA(vec3(0.,1.,0.)).rgb*1.1+skyTexA(normalize(vec3(-uSunDir.x,.25,-uSunDir.z))).rgb*.5,ambB=skyTexA(normalize(vec3(d.x,.03,d.z))).rgb*.45;
        float p1=mix(hg(mu,.82),hg(mu,-.2),.22),p2=hg(mu,.4);
        for(int i=0;i<NSTEP;i++){if(Tr<.015)break;vec3 p=d*t;float hn=(length(ro+p)-uRp-C0)/(C1-C0);float dn=cloudD(p,hn,true);
          if(dn>0.){float tau=0.,ls=70.;vec3 q=p;for(int j=0;j<5;j++){q+=uSunDir*ls;tau+=cloudD(q,(length(ro+q)-uRp-C0)/(C1-C0),false)*ls;ls*=1.9;}
            tau*=uDens;float pw=1.-exp(-dn*uDens*260.);vec3 sun=uSunLit*(exp(-tau)*p1+.5*exp(-tau*.28)*p2+.26*exp(-tau*.07)*.0796)*(.35+.65*pw);
            vec3 amb=mix(ambB*.55,ambT*.8,hn*hn)*(.45+.55*exp(-dn*4.));
            float a=1.-exp(-dn*uDens*ds);L+=Tr*a*(sun*3.14159+amb);tm+=t*Tr*a;ws+=Tr*a;Tr*=1.-a;}
          t+=ds;}
        float hz=ws>0.?1.-exp(-tm/ws*1.5e-5):0.;
        return col*Tr+mix(L,col*(1.-Tr),hz);}`,
  });
  const lit = V3(); W.onLight(() => { lit.copy(W.sunC); W.domeU.uSunLit.value.copy(lit); const decl = SUN.dot(AXIS); W.domeU.uRingLit.value = 10 / Math.PI * .55 * (decl > 0 ? Math.max(decl, .12) : .12 * Math.abs(decl) + .03); });

  // wave spectrum: 14 trains from long swell to chop, fanned around the wind direction
  const NW = 9, wv = [], a0 = 2.2, STP = [.035, .045, .055, .06, .065, .065, .06, .055, .05]; let sumS = 0;
  for (let i = 0; i < NW; i++) { const lam = 220 * Math.pow(.71, i), k = TAU / lam, an = a0 + (R() - .5) * 1.5, st = STP[i]; wv.push(new THREE.Vector4(Math.cos(an) * k, Math.sin(an) * k, st / k, Math.sqrt(9.8 * k))); sumS += st; }
  const g = polarGrid(440, 512, .45, 70000), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(g.pos, 3)); geo.setIndex(new THREE.BufferAttribute(g.idx, 1));
  const ocean = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms: { ...W.U, ...CU, uFovK: ctx.fovK, uPx: PX, uWv: { value: wv }, uSunLit: { value: lit }, uWater: { value: rgb(.006, .034, .062) }, uSSS: { value: rgb(.02, .22, .2) }, uIH: ihU, uNL: { value: ringDir(AXIS, W.R, 1.28, 2.35) }, uRL: W.domeU.uRingLit },
    vertexShader: /* glsl */`uniform vec4 uWv[${NW}];uniform sampler2D tDetA;uniform float uTime,uCurv;uniform vec2 uIH;varying vec3 vWPos;varying vec2 vX0;
      void main(){vec3 p=position;float r=length(p.xz);float sp=.0145*r+.5;vec3 o=vec3(0.);
        for(int i=0;i<${NW};i++){vec4 w=uWv[i];float k=length(w.xy);float fd=smoothstep(2.5*sp,5.*sp,6.2831853/k);float ph=dot(w.xy,p.xz)-w.w*uTime;o+=vec3(-w.x/k*sin(ph),cos(ph),-w.y/k*sin(ph))*w.z*fd;}
        vX0=p.xz;p+=o*(1.-uIH.x*.97);p.y-=r*r*uCurv;vWPos=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: /* glsl */`uniform vec4 uWv[${NW}];uniform vec3 uSunLit,uWater,uSSS;uniform float uCov,uFovK,uPx,uRL;uniform vec2 uIH;uniform vec3 uNL;varying vec2 vX0;\n${G_COMMON}${G_CLOUDCOV}
      void main(){vec3 P=vWPos;vec3 V=cameraPosition-P;float dist=length(V);V/=dist;float fp=dist/(uFovK*uPx)/max(abs(V.y),.04);
        vec2 sl=vec2(0.);float fold=0.,var=0.,hgt=0.;
        for(int i=0;i<${NW};i++){vec4 w=uWv[i];float k=length(w.xy),lam=6.2831853/k,fd=smoothstep(1.5*fp,4.*fp,lam);float ph=dot(w.xy,vX0)-w.w*uTime;float s=sin(ph),c=cos(ph),st=w.z*k;
          sl-=w.xy*w.z*s*fd;fold+=st*c*fd;hgt+=w.z*c*fd;var+=st*st*.5*(1.-fd);}
        float calm=1.-uIH.x*.93;sl*=calm;fold*=calm;hgt*=calm;
        float t=uTime;vec2 ms=detS(vX0/31.+vec2(t*.016,t*.01))*.7+detS(vX0/9.3+vec2(t*.05,t*.028))*.9+detS(vX0/3.7-vec2(t*.085,-t*.05))*.8+detS(vX0/1.3+vec2(-t*.16,t*.12))*.6+detS(vX0/.43+vec2(t*.2,t*.27))*.4;
        float gust=.45+1.1*texture2D(tDetA,vX0/260.+t*.003).r;sl+=ms*.2*gust;var+=.0015+.03*gust*smoothstep(15.,500.,dist);
        vec3 Nn=normalize(vec3(-sl.x,1.,-sl.y));float nv=clamp(dot(Nn,V),0.,1.);
        float rough=clamp(sqrt(var)*1.25,.03,.6),a2=rough*rough;
        float fr=.02+.98*pow(1.-nv,5.)/(1.+rough*4.);
        vec3 Rr=reflect(-V,Nn);Rr.y=abs(Rr.y)+.01;vec3 refl=skyTexA(normalize(Rr)).rgb;
        // sun glitter, widened by the wave slopes the pixel cannot resolve
        vec2 wq=P.xz+uSunDir.xz*(2300./max(uSunDir.y,.05))+uTime*vec2(11.,4.);float cs=1.-.82*smoothstep(.3,.7,cloudCov(wq)*.75+texture2D(tDetA,wq/5600.).r*.45);
        vec3 Hh=normalize(V+uSunDir);float nh=clamp(dot(Nn,Hh),0.,1.),dd=nh*nh*(a2-1.)+1.;float D=a2/(3.14159*dd*dd);
        float fh=.02+.98*pow(1.-clamp(dot(V,Hh),0.,1.),5.);vec3 spec=uSunLit*D*fh/(4.*max(nv,.08))*cs;
        float nl=max(dot(Nn,uSunDir),0.);
        vec3 body=uWater*(uSunLit*nl*cs+refl*2.)+uSSS*uSunLit*.035*pow(clamp(dot(V,-uSunDir)*.5+.5,0.,1.),3.)*smoothstep(-1.,3.5,hgt)*cs;
        // life: milky plankton blooms, and rafts of gas-filled colonies combed into rows by the wind
        vec2 bq=vX0/3100.;vec4 bw=texture2D(tDetA,bq+t*.00015);float bl=texture2D(tDetA,bq*.41+(bw.rg-.5)*.3).r+(texture2D(tDetA,bq*2.7+(bw.gr-.5)*.5).g-.5)*.3;float bloom=smoothstep(.5,.68,bl);
        bloom=mix(bloom,smoothstep(.4,.6,bl),uIH.y);body=mix(body,mix(vec3(.028,.15,.13),vec3(.2,.05,.028),uIH.y)*(uSunLit*nl*cs+refl*2.),bloom*.8*uLife);
        vec2 wd=vec2(-.588,.809);float rows=texture2D(tDetA,vec2(dot(vX0,vec2(-wd.y,wd.x))/95.,dot(vX0,wd)/2400.)+bw.rg*.02).r;
        float rmask=smoothstep(.58,.68,rows)*smoothstep(.4,.58,texture2D(tDetA,vX0/1300.+.31).r);
        float raft=rmask*smoothstep(.66,.4,texture2D(tDetA,vX0/2.6).b*.55+texture2D(tDetA,vX0/17.).r*.45)*smoothstep(7000.,500.,dist)*uLife*(1.-uIH.y);
        vec3 col=mix(body,refl,fr*(1.-raft*.8))+spec*(1.-raft);
        float fn=texture2D(tDetA,vX0*.07+vec2(t*.01,0.)).b*.6+texture2D(tDetA,vX0*.31).a*.5;
        float foam=smoothstep(.16,.3,fold-fn*.16)*smoothstep(1.,.3,fn+.05)+smoothstep(.3,.42,fold)*.5;foam=clamp(foam,0.,1.)*smoothstep(9000.,300.,dist);
        col=mix(col,(uSunLit*(.25+.6*nl)*cs+refl*.9)*.62,foam*.9*(1.-raft));
        col=mix(col,vec3(.14,.115,.03)*(.75+.5*texture2D(tDetA,vX0/.9).a)*(uSunLit*nl*cs*.318+refl*.55),raft*.92);
        // night: the sunlit rings lay a broad shimmer on the water and, with life on, every breaking crest glows where the plankton is stirred
        if(uNight>0.){float nh2=clamp(dot(Nn,normalize(V+uNL)),0.,1.);col+=vec3(.78,.85,1.)*uRL*(pow(nh2,90.)*.5+pow(nh2,14.)*.035)*uNight;
          float stir=clamp(smoothstep(.03,.2,fold-fn*.1)+foam,0.,1.);col+=(vec3(.015,.3,.42)*stir*(.5+bw.r)+vec3(.008,.11,.13)*(bloom*.5+.05*smoothstep(-.5,2.5,hgt)))*.7*uNight*uLife*(1.-uIH.x);}
        // snowball age: pack ice with snow and bare blue patches, split by leads of open water; algae stain the ice along the leads
        if(uIH.x>0.){vec4 i1=texture2D(tDetA,vX0/520.),i2=texture2D(tDetA,vX0/67.+i1.rg*.08),i3=texture2D(tDetA,vX0/7.3);
          float lead=clamp(smoothstep(.76,.86,i1.g)+smoothstep(.84,.92,i2.g)*.5,0.,1.);
          vec2 isl=detS(vX0/23.)*.22+detS(vX0/3.1)*.18+detS2(vX0/90.)*.3;vec3 Ni=normalize(vec3(-isl.x,1.,-isl.y));float nli=max(dot(Ni,uSunDir),0.);
          vec3 ialb=mix(vec3(.5,.66,.76),vec3(.9,.92,.94),smoothstep(.3,.62,i2.r*.6+i3.r*.4));
          ialb=mix(ialb,vec3(.3,.33,.1),smoothstep(.5,.78,i1.g)*smoothstep(.35,.6,i2.a)*.65*uLife);
          vec3 amb=skyTexA(vec3(0.,1.,0.)).rgb*1.5+skyTexA(normalize(vec3(-uSunDir.x,.2,-uSunDir.z))).rgb;
          col=mix(col,ialb*(uSunLit*nli*cs*.318+amb*.5)+refl*.05,uIH.x*(1.-lead));}
        gl_FragColor=vec4(atmo(col,P),1.);}`,
  }));
  ocean.frustumCulled = false; W.scene.add(ocean);
  W.nightL = .05;
  // deep time: a global freeze behind, a steaming greenhouse ahead
  const AG = [{ ice: 1, hot: 0, cov: .74, dens: .016, bM: 1.1e-6, hM: 1300, sk: .93, w: [.006, .034, .062], rg: [1.2, 1.5, 1.5, 0], mr: .031 }, { ice: 0, hot: 0, cov: .5, dens: .02, bM: 5e-6, hM: 1300, sk: 1, w: [.006, .034, .062], rg: [1.28, 1.07, 1, 0], mr: .021 }, { ice: 0, hot: 1, cov: .42, dens: .022, bM: 2.2e-5, hM: 2600, sk: 1.1, w: [.016, .04, .04], rg: [1.5, .62, .5, .85], mr: .0155 }];
  W.onAge(a => {
    const p = ageMix(AG, a); W.setAtmo({ bM: [p.bM, p.bM, p.bM], bMa: [p.bM * .1, p.bM * .1, p.bM * .1], hM: p.hM }); W.sunE.setRGB(10 * p.sk, 9.8 * p.sk, 9.5 * p.sk);
    CU.uCov.value = p.cov; CU.uDens.value = p.dens; ihU.value.set(p.ice, p.hot); rgU.value.set(...p.rg); mrU.value = p.mr;   // young, broad rings and a closer moon behind; thinned rings and a receding moon ahead
    ocean.material.uniforms.uWater.value.setRGB(...p.w);
  });
  const pois = [
    { k: 'ringArc', d: ringDir(AXIS, W.R, 1.28, 2.35, dir(-.9, .42, -.45)), fov: 55, ta: 1 },
    { k: 'moon', d: MOON, fov: 14, ta: 1 },
    { k: 'openWater', p: [-62, -30, 1], dist: 60, el: .45, ta: 1 },
    { k: 'tradeCumulus', d: dir(-.95, .12, -.2), fov: 40, ta: 1 },
    { k: 'theSun', d: SUN, fov: 40 },
  ];
  return W.finish({ pois, day: { noon: 64, min: -16 }, ground: () => 0, clearance: 4.5, cam: [20, 9, 9], target: [0, 12.5, 0], fov: 55, orbit: { minDistance: 10, maxDistance: 120, maxPolarAngle: 1.7, minPolarAngle: .9, autoRotateSpeed: .14 } });
}
WORLDS.push({ id: 'thalassa', accent: '#8fd3ff', bloom: [.2, .7, 5], exposure: .62, build: buildThalassa,
  ages: { now: 1, stops: [
    { k: 'snowball' },
    { k: 'today' },
    { k: 'steamAge' }] } });

/* ═════════════ 03 · OCHRE — cold dust desert ═════════════ */
function buildOchre(ctx) {
  const R = rng(31), N = new Noise2(31), SUN = dir(-.62, .135, -.78), W = new World(ctx, { planetR: 3.39e6, sunDir: SUN });
  const SIZE = 36000, h0 = new HF(512, SIZE).fill((x, z) => {
    const r = Math.hypot(x, z), fm = smooth(1500, 7000, r), m = N.fbm(x / 5200 + 3, z / 5200, 4) * .5 + .5;
    return 22 * N.fbm(x / 4200, z / 4200, 4) + smooth(.535, .6, m) * (270 + 90 * N.fbm(x / 900, z / 900, 3)) * fm + 70 * fm * N.fbm(x / 2300 + 7, z / 2300, 4);
  });
  for (const c of [[6500, -8200, 5200, .7], [-4200, 2600, 1500, .6], [900, 2300, 620, .5], [-1500, -1900, 380, .35], [420, -310, 150, .55]]) stampCrater(h0, c[0], c[1], c[2], { age: c[3], noise: N, rim: .05, depth: .15 });
  erodeFluvial(h0, { iters: 16, k: .007, deposit: .7, routeEvery: 4, diff: .01 });
  const hf = h0.upsample(1024); { const d = hf.d; let k = 0; for (let j = 0; j < 1024; j++) for (let i = 0; i < 1024; i++, k++) { const x = hf.wx(i), z = hf.wz(j); d[k] += 5 * N.fbm(x / 420, z / 420, 4); } }
  const wx = .94, wz = .34, LAM = 175;
  const duneMask = (x, z, r) => smooth(-.02, .22, N.fbm(x / 1700 + 40, z / 1700, 3) + .06) * smooth(90, 330, r) * smooth(9000, 4000, r);
  const dune = (x, z, r) => {
    const fd = duneMask(x, z, r); if (fd <= 0) return 0;
    const u = (x * wx + z * wz + 55 * N.fbm(x / 520, z / 520, 2)) / LAM, v = (-x * wz + z * wx), s = u - Math.floor(u), row = Math.floor(u);
    const prof = s < .72 ? Math.pow(s / .72, 1.35) : 1 - smooth(.72, 1, s), amp = clamp(.55 + .8 * N.n(v / 310 + row * 3.7, row * 1.31), 0, 1.3);
    return 10.5 * prof * amp * fd;
  };
  const detail = (x, z, r) => dune(x, z, r) + N.fbm(x / 48, z / 48, 4) * .7 + (r < 500 ? N.fbm(x / 5.5, z / 5.5, 3) * .1 : 0);
  const ocU = { value: V3() };
  const LVL = hf.cubic(-20, -26) + detail(-20, -26, 33) + .4;   // surface of the old lake: the mound field stands in its shallows
  const h2 = halfHF(hf), shadow = bakeShadow(h2, SUN.x, SUN.y, SUN.z, W.R, .02), ao = bakeAO(h2, 1800, 8), mask = new Float32Array(512 * 512);
  for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) { const x = h2.wx(i), z = h2.wz(j); mask[j * 512 + i] = duneMask(x, z, Math.hypot(x, z)); }

  const beta = 1.7e-5, om = [.98, .915, .66];
  W.sky({
    sunE: rgb(10, 9.7, 9.3), sunAng: .0046, sunDisc: 900, glare: .012, ground: rgb(.25, .13, .07),
    atmo: { top: 70000, bR: [9e-8, 2.1e-7, 5.1e-7], hR: 11000, bM: om.map(o => beta * o), bMa: om.map(o => beta * (1 - o)), hM: 11000, g: [.55, .74, .93], ms: .42 },
  });
  W.stars(1500, 4, { size: 1.2, bright: .12, horizon: 1 });

  W.terrain({
    hf, detail, Rmax: 17000, s0: .55, NR: 440, NS: 512, shadow, ao, mask, nearBlend: 1600, key: 'och', level: LVL, alt: (x, z, r) => -dune(x, z, r),
    uniforms: { uOc: ocU, uWind: { value: new THREE.Vector2(wx, wz) }, uPatch: { value: new THREE.Vector4(-20, -26, 36, 0) }, uPatch2: { value: new THREE.Vector4(-80, -98, 52, 0) } },
    surf: /* glsl */`uniform vec2 uWind;uniform vec4 uPatch,uPatch2;uniform vec3 uOc;
      void surface(vec3 P,vec3 N){
        float r=length(P.xz);vec4 bk=hfBake(P.xz);vec3 nf=hfNormal(P.xz);float wf=smoothstep(uHF.w*.4,uHF.w,r);vec3 Nb=normalize(mix(N,nf,wf));
        float cd=length(P-cameraPosition),nearF=smoothstep(80.,5.,cd),midF=smoothstep(1100.,60.,cd);
        vec4 a1=texture2D(tDetA,P.xz/3100.),a2=texture2D(tDetA,P.xz/370.),a3=texture2D(tDetA,P.xz/43.),a4=texture2D(tDetA,P.xz/5.1);
        float slope=1.-Nb.y;
        float sandy=clamp((bk.a*1.6+smoothstep(.5,.75,a2.r*.6+a3.r*.4)*.6)*(1.-uOc.z)-slope*3.,0.,1.);
        vec3 dust=vec3(.40,.215,.115)*(.86+.28*a2.r),dark=vec3(.19,.115,.075),rock=vec3(.30,.19,.125)*(.75+.5*a3.g);
        vec3 alb=mix(dust,rock,smoothstep(.12,.4,slope+(a3.r-.5)*.2));
        alb=mix(alb,mix(dark,dust,.25+.3*a1.r),sandy*.8);
        alb*=.88+.24*a4.a;
        // pale, mud-cracked carbonate of the old lake floor
        float pd=min(length(P.xz-uPatch.xy)/uPatch.z,length(P.xz-uPatch2.xy)/uPatch2.z);float lake=smoothstep(1.15,.55,pd+(a3.r-.5)*.3);
        vec4 g=gnd2(P.xz,2.4,0.,a2.r,cd);float peb=1.-sandy*.85;alb=mix(alb,mix(alb,vec3(.13,.09,.07),.75),smoothstep(.42,.2,g.z)*peb);alb*=1.+(g.z-.5)*1.1*peb;g=mix(vec4(0.,0.,.5,1.),g,peb);
        if(lake>.01){vec4 m=gnd2(P.xz,3.4,1.,a2.g,cd);float on=smoothstep(.25,.6,lake+(m.z-.5)*.4);alb=mix(alb,vec3(.47,.37,.27)*(.85+.3*a4.a)*(1.+(m.z-.5)*(1.5-1.*uOc.x)),on*.85);g=mix(g,m,on);}sandy*=1.-lake;
        // earlier ages: grey unoxidised sediment, damp ground by the water, and the white rind a shrinking lake leaves behind
        float hgt=P.y-uLevel,shn=(a3.r-.5)*.5+(a4.r-.5)*.25;alb=mix(alb,vec3(.2,.175,.15)*(.8+.4*a3.r),uOc.x*.62);
        float damp=smoothstep(.9,0.,hgt+shn)*max(uOc.x,uOc.y*.8);alb=mix(alb,alb*vec3(.4,.4,.42),damp);
        float crust=smoothstep(-.15,.2,hgt+shn)*smoothstep(1.9,.7,hgt+shn*2.)*uOc.y*(.4+.6*smoothstep(.36,.6,a2.r*.6+a3.g*.4));alb=mix(alb,vec3(.8,.76,.7)*(.8+.3*a4.a)*(.5+.5*g.w),crust*.85);
        // wind ripples on sand, sharper lee side
        float ph=dot(P.xz,uWind)*2.3+(a3.r-.5)*5.+(a2.a-.5)*3.;float rip=cos(ph)+.35*cos(2.*ph+.6);
        vec2 s=uWind*rip*.22*sandy*smoothstep(260.,20.,cd);
        s+=g.xy*.9+detS(P.xz/31.)*.25+detS(P.xz/3.7)*.18*midF;
        sNrm=slopeN(Nb,s);sAlb=alb;sRgh=mix(1.,.3,damp);sSha=terrShadow(P,Nb,bk.r)*micro(sNrm,g.w);sAO=mix(1.,bk.g,.85)*g.w;}`,
  });
  const y0 = W.ground(0, 0);
  W.mirror({ level: LVL, radius: 9000, deep: rgb(.012, .04, .045), absorb: .8, ripple: .45, rippleScale: 1, speed: .8, F0: .02, res: Math.round(1024 * Math.max(window.__q || 1, .5)), slack: 1.6 });
  const ru = k => ({ uRockA: { value: rgb(.085, .062, .05) }, uRockB: { value: rgb(.20, .135, .095) }, uDust: { value: rgb(.39, .21, .112) }, uRk: { value: new THREE.Vector4(k, .6, .9, .92) } });
  const { small, big } = ctx.art.vent;
  const noSand = (x, z) => duneMask(x, z, Math.hypot(x, z)) < .25 && Math.hypot(x + 20, z + 26) > 38 && Math.hypot(x + 80, z + 98) > 54;
  const ruA = ru(1.5), ruB = ru(.4), dustC = ruA.uDust.value.clone();
  W.rocks({ geos: small, count: 5200, smin: .05, smax: .8, power: 2.5, radius: 150, surf: SURF_ROCK, uniforms: ruA, key: 'rk', seed: 3, place: noSand, sink: .35 });
  W.rocks({ geos: big, count: 320, smin: .8, smax: 4.5, power: 2.2, radius: 1000, inner: 5, surf: SURF_ROCK, uniforms: ruB, key: 'rk', seed: 4, fall: 1.6, place: noSand });

  const su = { uRockA: { value: rgb(.25, .19, .135) }, uRockB: { value: rgb(.42, .33, .24) }, uDust: { value: rgb(.4, .23, .13) }, uRk: { value: new THREE.Vector4(1.6, .7, .5, .95) }, uLam: { value: new THREE.Vector4(.6, 9, .06, 0) }, uLamCol: { value: rgb(.16, .12, .09) } };
  const so = { geos: ctx.art.mound.big, smin: .2, smax: .95, power: 1.3, fall: .85, tilt: .12, squash: [.7, 1.25], sink: .12, lift: 0, surf: SURF_ROCK, uniforms: su, key: 'rk', tint: .1, life: true };
  W.rocks({ ...so, count: 420, radius: 31, center: [-20, -26], seed: 31 }); W.rocks({ ...so, count: 520, radius: 47, center: [-80, -98], seed: 32 });
  W.sunAuto({ R: 150, hRange: 50, size: 4096, radius: 1.6, dist: 20000, normalBias: .09 }); W.midShadow({ R: 1800, hRange: 280 });
  // wind-blown dust low over the ground
  const dustP = W.particles({
    n: 900, seed: 5, box: [260, 14, 260], colors: [rgb(.5, .3, .18)], size: 2.6, bright: .5, blending: THREE.NormalBlending, soft: .0, maxPx: 180,
    motion: `p.x=mod(p.x+uTime*(3.+aRnd.x*4.)+130.,260.)-130.;p.z=mod(p.z+uTime*(1.+aRnd.y*2.)+130.,260.)-130.;p.y=${y0.toFixed(2)}+.3+aRnd.z*aRnd.z*9.;fade=.05*smoothstep(130.,90.,length(p.xz));sz=1.+aRnd.w*2.;`,
  });
  let dustK = 1; W.onLight(() => { dustP.material.uniforms.uB.value = .5 * dustK * (1 - .94 * W.U.uNight.value) * Math.min(1, .25 + W.sunVis); });   // blown dust is only seen where light catches it
  W.nightL = .04; W.nightLight(dir(-.3, 1, .2), 0xa9a2b8, .1, .05);
  // deep time: a lake under thicker, cleaner air; then a shrinking brine pool; then today's dust
  const AG = [{ bR: [3.4e-6, 7.9e-6, 1.94e-5], dust: .1, lv: 0, wet: 1, salt: 0, live: 1, dune: 1 }, { bR: [1.1e-6, 2.6e-6, 6.3e-6], dust: .45, lv: -.75, wet: .35, salt: 1, live: .35, dune: .55 }, { bR: [9e-8, 2.1e-7, 5.1e-7], dust: 1, lv: -30, wet: 0, salt: 0, live: 0, dune: 0 }];
  const cA = [rgb(.02, .035, .022), rgb(.07, .09, .045), rgb(.05, .07, .04), rgb(.03, .04, .025)], cF = [su.uRockA.value.clone(), su.uRockB.value.clone(), su.uDust.value.clone(), su.uLamCol.value.clone()];
  W.onAge(a => {
    const p = ageMix(AG, a); W.setAtmo({ bR: p.bR, bM: om.map(o => beta * o * p.dust), bMa: om.map(o => beta * (1 - o) * p.dust) });
    W.U.uAlt.value = p.dune; W.setLevel(LVL + p.lv); W.water.visible = a < 1.96; dustK = p.dust; W.starK = p.dust;
    [su.uRockA, su.uRockB, su.uDust, su.uLamCol].forEach((u, i) => u.value.copy(cF[i]).lerp(cA[i], p.live)); su.uRk.value.z = lerp(.5, .1, p.live); su.uRk.value.w = lerp(.95, .4, p.live);
    ocU.value.set(p.wet, p.salt, p.dune); const sk = lerp(1, .78, p.dune); W.sunE.setRGB(10 * sk, 9.7 * sk, 9.3 * sk);
    [ruA, ruB].forEach(u => { u.uDust.value.copy(dustC).lerp(_c.setRGB(.19, .165, .14), p.dune); u.uRk.value.z = lerp(.9, .3, p.dune); });
  });
  let dn = [240, 0], dm = -1, ms = [6000, 0], mh = -1e9;
  for (let i = 0; i < 72; i++) { const an = i / 72 * TAU; for (const r of [200, 260, 320]) { const x = Math.cos(an) * r, z = Math.sin(an) * r, m = duneMask(x, z, r) * (dune(x, z, r) + 2); if (m > dm) { dm = m; dn = [x, z]; } } for (const r of [5000, 6500, 8000]) { const x = Math.cos(an) * r, z = Math.sin(an) * r, h = hf.at(x, z); if (h > mh) { mh = h; ms = [x, z]; } } }
  const pois = [
    { k: 'moundField', p: [-20, -26, 1.2], dist: 19, el: .24, ta: 1 },
    { k: 'lakeFloor', p: [-80, -98, 1.4], dist: 34, el: .3, ta: 1 },
    { k: 'dunes', p: [dn[0], dn[1], 7], dist: 120, el: .2, ta: 1 },
    { k: 'mesas', p: [ms[0], ms[1], 40], look: true, fov: 16 },
    { k: 'theSun', d: SUN, fov: 34, ta: 1 },
  ];
  return W.finish({ pois, day: { noon: 55, pm: true, min: -15 }, ground: (x, z) => Math.max(W.ground(x, z), W.water.visible ? W.U.uLevel.value : -1e9), cam: [16, y0 + 1.9, 22], target: [0, y0 + 3.2, 0], fov: 50, orbit: { minDistance: 5, maxDistance: 220, maxPolarAngle: 1.62, autoRotateSpeed: .16 } });
}
WORLDS.push({ id: 'ochre', art: { kits: ['vent', 'mound'], ground: ['gravel', 'mud'] }, accent: '#ffb27a', bloom: [.2, .7, 3], exposure: 1.08, build: buildOchre,
  ages: { now: 2, stops: [
    { k: 'lakeEra' },
    { k: 'drying' },
    { k: 'today' }] } });

/* ═════════════ 04 · TERMINUS — the twilight ring of a tidally locked planet ═════════════ */
/* Frond: a cupped, scalloped plate on a short stalk, facing local +Z. */
function buildTerminus(ctx) {
  const R = rng(44), N = new Noise2(44), SUN = dir(-.9, .052, -.43), SH = dir(-.9, 0, -.43), W = new World(ctx, { planetR: 6.0e6, sunDir: SUN });
  const SIZE = 30000, along = (x, z) => -(x * SH.x + z * SH.z), cross = (x, z) => (-x * SH.z + z * SH.x);   // `along` grows toward the night side
  const h0 = new HF(512, SIZE).fill((x, z) => {
    const a = along(x, z), r = Math.hypot(x, z), day = smooth(2500, 9000, -a);
    return a * .007 + 26 * N.fbm(x / 3100, z / 3100, 4) + 7 * N.fbm(x / 420 + 5, z / 420, 4) + day * 420 * Math.pow(N.ridge(x / 5200 + 2, z / 5200, 5), 1.6) * smooth(3000, 9000, r);
  });
  const { area } = erodeFluvial(h0, { iters: 18, k: .011, deposit: .85, routeEvery: 3, diff: .012 });
  const hf = h0.upsample(1024), margin = (x, z) => 540 + 300 * N.fbm(cross(x, z) / 1700, 3.3, 3) + 60 * N.fbm(x / 260, z / 260, 2);
  const iceT = (x, z) => { const a = along(x, z) - margin(x, z); return a <= 0 ? 0 : 270 * Math.sqrt(Math.min(a / 2000, 1)) * (.86 + .14 * N.fbm(x / 800, z / 800, 3)) + Math.min(a * .012, 160); };
  { const d = hf.d; let k = 0; for (let j = 0; j < 1024; j++) for (let i = 0; i < 1024; i++, k++) { const x = hf.wx(i), z = hf.wz(j); d[k] += iceT(x, z) + 1.4 * N.fbm(x / 130, z / 130, 3); } }
  const h2 = halfHF(hf), shadow = bakeShadow(h2, SUN.x, SUN.y, SUN.z, W.R, .05), ao = bakeAO(h2, 1500, 8), mask = new Float32Array(512 * 512), flow = new Float32Array(512 * 512);
  for (let j = 0, k = 0; j < 512; j++) for (let i = 0; i < 512; i++, k++) { const x = h2.wx(i), z = h2.wz(j); mask[k] = smooth(-40, 60, along(x, z) - margin(x, z)); flow[k] = clamp(Math.log(area[k]) / 9.5, 0, 1); }
  const detail = (x, z, r) => N.fbm(x / 36, z / 36, 4) * .55 + (r < 500 ? N.fbm(x / 4.5, z / 4.5, 3) * .09 : 0) + (r < 2500 ? 2.2 * Math.pow(N.ridge(x / 60 + 9, z / 60, 3), 2) * smooth(60, 300, along(x, z) - margin(x, z)) : 0);

  const starE = rgb(12, 4.4, 1.7), SA = .029, tmU = { value: new THREE.Vector2(1, 0) }, ttU = { value: V3(0, 1, 0) }, frU = { value: 1 };
  W.sky({
    sunE: starE, sunAng: SA, sunDisc: 0, ground: rgb(.05, .03, .025), camH: 40,
    atmo: { bM: [3.5e-6, 3.5e-6, 3.5e-6], bMa: [3e-7, 3e-7, 3e-7], hM: 1600, g: [.74, .74, .74], bO: [.65e-6, 1.88e-6, .085e-6], ms: .3 },
    domeUniforms: { uStar: { value: V3(1, 1, 1) }, uSA: { value: SA }, uAnti: { value: V3(-SH.x, 0, -SH.z) }, uTm: tmU },
    domeGLSL: /* glsl */`uniform vec3 uStar,uAnti;uniform float uSA;uniform vec2 uTm;
      vec3 skyExtra(vec3 d,vec3 col,float tr){
        // aurora over the night side: emission sheets between 100 and 300 km, driven by the star's flares
        float anti=max(smoothstep(-.25,.75,dot(normalize(d.xz+1e-5),uAnti.xz)),clamp((uTm.x-1.)*.2,0.,.45));
        if(d.y>.03&&anti>0.){vec3 au=vec3(0.);for(int i=0;i<7;i++){float hk=float(i)/6.;float hh=1.0e5+2.0e5*hk;vec2 q=d.xz*(hh/(d.y+.06));
            float c=texture2D(tDetA,q/9.0e5+vec2(uTime*.0012,0.)).r+texture2D(tDetA,q/2.3e5+vec2(0.,uTime*.002)).r*.3;
            float band=exp(-pow((c-.62)*26.,2.))+.6*exp(-pow((c-.36)*30.,2.));float rays=.45+.75*texture2D(tDetA,q/2.1e4+vec2(uTime*.01,0.)).a;
            au+=mix(vec3(.12,1.,.4),vec3(.9,.12,.3),smoothstep(.25,.95,hk))*band*rays*(1.-hk*.55);}
          col+=au*.014*uTm.x*anti*smoothstep(.03,.2,d.y)*(.7+.3*sin(uTime*.4));}
        // thin cirrus catching the low red light
        if(d.y>.012){vec2 q=d.xz*(9000./(d.y+.02));float c=texture2D(tDetA,q*vec2(.25,1.)/38000.+uTime*.0006).r*texture2D(tDetA,q/150000.).g;c=smoothstep(.2,.5,c);
          float mu=dot(d,uSunDir);col=mix(col,col*.72+uStar*(.012+.06*pow(max(mu,0.),6.)),c*.75*smoothstep(.012,.08,d.y));}
        // the star: large, strongly limb-darkened, spotted
        float sa=length(cross(d,uSunDir));if(dot(d,uSunDir)>0.&&sa<uSA*1.03){float r=sa/uSA;float mu=sqrt(max(1.-r*r,0.));
          vec3 sx=normalize(cross(uSunDir,vec3(0.,1.,0.))),sy=cross(sx,uSunDir);vec2 q=vec2(dot(d,sx),dot(d,sy))/uSA;
          float sp=texture2D(tDetA,q*.09+.21).r,gr=texture2D(tDetA,q*.9).a;float spot=smoothstep(.64,.74,sp);
          vec3 ld=vec3(pow(mu,.45),pow(mu,.85),pow(mu,1.3));
          float fl=exp(-dot(q-vec2(-.78,.42),q-vec2(-.78,.42))*60.)*(.6+.4*sin(uTime*1.3))*(1.+uTm.y*4.)+uTm.y*(exp(-dot(q-vec2(.5,-.3),q-vec2(.5,-.3))*30.)*(.5+.5*sin(uTime*2.1+1.))+exp(-dot(q-vec2(.1,.75),q-vec2(.1,.75))*45.)*(.5+.5*sin(uTime*.9+3.)))*1.6;
          col+=uStar*(ld*(1.-.8*spot)*(.88+.24*gr)+vec3(1.,.9,.8)*fl*3.)*smoothstep(1.03,.98,r);}
        return col;}`,
  });
  W.onLight(() => { const c = W.sunC; W.domeU.uStar.value.set(c.x, c.y * .8, c.z * .6).multiplyScalar(2.4); });
  W.stars(3500, 9, { size: 1.3, bright: .16, horizon: 1 });

  W.terrain({
    hf, detail, Rmax: 14200, s0: .55, NR: 440, NS: 512, shadow, ao, mask, flow, nearBlend: 1500, key: 'term', uniforms: { uTt: ttU }, alt: (x, z) => -iceT(x, z) * .55,
    surf: /* glsl */`uniform vec3 uTt;
      void surface(vec3 P,vec3 N){
        float r=length(P.xz);vec4 bk=hfBake(P.xz);vec3 nf=hfNormal(P.xz);float wf=smoothstep(uHF.w*.4,uHF.w,r);vec3 Nb=normalize(mix(N,nf,wf));
        float cd=length(P-cameraPosition),nearF=smoothstep(80.,5.,cd),midF=smoothstep(1100.,60.,cd);
        vec4 a1=texture2D(tDetA,P.xz/2900.),a2=texture2D(tDetA,P.xz/350.),a3=texture2D(tDetA,P.xz/39.),a4=texture2D(tDetA,P.xz/4.9),g=gnd2(P.xz,2.4,0.,a2.r,cd);
        float slope=1.-Nb.y;float ice=smoothstep(.35,.65,bk.a+(a2.r-.5)*.25);
        // bedrock and outwash gravel
        vec3 rock=mix(vec3(.055,.05,.048),vec3(.13,.115,.10),smoothstep(.3,.7,a2.r*.6+a3.r*.4))*(.8+.4*a4.a);
        rock=mix(rock,vec3(.17,.155,.14),smoothstep(.55,.8,bk.b)*.6)*(.3+1.4*g.z);
        float shade=1.-terrShadow(P,Nb,bk.r);
        float frost=clamp(smoothstep(.5,.85,shade+(a3.r-.5)*.6)*.85+smoothstep(.62,.8,a2.g+(1.-bk.g)*1.2)*.5,0.,1.)*smoothstep(.5,.2,slope);
        frost=clamp(frost*clamp(1.-uTt.z*.85,0.,1.)+uTt.x*smoothstep(.3,.56,a2.r*.5+a3.r*.5+.28)*smoothstep(.6,.3,slope),0.,1.);   // ages: snow over the whole plain, or none
        float fr1=frost;frost=smoothstep(.15,.75,frost+(.9-g.w)*.9*frost);vec3 alb=mix(rock,vec3(.72,.76,.8),frost);float rgh=mix(.95,.8,frost);   // frost collects between the stones first
        float white=max(frost,ice);if(white>.01){vec4 w=gnd2(P.xz,1.8,1.,a2.g,cd);g=mix(g,mix(w,vec4(g.xy,.5,g.w),.35*(1.-fr1)),white);}
        // meltwater: channels from the drainage map plus ponds in hollows
        float mk=(uTt.y-1.)*.16;float wet=clamp(smoothstep(.5-mk,.72-mk,bk.b+(a3.r-.5)*.12)+smoothstep(.7-mk,.76-mk,a2.r)*smoothstep(.52,.45,a3.r),0.,1.)*smoothstep(.035,.008,slope)*(1.-ice)*(1.-frost)*min(uTt.y,1.);
        alb=mix(alb,vec3(.012,.016,.02),wet);rgh=mix(rgh,.035,wet);
        alb=mix(alb,alb*.55,smoothstep(.0,.6,wet)*(1.-wet));
        // glacier: snow on top, blue ice where it is steep, dirt bands, crevasses
        float crev=smoothstep(.72,.9,texture2D(tDetA,P.xz/95.).g)*smoothstep(.25,.9,bk.a);
        vec3 icec=mix(vec3(.80,.84,.88),vec3(.30,.50,.66),smoothstep(.12,.45,slope+crev*.4));icec=mix(icec,vec3(.22,.2,.19),smoothstep(.6,.8,a2.g)*smoothstep(.2,.6,slope)*.6);icec*=.9+.2*a4.a;icec=mix(icec,vec3(.2,.2,.2),uTt.z*.35*smoothstep(.3,.7,a2.r));
        alb=mix(alb,icec,ice);rgh=mix(rgh,mix(.75,.28,smoothstep(.15,.5,slope)),ice);
        vec2 s=(g.xy*.9+detS(P.xz/30.)*.3+detS(P.xz/3.5)*.2*midF)*(1.-wet)*(1.-.4*ice);g.w=mix(g.w,1.,wet);
        s+=(detS(P.xz/1.9+uTime*.02)+detS(P.xz/.7-uTime*.03))*.02*wet;
        sNrm=slopeN(Nb,s);sAlb=alb;sRgh=rgh;sSha=(1.-shade)*micro(sNrm,g.w);sAO=mix(1.,bk.g,.9)*g.w;}`,
  });
  const y0 = W.ground(0, 0);
  const ru = k => ({ uRockA: { value: rgb(.045, .04, .038) }, uRockB: { value: rgb(.13, .115, .1) }, uDust: { value: rgb(.6, .64, .68) }, uRk: { value: new THREE.Vector4(k, .6, .55, .85) } });
  const { small, big } = ctx.art.till;
  const onRock = (x, z) => along(x, z) - margin(x, z) < -15;
  W.rocks({ geos: small, count: 4200, smin: .05, smax: .7, power: 2.4, radius: 150, surf: SURF_ROCK, uniforms: ru(1.5), key: 'rk', seed: 3, place: onRock, sink: .32 });
  W.rocks({ geos: big, count: 260, smin: .7, smax: 5, power: 2.1, radius: 900, inner: 5, surf: SURF_ROCK, uniforms: ru(.4), key: 'rk', seed: 4, fall: 1.5, place: onRock });
  // life: fronds along the meltwater, every one fixed face-on to the star
  const fi = (x, z) => flow[clamp(Math.round((z / SIZE + .5) * 511), 0, 511) * 512 + clamp(Math.round((x / SIZE + .5) * 511), 0, 511)];
  const fronds = W.rocks({
    geos: ctx.art.frond, count: 4200, smin: .1, smax: .85, power: 1.6, radius: 125, fall: 1.25, sink: .03, lift: 0, squash: [.9, 1.3], tilt: .2, yaw: Math.atan2(SH.x, SH.z), yawJ: .3, tint: .25, seed: 14, key: 'fan', opts: { side: THREE.DoubleSide }, life: true, vdecl: 'uniform float uFr;attribute vec4 aV;varying vec4 vV;', vert: 'transformed*=uFr;vV=aV;',
    place: (x, z) => onRock(x, z) && (fi(x, z) > .4 || N.fbm(x / 21 + 3, z / 21, 2) > .2),
    uniforms: { uFr: frU },
    surf: /* glsl */`varying vec4 vV;   // round the plate in ribs / 16, from the stalk outwards, open sky, plate (> .4) or stalk
      void surface(vec3 P,vec3 N){vec3 V=normalize(cameraPosition-P);float plate=step(.4,vV.w),v=vV.y,u=vV.x*16.,f=fract(u)-.5,sl=dot(N,uSunDir)<0.?-1.:1.,back=step(sl*dot(N,V),0.)*plate;
        // veins: one down the middle of every lobe, side veins leaving it towards the rim
        float w1=fwidth(u)*v,k1=clamp(1.4-w1*9.,0.,1.),vein=smoothstep(.045+w1,.012,abs(f)*v)*k1;float sv=v*9.-abs(f)*4.2,w2=fwidth(v)*9.+fwidth(u)*4.2,side=smoothstep(.13+w2,.02,abs(fract(sv)-.5))*clamp(1.2-w2*3.,0.,1.)*smoothstep(.18,.4,v);
        vec4 a=texture2D(tDetA,vec2(u*.09+vV.w*7.,v*.31)),b=texture2D(tDetA,vec2(u*.6,v*2.1+vV.w));float rim=smoothstep(.9,1.,v+(b.a-.5)*.06)*plate;
        vec3 top=mix(vec3(.0028,.0035,.0060),vec3(.0070,.0052,.0085),a.r)*(.75+.5*b.a)+vec3(.0085,.0040,.0060)*vein+vec3(.0030,.0014,.0020)*side;top=mix(top,vec3(.024,.014,.016)*(.6+.8*b.r),rim*.8);
        // seen from behind, a little deep red comes through the plate; the thick veins stay dark
        vec3 thru=vec3(.044,.0030,.0018)*(.55+.9*a.a)*(1.-.75*vein)*(1.-.35*side)*(.35+.65*smoothstep(0.,.5,v));
        vec3 stem=mix(vec3(.018,.013,.012),vec3(.008,.005,.007),v)*(.7+.6*b.r);
        sAlb=mix(stem,mix(top,thru,back),plate);sRgh=mix(.7,mix(.46+.25*b.r,1.,max(back,rim*.6)),plate);
        sSpc=.2*(1.-back);sNrm=bumpN(N*sl,P,(vein*.7+side*.3+b.r*.25)*sl,.004*plate);sAO=vV.z;sSha=terrShadow(P,N*sl,1.)*mix(.55,1.,vV.z);}`,
  });
  W.sunAuto({ R: 160, hRange: 40, size: 4096, radius: 2.2, dist: 22000, normalBias: .1, gain: 1 }); W.midShadow({ R: 1900, hRange: 330 });
  // deep time: a flaring young star and a frozen plain behind; tens of billions of years of slow brightening ahead
  const AG = [{ au: 3.2, fl: 1, snow: 1, melt: 0, thin: 0, fr: .2, sk: 1 }, { au: 1, fl: 0, snow: 0, melt: 1, thin: 0, fr: 1, sk: 1 }, { au: .5, fl: 0, snow: 0, melt: 1.45, thin: 1, fr: 1.75, sk: 1.04 }];
  W.ageVis(fronds, a => a > .55);
  W.onAge(a => {
    const p = ageMix(AG, a); tmU.value.set(p.au, p.fl); ttU.value.set(p.snow, p.melt, p.thin); frU.value = p.fr; W.U.uAlt.value = p.thin;
    W.sunE.setRGB(12 * p.sk, 4.4 * p.sk, 1.7 * p.sk); const air = 1 + .6 * p.thin; W.setAtmo({ bR: [5.8e-6 * air, 13.5e-6 * air, 33.1e-6 * air] });
  });
  const frV = [-SH.x * .88 - SH.z * .47, -SH.z * .88 + SH.x * .47];   // the fronds against the light, a little from one side
  let mw = [20, 0], mf = -1; for (let i = 0; i < 60; i++) for (const r of [14, 24, 36, 50]) { const an = i / 60 * TAU, x = Math.cos(an) * r, z = Math.sin(an) * r; if (onRock(x, z) && fi(x, z) - r * .004 > mf) { mf = fi(x, z) - r * .004; mw = [x, z]; } }
  const pois = [
    { k: 'meltwater', p: [mw[0], mw[1], .6], dist: 11, el: .3, ta: 1 },
    { k: 'fronds', p: densest(fronds, 16, 6, 26) || [4, -5, .5], dist: 7, el: .27, v: frV, ta: 1 },
    { k: 'iceFront', p: [505, 241, 40], dist: 300, el: .14, ta: 1 },
    { k: 'theStar', d: SUN, fov: 13, ta: 1 },
    { k: 'aurora', d: dir(-SH.x, .5, -SH.z), fov: 60 },
  ];
  return W.finish({ pois, day: { lock: 1 }, cam: [22, y0 + 1.7, 12], target: [0, y0 + 3.2, 0], fov: 50, orbit: { minDistance: 5, maxDistance: 220, maxPolarAngle: 1.62, autoRotateSpeed: .16 } });
}
WORLDS.push({ id: 'terminus', art: { kits: ['till'], ground: ['till', 'frost'], plants: ['frond'] }, accent: '#ff7a5c', bloom: [.3, .75, 2.2], exposure: 3.4, build: buildTerminus,
  ages: { now: 1, stops: [
    { k: 'flareYears', x: 1 },
    { k: 'today' },
    { k: 'longThaw' }] } });

/* ═════════════ 05 · CINDER — lava planet hugging its star ═════════════ */
function buildCinder(ctx) {
  const R = rng(66), N = new Noise2(66), STAR = dir(-.5, -.055, -.86), STAR1 = STAR.clone(), STAR0 = dir(-.5, .2, -.86), LDIR1 = dir(-.5, .085, -.86), LDIR = LDIR1.clone(), SH = dir(-.5, 0, -.86), W = new World(ctx, { planetR: 1e12, sunDir: LDIR });
  const SIZE = 24000, toStar = (x, z) => x * SH.x + z * SH.z, SEA = -17, VX = -SH.x * 6200 + SH.z * 2600, VZ = -SH.z * 6200 - SH.x * 2600;
  const hf = new HF(1024, SIZE).fill((x, z) => {
    const a = toStar(x, z), rv = Math.hypot(x - VX, z - VZ);
    return 14 * N.fbm(x / 2600, z / 2600, 4) + 3.5 * N.fbm(x / 380 + 4, z / 380, 4) + 1.3 * N.ridge(x / 95, z / 95, 3) - a * .006 - smooth(140, 520, a) * 26 - smooth(900, 5000, a) * 30
      + 1150 * Math.exp(-Math.pow(rv / 2700, 1.55)) * (1 + .08 * N.fbm(x / 900, z / 900, 3)) - 190 * smooth(520, 260, rv);
  });
  const h2 = halfHF(hf), { area } = erodeFluvial(h2, { iters: 0 }), flow = new Float32Array(512 * 512), ao = bakeAO(h2, 1500, 8), shadow = bakeShadow(h2, LDIR.x, LDIR.y, LDIR.z, 1e12, .2);
  for (let k = 0; k < flow.length; k++) flow[k] = clamp(Math.log(area[k]) / 7.5, 0, 1);
  // lava channel: from the spatter cone, past the camera, down to the lava sea
  // waypoints in (toward-star, rightward) coordinates, smoothed with a spline
  const RT = [-SH.z, SH.x], wp = [[-40, -120], [-5, -78], [10, -40], [14, -6], [23, 24], [56, 48], [130, 56], [300, 36], [560, 0]].map(p => new THREE.Vector3(p[0] * SH.x + p[1] * RT[0], 0, p[0] * SH.z + p[1] * RT[1]));
  const spline = new THREE.CatmullRomCurve3(wp, false, 'centripetal'), CX = wp[0].x, CZ = wp[0].z, NP = 24, ch = []; let len = 0;
  for (let i = 0; i < NP; i++) { const q = spline.getPoint(Math.pow(i / (NP - 1), 1.6)); if (i) len += Math.hypot(q.x - ch[i - 1].x, q.z - ch[i - 1].y); ch.push(new THREE.Vector3(q.x, q.z, len)); }
  const chan = (x, z) => { let bd = 1e9; for (let i = 0; i < NP - 1; i++) { const a = ch[i], b = ch[i + 1], abx = b.x - a.x, abz = b.y - a.y, t = clamp(((x - a.x) * abx + (z - a.y) * abz) / (abx * abx + abz * abz), 0, 1), d = Math.hypot(x - a.x - abx * t, z - a.y - abz * t); if (d < bd) bd = d; } return bd; };
  const detail = (x, z, r) => {
    let h = N.fbm(x / 34, z / 34, 4) * .5 + (r < 500 ? N.fbm(x / 5, z / 5, 3) * .1 + .25 * N.ridge(x / 11, z / 11, 2) : 0);
    return h + lavaForms(x, z, r);
  };
  // what the lava built: the spatter cone and the channel with its levees. Earlier ages take them away again
  function lavaForms(x, z, r) { let h = 0; const rc = Math.hypot(x - CX, z - CZ); if (rc < 160) h += 34 * Math.exp(-Math.pow(rc / 52, 2)) - 30 * smooth(17, 5, rc);
    if (r < 2200) { const d = chan(x, z); if (d < 30) h += .45 * Math.exp(-Math.pow((d - 8) / 3, 2)) - .75 * smooth(6.5, 4.5, d); } return h; }
  let nearK = 1; const saU = { value: .245 }, htU = { value: 1 }, seaU = { value: SEA }, rfU = { value: V3() };
  W.sky({
    sunDisc: 0, ground: rgb(.2, .05, .015), bakeUniforms: { uStar: { value: STAR } },
    bakeGLSL: /* glsl */`uniform vec3 uStar;
      vec4 skyCustom(vec3 d){float h=max(d.y,0.),hz=exp(-h*6.);float ang=acos(clamp(dot(d,uStar),-1.,1.));
        vec3 c=vec3(.004,.004,.007)+vec3(.09,.03,.012)*hz+vec3(1.,.4,.1)*exp(-ang*2.6)*.7*(.2+hz)+vec3(1.,.6,.26)*exp(-ang*6.)*.9;
        // earlier ages: a blue sky over the reef sea, then a steam-filled one as the sea boils away
        float aR=clamp(1.-uAge,0.,1.),aB=clamp(1.-abs(uAge-1.),0.,1.),aT=clamp(uAge-1.,0.,1.);
        vec3 blue=mix(vec3(.5,.68,.92),vec3(.08,.24,.62),pow(h,.42))*1.1+vec3(1.,.85,.6)*(exp(-ang*10.)*.7+exp(-ang*2.6)*.1);
        vec3 steam=mix(vec3(1.,.8,.58),vec3(.56,.54,.56),pow(h,.5))*.7+vec3(1.,.66,.36)*exp(-ang*3.)*1.2;
        c=c*aT+blue*aR+steam*aB;
        if(d.y<0.)c=mix(c,vec3(.3,.07,.016)*aT+vec3(.05,.1,.12)*aR+vec3(.2,.17,.14)*aB,smoothstep(0.,-.35,d.y));return vec4(c,1.);}`,
    domeUniforms: { uStar: { value: STAR }, uSA: saU },
    domeGLSL: /* glsl */`uniform vec3 uStar;uniform float uSA;
      vec3 skyExtra(vec3 d,vec3 col,float tr){float SA=uSA;float sa=acos(clamp(dot(d,uStar),-1.,1.));
        if(sa<SA*1.01){float r=sa/SA;float mu=sqrt(max(1.-r*r,0.));vec3 sx=normalize(cross(uStar,vec3(0.,1.,0.))),sy=cross(sx,uStar);vec2 q=vec2(dot(d,sx),dot(d,sy))/sin(SA);
          float gr=texture2D(tDetA,q*3.1+uTime*.002).b,g2=texture2D(tDetA,q*.8).a;float sp=smoothstep(.69,.76,texture2D(tDetA,q*.07+.4).r);
          vec3 ld=vec3(pow(mu,.36),pow(mu,.62),pow(mu,.95));vec3 ext=exp(-vec3(.5,.9,1.6)*.16/(max(d.y,0.)+.03));
          col+=mix(vec3(1.,.95,.86),vec3(1.,.8,.58),clamp(uAge-.3,0.,1.))*ld*(.78+.34*gr)*(.9+.2*g2)*(1.-.85*sp)*(20.+8.*clamp(1.-uAge,0.,1.))*mix(vec3(1.),ext,clamp(uAge,0.,1.))*smoothstep(1.01,.985,r);}
        return col;}`,
  });
  W.stars(1800, 3, { size: 1.2, bright: .2, horizon: 1 });
  const CHU = { uHt: htU, uRf: rfU, uCh: { value: ch }, uSea: seaU, uSH: { value: new THREE.Vector2(SH.x, SH.z) }, uVolc: { value: new THREE.Vector2(VX, VZ) } };
  const G_LAVA = /* glsl */`uniform vec3 uCh[${NP}],uRf;uniform float uSea,uHt;uniform vec2 uSH,uVolc;
    vec3 heatCol(float h){h=clamp(h,0.,1.);return vec3(1.,.16+.62*h*h,.015+.32*h*h*h)*(pow(h,2.6)*22.+h*.25);}
    vec3 chanD(vec2 p){float bd=1e9,bs=0.,sd=1.;for(int i=0;i<${NP - 1};i++){vec2 a=uCh[i].xy,ab=uCh[i+1].xy-a;float t=clamp(dot(p-a,ab)/dot(ab,ab),0.,1.);float d=length(p-a-ab*t);if(d<bd){bd=d;bs=mix(uCh[i].z,uCh[i+1].z,t);sd=ab.x*(p.y-a.y)-ab.y*(p.x-a.x)<0.?-1.:1.;}}return vec3(bd,bs,bd*sd);}   // distance, way along, distance with its side`;
  W.terrain({
    hf, detail, Rmax: 11600, s0: .55, NR: 440, NS: 512, shadow, ao, flow, nearBlend: 1500, key: 'cin', uniforms: CHU, level: SEA, alt: (x, z, r) => -lavaForms(x, z, r),
    surf: G_LAVA + /* glsl */`
      void surface(vec3 P,vec3 N){
        float aR=clamp(1.-uAge,0.,1.),aB=clamp(1.-abs(uAge-1.),0.,1.),aT=clamp(uAge-1.,0.,1.);
        if(P.y<uSea-.35-(1.-aT)*80.)discard;
        float r=length(P.xz);vec4 bk=hfBake(P.xz);vec3 nf=hfNormal(P.xz);float wf=smoothstep(uHF.w*.4,uHF.w,r);vec3 Nb=normalize(mix(N,nf,wf));
        float cd=length(P-cameraPosition),nearF=smoothstep(80.,5.,cd),midF=smoothstep(1100.,60.,cd);
        vec4 a2=texture2D(tDetA,P.xz/330.),a3=texture2D(tDetA,P.xz/37.),a4=texture2D(tDetA,P.xz/4.3);
        vec4 g=gnd2(P.xz,2.4,0.,a2.g,cd);float ropy=smoothstep(.42,.6,a2.r)*mix(.15,1.,aT);                       // smooth ropy flows against rubbly clinker
        if(ropy>.01){vec4 g1=gnd2(P.xz,4.2,1.,a2.a,cd);ropy=smoothstep(.35,.65,ropy+(g1.w-g.w)*.4);g=mix(g,g1,ropy);}
        vec3 alb=mix(vec3(.022,.02,.02),vec3(.055,.048,.045),a3.r)*(.8+.4*a4.a)*(.3+1.6*g.z);alb=mix(alb,vec3(.075,.05,.04),smoothstep(.7,.9,a2.g)*.5);
        float rgh=mix(.92,.42,ropy*(.5+.5*a4.r));
        // earlier ages: weathered grey-brown basalt with pale carbonate sand in the shallows, living reef on the bed, then salt left by the retreating sea
        alb=mix(alb,vec3(.15,.13,.11)*(.7+.6*a3.r),(aR+aB)*.8);float dsea=P.y-uSea;
        alb=mix(alb,vec3(.6,.54,.42)*(.8+.3*a4.a),aR*smoothstep(1.2,-.6,dsea+(a3.r-.5)*.8)*.85);
        float reef=smoothstep(.42,.62,a3.g*.6+a4.r*.4)*smoothstep(95.,25.,length(P.xz-uRf.xy)+(a2.r-.5)*60.)*smoothstep(.3,-.3,dsea);
        alb=mix(alb,mix(vec3(.55,.2,.16),vec3(.5,.42,.12),a4.b)*(.5+.9*g.z),reef*aR*uLife*.85);
        float bed=smoothstep(uRf.z+.4,uRf.z-1.2,P.y)*smoothstep(-.2,.5,dsea)*aB;alb=mix(alb,vec3(.74,.71,.66)*(.8+.3*a4.a),bed*(.5+.5*smoothstep(.3,.6,a3.r))*.85);
        vec2 s=g.xy*(1.-.45*(aR+aB))+detS(P.xz/28.)*.3+detS(P.xz/3.3)*.2*midF;
        vec3 e=vec3(0.);
        // shoreline of the lava sea and glowing cracks near it
        float shore=exp(-max(P.y-uSea,0.)*.55);float ck=smoothstep(.82,.95,a3.g)*smoothstep(.3,.6,a2.a);
        e+=(heatCol(.55+.3*a4.r)*shore*.5+heatCol(.7)*ck*exp(-max(P.y-uSea,0.)*.12)*.35)*aT;
        // the channel
        if(r<2300.&&aT>0.){vec3 c=chanD(P.xz);float inside=smoothstep(5.6,4.9,c.x)*aT;
          if(c.x<26.){vec4 m=gnd(vec2(c.y-uTime*1.05,c.z),9.,2.,.31);float rim=smoothstep(3.3,4.9,c.x+(m.w-.7)*1.6);   // rafts of crust ride down the middle as one; along the banks, where they grind past, the melt shows
            float heat=clamp(.08*(1.-m.w)+m.z*.47+rim*.2*(.5+.9*m.z),0.,.56);e+=heatCol(heat)*inside;alb=mix(alb,vec3(.03,.027,.026),inside);rgh=mix(rgh,.55,inside);
            e+=heatCol(.44)*exp(-max(c.x-5.5,0.)*.42)*(1.-inside)*(.05+.5*(1.-g.w)+.4*ck)*aT;s=mix(s,vec2(0.),inside);g.w=mix(g.w,1.,inside);}}
        // spatter cone crater
        float rc=length(P.xz-vec2(${CX.toFixed(1)},${CZ.toFixed(1)}));e+=heatCol(.75+.2*a4.r)*smoothstep(11.,6.,rc)*1.2*aT;
        // rivers of lava on the distant shield volcano, following its drainage lines
        float rv=length(P.xz-uVolc);float vf=smoothstep(4200.,900.,rv)*smoothstep(430.,560.,rv);
        e+=heatCol(.62+.25*a2.r)*smoothstep(.5,.68,bk.b+(a2.a-.5)*.1)*vf*(.7+.3*sin(uTime*.7+rv*.01))*1.1+heatCol(.8)*smoothstep(330.,200.,rv)*1.4;
        sNrm=slopeN(Nb,s);sAlb=alb;sRgh=rgh;sEmi=e*max(uHt,aT);sSha=terrShadow(P,Nb,bk.r)*micro(sNrm,g.w);sAO=mix(1.,bk.g,.9)*g.w;}`,
  });
  const y0 = W.ground(0, 0);
  // lava sea: drifting crust plates that thin toward the day side
  const sea = new THREE.Mesh(new THREE.CircleGeometry(13000, 96).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: { ...W.U, ...CHU }, transparent: true,
    vertexShader: `varying vec3 vWPos;varying vec3 vNw;void main(){vec4 wp=modelMatrix*vec4(position,1.);vWPos=wp.xyz;vNw=vec3(0.,1.,0.);gl_Position=projectionMatrix*viewMatrix*wp;}`,
    fragmentShader: G_COMMON + G_LAVA + /* glsl */`
      void main(){vec3 P=vWPos;float t=uTime;vec2 p=P.xz+vec2(t*.35,t*.2);float a=dot(P.xz,uSH);
        vec4 w=texture2D(tDetA,p/900.);vec2 q=p+(w.rg-.5)*60.;vec4 g1=gnd(q,150.,2.,w.r),g2=gnd(q,41.,2.,w.g);float c1=g1.z,c2=g2.z,k1=(1.-c1)*(.55+.45*g1.w),k2=(1.-c2)*(.55+.45*g2.w);
        float molten=smoothstep(1500.,9000.,a);float cr=clamp(k1*.8+k2*.35-molten*.7,0.,1.);
        float heat=clamp(c1*.42+c2*.34*(1.-.5*c1)+.1*(1.-g2.w)+molten*(.3+.3*w.a),0.,.8);
        vec3 col=heatCol(heat*(.8+.2*w.a))*.9+vec3(.03,.026,.025)*cr;
        vec3 V=normalize(cameraPosition-P);col+=skyTexA(reflect(-V,vec3(0.,1.,0.))).rgb*.06*cr;
        // before the lava: the same basin holding water
        float aR=clamp(1.-uAge,0.,1.),aB=clamp(1.-abs(uAge-1.),0.,1.),aT=clamp(uAge-1.,0.,1.),alpha=1.;
        if(aT<1.){float dpt=max((P.y-(${SEA.toFixed(1)}))-hfH(P.xz),0.);vec2 sl=(detS(P.xz/9.+t*.03)+detS(P.xz/2.3-t*.05)*.6+detS(P.xz/37.+t*.01)*.7)*.07;vec3 Nn=normalize(vec3(-sl.x,1.,-sl.y));
          float fr=.02+.98*pow(1.-clamp(dot(Nn,V),0.,1.),5.);vec3 Rr=reflect(-V,Nn);Rr.y=abs(Rr.y)+.01;vec3 refl=skyTexA(normalize(Rr)).rgb,amb=skyTexA(vec3(0.,1.,0.)).rgb;
          vec3 body=mix(mix(vec3(.07,.42,.4),vec3(.2,.2,.16),aB),mix(vec3(.008,.05,.11),vec3(.04,.045,.04),aB),1.-exp(-dpt*.1))*(amb*1.1+.15);
          vec3 wc=mix(body,refl,fr)+vec3(1.,.9,.75)*pow(max(dot(reflect(-V,Nn),uSunDir),0.),260.)*5.;float wa=mix(1.-exp(-dpt*.8),1.,fr);
          col=mix(wc,col,aT);alpha=mix(wa,1.,aT);}
        gl_FragColor=vec4(atmo(col,P),alpha);}`,
  }));
  sea.position.y = SEA; sea.frustumCulled = false; W.scene.add(sea);
  const ru = k => ({ uRockA: { value: rgb(.02, .018, .018) }, uRockB: { value: rgb(.06, .05, .046) }, uDust: { value: rgb(.03, .027, .026) }, uRk: { value: new THREE.Vector4(k, .9, .2, .8) } });
  const { small, big } = ctx.art.clinker;
  const dry = (x, z, y) => y > SEA + 1 && chan(x, z) > 10;
  W.rocks({ geos: small, count: 3600, smin: .06, smax: .7, power: 2.3, radius: 150, surf: SURF_ROCK, uniforms: ru(1.6), key: 'rk', seed: 3, place: dry, sink: .3 });
  W.rocks({ geos: big, count: 200, smin: .7, smax: 4, power: 2.1, radius: 800, inner: 5, surf: SURF_ROCK, uniforms: ru(.45), key: 'rk', seed: 4, fall: 1.5, place: dry });

  // life, long past: pale reef limestone from the seas this planet had before its orbit decayed
  const pale = (k, f) => ({ uRockA: { value: rgb(.34, .31, .25) }, uRockB: { value: rgb(.6, .56, .47) }, uDust: { value: rgb(.045, .038, .034) }, uRk: { value: new THREE.Vector4(k, .6, .3, .85) }, uLam: { value: new THREE.Vector4(.45, f, .38, 0) }, uLamCol: { value: rgb(.19, .16, .13) } });
  const RC = [SH.x * 15 + RT[0] * -22, SH.z * 15 + RT[1] * -22];
  const pU = [pale(.4, 1.8), pale(1.4, 5)];
  const reefB = W.rocks({ geos: ctx.art.reef.big, count: 10, smin: 1.3, smax: 4.6, power: 1.4, radius: 40, inner: 4, center: RC, surf: SURF_ROCK, uniforms: pU[0], key: 'rk', seed: 21, fall: 1, place: dry, sink: .42, tint: .07, life: true });
  W.rocks({ geos: ctx.art.reef.small, count: 280, smin: .12, smax: 1, power: 1.8, radius: 46, center: RC, surf: SURF_ROCK, uniforms: pU[1], key: 'rk', seed: 22, fall: 1, place: dry, sink: .35, tint: .07, life: true });
  const SL = W.sunLight(rgb(1, .66, .4), 5, { R: 160, hRange: 50, size: 2048, radius: 5, dist: 16000, normalBias: .25 }); W.midShadow({ R: 1700, hRange: 320, size: 2048, bias: 2 });
  // glow thrown onto the ground by the nearest lava
  const lights = []; for (const s of [.17, .27, .37]) { let k = 0; while (k < NP - 2 && ch[k + 1].z < len * s) k++; const p = ch[k]; const pl = new THREE.PointLight(0xff5a1c, 2600, 150, 2); pl.position.set(p.x, W.ground(p.x, p.y) + 2.5, p.y); W.scene.add(pl); lights.push(pl); }
  const cone = new THREE.PointLight(0xff6a22, 9000, 320, 2); cone.position.set(CX, W.ground(CX, CZ) + 14, CZ); W.scene.add(cone);
  const cy = W.ground(CX, CZ) + 1;
  // The fountain comes in bursts, each with its own strength, lean and rhythm. Every clot flies free of drag, stretches along its path, cools through yellow and red, and lies glowing where it lands
  const NB = 18, NC = 84, fount = (() => {
    const F = rng(8), n = NB * NC, g = new THREE.InstancedBufferGeometry(), aV0 = new Float32Array(n * 4), aT = new Float32Array(n * 4), G9 = 9.2;
    for (let b = 0, i = 0; b < NB; b++) {
      const T = 9.5 + F() * 6, ph = F(), str = 21 + 17 * Math.pow(F(), .8), la = F() * TAU, ll = F() * .16;
      for (let q = 0; q < NC; q++, i++) {
        const u = Math.sqrt(F()), an = F() * TAU, sp = str * (.38 + .62 * Math.pow(F(), .6)), sx = Math.cos(la) * ll + Math.cos(an) * u * .22, sz = Math.sin(la) * ll + Math.sin(an) * u * .22, sy = 1 / Math.sqrt(1 + sx * sx + sz * sz), vx = sx * sy * sp, vy = sy * sp, vz = sz * sy * sp; let tl = 0;
        for (tl = vy / G9; tl < 9.4; tl += .05) if (cy + vy * tl - G9 / 2 * tl * tl < W.ground(CX + vx * tl, CZ + vz * tl) + .1) break;
        aV0.set([vx, vy, vz, tl], i * 4); aT.set([ph * T + F() * F() * .9, T, .16 + .95 * Math.pow(F(), 3.2), F()], i * 4);
      }
    }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aV0', new THREE.InstancedBufferAttribute(aV0, 4)); g.setAttribute('aT', new THREE.InstancedBufferAttribute(aT, 4)); g.instanceCount = n;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: { uTime: W.T, tDetA: DET.A, uO: { value: V3(CX, cy, CZ) } }, transparent: true, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec4 aV0,aT;uniform float uTime;uniform vec3 uO;varying vec2 vQ;varying vec4 vK;
        void main(){float t=mod(uTime+aT.x,aT.y),fl=min(t,aV0.w),rest=max(t-aV0.w,0.);vec3 v=aV0.xyz-vec3(0.,9.2*fl,0.),p=uO+aV0.xyz*fl-vec3(0.,4.6*fl*fl,0.);
          vec4 mv=viewMatrix*vec4(p,1.);vec3 vv=(viewMatrix*vec4(v,0.)).xyz;vec2 dir=vv.xy;float sl=length(dir);dir=rest>0.?vec2(1.,0.):sl>.01?dir/sl:vec2(0.,1.);
          float sz=aT.z,w=sz*(.55+.25*sin(t*5.+aT.w*40.)*step(rest,0.)),l=rest>0.?sz*1.15:sz*.7+sl*.022*(1.+aT.w);if(rest>0.)w=sz*.42;w=max(w,-mv.z*.0011);l=max(l,w);   // never thinner than about a pixel
          vec2 e=dir*position.x*l+vec2(-dir.y,dir.x)*position.y*w;float heat=.80*exp(-t/(5.5+11.*sz))-.05*rest;float on=smoothstep(0.,.08,t)*smoothstep(aT.y,aT.y-1.2,t)*step(.02,heat);
          mv.xy+=e;mv.z+=.4;gl_Position=on>0.?projectionMatrix*mv:vec4(2.,2.,2.,1.);vQ=position.xy;vK=vec4(heat,on,aT.w,l/w);}`,
      fragmentShader: `uniform sampler2D tDetA;varying vec2 vQ;varying vec4 vK;vec3 heatCol(float h){h=clamp(h,0.,1.);return vec3(1.,.16+.62*h*h,.015+.32*h*h*h)*(pow(h,2.6)*22.+h*.25);}
        void main(){vec4 a=texture2D(tDetA,vec2(vQ.x*.10*vK.w,vQ.y*.10)+vK.z*vec2(7.,3.));float taper=1.-.55*abs(vQ.x);float d=abs(vQ.y)/taper+(a.r-.5)*1.3;d=max(d,abs(vQ.x)+(a.a-.5)*.8);float al=smoothstep(1.,.62,d)*vK.y;if(al<.01)discard;
          float skin=smoothstep(.35,.7,a.g)*smoothstep(.62,.3,vK.x);gl_FragColor=vec4((heatCol(vK.x*(1.-.55*skin)*(.88+.24*a.a))*.8+vec3(.012,.010,.010))*al,al);}`,   // the skin of a clot darkens before its inside does
    }));
    m.frustumCulled = false; m.renderOrder = 5; W.scene.add(m); return m;
  })();
  const smoke = W.smoke({
    n: 84, seed: 9, pics: [ctx.art.pic.smokeA, ctx.art.pic.smokeB], uniforms: { uLamp: { value: new THREE.Vector4(CX, cy + 5, CZ, 30) }, uLampC: { value: V3(34, 7.4, 1.2) }, uStar: { value: STAR }, uStarC: { value: V3(1.15, .62, .30) }, uSkyC: { value: V3(.10, .045, .024) } },
    code: `float life=fract(uTime*.021+aRnd.x),q=fract(aRnd.x*57.3+aRnd.y);p=vec3(${CX.toFixed(2)},${(cy + 3).toFixed(2)},${CZ.toFixed(2)})+vec3(150.*pow(life,1.35),205.*pow(life,.66),45.*pow(life,1.3))+(vec3(aRnd.y,aRnd.z,q)-.5)*vec3(1.,.5,1.)*(7.+80.*life);
      size=8.+50.*pow(life,.8)*(.7+.6*q);alpha=.5*smoothstep(0.,.05,life)*pow(1.-life,1.25);albedo=mix(vec3(.16,.135,.12),vec3(.34,.29,.26),life);`,
  });
  W.update(t => { const f = 1 + .12 * Math.sin(t * 3.3) * Math.sin(t * 1.7); lights.forEach((l, i) => { l.intensity = 2600 * nearK * (f + .08 * Math.sin(t * 2.1 + i * 2)); }); cone.intensity = 9000 * nearK * (1 + .3 * Math.sin(t * 5.1) * Math.sin(t * 2.3)); });
  // deep time: a temperate world with a reef sea; then the orbit decays, the star swells in the sky and the sea boils off
  const gs = []; for (let i = 0; i < 40; i++) { const an = i * 2.4, rr = 8 + i * .9, x = RC[0] + Math.cos(an) * rr, z = RC[1] + Math.sin(an) * rr; if (chan(x, z) > 12) gs.push(W.ground(x, z)); } gs.sort((a, b) => a - b);
  const SEAR = gs[Math.floor(gs.length * .5)] + .3, AG = [{ hot: 0, sa: .03, sea: SEAR, st: 0, li: 9, ex: 1.5, fog: 0 }, { hot: .3, sa: .115, sea: SEAR - 3.2, st: .5, li: 7, ex: 1.1, fog: 1 }, { hot: 1, sa: .245, sea: SEA, st: 1, li: 5, ex: 1, fog: 0 }];
  rfU.value.set(RC[0], RC[1], SEAR); W.ageVis([fount], a => a > 1.6); W.ageVis([smoke], a => a > 1.2);
  const pA = [rgb(.34, .31, .25), rgb(.6, .56, .47)], pL = [rgb(.5, .22, .17), rgb(.78, .55, .36)];
  W.onAge(a => {
    const p = ageMix(AG, a), aR = clamp(1 - a, 0, 1), aB = clamp(1 - Math.abs(a - 1), 0, 1); htU.value = p.hot; saU.value = p.sa; seaU.value = p.sea; sea.position.y = p.sea; nearK = clamp(a - 1, 0, 1); W.U.uAlt.value = 1 - nearK;
    STAR.copy(STAR0).lerp(STAR1, p.st).normalize(); LDIR.copy(STAR0).lerp(LDIR1, p.st).normalize();
    SL.userData.L.base = p.li; SL.color.setRGB(1, lerp(.95, .66, p.st), lerp(.85, .4, p.st)); W.expoAge = p.ex;
    W.U.uFog2.value.setScalar(2.2e-3 * p.fog); W.U.uFog2P.value.set(1, p.sea, 45); W.U.uFogB.value.set(5.8e-6, 13.5e-6, 33.1e-6).multiplyScalar(aR * .7);
    pU.forEach(u => { u.uRockA.value.copy(pA[0]).lerp(pL[0], aR); u.uRockB.value.copy(pA[1]).lerp(pL[1], aR); });
  });
  const cp = [SH.x * 14 + RT[0] * -6, SH.z * 14 + RT[1] * -6];
  const pois = [
    { k: 'lavaChannel', p: [cp[0], cp[1], .8], dist: 15, el: .32, ta: 1 },
    { k: 'spatterCone', p: [CX, CZ, 26], dist: 120, el: .22, ta: 1 },
    { k: 'reef', p: nearInst(reefB, RC[0], RC[1], 0) || [RC[0], RC[1], 1.8], dist: 14, el: .3, v: [SH.x, SH.z], ta: 1 },
    { k: 'lavaSea', p: [SH.x * 520, SH.z * 520, 0], look: true, fov: 34, ta: 1 },
    { k: 'shieldVolcano', p: [VX, VZ, 700], look: true, fov: 18, ta: 1 },
    { k: 'theStar', d: STAR, fov: 52, ta: 1 },
  ];
  return W.finish({ pois, ground: (x, z) => Math.max(W.ground(x, z), seaU.value), day: { lock: 1 }, cam: [13, y0 + 3.2, 23], target: [0, y0 + 3.4, 0], fov: 52, orbit: { minDistance: 5, maxDistance: 200, maxPolarAngle: 1.62, autoRotateSpeed: .16 } });
}
WORLDS.push({ id: 'cinder', art: { kits: ['clinker', 'reef'], ground: ['clinker', 'ropes', 'crust'], pics: { smokeA: ['smoke-a.webp', false], smokeB: ['smoke-b.webp', false] } }, accent: '#ff7a2e', bloom: [.4, .7, 2.2], exposure: .8, build: buildCinder,
  ages: { now: 2, stops: [
    { k: 'reefSea' },
    { k: 'boilingOff' },
    { k: 'today' }] } });

/* ═════════════ 06 · THOLIN — methane sea under an orange haze ═════════════ */
function buildTholin(ctx) {
  const R = rng(61), N = new Noise2(61), LD = dir(.45, .62, .64), W = new World(ctx, { planetR: 1e12, sunDir: LD });
  const SIZE = 20000, SEAD = [.3, .954];
  const h0 = new HF(512, SIZE).fill((x, z) => 150 * N.fbm(x / 3300, z / 3300, 5) + 34 * N.fbm(x / 700 + 3, z / 700, 4) + 30 - (x * SEAD[0] + z * SEAD[1]) * .03);
  const { area } = erodeFluvial(h0, { iters: 30, k: .013, seaLevel: 0, deposit: .6, routeEvery: 3, diff: .015 });
  // find a beach: walk from the middle toward the sea until the ground is about two metres above the liquid
  let t = 0; const hh = q => h0.at(SEAD[0] * q, SEAD[1] * q); const sgn = hh(0) > 2.2 ? 1 : -1; while (Math.abs(t) < 8000 && (sgn > 0 ? hh(t) > 2.2 : hh(t) < 2.2)) t += sgn * 8;
  const hf = h0.upsample(1024); hf.ox = SEAD[0] * t; hf.oz = SEAD[1] * t;
  { const d = hf.d; let k = 0; for (let j = 0; j < 1024; j++) for (let i = 0; i < 1024; i++, k++) { const x = hf.wx(i), z = hf.wz(j); if (d[k] > .3) d[k] += 2.2 * N.fbm(x / 210, z / 210, 4) * smooth(.3, 6, d[k]); } }
  // far future: the same hills after the ice they are made of has begun to melt: lower, rounder, their gullies smoothed out
  const hfS = cloneHF(hf); { const b = blurHF(hf.d, 1024, 16), d = hfS.d; for (let k = 0; k < d.length; k++) if (d[k] > .6) d[k] = .6 + (lerp(d[k], b[k], .85) - .6) * .72; }
  const h2 = halfHF(hf), ao = bakeAO(h2, 1200, 9), flow = new Float32Array(512 * 512); for (let k = 0; k < flow.length; k++) flow[k] = clamp(Math.log(area[k]) / 8.5, 0, 1);
  const detail = (x, z, r) => N.fbm(x / 30, z / 30, 4) * .32 + (r < 400 ? N.fbm(x / 4, z / 4, 3) * .05 : 0);

  W.sky({
    sunDisc: 0, bakeGLSL: /* glsl */`
      vec4 skyCustom(vec3 d){float h=max(d.y,0.);float mu=max(dot(d,uSunDir),0.);
        vec3 c=mix(vec3(.66,.40,.165),vec3(.36,.2,.07),pow(h,.55));
        c+=vec3(.95,.56,.22)*(pow(mu,3.)*.3+pow(mu,22.)*.42);c*=.3+.7*smoothstep(-.05,.62,uSunDir.y);c*=.82+.2*texture2D(tDetA,d.xz*.35/(h+.4)).r*smoothstep(0.,.4,h);
        // far future: under a red giant sun the haze thins to a dusky rose sky
        float rg=clamp(uAge-1.,0.,1.);vec3 c2=mix(vec3(.6,.42,.4),vec3(.2,.2,.32),pow(h,.5))*.6+vec3(1.,.42,.2)*(pow(mu,5.)*.5+pow(mu,40.)*.9);c=mix(c,c2,rg);
        if(d.y<0.)c=mix(c,vec3(.1,.055,.022),smoothstep(0.,-.3,d.y));return vec4(c,1.);}`,
  });
  W.U.uFogB.value.set(.95e-4, 1.2e-4, 1.55e-4); W.U.uFogH.value = 30000; W.U.uFog2.value.set(5e-4, 5.4e-4, 6e-4); W.U.uFog2P.value.set(1, 0, 55);

  W.terrain({
    hf, detail, Rmax: 10000 - Math.max(Math.abs(hf.ox), Math.abs(hf.oz)) - 150, s0: .5, NR: 430, NS: 512, ao, flow, level: 0, nearBlend: 1300, key: 'tho', altHF: hfS,
    surf: /* glsl */`
      void surface(vec3 P,vec3 N){
        float r=length(P.xz),cd=length(P-cameraPosition);if(P.y<uLevel-.6&&cd>260.)discard;
        vec4 bk=hfBake(P.xz);vec3 nf=hfNormal(P.xz);float wf=smoothstep(uHF.w*.4,uHF.w,r);vec3 Nb=normalize(mix(N,nf,wf));
        float nearF=smoothstep(70.,4.,cd),midF=smoothstep(900.,50.,cd);
        vec4 a2=texture2D(tDetA,P.xz/310.),a3=texture2D(tDetA,P.xz/33.),a4=texture2D(tDetA,P.xz/4.1),g=gnd2(P.xz,2.4,0.,a2.r,cd);
        float slope=1.-Nb.y;
        vec3 sed=vec3(.10,.058,.03)*(.75+.5*a3.r),up=vec3(.26,.20,.13)*(.8+.4*a2.g);     // organic sediment, ice-rich upland
        vec3 alb=mix(sed,up,smoothstep(.06,.3,slope+(a2.r-.5)*.12));
        alb=mix(alb,vec3(.21,.16,.105),smoothstep(.5,.75,bk.b)*.7);                            // pale pebble beds in the channels
        alb*=.86+.28*a4.a;alb*=.35+1.3*g.z;
        // dry epoch: pale evaporite rings on the exposed sea bed, one for each pause of the retreating shore. Red giant age: the ice bedrock is melting
        float dryA=clamp(1.-uAge,0.,1.),rgA=clamp(uAge-1.,0.,1.);float bed=smoothstep(.3,-.5,P.y)*dryA;
        alb=mix(alb,vec3(.52,.44,.31)*(.8+.3*a3.r)*(.72+.28*sin(P.y*6.5+a2.r*7.)),bed*.75);
        alb=mix(alb,vec3(.46,.5,.56)*(.8+.3*a4.a),rgA*smoothstep(.5,.78,a2.g*.6+a3.r*.4)*.55);
        float hgt=P.y-uLevel;float wet=smoothstep(.55,.05,hgt+(a4.r-.5)*.3);wet=max(wet,rgA*.45*smoothstep(.3,.7,a3.g));
        alb=mix(alb,alb*.45,wet);float rgh=mix(.92,.22,wet*wet);
        // life: dark leathery mats along the strand line, cracked into plates, dotted with pale waxy blisters
        float strand=smoothstep(.1,.28,hgt)*smoothstep(1.8,.7,hgt+(a3.r-.5)*.9)*smoothstep(.36,.58,a3.r*.55+a2.g*.45)*uLife*(1.-rgA)*(1.-.5*dryA);
        if(strand>.01){vec4 mp=gnd2(P.xz,1.5,1.,a2.g,cd);float crack=smoothstep(.4,.2,mp.z);strand=smoothstep(.2,.6,strand+(mp.z-.5)*.35);
        vec3 matc=mix(vec3(.055,.012,.022)*(.5+mp.z),vec3(.012,.008,.01),crack)+vec3(.2,.18,.11)*smoothstep(.2,.08,texture2D(tDetA,P.xz/.31).b)*.5*nearF;
        alb=mix(alb,matc,strand*.92);rgh=mix(rgh,mix(.3,.8,crack),strand);g=mix(g,mp,strand);}
        vec2 s=g.xy*.9+detS(P.xz/27.)*.25+detS(P.xz/3.1)*.15*midF;
        sNrm=slopeN(Nb,s*(1.-wet*.35));sAlb=alb;sRgh=rgh;sSha=micro(sNrm,g.w);sAO=pow(bk.g,2.2)*g.w*g.w;}`,
  });
  const y0 = W.ground(0, 0);
  W.mirror({ level: 0, radius: 22000, deep: rgb(.018, .011, .006), absorb: 1.1, ripple: .3, rippleScale: 1.2, speed: .55, F0: .018, res: 1024,
    extra: /* glsl */`void waterExtra(inout vec3 col,inout float alpha,vec3 P,vec3 Nn,float depth){
      vec3 V=normalize(cameraPosition-P);float t=uTime*.01;
      float f=texture2D(tDetA,P.xz/23.+vec2(t,t*.6)).r*.6+texture2D(tDetA,P.xz/140.+.2).r*.5;
      float film=smoothstep(.48,.64,f)*smoothstep(30.,2.,depth)*smoothstep(0.,.25,depth)*uLife*clamp(2.-uAge,0.,1.);
      float th=texture2D(tDetA,P.xz/3.1+vec2(-t,t)).r+texture2D(tDetA,P.xz/11.).g*.6+dot(Nn,V)*1.6;
      vec3 irid=.5+.5*cos(6.2831853*(th*1.3+vec3(0.,.33,.67)));col=mix(col,col*(.5+1.*irid),film*.75);alpha=mix(alpha,1.,film*.5);}` });
  const ru = k => ({ uRockA: { value: rgb(.15, .115, .08) }, uRockB: { value: rgb(.33, .265, .19) }, uDust: { value: rgb(.11, .066, .036) }, uRk: { value: new THREE.Vector4(k, .25, .35, .7) } });
  const { small, big } = ctx.art.cobble;
  const dry = (x, z, y) => y > -.25;
  const cobbles = W.rocks({ geos: small, count: 9000, smin: .04, smax: .55, power: 2.2, radius: 75, surf: SURF_ROCK, uniforms: ru(2.2), key: 'rk', seed: 3, place: dry, sink: .38, squash: [.5, .8] });
  cobbles.push(...W.rocks({ geos: big, count: 140, smin: .5, smax: 2.4, power: 2.3, radius: 500, inner: 4, surf: SURF_ROCK, uniforms: ru(.6), key: 'rk', seed: 4, fall: 1.5, place: dry, squash: [.5, .8] }));
  W.ageVis(cobbles, a => a < 1.5);   // they are water ice
  const SL = W.sunLight(rgb(1, .6, .28), 2.3, { R: 120, hRange: 40, size: 2048, radius: 7, dist: 6000, normalBias: .2, bias: .3 }).userData.L;
  W.onLight(() => { SL.k = (.25 + .75 * smooth(0, .62, LD.y)); });
  // slow methane drizzle: large drops, low gravity
  const rain = W.particles({
    n: 1100, seed: 6, box: [90, 40, 90], colors: [rgb(.9, .6, .3)], size: .07, bright: .5, maxPx: 5,
    motion: `p.y=mod(p.y-uTime*(1.5+aRnd.x*.5),uH)+${(y0 - 2).toFixed(2)};p.x+=sin(uTime*.2+aRnd.y*20.)*.5;fade=.5;sz=.6+aRnd.w;`,
  });
  const gx = W.ground(12, 0) - W.ground(-12, 0), gz = W.ground(0, 12) - W.ground(0, -12), gl = Math.hypot(gx, gz) || 1;
  // deep time: the sea drains to the other pole and returns; in the far future a red giant sun melts the bedrock itself
  const AG = [{ lv: -7.5, hz: 1.12, rg: 0, li: 2.3, deep: [.018, .011, .006], rip: .3 }, { lv: 0, hz: 1, rg: 0, li: 2.3, deep: [.018, .011, .006], rip: .3 }, { lv: 3.2, hz: .22, rg: 1, li: 4.2, deep: [.012, .03, .045], rip: .6 }];
  W.ageVis([rain], a => a < 1.5); const wu = W.water.material.uniforms;
  W.onAge(a => {
    const p = ageMix(AG, a); W.setLevel(p.lv); W.U.uAlt.value = p.rg; W.U.uFogB.value.set(.95e-4, 1.2e-4, 1.55e-4).multiplyScalar(p.hz); W.U.uFog2.value.set(5e-4, 5.4e-4, 6e-4).multiplyScalar(p.hz);
    W.sunDisc = 8 * p.rg; W.sunE.setRGB(10, lerp(10, 3.4, p.rg), lerp(10, 1.1, p.rg)); W.domeU.uSunAng.value = lerp(.0047, .075, p.rg); W.domeU.uGlare.value = lerp(.02, .25, p.rg);
    SL.base = p.li; SL.l.color.setRGB(1, lerp(.6, .42, p.rg), lerp(.28, .2, p.rg)); SL.l.shadow.radius = lerp(7, 2.5, p.rg);
    wu.uDeep.value.setRGB(...p.deep); wu.uWP.value.y = p.rip;
  });
  let sx = 0, sz = 0; for (let q = 0; q < 400 && W.ground(sx, sz) > .35; q++) { sx -= gx / gl * .5; sz -= gz / gl * .5; }
  const pois = [
    { k: 'strandLine', p: [sx, sz, .5], dist: 8, el: .32, ta: 1 },
    { k: 'iceCobbles', p: [3, 5, .4], dist: 5.5, el: .35, ta: 1 },
    { k: 'drownedValleys', p: [SEAD[0] * 2400, SEAD[1] * 2400, 60], look: true, fov: 30, ta: 1 },
    { k: 'theSun', d: LD, fov: 50, ta: 1 },
  ];
  return W.finish({ pois, day: { noon: 66, min: 3, comp: .35 }, cam: [gx / gl * 17 + gz / gl * 6, y0 + 2.6, gz / gl * 17 - gx / gl * 6], target: [0, y0 + 1.9, 0], fov: 52, clearance: 1.2, ground: (x, z) => Math.max(W.ground(x, z), W.U.uLevel.value), orbit: { minDistance: 4, maxDistance: 160, maxPolarAngle: 1.62, autoRotateSpeed: .16 } });
}
WORLDS.push({ id: 'tholin', art: { kits: ['cobble'], ground: ['icebed', 'mud'] }, accent: '#e39a4a', bloom: [.12, .6, 3], exposure: 1.15, vig: .34, build: buildTholin,
  ages: { now: 1, stops: [
    { k: 'dryEpoch' },
    { k: 'today' },
    { k: 'redGiant' }] } });

/* ═════════════ 07 · RIMEFALL — ice moon with erupting fissures ═════════════ */
function buildRimefall(ctx) {
  const R = rng(72), N = new Noise2(72), SUN = dir(-.34, .17, -.92), PDIR = dir(.52, .3, -.8), W = new World(ctx, { planetR: 2.6e5, sunDir: SUN });
  const SIZE = 12000, fz = (x, k) => -430 - k * 1150 + 190 * N.fbm(x / 1900 + k * 7.1, .5, 3) + 28 * N.fbm(x / 240, k * 3.3, 2);
  const fd = (x, z) => { let m = 1e9; for (let k = -1; k <= 3; k++) m = Math.min(m, Math.abs(z - fz(x, k))); return m; };
  // two shapes for the same ground: today's, with the fissure troughs, and the unbroken shell of 200 million years ago
  const QD = new Float32Array(1024 * 1024); let qk = 0;
  const hf = new HF(1024, SIZE).fill((x, z) => { const d = fd(x, z), b = 55 * N.fbm(x / 2600, z / 2600, 4) + 9 * N.fbm(x / 420 + 2, z / 420, 4) + 1.4 * N.fbm(x / 90, z / 90, 3); QD[qk++] = b; return b + 36 * Math.exp(-Math.pow((d - 118) / 72, 2)) - 100 * (1 - smooth(7, 64, d)) + 3 * Math.pow(N.ridge(x / 300, z / 110, 3), 2) * smooth(600, 150, d); });
  const hfQ = cloneHF(hf, QD);
  for (let i = 0; i < 46; i++) { const x = (R() - .5) * 11000, z = (R() - .5) * 11000, D = 50 + R() * R() * 420; if (Math.hypot(x, z) > D + 60 && fd(x, z) > D) { const o = { age: .45 + R() * .45, noise: N, depth: .16 }; stampCrater(hf, x, z, D, o); stampCrater(hfQ, x, z, D, { ...o, age: o.age * .8 }); } }
  // the old shell had not been resurfaced by fallout, so it carries more craters, also where the troughs will open
  { const RQ = rng(73); for (let i = 0; i < 110; i++) { const x = (RQ() - .5) * 11000, z = (RQ() - .5) * 11000, D = 40 + RQ() * RQ() * 560; if (Math.hypot(x, z) > D * .5 + 90) stampCrater(hfQ, x, z, D, { age: .25 + RQ() * .6, noise: N, depth: .17 }); } }
  const h2 = halfHF(hf), shadow = bakeShadow(h2, SUN.x, SUN.y, SUN.z, W.R, .012), ao = bakeAO(h2, 900, 8), mask = new Float32Array(512 * 512);
  for (let j = 0, k = 0; j < 512; j++) for (let i = 0; i < 512; i++, k++) mask[k] = smooth(170, 40, fd(h2.wx(i), h2.wz(j)));
  const detail = (x, z, r) => N.fbm(x / 26, z / 26, 4) * .35 + (r < 500 ? N.fbm(x / 3.6, z / 3.6, 3) * .06 : 0) - (r < 1500 ? .9 * smooth(.035, 0, Math.abs(N.fbm(x / 80 + 5, z / 80, 2))) : 0);

  const erU = { value: new THREE.Vector4(0, 1, 0, 0) }, rmU = { value: V3(1, 0, 0) }, jtU = { value: new THREE.Vector2(1, 1) };
  W.sky({ sunE: rgb(10, 10, 10), sunAng: .0055, sunDisc: 170, glare: .03, domeGLSL: `uniform vec3 uMW;uniform vec4 uEr;${G_MILKY}\nvec3 skyExtra(vec3 d,vec3 col,float tr){float eb=dot(d,uEr.xyz);return col+milky(d,uMW,.005)+vec3(.5,.66,.9)*(exp(-eb*eb*700.)+.35*exp(-eb*eb*60.))*uEr.w;}`, domeUniforms: { uMW: { value: dir(-.5, .6, .62) }, uEr: erU } });
  W.stars(6500, 21, { size: 1.35, bright: .45 });
  W.skyVec(W.domeU.uMW.value);
  // ice giant, seen almost in its ring plane
  const axis = dir(-.45, .85, .28).addScaledVector(PDIR, .06).normalize(); erU.value.set(axis.x, axis.y, axis.z, 0); const planet = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), null); planet.quaternion.setFromUnitVectors(UP, axis); planet.updateMatrixWorld();
  const sunObj = SUN.clone().applyQuaternion(planet.quaternion.clone().invert());
  const qInv = planet.quaternion.clone().invert(); W.onLight(() => sunObj.copy(SUN).applyQuaternion(qInv));
  planet.material = giantMaterial(W, { sun: sunObj, c1: rgb(.50, .74, .82), c2: rgb(.36, .62, .76), c3: rgb(.68, .86, .9), pole: rgb(.42, .66, .78), bands: 5, turb: .55, ring: [1.55, 2.0], ringOp: .5, gain: 1.35, haze: rgb(.55, .8, 1), storm: .25, spin: .0015 });
  planet.add(new THREE.Mesh(new THREE.RingGeometry(1.55, 2.0, 256, 1).rotateX(-Math.PI / 2), ringMaterial(W, { sun: sunObj, ring: [1.55, 2.0], c1: rgb(.6, .64, .7), c2: rgb(.45, .5, .58), gain: 1.1, opacity: .7 })));
  W.body(planet, PDIR, .21);
  W.body(new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), moonMaterial(W, { sun: SUN, color: rgb(.7, .68, .64), gain: 3 })), dir(-.75, .33, .1), .006);

  const lit = V3(10, 10, 10);
  W.terrain({
    hf, detail, Rmax: 5800, s0: .55, NR: 420, NS: 512, shadow, ao, mask, nearBlend: 1100, key: 'rime', uniforms: { uRm: rmU }, altHF: hfQ,
    surf: /* glsl */`uniform vec3 uRm;
      void surface(vec3 P,vec3 N){
        float r=length(P.xz),cd=length(P-cameraPosition);vec4 bk=hfBake(P.xz);vec3 nf=hfNormal(P.xz);float wf=smoothstep(uHF.w*.4,uHF.w,r);vec3 Nb=normalize(mix(N,nf,wf));
        float nearF=smoothstep(70.,4.,cd),midF=smoothstep(900.,50.,cd);
        vec4 a2=texture2D(tDetA,P.xz/290.),a3=texture2D(tDetA,P.xz/31.),a4=texture2D(tDetA,P.xz/3.9),g0=gnd2(P.xz,1.8,0.,a2.r,cd);
        float slope=1.-Nb.y;
        vec3 snow=vec3(.87,.90,.93)*(.93+.1*a3.r),ice=vec3(.36,.58,.76)*(.8+.4*a3.g);
        float bare=clamp(smoothstep(.16,.42,slope+(a3.r-.5)*.14)+smoothstep(.75,.9,a2.g)*.25,0.,1.);
        vec3 alb=mix(snow,ice,bare);alb=mix(alb,alb*vec3(.86,.9,.95),smoothstep(.4,.8,a2.r)*.5);alb*=.95+.1*a4.a;alb*=mix(vec3(.62,.76,.9),vec3(1.),smoothstep(.2,.9,g0.w))*(.8+.4*g0.z);
        // life: freeze-dried cells in the fallout tint the snow near the vents, in fans drawn out downwind
        float fan=texture2D(tDetA,vec2(P.x/900.,P.z/170.)+a2.rg*.03).r;float org=clamp(clamp(bk.a*1.2+smoothstep(.4,.62,fan)*.75-.15,0.,1.)*smoothstep(.3,.55,fan+bk.a*.45)*uLife*uRm.x,0.,1.);
        alb=mix(alb,alb*vec3(.97,.66,.5),org*(1.-bare*.6));alb=mix(alb,alb*vec3(.78,.74,.64)*(.85+.3*a2.r),uRm.y*.85);   // old ice yellowed by radiation
        vec2 s=g0.xy*.8+detS(P.xz/2.7)*.16*midF+detS2(P.xz/1.6)*.2*midF*bare+detS(P.xz/23.)*.22;
        vec3 Nn=slopeN(Nb,s);
        // frost glints: crystal facets that happen to mirror the sun toward the eye
        vec3 V=normalize(cameraPosition-P);vec4 g=texture2D(tDetA,P.xz/.045+V.xz*3.);vec3 nf2=normalize(Nn+(vec3(g.r,g.a,g.g)-.5)*1.5);
        float gl=pow(clamp(dot(reflect(-V,nf2),uSunDir),0.,1.),90.)*step(.62,g.b)*nearF;
        sNrm=Nn;sAlb=alb;sRgh=mix(.62,.22,bare);sSha=terrShadow(P,Nb,bk.r)*micro(sNrm,mix(g0.w,1.,.35));sEmi=vec3(9.,9.5,10.)*gl*sSha*.6*(1.-uRm.y*.8);sAO=mix(1.,bk.g,.85)*g0.w;}`   // light goes some way into snow, so its hollows stay brighter,
  });
  const y0 = W.ground(0, 0);
  const ru = k => ({ uRockA: { value: rgb(.42, .6, .74) }, uRockB: { value: rgb(.74, .82, .88) }, uDust: { value: rgb(.87, .9, .93) }, uRk: { value: new THREE.Vector4(k, .35, .8, .35) } });
  let lamK = 1; const lamU = [], setLam = () => lamU.forEach(u => { u.uLam.value.x = LIFE.value > .5 ? .55 * lamK : 0; }); W.lifeFns.push(setLam);
  const banded = (k, f) => { const u = { ...ru(k), uLam: { value: new THREE.Vector4(.55, f, .22, 0) }, uLamCol: { value: rgb(.72, .46, .33) } }; lamU.push(u); return u; };
  const { small, big } = ctx.art.ice;
  W.rocks({ geos: small, count: 2600, smin: .06, smax: .8, power: 2.3, radius: 150, surf: SURF_ROCK, uniforms: banded(1.2, 5), key: 'rk', seed: 3, sink: .35 });
  const bigR = W.rocks({ geos: big, count: 320, smin: .8, smax: 7, power: 1.9, radius: 900, inner: 6, surf: SURF_ROCK, uniforms: banded(.3, 1.5), key: 'rk', seed: 4, fall: 1.4, place: (x, z) => fd(x, z) > 30 });
  W.sunLight(0xffffff, 10, { R: 150, hRange: 60, size: 4096, radius: 1.2, dist: 12000, normalBias: .1 }); W.midShadow({ R: 1500, hRange: 260 });
  const shine = new THREE.DirectionalLight(rgb(.5, .78, 1), .55); shine.position.copy(PDIR).multiplyScalar(100); W.scene.add(shine);
  W.scene.add(new THREE.AmbientLight(0xcfe2ff, .42));

  // Jets: without air every ice grain keeps its speed and its direction, so what is at height h left the vent h / v seconds ago. art/jet.webp records what a vent throws out,
  // counted grain by grain, for four speeds side by side; each jet looks its own past up in it. They scatter sunlight forward, so they blaze when backlit
  const NJ = 40, src = []; for (let i = 0; i < NJ; i++) { const x = -1150 + 2300 * (i + R()) / NJ, z = fz(x, 0), big = Math.pow(R(), 3.2); src.push([x, W.ground(x, z) + 2, z, .26 * N.fbm(x / 520 + 9, 1.7, 2) + (R() - .5) * .2, (R() - .5) * .16, .1 + big * 1.7, .5 + big * .5, R() < .5 ? -1 : 1]); }
  const jetT = ctx.art.pic.jet; jetT.wrapT = THREE.RepeatWrapping; jetT.needsUpdate = true;
  { const SEG = 24, HT = 5200, n = NJ * (SEG + 1) * 2, base = new Float32Array(n * 3), jd = new Float32Array(n * 3), hw = new Float32Array(n * 4), idx = []; let k = 0;
    src.forEach((s, j) => {
      for (let q = 0; q <= SEG; q++) for (const sd of [-1, 1]) { base.set([s[0], s[1], s[2]], k * 3); jd.set([s[3], 1, s[4]], k * 3); hw.set([Math.pow(q / SEG, 1.9) * HT * s[6], sd * s[7], j * .137 + .05, s[5]], k * 4); k++; }
      for (let q = 0; q < SEG; q++) { const o = j * (SEG + 1) * 2 + q * 2; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(base, 3)); g.setAttribute('aDir', new THREE.BufferAttribute(jd, 3)); g.setAttribute('aHW', new THREE.BufferAttribute(hw, 4)); g.setIndex(idx);
    const jets = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: { uTime: W.T, tJ: { value: jetT }, uSunDir: { value: SUN }, uJt: jtU }, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
      vertexShader: `attribute vec3 aDir;attribute vec4 aHW;uniform vec3 uSunDir;uniform vec2 uJt;varying vec3 vUV;varying float vPh,vLit,vW,vK;
        void main(){vec3 ax=normalize(aDir);float h=aHW.x*uJt.y;vec3 c=position+ax*h;vec3 vd=normalize(c-cameraPosition);vec3 rt=normalize(cross(ax,vd));float w=6.+h*(.105+.05*aHW.w);
          vec3 p=c+rt*aHW.y*w;vUV=vec3(aHW.y*w,h,aHW.z);vW=w;vK=aHW.w*smoothstep(1.,.45,aHW.x/(5200.*(.5+.5*clamp((aHW.w-.3)/1.5,0.,1.))));float mu=dot(vd,uSunDir);vPh=(1.-.5625)/pow(1.5625-1.5*mu,1.5)*.3+.05;vLit=smoothstep(-40.,110.,h-60.);
          gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform sampler2D tJ;uniform float uTime;uniform vec2 uJt;varying vec3 vUV;varying float vPh,vLit,vW,vK;
        const float LOOP=110.;float U;
        float past(float k,float v,float r){float ago=r/(v*sqrt(uJt.y)),y=(uTime-ago)/LOOP+vUV.z*7.3;float s=textureLod(tJ,vec2((k+clamp(U*.5+.5,.02,.98))*.25,y),clamp(log2(ago*.35+.7),0.,4.)).r;return s*s;}   // no class has quite one speed: the older the grains, the more their bursts have run into each other
        void main(){U=vUV.x/vW;float r=vUV.y*(1.+.007*U*U);float d=past(0.,310.,r)*.62+past(1.,195.,r)*.8+past(2.,118.,r)*.8+past(3.,64.,r)*.55;
          d*=26./(vW+14.)*smoothstep(0.,25.,vUV.y);   // the same grains spread over an ever wider cone
          gl_FragColor=vec4(vec3(.9,.95,1.)*d*vK*vPh*vLit*uJt.x*.95,1.);}`,
    }));
    jets.frustumCulled = false; jets.renderOrder = 3; W.scene.add(jets); }
  // The heavy grains: too slow to get away, they rise a few hundred metres along the whole fissure and fall back. The shader adds up the grains on their way up and those on their way down
  const veilU = { value: 1 };
  { const NX = 110, NY = 7, NS = 3, HV = 560, pos = [], uv = [], idx = [];
    for (let l = 0; l < NS; l++) for (let i = 0; i <= NX; i++) { const x = -1500 + 3000 * i / NX, z = fz(x, 0) + (l - 1) * 17, y = W.ground(x, fz(x, 0)) - 2; for (let j = 0; j <= NY; j++) { const h = Math.pow(j / NY, 1.4) * HV, o = l * (NX + 1) * (NY + 1) + i * (NY + 1) + j; pos.push(x, y + h, z); uv.push(h, l); if (i < NX && j < NY) idx.push(o, o + NY + 1, o + 1, o + 1, o + NY + 1, o + NY + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aH', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const veil = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: { uTime: W.T, tDetA: DET.A, uSunDir: { value: SUN }, uK: veilU }, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
      vertexShader: `attribute vec2 aH;uniform vec3 uSunDir;varying vec3 vP;varying float vPh;void main(){vP=vec3(position.x,aH);float mu=dot(normalize(position-cameraPosition),uSunDir);vPh=(1.-.5625)/pow(1.5625-1.5*mu,1.5)*.3+.05;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform sampler2D tDetA;uniform float uTime,uK;varying vec3 vP;varying float vPh;const float G=.115;
        float up(float x,float t,float s){vec4 e=texture2D(tDetA,vec2(x/700.+s,t/260.));return e.r*e.r*(.35+1.3*e.a);}
        float throwOf(float v0,float s){float x=vP.x,h=vP.y;float v=v0*(.62+.64*texture2D(tDetA,vec2(x/4600.+s,uTime/900.+s*3.)).r);float q=1.-2.*G*h/(v*v);if(q<=0.)return 0.;float r=sqrt(q),a=v/G;
          return (up(x,uTime-a*(1.-r),s)+up(x+h*.12,uTime-a*(1.+r),s)*.8)*smoothstep(0.,.5,q)/(.45+r);}
        void main(){float d=throwOf(7.6,vP.z*.31)+throwOf(5.2,vP.z*.31+.17)*1.3;gl_FragColor=vec4(vec3(.88,.94,1.)*d*vPh*smoothstep(8.,120.,vP.y)*uK*.06,1.);}`,
    }));
    veil.frustumCulled = false; veil.renderOrder = 3; W.scene.add(veil); }
  W.nightL = 1.1;
  // deep time: an unbroken shell before the tides grew; later, a resonance that drives the jets far harder
  const AG = [{ jet: 0, jh: 1, fill: 1, fall: 0, old: 1, er: 0 }, { jet: 1, jh: 1, fill: 0, fall: 1, old: 0, er: .012 }, { jet: 2.4, jh: 1.45, fill: 0, fall: 1.9, old: 0, er: .06 }];
  W.onAge(a => { const p = ageMix(AG, a); jtU.value.set(p.jet, p.jh); W.U.uAlt.value = p.fill; rmU.value.set(p.fall, p.old, 0); erU.value.w = p.er; veilU.value = Math.min(p.jet, 1.8); lamK = Math.min(p.fall, 1.4); setLam(); });
  const blk = nearInst(bigR, 0, -14, 5), f0 = fz(0, 0);
  const pois = [
    { k: 'fissure', p: [0, f0, 105], dist: 190, el: .42, ta: 1 },
    { k: 'jets', p: [-250, fz(-250, 0), 700], look: true, fov: 44, ta: 1 },
    blk && { k: 'iceBlock', p: blk, dist: 12, el: .22, ta: 1 },
    { k: 'iceGiant', d: PDIR, fov: 36 },
    { k: 'theSun', d: SUN, fov: 30 },
  ];
  return W.finish({ pois, day: { noon: 50, min: -12, flip: true, maxExpo: 2.2 }, cam: [7, y0 + 1.9, 25], target: [0, y0 + 6, 0], fov: 54, orbit: { minDistance: 5, maxDistance: 220, maxPolarAngle: 1.64, autoRotateSpeed: .14 } });
}
WORLDS.push({ id: 'rimefall', art: { kits: ['ice'], ground: ['frost'], pics: { jet: ['jet.webp', false] } }, accent: '#9fe3ff', bloom: [.3, .7, 2.4], exposure: .62, build: buildRimefall,
  ages: { now: 1, stops: [
    { k: 'quietShell', x: 1 },
    { k: 'today' },
    { k: 'tidalPeak' }] } });

/* ═════════════ 08 · AEOLUS — inside the atmosphere of a ringed gas giant ═════════════ */
function buildAeolus(ctx) {
  const R = rng(81), SUN = dir(-.55, .27, -.79), W = new World(ctx, { planetR: 5.8e7, sunDir: SUN });
  const LAT = .42, NH = dir(-.9, 0, .43), AXIS = NH.clone().multiplyScalar(Math.cos(LAT)).addScaledVector(UP, Math.sin(LAT)).normalize();
  const fl = Array.from({ length: 10 }, () => new THREE.Vector4(0, 1e7, 0, 1)), fw = [];
  const M1 = dir(.62, .42, -.66), M2 = dir(-.2, .55, -.81), M10 = M1.clone(), M20 = M2.clone(), msU = { value: new THREE.Vector2(.011, .0045) };
  const flash = new THREE.Vector4(0, -1000, 0, 0), aeU = { value: new THREE.Vector4(0, 0, 1, 1) }, asU = { value: 0 }, AE = { tw: 0, amp: 1, ring: 1, life: 1, bolt: 1 };
  W.sky({
    sunE: rgb(10, 10, 9.8), sunAng: .0036, sunDisc: 260, glare: .03, ground: rgb(.3, .24, .16), camH: 6000,
    atmo: { top: 300000, bR: [2.6e-6, 6.1e-6, 1.5e-5], hR: 27000, bM: [1.2e-6, 1.2e-6, 1.2e-6], bMa: [1e-7, 1e-7, 1e-7], hM: 25000, g: [.72, .72, .72], ms: .4 },
    domeUniforms: { tC3: { value: cloudNoise3() }, uSunLit: { value: V3(1, 1, 1) }, uAxis: { value: AXIS }, uRp: { value: W.R }, uRingLit: { value: 1 }, uAe: aeU, uAs: asU, uFlash: { value: flash }, uFl: { value: fl }, uM1: { value: M1 }, uM2: { value: M2 }, uMs: msU },
    domeGLSL: /* glsl */`precision highp sampler3D;
      uniform sampler3D tC3;uniform vec3 uSunLit,uAxis,uM1,uM2;uniform float uRp,uRingLit,uAs;uniform vec2 uMs;uniform vec4 uFlash,uAe;uniform vec4 uFl[10];
      ${G_RING}${G_STARFIELD}
      const float UD=.0034,CV=${(1 / (2 * 5.8e7)).toExponential(4)};
      float hg(float mu,float g){float g2=g*g;return (1.-g2)/(12.566371*pow(1.+g2-2.*g*mu,1.5));}
      float hash12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      float wth(vec2 p){vec2 q=p*vec2(.4,1.);return texture2D(tDetA,q/310000.).r*.6+texture2D(tDetA,q/83000.+.4).r*.4;}
      float tower(vec2 p){return smoothstep(.7-uAe.y,.95-uAe.y,texture2D(tDetA,p/150000.+.21).r*.75+texture2D(tDetA,p/470000.).g*.4);}
      float htop(vec2 p){float w=wth(p);return -2600.+(5600.*pow(w,1.6)+7500.*tower(p))*uAe.z;}
      float dens(vec3 p,float ht,bool fine){float g=ht-p.y;if(g<-3400.)return 0.;float d=g+(texture(tC3,p/15000.).r-.5)*3600.;if(fine)d+=(texture(tC3,p/3700.+.3).g-.5)*1000.;return clamp(d/1100.,0.,1.);}
      float cirrus(vec2 p){vec2 q=p*vec2(.2,1.);float c=texture2D(tDetA,q/120000.+uTime*.0002).r*texture2D(tDetA,q/410000.).g;return smoothstep(.16,.48,c);}
      vec3 moon(vec3 d,vec3 m,float ang,vec3 alb,float tr){float ma=length(cross(d,m));if(ang<=0.||dot(d,m)<0.||ma>ang)return vec3(0.);vec3 mx=normalize(cross(m,vec3(0.,1.,0.))),my=cross(mx,m);vec2 q=vec2(dot(d,mx),dot(d,my))/ang;
        float z=sqrt(max(1.-dot(q,q),0.));vec3 n=mx*q.x+my*q.y-m*z;return alb*(.5+.6*texture2D(tDetA,q*.3+.2).r)*max(dot(n,uSunDir),0.)*1.4*tr*smoothstep(1.,.92,length(q));}
      vec3 skyExtra(vec3 d,vec3 col,float tr){
        float da=dot(d,uAxis);
        if(da<-1e-3&&d.y>-.01){float t=-uRp*uAxis.y/da;vec3 X=vec3(0.,uRp,0.)+d*t;float x=(length(X)/uRp-1.24)/1.06;
          if(x>0.&&x<1.){float b=dot(X,uSunDir);vec3 q=X-uSunDir*b;float sh=b<0.?smoothstep(.985,1.03,length(q)/uRp):1.;
            col+=mix(vec3(1.,.93,.82),vec3(.82,.86,.95),texture2D(tDetA,vec2(x*2.3,.13)).g)*ringD(x)*sh*uRingLit*tr;}}
        col+=moon(d,uM1,uMs.x,vec3(.9,.86,.8),tr)+moon(d,uM2,uMs.y,vec3(.8,.85,.95),tr);
        if(uAs>0.&&d.y>0.)col+=starfield(uStarRot*d,.0012)*uAs*tr*smoothstep(0.,.12,d.y);
        vec3 ro=cameraPosition;float mu=dot(d,uSunDir);
        // thin ice-crystal sheet far above the deck
        if(d.y>.004&&ro.y<17000.){float tc=(17000.-ro.y)/(d.y+.012);vec2 pc=ro.xz+d.xz*tc;float c=cirrus(pc)*smoothstep(.004,.05,d.y);
          col=mix(col,col*.6+uSunLit*(.012+.05*hg(mu,.75)+.02),c*.7);}
        // floaters: gas-bag organisms, traced as flattened spheres
        float tF=1e9,fr0=1.;vec3 fc0=vec3(0.);
        for(int i=0;i<10;i++){vec3 oc=ro-uFl[i].xyz;oc.y*=1.7;vec3 r2=vec3(d.x,d.y*1.7,d.z);float qa=dot(r2,r2),qb=dot(oc,r2),qc=dot(oc,oc)-uFl[i].w*uFl[i].w,qh=qb*qb-qa*qc;
          if(qh>0.){float tt=(-qb-sqrt(qh))/qa;if(tt>0.&&tt<tF){tF=tt;fc0=uFl[i].xyz;fr0=uFl[i].w;}}}
        float Tr=1.,tm=0.,ws=0.,t=hash12(gl_FragCoord.xy)*260.;vec3 L=vec3(0.);
        float tmax=d.y>0.?min(6.5e5,(20000.-ro.y)/max(d.y,1e-4)):6.5e5;tmax=min(tmax,tF);
        float p1=mix(hg(mu,.8),hg(mu,-.2),.25),p2=hg(mu,.4);
        vec3 ambT=skyTexA(vec3(0.,1.,0.)).rgb*1.2+skyTexA(normalize(vec3(-uSunDir.x,.3,-uSunDir.z))).rgb*.5,ambB=uSunLit*vec3(.05,.036,.022);
        for(int i=0;i<96;i++){if(Tr<.02||t>tmax)break;vec3 p=ro+d*t;vec2 hx=p.xz-ro.xz;p.y+=dot(hx,hx)*CV;
          float ht=htop(p.xz),gap=p.y-ht-2900.;
          if(gap>0.){t+=max(gap*.42,160.)+t*.012;continue;}
          float dn=dens(p,ht,true),ds=max(110.,t*.02);
          if(dn>0.){float tau=0.,ls=380.;vec3 q=p;for(int j=0;j<5;j++){q+=uSunDir*ls;tau+=dens(q,htop(q.xz),false)*ls;ls*=2.;}
            tau*=UD;float csh=1.-.5*cirrus(p.xz+uSunDir.xz*((17000.-p.y)/max(uSunDir.y,.07)));
            vec3 sun=uSunLit*csh*(exp(-tau)*p1+.5*exp(-tau*.3)*p2+.3*exp(-tau*.08)*.0796);
            float hn=clamp((p.y+2600.)/9000.,0.,1.);vec3 tint=mix(vec3(.94,.72,.47),vec3(1.,.95,.88),smoothstep(0.,.55,hn));
            float blm=smoothstep(.5,.7,texture2D(tDetA,p.xz*vec2(.4,1.)/210000.+.63).g*.62+texture2D(tDetA,p.xz/52000.+.1).r*.5)*smoothstep(.15,.7,hn);tint=mix(tint,vec3(.92,.4,.27),blm*.72*uLife*uAe.w);tint=mix(tint,vec3(.8,.88,1.),clamp(uAge-1.,0.,1.)*.5);
            vec3 amb=mix(ambB,ambT,smoothstep(-.3,.7,(p.y-ht+2900.)/4200.))*(.5+.5*exp(-dn*3.));
            vec3 pf=p-uFlash.xyz;vec3 fl=vec3(.75,.85,1.)*uFlash.w*exp(-dot(pf,pf)/4.0e7);
            vec3 glow=vec3(1.,.26,.05)*uAe.x*exp(-max(p.y+2600.,0.)/1500.)*.9;   // heat left over from the planet's formation, seen in the troughs
            float a=1.-exp(-dn*UD*ds);L+=Tr*a*((sun*3.14159+amb)*tint+fl+glow);tm+=t*Tr*a;ws+=Tr*a;Tr*=1.-a;}
          t+=ds;}
        float hz=ws>0.?1.-exp(-tm/ws*5.5e-6):0.;
        vec3 bg=col;
        if(tF<6.4e5){vec3 pf=ro+d*tF;vec3 n=normalize((pf-fc0)*vec3(1.,2.89,1.));float nl=dot(n,uSunDir),back=pow(clamp(dot(d,uSunDir),0.,1.),2.),fr=pow(1.-clamp(dot(n,-d),0.,1.),2.5);
          float rib=.5+.5*sin(atan(n.z,n.x)*16.),low=smoothstep(.15,-.7,n.y);vec3 skin=mix(vec3(.84,.68,.58),vec3(.52,.28,.25),low)*(.86+.14*rib);
          vec3 fcol=skin*(uSunLit*(clamp(nl*.6+.4,0.,1.)*.3+back*(1.-fr)*.3)+ambT*(.55+.45*n.y)*.9)+uSunLit*fr*.1;
          bg=mix(fcol,col,1.-exp(-tF*5.5e-6));}
        return bg*Tr+mix(L,col*(1.-Tr),hz);}`,
  });
  W.onLight(() => { W.domeU.uSunLit.value.copy(W.sunC); const decl = SUN.dot(AXIS); W.domeU.uRingLit.value = lum3(W.sunC) / Math.PI * .6 * (decl > 0 ? Math.max(decl, .12) : .1) * AE.ring; });
  // the same weather map on the CPU, so the camera can climb over storm towers before it reaches them
  const img = DET.A.value.image.data, tx = (u, v, ch) => { u = (u - Math.floor(u)) * 512; v = (v - Math.floor(v)) * 512; const i = u | 0, j = v | 0, fx = u - i, fy = v - j, i1 = (i + 1) & 511, j1 = (j + 1) & 511; return ((img[(j * 512 + i) * 4 + ch] * (1 - fx) + img[(j * 512 + i1) * 4 + ch] * fx) * (1 - fy) + (img[(j1 * 512 + i) * 4 + ch] * (1 - fx) + img[(j1 * 512 + i1) * 4 + ch] * fx) * fy) / 255; };
  const htop = (x, z) => { const w = tx(x * .4 / 310000, z / 310000, 0) * .6 + tx(x * .4 / 83000 + .4, z / 83000 + .4, 0) * .4, tw = smooth(.7 - AE.tw, .95 - AE.tw, tx(x / 150000 + .21, z / 150000 + .21, 0) * .75 + tx(x / 470000, z / 470000, 1) * .4); return -2600 + (5600 * Math.pow(w, 1.6) + 7500 * tw) * AE.amp; };
  const cam = ctx.camera, F = dir(.3, 0, -.954), pos = V3(0, Math.max(5200, htop(0, 0) + 3200), 0), F0 = dir(F.x * 1000, -95, F.z * 1000); let yaw = 0, pitch = 0, next = 3, ft = -9, lookQ = null;
  const spawn = (i, dist) => { const a = (R() - .5) * .9, x = pos.x + (F.x * Math.cos(a) - F.z * Math.sin(a)) * dist, z = pos.z + (F.z * Math.cos(a) + F.x * Math.sin(a)) * dist; fw[i] = { x, z, y: Math.max(htop(x, z) + 1500 + R() * 3200, 2800), r: 260 + R() * R() * 540, ph: R() * 9 }; };
  for (let i = 0; i < 10; i++) spawn(i, 4500 + i * 7000 + R() * 4000);
  W.update((t, dt) => {
    const inp = ctx.input; if (inp.dx || inp.dy) lookQ = null; yaw -= inp.dx * .0035; pitch = clamp(pitch - inp.dy * .0035, -1.2, 1.2); inp.dx = inp.dy = 0;
    // a chosen point of interest: turn toward it, and keep following if it moves
    if (lookQ) { const d = lookQ.d ? _p.copy(lookQ.d) : _p.copy(lookQ.pos()).sub(pos); d.normalize(); let dy = Math.atan2(d.x, d.z) - Math.atan2(F0.x, F0.z) - yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const k = Math.min(1, dt * 2.2); yaw += dy * k; pitch += (clamp(Math.asin(clamp(d.y, -1, 1)) - Math.asin(F0.y), -1.2, 1.2) - pitch) * k; }
    pos.addScaledVector(F, 95 * dt); let need = 5200; for (const a of [0, 2500, 6000, 11000]) need = Math.max(need, htop(pos.x + F.x * a, pos.z + F.z * a) + 3000 - a * .12);
    pos.y += (need - pos.y) * Math.min(1, dt * (need > pos.y + 1200 ? 2.5 : .25));
    cam.position.copy(pos); cam.lookAt(pos.x + F.x * 1000, pos.y - 95, pos.z + F.z * 1000); cam.rotateY(yaw + .12 * Math.sin(t * .05)); cam.rotateX(pitch); cam.rotateZ(.03 * Math.sin(t * .07));
    // lightning inside the deck
    if (t > next && AE.bolt > .05) { ft = t; next = t + (2.5 + R() * 7) / AE.bolt; const a = (R() - .5) * 1.4, dd = 15000 + R() * 90000; flash.set(pos.x + (F.x * Math.cos(a) - F.z * Math.sin(a)) * dd, -1500 - R() * 2500, pos.z + (F.z * Math.cos(a) + F.x * Math.sin(a)) * dd, 0); }
    fw.forEach((f, i) => { f.x += 6 * dt; const dx = f.x - pos.x, dz = f.z - pos.z; if (dx * F.x + dz * F.z < -2500) spawn(i, 60000 + R() * 25000); fl[i].set(f.x, f.y + Math.sin(t * .1 + f.ph) * 60 - (dx * dx + dz * dz) / (2 * 5.8e7), f.z, LIFE.value > .5 && AE.life > .5 ? f.r : 0); });
    const e = t - ft; flash.w = e >= 0 && e < .5 ? 22 * Math.exp(-e * 7) * (.55 + .45 * Math.sin(e * 70)) : 0;
  });
  // deep time: a young planet still glowing from its formation; in the far future, the same deck under a burnt-out star
  const AG = [{ glow: 1, tw: .2, amp: 1.2, ring: 0, life: 0, bolt: 5, sE: [10, 10, 9.8], sa: .0036, st: 0, ex: 1, ms: [.017, .006] }, { glow: 0, tw: 0, amp: 1, ring: 1, life: 1, bolt: 1, sE: [10, 10, 9.8], sa: .0036, st: 0, ex: 1, ms: [.011, .0045] }, { glow: 0, tw: -.3, amp: .5, ring: .1, life: 0, bolt: 0, sE: [.5, .58, .8], sa: .0011, st: .5, ex: .55, ms: [.008, .0045] }];
  W.onAge(a => {
    const p = ageMix(AG, a); Object.assign(AE, { tw: p.tw, amp: p.amp, ring: p.ring, life: p.life, bolt: p.bolt }); aeU.value.set(p.glow, p.tw, p.amp, p.life); asU.value = p.st;
    W.sunE.setRGB(...p.sE); W.domeU.uSunAng.value = p.sa; W.expoAge = p.ex; msU.value.set(...p.ms);
    M1.copy(M10).applyAxisAngle(AXIS, (a - 1) * .5); M2.copy(M20).applyAxisAngle(AXIS, (a - 1) * -.8);   // the moons, further along their orbits
  });
  const fpos = V3(), nearFl = () => { let b = -1, bd = 1e12; fl.forEach((f, i) => { const dx = f.x - pos.x, dz = f.z - pos.z, d = dx * dx + dz * dz; if (f.w > 0 && dx * F.x + dz * F.z > 800 && d < bd) { bd = d; b = i; } }); return b < 0 ? fpos.copy(pos).addScaledVector(F, -1000) : fpos.set(fl[b].x, fl[b].y, fl[b].z); };
  const pois = [
    { k: 'ringArc', d: ringDir(AXIS, W.R, 1.24, 2.3, dir(.34, .3, -.95)), ta: 1 },
    { k: 'floater', f: nearFl },
    { k: 'moon', d: M1 },
    { k: 'theSun', d: SUN, ta: 1 },
  ];
  return W.finish({ pois, look: q => { lookQ = q; }, day: { noon: 60, min: 2 }, ground: null, free: true, quality: .8, cam: [0, 6500, 0], target: [0, 6400, -1000], fov: 58 });
}
WORLDS.push({ id: 'aeolus', accent: '#f1d6a8', bloom: [.2, .7, 5], exposure: .6, build: buildAeolus,
  ages: { now: 1, stops: [
    { k: 'hotYouth', x: 1 },
    { k: 'today' },
    { k: 'whiteDwarf', x: 1 }] } });

/* ═════════════ 09 · EREBUS — a salt flat lit by a black hole's accretion disc ═════════════ */
const G_STARFIELD = /* glsl */`
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
vec3 starfield(vec3 d,float px){vec3 col=vec3(0.);
  for(int k=0;k<3;k++){float S=mix(34.,150.,float(k)*.5);vec3 q=d*S,id=floor(q),f=fract(q)-.5,rn=h33(id+float(k)*17.);
    float dist=length(f-(rn-.5)*.6);float mag=pow(rn.x,mix(14.,7.,float(k)*.5));float sz=max(.022+.05*mag,px*S*.8);
    vec3 tint=mix(vec3(1.,.72,.5),vec3(.7,.82,1.),rn.y);col+=tint*smoothstep(sz,0.,dist)*(.25+5.*mag)*(.022*.022)/(sz*sz)*4.;}
  return col;}`;
function buildErebus(ctx) {
  const R = rng(90), N = new Noise2(90), BH = dir(-.36, .30, -.88), W = new World(ctx, { planetR: 1e12, sunDir: BH });
  const SIZE = 40000, h0 = new HF(512, SIZE).fill((x, z) => {
    const r = Math.hypot(x, z) + 2200 * N.fbm(x / 7000, z / 7000, 3), m = smooth(5200, 10500, r), rg = N.ridge(x / 7800 + 4, z / 7800, 6, .52);
    return -.03 + m * (40 + 1500 * Math.pow(rg, 1.5) + 220 * N.fbm(x / 2600, z / 2600, 4)) + smooth(2600, 6200, r) * (1 - m) * 22 + .5 * smooth(.25, .42, N.fbm(x / 800 + 7, z / 800, 3)) * smooth(7000, 3000, r);
  });
  erodeFluvial(h0, { iters: 16, k: .011, seaLevel: 1.5, deposit: .5, routeEvery: 4, diff: .012 });
  const hf = h0.upsample(1024), h2 = halfHF(hf), shadow = bakeShadow(h2, BH.x, BH.y, BH.z, 1e12, .28), ao = bakeAO(h2, 2500, 8);
  const detail = (x, z, r) => { const b = hf.at(x, z); return b < .08 ? 0 : (N.fbm(x / 40, z / 40, 4) * .5 + (r < 500 ? N.fbm(x / 5, z / 5, 3) * .08 : 0)) * smooth(.08, 2.5, b); };

  // the black hole is traced into its own texture each frame and shown as an impostor in the sky
  const HALF = .47, BX = V3().crossVectors(BH, UP).normalize(), BY = V3().crossVectors(BX, BH).normalize(), sz = Math.max(256, Math.round(896 * (window.__q || 1)));
  const bhRT = ctx.track(new THREE.WebGLRenderTarget(sz, sz, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }));
  const G_SF = `uniform vec3 uMW,uSk;${G_MILKY}${G_STARFIELD}\nvec3 space(vec3 d,float px){d=uStarRot*d;return (starfield(d,px)*.5*uSk.x+milky(d,uMW,.02)*uSk.y)*mix(vec3(1.),vec3(1.,.7,.48),uSk.z);}`;
  const dkU = { value: 1 }, srU = { value: new THREE.Matrix3() }, skU = { value: V3(1, 1, 0) }, tfU = { value: 1 }, bhU = { uDk: dkU, uStarRot: srU, uSk: skU, tDetA: DET.A, uTime: ctx.T, uBH: { value: BH }, uBX: { value: BX }, uBY: { value: BY }, uHalf: { value: Math.tan(HALF) }, uMW: { value: dir(.2, .55, -.8) }, uPxA: { value: 2 * HALF / sz } };
  const bhQuad = new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms: bhU, vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: /* glsl */`varying vec2 vUv;uniform sampler2D tDetA;uniform float uTime,uHalf,uPxA,uDk;uniform vec3 uBH,uBX,uBY;uniform mat3 uStarRot;\n${G_SF}
      vec3 bb(float T){float t=T/100.;vec3 c;c.r=t<=66.?1.:clamp(1.292936*pow(t-60.,-.1332047),0.,1.);
        c.g=t<=66.?clamp(.39008157*log(t)-.63184144,0.,1.):clamp(1.12989*pow(t-60.,-.0755148),0.,1.);
        c.b=t>=66.?1.:(t<=19.?0.:clamp(.54320678*log(t-10.)-1.19625408,0.,1.));return c*c;}
      void main(){vec2 q=(vUv*2.-1.)*uHalf;vec3 rd=normalize(uBH+uBX*q.x+uBY*q.y);
        const float D0=40.,RIN=3.,ROUT=13.5;vec3 nd=normalize(uBY*.985+uBH*.172);       // disc seen about 10° from edge-on
        vec3 p=-uBH*D0,v=rd;vec3 hv=cross(p,v);float h2=dot(hv,hv);vec3 col=vec3(0.);float al=0.;bool fell=false;
        for(int i=0;i<150;i++){float r2=dot(p,p),r=sqrt(r2);float dt=max(.04,.14*(r-.85));
          v+=-1.5*h2*p/(r2*r2*r)*dt;vec3 pn=p+v*dt;float s0=dot(p,nd),s1=dot(pn,nd);
          if(s0*s1<0.){vec3 x=mix(p,pn,s0/(s0-s1));float rr=length(x);
            if(rr>RIN&&rr<ROUT){vec3 e1=normalize(cross(nd,uBX)),e2=cross(nd,e1);float ph=atan(dot(x,e2),dot(x,e1));
              float om=pow(rr,-1.5)*5.;float a1=ph*.15915494+uTime*om*.012;
              float tx=textureLod(tDetA,vec2(a1*3.,rr*.11),0.).r*.6+textureLod(tDetA,vec2(a1*11.+.3,rr*.37),0.).g*.4;
              float dens=smoothstep(RIN,RIN+.5,rr)*smoothstep(ROUT,ROUT-4.5,rr)*(.35+.9*tx);
              float beta=sqrt(.5/rr);vec3 vd=normalize(cross(nd,x))*beta;float dop=sqrt(1.-beta*beta)/(1.-dot(vd,-normalize(v)));
              float T=7200.*pow(RIN/rr,.75)*pow(max(1.-sqrt(RIN/rr)*.82,.02),.25)*1.9*dop*sqrt(max(1.-1./rr,0.));
              vec3 c=bb(T*.82)*pow(T/5200.,2.3)*.55*uDk;float a=clamp(dens*1.5,0.,1.);col+=(1.-al)*c*a;al+=(1.-al)*a;}}
          p=pn;if(dot(p,p)<1.){fell=true;break;}if(r>D0*1.25&&dot(p,v)>0.)break;}
        if(!fell)col+=(1.-al)*space(normalize(v),uPxA);
        gl_FragColor=vec4(col,1.);}`,
  }));
  const domeU = { uStarRot: srU, uSk: skU, tBH: { value: bhRT.texture }, uBH: bhU.uBH, uBX: bhU.uBX, uBY: bhU.uBY, uHalf: bhU.uHalf, uMW: bhU.uMW, uPxA: { value: .0012 } };
  W.sky({
    sunDisc: 0, sunAng: .0048, size: 512, bakeUniforms: { uBH: bhU.uBH, uDk: dkU },
    bakeGLSL: `uniform vec3 uBH;uniform float uDk;vec4 skyCustom(vec3 d){float a=acos(clamp(dot(d,uBH),-1.,1.)),h=max(d.y,0.),aS=clamp(1.-uAge,0.,1.);vec3 c=vec3(.012,.013,.02)+vec3(1.,.62,.3)*(exp(-a*a*9.)*3.+exp(-a*2.)*.12)*uDk;
      vec3 blue=mix(vec3(.56,.7,.92),vec3(.1,.25,.62),pow(h,.45))*1.2+vec3(1.,.85,.62)*(exp(-a*a*60.)*2.5+exp(-a*2.5)*.25);c=mix(c,blue,aS);
      if(d.y<0.)c=mix(c,mix(vec3(.03,.025,.02),vec3(.07,.1,.1),aS),smoothstep(0.,-.3,d.y));return vec4(c,1.);}`,
    domeUniforms: domeU,
    domeGLSL: /* glsl */`uniform sampler2D tBH;uniform vec3 uBH,uBX,uBY;uniform float uHalf,uPxA;\n${G_SF}
      bool bad(vec3 c){return any(isnan(c))||any(isinf(c));}
      // a few traced rays come back undefined; patch those texels from their neighbours
      vec3 bhTex(vec2 uv){vec3 c=texture2D(tBH,uv).rgb;if(bad(c)){c=vec3(0.);float n=0.;for(int i=0;i<8;i++){float a=float(i)*.7853982;vec3 s=texture2D(tBH,uv+vec2(cos(a),sin(a))*${(3.5 / sz).toFixed(6)}).rgb;if(!bad(s)){c+=s;n+=1.;}}c/=max(n,1.);}return c;}
      vec3 skyExtra(vec3 d,vec3 col,float tr){float f=dot(d,uBH);if(uAge<=0.)return col;
        vec3 night=space(d,uPxA);if(f>0.){vec2 q=vec2(dot(d,uBX),dot(d,uBY))/(f*uHalf);if(abs(q.x)<.995&&abs(q.y)<.995)night=bhTex(q*.5+.5);}
        return mix(min(max(night,0.),vec3(200.)),col,clamp(1.-uAge,0.,1.));}`,   // before the capture there was a sun here and a daytime sky
  });
  W.update(() => { domeU.uPxA.value = 1 / (ctx.fovK.value * PX.value); });
  W.onLight(() => { BX.crossVectors(BH, UP).normalize(); BY.crossVectors(BX, BH).normalize(); });
  let frame = 0; const renderBH = () => { const r = ctx.renderer, prev = r.getRenderTarget(); r.setRenderTarget(bhRT); bhQuad.render(r); r.setRenderTarget(prev); };
  renderBH(); W.update(() => { if ((frame++ & 1) === 0) renderBH(); }); ctx.track({ dispose: () => { bhQuad.material.dispose(); bhQuad.dispose(); } });

  W.terrain({
    hf, detail, Rmax: 19500, s0: .55, NR: 440, NS: 512, shadow, ao, level: 0, nearBlend: 1500, key: 'ere',
    surf: /* glsl */`
      void surface(vec3 P,vec3 N){
        float r=length(P.xz),cd=length(P-cameraPosition);vec4 bk=hfBake(P.xz);vec3 nf=hfNormal(P.xz);float wf=smoothstep(uHF.w*.4,uHF.w,r);vec3 Nb=normalize(mix(N,nf,wf));
        float nearF=smoothstep(70.,4.,cd),midF=smoothstep(1000.,50.,cd);
        vec4 a2=texture2D(tDetA,P.xz/340.),a3=texture2D(tDetA,P.xz/36.),a4=texture2D(tDetA,P.xz/4.4),g=gnd2(P.xz,6.5,0.,a2.r,cd);
        float flat_=smoothstep(2.5,.15,P.y),slope=1.-Nb.y;
        // evaporite crust broken into polygons with raised rims
        float rim=smoothstep(.4,.8,g.z);
        vec3 salt=mix(vec3(.2,.19,.18),vec3(.52,.51,.49),rim)*(.85+.3*a4.a)*(.55+.45*g.w);salt*=.9+.2*a2.r;
        vec3 rock=mix(vec3(.05,.045,.04),vec3(.16,.13,.105),smoothstep(.3,.7,a2.r*.5+a3.r*.5))*(.8+.4*a4.a);rock=mix(rock,vec3(.2,.17,.14),smoothstep(.3,.08,slope)*.5);
        float aS=clamp(1.-uAge,0.,1.);vec3 alb=mix(rock,mix(salt,vec3(.2,.175,.14)*(.8+.4*a3.r),aS),flat_);   // lake-bed mud before the salt
        // life: salt-loving microbes tint the brine pink
        float pink=smoothstep(.4,.64,a2.g*.6+a3.r*.4)*flat_*(1.-rim*.8);alb=mix(alb,vec3(.38,.07,.11)*(.8+.4*a4.a),pink*.8*uLife*clamp(uAge,0.,1.)*clamp(2.-uAge,0.,1.));
        vec2 s=(detS(P.xz/3.3)*.45*midF+detS(P.xz/.46)*.4*nearF+detS2(P.xz/1.2)*.5*midF+detS(P.xz/29.)*.3)*(1.-flat_);
        s+=g.xy*flat_*(1.-.5*aS);float go=mix(1.,g.w,flat_);
        sNrm=slopeN(Nb,s);sAlb=alb;sRgh=mix(.95,.55,flat_);sSha=terrShadow(P,Nb,bk.r)*micro(sNrm,go);sAO=mix(1.,bk.g,.9)*go;}`,
  });
  W.mirror({ level: 0, radius: 21000, deep: rgb(.03, .034, .036), absorb: 9, ripple: .012, rippleScale: 1.2, speed: .35, F0: .035, res: Math.round(1536 * Math.max(window.__q || 1, .5)),
    extra: `void waterExtra(inout vec3 col,inout float alpha,vec3 P,vec3 Nn,float depth){vec4 g=gnd2(P.xz,6.5,0.,texture2D(tDetA,P.xz/340.).r,length(P-cameraPosition));float w=smoothstep(.62,.46,g.z+(texture2D(tDetA,P.xz/36.).r-.5)*.5);alpha=mix(alpha*mix(1.,.15+.85*w,uAge),min(alpha*1.6+.12,1.),w*uAge*.6);}` });
  const ru = k => ({ uRockA: { value: rgb(.05, .045, .04) }, uRockB: { value: rgb(.17, .14, .115) }, uDust: { value: rgb(.6, .58, .55) }, uRk: { value: new THREE.Vector4(k, .6, .5, .9) } });
  // tufa towers: carbonate built up by microbial mats around lake-bed springs, back when this planet had a sun
  const tufa = ctx.art.tufa.big; const tu = { uRockA: { value: rgb(.3, .275, .24) }, uRockB: { value: rgb(.58, .54, .48) }, uDust: { value: rgb(.5, .47, .42) }, uRk: { value: new THREE.Vector4(.55, 1.7, .25, .95) }, uLam: { value: new THREE.Vector4(.4, 1.3, .02, 0) }, uLamCol: { value: rgb(.22, .19, .16) }, uTf: tfU };
  [[-13, -30, 15, 26], [27, -64, 22, 32], [-62, -112, 32, 36], [74, -150, 40, 30], [-140, -62, 38, 28], [130, 40, 36, 22]].forEach((c, i) => W.rocks({ geos: tufa, count: c[3], smin: .7, smax: 3.1, power: 1.3, radius: c[2], center: [c[0], c[1]], fall: .8, tilt: .22, squash: [1.9, 4.3], sink: .05, lift: 0, surf: SURF_ROCK, uniforms: tu, key: 'tufa', vdecl: 'uniform float uTf;', vert: 'transformed*=uTf;', seed: 50 + i, tint: .08, life: true }));
  const { small, big } = ctx.art.block;
  W.rocks({ geos: small, count: 900, smin: .08, smax: .7, power: 2.2, radius: 140, surf: SURF_ROCK, uniforms: ru(1.4), key: 'rk', seed: 3, sink: .25, fall: 1.2 });
  W.rocks({ geos: big, count: 70, smin: .7, smax: 3.5, power: 2, radius: 700, inner: 12, surf: SURF_ROCK, uniforms: ru(.4), key: 'rk', seed: 4, fall: 1.3 });
  const SL = W.sunLight(rgb(1, .72, .46), 6.5, { R: 150, hRange: 40, size: 2048, radius: 5, dist: 20000, normalBias: .2 }); W.midShadow({ R: 1500, hRange: 200, size: 2048, bias: 2 });
  W.scene.add(new THREE.AmbientLight(0x8090b0, .05));
  // deep time: an ordinary sunlit lake before the planet was captured; in the far future, the disc has drained away and only starlight is left
  const AG = [{ tf: .38, sk: [1, 1, 0], dk: 1, lv: 2.1, sd: 150, li: 10, lc: [1, .95, .85], deep: [.02, .075, .07], ab: .7, rip: .22, ex: .55, fog: 1.4, rad: 2 }, { tf: 1, sk: [1, 1, 0], dk: 1, lv: 0, sd: 0, li: 6.5, lc: [1, .72, .46], deep: [.03, .034, .036], ab: 9, rip: .012, ex: 1, fog: 0, rad: 5 }, { tf: 1, sk: [.4, .15, 1], dk: .012, lv: 0, sd: 0, li: .1, lc: [1, .72, .46], deep: [.03, .034, .036], ab: 9, rip: .004, ex: 5.5, fog: 0, rad: 5 }];
  const wu = W.water.material.uniforms, tA = [tu.uRockA.value.clone(), tu.uRockB.value.clone(), tu.uDust.value.clone()], tL = [rgb(.13, .15, .08), rgb(.34, .34, .2), rgb(.2, .24, .1)];
  W.onAge(a => {
    const p = ageMix(AG, a), aS = clamp(1 - a, 0, 1); dkU.value = p.dk; tfU.value = p.tf; skU.value.set(...p.sk);   // towers still growing; a galaxy long past its last star formation
    W.setLevel(p.lv); W.sunDisc = p.sd; W.domeU.uSunAng.value = lerp(.0047, .0048, aS); SL.userData.L.base = p.li; SL.color.setRGB(...p.lc); SL.shadow.radius = p.rad;
    wu.uDeep.value.setRGB(...p.deep); wu.uWP.value.x = p.ab; wu.uWP.value.y = p.rip; W.expoAge = p.ex; W.U.uFogB.value.set(5.8e-6, 13.5e-6, 33.1e-6).multiplyScalar(p.fog);
    [tu.uRockA, tu.uRockB, tu.uDust].forEach((u, i) => u.value.copy(tA[i]).lerp(tL[i], aS * .7));
  });
  const pois = [
    { k: 'blackHole', d: BH, fov: 30, ta: 1 },
    { k: 'tufaTowers', p: [-13, -30, 3.2], dist: 24, el: .16, ta: 1 },
    { k: 'brineFilm', p: [5, 9, .15], dist: 6.5, el: .5, ta: 1 },
    { k: 'farRange', p: [-7500, -6800, 600], look: true, fov: 20 },
  ];
  return W.finish({ pois, day: { noon: 60, min: 3, comp: .3 }, cam: [8, 1.7, 21], target: [0, 3.8, 0], fov: 55, clearance: 1.1, ground: (x, z) => Math.max(W.ground(x, z), W.U.uLevel.value), orbit: { minDistance: 5, maxDistance: 200, maxPolarAngle: 1.64, autoRotateSpeed: .14 } });
}
WORLDS.push({ id: 'erebus', art: { kits: ['block', 'tufa'], ground: ['salt'] }, accent: '#ffb86b', bloom: [.2, .7, 3.2], exposure: 1.2, build: buildErebus,
  ages: { now: 1, stops: [
    { k: 'underASun' },
    { k: 'today' },
    { k: 'starved', x: 1 }] } });

/* ═════════════ 10 · GEMINA — mountain lake under two suns ═════════════ */
/* Tussock: a clump of tapering blades, dark at the base and wine-red at the tips. */
function buildGemina(ctx) {
  const R = rng(7), N = new Noise2(7), SIZE = 40000;
  const h0 = new HF(512, SIZE).fill((x, z) => {
    const u = x / SIZE, v = z / SIZE, wx = N.fbm(u * 2.2 + 5, v * 2.2, 3) * .12, wz = N.fbm(u * 2.2, v * 2.2 + 9, 3) * .12, r = N.ridge((u + wx) * 3.2, (v + wz) * 3.2, 6, .52), b = N.fbm(u * 1.6 + 3, v * 1.6, 4), rr = Math.hypot(x, z) / 20000;
    const basin = Math.exp(-(x * x + z * z) / (1900 * 1900));
    return 200 + 2300 * Math.pow(r, 1.25) * (.55 + .9 * (b * .5 + .5)) * (1 - .7 * basin) + 500 * b + 1300 * (1 - rr * rr) - 520 * basin;
  });
  const { area, filled } = erodeFluvial(h0, { iters: 44, k: .012, deposit: .25, routeEvery: 3, diff: .006 });
  // the lake fills the central basin to its spill level; flood-fill to find its extent
  const n0 = 512, c0 = 256 * n0 + 256, L = filled[c0] - .6, lake = new Uint8Array(n0 * n0), st = [c0]; lake[c0] = 1; let lx = 0, lz = 0, ln = 0;
  while (st.length) { const c = st.pop(), i = c % n0, j = (c / n0) | 0; lx += i; lz += j; ln++; for (let q = 0; q < 4; q++) { const a = i + NB[q * 2], b = j + NB[q * 2 + 1]; if (a < 1 || b < 1 || a >= n0 - 1 || b >= n0 - 1) continue; const k = b * n0 + a; if (!lake[k] && h0.d[k] < L) { lake[k] = 1; st.push(k); } } }
  const LCX = h0.wx(lx / ln), LCZ = h0.wz(lz / ln);
  // viewpoint: a gently sloping stretch of shore at the far end of the lake, so the view runs down its length
  let best = -1e9, vx = 0, vz = 0;
  for (let j = 4; j < n0 - 4; j++) for (let i = 4; i < n0 - 4; i++) {
    const k = j * n0 + i; if (lake[k] || !(lake[k - 1] || lake[k + 1] || lake[k - n0] || lake[k + n0])) continue;
    const x = h0.wx(i), z = h0.wz(j), d = Math.hypot(x - LCX, z - LCZ), sl = Math.hypot(h0.d[k + 2] - h0.d[k - 2], h0.d[k + 2 * n0] - h0.d[k - 2 * n0]) / (4 * h0.cell), sc = d - sl * 4000;
    if (sc > best) { best = sc; vx = x; vz = z; }
  }
  { const dx = vx - LCX, dz = vz - LCZ, dl = Math.hypot(dx, dz) || 1; vx += dx / dl * 14; vz += dz / dl * 14; }
  const hf = h0.upsample(1024); hf.ox = vx; hf.oz = vz;
  { const d = hf.d; let k = 0; for (let j = 0; j < 1024; j++) for (let i = 0; i < 1024; i++, k++) { const x = hf.wx(i), z = hf.wz(j), hh = d[k] - L; if (hh > 1) d[k] += (70 * N.ridge(x / 1100 + 1, z / 1100, 5, .55) - 30) * smooth(30, 500, hh) + (24 * N.ridge(x / 300 + 6, z / 300, 4) - 9) * smooth(1, 300, hh) + 4 * N.fbm(x / 150, z / 150, 3) * smooth(1, 40, hh); } }
  const toLake = Math.atan2(LCZ - vz, LCX - vx), az = toLake + .3, SUN = dir(Math.cos(az), .3, Math.sin(az)), SUN2 = dir(Math.cos(az - .15), .39, Math.sin(az - .15));
  const W = new World(ctx, { planetR: 1e12, sunDir: SUN, level: L });
  const h2 = halfHF(hf), shadow = bakeShadow(h2, SUN.x, SUN.y, SUN.z, 1e12, .02), ao = bakeAO(h2, 2500, 9), flow = new Float32Array(512 * 512); for (let k = 0; k < flow.length; k++) flow[k] = clamp(Math.log(area[k]) / 9, 0, 1);
  // where the water plane may be seen: today's lake and one cell of its shore; in the warm age (0.9 m higher) three cells, but not down the outlet, through which it would run off
  const lkB = new Uint8Array(512 * 512 * 4); { let cu = lake; for (let s = 0; s < 3; s++) { const nx = cu.slice(); for (let j = 1, k; j < 511; j++) for (let i = 1; i < 511; i++) { k = j * 512 + i; if (cu[k] || (s && h0.d[k] < L + .9)) continue; for (let b = -1; b <= 1 && !nx[k]; b++) for (let a = -1; a <= 1; a++) if (cu[k + b * 512 + a]) nx[k] = 1; } cu = nx; for (let k = 0; k < cu.length; k++) { if (!s) lkB[k * 4] = cu[k] * 255; lkB[k * 4 + 1] = cu[k] * 255; } } }
  const lkT = ctx.track(new THREE.DataTexture(lkB, 512, 512)); lkT.minFilter = lkT.magFilter = THREE.LinearFilter; lkT.needsUpdate = true;
  const detail = (x, z, r) => N.fbm(x / 42, z / 42, 4) * .9 + (r < 500 ? N.fbm(x / 5, z / 5, 3) * .1 : 0) + (r < 3000 ? 1.6 * Math.pow(N.ridge(x / 23 + 3, z / 23, 3), 2) : 0);

  const sunE = rgb(10, 9.3, 8.3), sun2E = rgb(4.4, 2.4, 1.3), clU = { value: 0 }, gmU = { value: V3(0, 1, 0) }, vgU = { value: 1 };
  const glac = (x, z) => { const g = L + 34 + 13 * N.fbm(x / 1100 + 4, z / 1100, 3) + .016 * Math.hypot(x - LCX + vx, z - LCZ + vz) - hf.cubic(x, z); return g > 0 ? g : 0; };   // ice-age glacier filling the valley floor
  W.sky({
    sunE, sunAng: .0056, sunDisc: 150, glare: .03, ground: rgb(.06, .06, .05), camH: 300,
    atmo: { Rp: 6.4e6, bM: [4.5e-6, 4.5e-6, 4.5e-6], bMa: [4e-7, 4e-7, 4e-7], hM: 1500, g: [.77, .77, .77], bO: [.65e-6, 1.88e-6, .085e-6], ms: .32 },
    domeUniforms: { uS2: { value: SUN2 }, uS2C: { value: V3(1, 1, 1) }, uLit: { value: V3(1, 1, 1) }, uCl: clU },
    domeGLSL: /* glsl */`uniform vec3 uS2,uS2C,uLit;uniform float uCl;${G_STARFIELD}
      float hgc(float mu,float g){float g2=g*g;return (1.-g2)/pow(1.+g2-2.*g*mu,1.5);}
      vec3 skyExtra(vec3 d,vec3 col,float tr){
        if(uNight>0.&&d.y>0.)col+=starfield(uStarRot*d,.0012)*.3*uNight*smoothstep(0.,.1,d.y);
        float sa=length(cross(d,uS2));if(dot(d,uS2)>0.){if(sa<.0036){float r=sa/.0035;col+=uS2C*(.4+.6*sqrt(max(1.-r*r,0.)));}float q=sa/.007;col+=uS2C*.03/(1.+q*q*q);}
        if(d.y>.01){float mu=dot(d,uSunDir);
          // high cirrus, then a deck of altocumulus cells, both lit by the low suns
          vec2 q=d.xz*(11000./(d.y+.03));float c=texture2D(tDetA,q*vec2(.22,1.)/41000.+uTime*.0005).r*texture2D(tDetA,q/170000.).g;c=smoothstep(.42,.78,c);
          col=mix(col,col*.8+uLit*(.03+.018*hgc(mu,.6)),c*.45*smoothstep(.01,.09,d.y));
          vec2 p=d.xz*(5200./(d.y+.05));vec4 w=texture2D(tDetA,p/23000.+uTime*.0006);float cov=smoothstep(.62-uCl,.86-uCl,texture2D(tDetA,p/140000.+.2).r);
          float ac=smoothstep(.45,.75,w.r)*cov;float sh=1.-smoothstep(.4,.75,texture2D(tDetA,(p+uSunDir.xz*900.)/23000.+uTime*.0006).r);
          vec3 cc=uLit*(.016+.07*sh+.01*hgc(mu,.7))+col*.4;col=mix(col,cc,clamp(ac,0.,.85)*smoothstep(.01,.12,d.y));}
        return col;}`,
  });
  // the companion keeps its place beside the primary as both cross the sky
  const S2_0 = SUN2.clone(), c2 = V3(); let l2 = null;
  W.onLight(() => {
    SUN2.copy(S2_0).applyQuaternion(W.sunRot); const s2T = W.sunTrans(SUN2, 400), v2 = smooth(-.01, .01, SUN2.y); c2.set(sun2E.r * s2T.x, sun2E.g * s2T.y, sun2E.b * s2T.z).multiplyScalar(v2);
    W.domeU.uLit.value.copy(W.sunC).add(c2).multiplyScalar(2.6); W.domeU.uS2C.value.copy(c2).multiplyScalar(28);
    if (l2) { const m2 = Math.max(c2.x, c2.y, c2.z, 1e-4); l2.color.setRGB(c2.x / m2, c2.y / m2, c2.z / m2); l2.intensity = m2; }
  });
  W.U.uFogB.value.set(5.8e-6, 13.5e-6, 33.1e-6); W.U.uFogH.value = 8000;

  W.terrain({
    hf, detail, Rmax: 20000 - Math.max(Math.abs(vx), Math.abs(vz)) - 300, s0: .55, NR: 450, NS: 512, shadow, ao, flow, level: L, nearBlend: 1600, key: 'gem', uniforms: { uGm: gmU }, alt: glac,
    surf: /* glsl */`uniform vec3 uGm;
      void surface(vec3 P,vec3 N){
        float r=length(P.xz),cd=length(P-cameraPosition);vec4 bk=hfBake(P.xz);vec3 nf=hfNormal(P.xz);float gl=smoothstep(.3,2.5,vAlt),wf=smoothstep(uHF.w*.4,uHF.w,r)*(1.-gl);vec3 Nb=normalize(mix(N,nf,wf));
        float nearF=smoothstep(80.,5.,cd),midF=smoothstep(1300.,60.,cd);
        vec4 a1=texture2D(tDetA,P.xz/3300.),a2=texture2D(tDetA,P.xz/390.),a3=texture2D(tDetA,P.xz/44.),a4=texture2D(tDetA,P.xz/5.),g=gnd2(P.xz,2.2,0.,a2.r,cd);
        float slope=1.-Nb.y,hgt=P.y-uLevel;
        // bedrock with tilted strata, scree, alpine turf, snow
        float strata=texture2D(tDetA,vec2(P.y*.011+dot(P.xz,vec2(.0016,.0009))+a2.r*.08,.37)).r;
        vec4 tr=tri(tDetA,P,Nb,.021);
        vec3 rock=mix(vec3(.11,.10,.095),vec3(.25,.22,.19),smoothstep(.3,.7,strata*.6+tr.r*.4))*(.75+.5*tr.g)*(.9+.2*a4.a);
        vec3 scree=vec3(.2,.185,.165)*(.3+1.4*g.z);
        vec3 turf=mix(vec3(.05,.022,.028),vec3(.13,.036,.045),smoothstep(.3,.7,a2.r*.6+a3.r*.4));turf=mix(turf,vec3(.07,.085,.03),smoothstep(.45,.75,a1.g*.5+a2.g*.5)*.7)*(.75+.5*a4.a)*(.4+1.2*g.z);
        float rk=smoothstep(.22,.42,slope+(a3.r-.5)*.1);
        float tf=smoothstep(.24,.1,slope+(a3.g-.5)*.08)*smoothstep(520.+uGm.z,260.+uGm.z,hgt+(a2.r-.5)*220.)*clamp(uGm.y,0.,1.);
        vec3 alb=mix(scree,rock,rk);alb=mix(alb,turf,tf*(1.-rk)*uLife*mix(1.,smoothstep(.95,.55,g.z),nearF));   // stones show through the turf
        float sn=smoothstep(380.+uGm.x,620.+uGm.x,hgt+(a2.r-.5)*300.+(a1.r-.5)*260.-slope*420.)*smoothstep(.62,.36,slope+(tr.r-.5)*.2);
        sn=max(sn,smoothstep(.55,.9,(1.-bk.r))*smoothstep(380.+uGm.x,620.+uGm.x,hgt)*smoothstep(.5,.3,slope)*.8);
        alb=mix(alb,vec3(.86,.88,.9),sn);float rgh=mix(.93,.6,sn);
        float wet=smoothstep(.7,.0,hgt+(a4.r-.5)*.5);alb=mix(alb,alb*.4,wet);rgh=mix(rgh,.3,wet*wet);
        alb=mix(alb,alb*.6,smoothstep(.62,.8,bk.b)*(1.-sn)*.5);
        // ice age: glacier surface with crevasse fields and dark moraine stripes drawn out along the flow
        if(gl>0.){float cv=smoothstep(.72,.88,texture2D(tDetA,P.xz/190.).g)*smoothstep(.3,.7,a1.r);vec3 gi=mix(vec3(.84,.87,.9),vec3(.32,.54,.7),cv*.85)*(.92+.16*a4.a);
          gi=mix(gi,vec3(.27,.26,.24),smoothstep(.6,.78,texture2D(tDetA,vec2(dot(P.xz,vec2(.6,.8))/75.,dot(P.xz,vec2(-.8,.6))/1100.)+a1.rg*.05).r)*.55);
          alb=mix(alb,gi,gl);rgh=mix(rgh,.5,gl);rk*=1.-gl;sn*=1.-gl;}
        float bh=tr.r*.7+tr.g*.4;vec3 Nn=mix(Nb,bumpN(Nb,P,bh,.9),rk*(1.-sn)*midF);
        vec2 s=(g.xy*.9*(1.-.6*max(gl,rk))+detS(P.xz/3.6)*.2*midF+detS(P.xz/31.)*.28)*(1.-sn*.6);
        float go=mix(g.w,1.,max(max(sn,rk),gl)*.6);sNrm=slopeN(Nn,s);sAlb=alb;sRgh=rgh;sSha=terrShadow(P,Nb,bk.r)*micro(sNrm,go);sAO=mix(1.,bk.g,.9)*go;}`,
  });
  const y0 = W.ground(0, 0);
  W.mirror({ level: L, radius: 9000, deep: rgb(.006, .02, .028), absorb: .5, ripple: .32, rippleScale: .8, speed: .8, F0: .02, res: Math.round(1280 * Math.max(window.__q || 1, .5)), uniforms: { tLk: { value: lkT } }, extra: `uniform sampler2D tLk;void waterExtra(inout vec3 col,inout float alpha,vec3 P,vec3 Nn,float depth){vec4 m=texture2D(tLk,hfG(P.xz)*uHB.x+uHB.y);if(mix(m.r,m.g,step(1.,uAge-1e-4))<.5)discard;}` });
  const ru = k => ({ uRockA: { value: rgb(.1, .095, .09) }, uRockB: { value: rgb(.27, .25, .22) }, uDust: { value: rgb(.12, .13, .06) }, uRk: { value: new THREE.Vector4(k, .6, .35, .9) } });
  const { small, big } = ctx.art.block;
  W.rocks({ geos: small, count: 3600, smin: .06, smax: .8, power: 2.3, radius: 150, surf: SURF_ROCK, uniforms: ru(1.4), key: 'rk', seed: 3, sink: .33 });
  W.rocks({ geos: big, count: 280, smin: .8, smax: 6, power: 2, radius: 1000, inner: 5, surf: SURF_ROCK, uniforms: ru(.36), key: 'rk', seed: 4, fall: 1.5, place: (x, z, y) => y > L + 1 });
  // life: tussocks and cushion plants with a wine-red pigment
  const veg = (x, z, y) => { if (y < L + .35 || y > L + 300) return false; const sl = Math.hypot(W.ground(x + 1.5, z) - W.ground(x - 1.5, z), W.ground(x, z + 1.5) - W.ground(x, z - 1.5)) / 3; return sl < .34 && N.fbm(x / 17 + 2, z / 17, 2) > -.22; };
  const veg1 = W.rocks({
    geos: ctx.art.tussock, count: 9000, smin: .22, smax: .7, power: 1.4, radius: 62, fall: 1.15, sink: .02, lift: 0, squash: [.85, 1.3], tilt: .25, tint: .2, seed: 41, key: 'tus', place: veg, life: true, opts: { side: THREE.DoubleSide }, uniforms: { uVg: vgU }, vdecl: 'uniform float uVg;attribute vec4 aC,aV;varying vec4 vC,vV;',
    vert: `vC=aC;vV=aV;transformed*=uVg;
      #ifdef USE_INSTANCING
        float sph=instanceMatrix[3].x*.7+instanceMatrix[3].z*.9;
      #else
        float sph=0.;
      #endif
      float bow=position.y*position.y;transformed.x+=(sin(uTime*1.6+sph)*.07+sin(uTime*4.7+sph*3.+aV.z*6.)*.012)*bow;transformed.z+=(cos(uTime*1.3+sph*1.3)*.05+cos(uTime*5.3+sph*2.+aV.z*9.)*.010)*bow;`,
    surf: `varying vec4 vC,vV;   // colour (as its root) and open sky; glow, thinness, one number per blade
      void surface(vec3 P,vec3 N){vec3 V=normalize(cameraPosition-P);float sl=dot(N,uSunDir)<0.?-1.:1.,back=step(sl*dot(N,V),0.)*vV.y,n=texture2D(tDetA,P.xz*.6).r;
      sAlb=vC.rgb*vC.rgb*(.6+.4*n);sAlb=mix(sAlb,sAlb*vec3(1.,.9,.7),back);sAlb=mix(sAlb,vec3(dot(sAlb,vec3(.3,.5,.2))),.14)*.82;   // light that comes through a blade is redder
      sRgh=.8;sSpc=.22*(1.-step(sl*dot(N,V),0.));sNrm=normalize(N*sl+vec3(0.,.35,0.));sAO=vC.a;sSha=terrShadow(P,N,1.)*mix(.45,1.,smoothstep(.0,.6,vC.a));
      sEmi=vec3(.04,.55,.42)*vV.x*smoothstep(.35,.6,texture2D(tDetA,P.xz*.013).r+.25*sin(uTime*.6+P.x*.2))*uNight*uLife*.11;}`,   // after dark the blade tips and the fruits glow, in slow patches
  });
  const veg2 = W.rocks({ geos: ctx.art.cushion.big, count: 520, smin: .12, smax: .8, power: 1.5, radius: 85, fall: 1.1, place: veg, sink: .5, squash: [.5, .75], tilt: .2, surf: SURF_ROCK, uniforms: { uRockA: { value: rgb(.1, .15, .05) }, uRockB: { value: rgb(.22, .27, .1) }, uDust: { value: rgb(.2, .25, .1) }, uRk: { value: new THREE.Vector4(4, .35, 0, .9) } }, key: 'rk', seed: 42, life: true });
  W.sunAuto({ R: 150, hRange: 90, size: 4096, radius: 1.6, dist: 26000, normalBias: .09 }); W.midShadow({ R: 2200, hRange: 900, dist: 30000 });
  l2 = W.sunLight(0xffffff, 1, { d: SUN2, R: 150, hRange: 90, size: 2048, radius: 1.6, dist: 26000, normalBias: .14 }); W.light();
  const cx = -Math.cos(toLake - .1) * 20, cz = -Math.sin(toLake - .1) * 20;
  W.nightL = .04; W.nightLight(dir(.2, 1, .3), 0x93a8ff, .2, .09); W.starSpin = .1;
  // deep time: a glacier in the valley at the cold end of the orbital cycle; a warmer, hazier valley as the stars brighten
  const AG = [{ ice: 1, snow: -430, lv: 0, veg: 0, hz: .5, cl: -.12, mist: .4 }, { ice: 0, snow: 0, lv: 0, veg: 1, hz: 1, cl: 0, mist: 1 }, { ice: 0, snow: 1700, lv: .9, veg: 1.5, hz: 2.6, cl: .16, mist: 1.8 }];
  W.ageVis([...veg1, ...veg2], a => a > .5);
  W.onAge(a => {
    const p = ageMix(AG, a); W.U.uAlt.value = p.ice; gmU.value.set(p.snow, p.veg, (p.veg - 1) * 1500); vgU.value = Math.max(p.veg, .05); clU.value = p.cl; W.setLevel(L + p.lv); W.water.visible = p.ice < .5;
    W.setAtmo({ bM: [4.5e-6 * p.hz, 4.5e-6 * p.hz, 4.5e-6 * p.hz], bMa: [4e-7 * p.hz, 4e-7 * p.hz, 4e-7 * p.hz] }, false);
    W.U.uFog2.value.set(2.3e-4, 2.4e-4, 2.6e-4).multiplyScalar(p.mist); W.U.uFog2P.value.set(1, L - 40 + p.ice * 45, 210);
  });
  let pk = [3000, 0], ph = -1e9; for (let i = 0; i < 90; i++) for (const r of [3500, 5000, 6500]) { const an = toLake + (i / 90 - .5) * 2.4, x = Math.cos(an) * r, z = Math.sin(an) * r, h = hf.at(x, z); if (h > ph) { ph = h; pk = [x, z]; } }
  const pois = [
    { k: 'tussocks', p: densest(veg1, 2, 2, 8, 2.5) || [2.5, 3, .4], dist: 5, el: .3, ta: 1 },
    { k: 'theLake', p: [LCX - vx, LCZ - vz, 2], look: true, fov: 36, ta: 1 },
    { k: 'snowline', p: [pk[0], pk[1], 0], look: true, fov: 16, ta: 1 },
    { k: 'twinSuns', d: SUN, fov: 22 },
  ];
  return W.finish({ pois, day: { noon: 58, pm: true, min: -15 }, ground: (x, z) => Math.max(W.ground(x, z), W.U.uLevel.value), cam: [cx, y0 + 2.4, cz], target: [0, y0 + 3.4, 0], fov: 50, orbit: { minDistance: 5, maxDistance: 260, maxPolarAngle: 1.66, autoRotateSpeed: .14 } });
}
WORLDS.push({ id: 'gemina', art: { kits: ['block', 'cushion'], ground: ['alpine'], plants: ['tussock'] }, accent: '#ffd08a', bloom: [.2, .7, 4.5], exposure: .66, build: buildGemina,
  ages: { now: 1, stops: [
    { k: 'iceAge', x: 1 },
    { k: 'today' },
    { k: 'warmAge' }] } });

/* ───────────── engine ───────────── */
const $ = id => document.getElementById(id);
const canvas = $('gl'), veil = $('veil'), errBox = $('err');
const showErr = msg => { errBox.textContent = msg; errBox.style.display = 'block'; };
/* Every text on the page comes from copy.json. `put` fills an element from one key and leaves it editable in place when the page is opened with #edit. */
const COPY = await setupCopy({ url: new URL('copy.json', import.meta.url), demo: 'alien-worlds' });
const has = k => COPY.t(k) !== k;
const put = (el, key) => { el.dataset.copy = key; el.innerHTML = mdToHtml(COPY.t(key)); if (COPY.isEditing() && !el.closest('button')) { el.setAttribute('contenteditable', 'plaintext-only'); if (el.contentEditable !== 'plaintext-only') el.setAttribute('contenteditable', 'true'); } };
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); }
catch (e) { showErr('This page needs WebGL 2, which this browser or device did not provide. Try a current desktop browser with hardware acceleration turned on.'); throw e; }
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
const pmrem = new THREE.PMREMGenerator(renderer);
const camera = new THREE.PerspectiveCamera(50, 1, .4, 400000);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = .06; controls.enablePan = false; controls.rotateSpeed = .5; controls.zoomSpeed = .7;
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: 4 }));
const renderPass = new RenderPass(new THREE.Scene(), camera), bloom = new UnrealBloomPass(new THREE.Vector2(2, 2), 1, .5, .5);
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: .28 }, uGrain: { value: .018 } },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform sampler2D tDiffuse;uniform float uTime,uVig,uGrain;varying vec2 vUv;
    float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;vec2 q=vUv-.5;c*=1.-uVig*dot(q,q)*2.2;
      float n=h(gl_FragCoord.xy+fract(uTime)*97.)-.5;c+=n*uGrain*(.4+.6*(1.-dot(c,vec3(.333))));c+=(h(gl_FragCoord.yx+11.)-.5)/255.;gl_FragColor=vec4(c,1.);}`,
});
/* The stock blur cuts its bell curve off at one sigma, which turns the glow of a very bright sun into a square. Same number of texture reads here, but each lies between two
   texels, so the curve runs out to more than three sigma. Undefined and overflowing pixels are stopped before they can spread through the blur. */
[3, 5, 7, 9, 11].forEach((n, i) => {
  const m = bloom.separableBlurMaterials[i], sg = n * .62, g = x => Math.exp(-.5 * x * x / (sg * sg)), w = [1], o = [0]; for (let k = 1; k < n; k++) { const a = 2 * k - 1, ga = g(a), gb = g(a + 1); w.push(ga + gb); o.push(a + gb / (ga + gb)); }
  m.uniforms.gaussianCoefficients.value = w; m.uniforms.uOff = { value: o };
  m.fragmentShader = m.fragmentShader.replace('uniform float gaussianCoefficients[KERNEL_RADIUS];', 'uniform float gaussianCoefficients[KERNEL_RADIUS];uniform float uOff[KERNEL_RADIUS];').replace(/float x = float\(\s*i\s*\);/, 'float x = uOff[i];');
});
bloom.materialHighPassFilter.fragmentShader = bloom.materialHighPassFilter.fragmentShader.replace(/vec4 texel = texture2D\( tDiffuse, vUv \);/, 'vec4 texel = texture2D( tDiffuse, vUv ); for (int i = 0; i < 3; i++) texel[i] = texel[i] >= 0. && texel[i] <= 60000. ? min(texel[i], 220.) : 0.;');
composer.addPass(renderPass); composer.addPass(bloom); composer.addPass(new OutputPass()); composer.addPass(grade);

const T = { value: 0 }, input = { dx: 0, dy: 0, down: false }, fovK = { value: 500 };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let realDt = 0, cur = null, index = -1, busy = false, quality = 1, dyn = 1, time = 0, last = performance.now(), slow = 0, paused = false, shadowFrames = 0, started = false;
/* Optional page parameters, for use on a site of your own: ?age=0..2 &sun=0..1000 &poi=1.. &life=0, &tour=1 to open in the cinematic tour, &embed=1 for the tour alone with no interface, plus #world.
   Inside a frame only the #world part is ever written back. */
const QS = new URLSearchParams(location.search), TOP = (() => { try { return window.top === window.self; } catch (e) { return false; } })();
let boot = { age: QS.get('age'), sun: QS.get('sun'), poi: QS.get('poi') };
if (QS.get('life') === '0') LIFE.value = 0; if (QS.get('embed')) document.body.classList.add('embed');
let lastG = null, ageCur = 0, ageTo = 0, heavy = 0, heavyAt = 0, holdUntil = 0, sel = -1, fly = null, marks = [], frameN = 0, mode = 'day';

function resize() {
  const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight, pr = Math.min(devicePixelRatio || 1, 2) * quality * dyn;
  PX.value = pr; renderer.setPixelRatio(pr); renderer.setSize(w, h, false); composer.setPixelRatio(pr); composer.setSize(w, h);
  camera.aspect = w / h; camera.updateProjectionMatrix(); fovK.value = h / (2 * Math.tan(camera.fov * Math.PI / 360));
}
addEventListener('resize', resize);

function disposeWorld(w) {
  w.scene.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) for (const m of (Array.isArray(o.material) ? o.material : [o.material])) m.dispose();
    if (o.customDepthMaterial) o.customDepthMaterial.dispose();
    if (typeof o.dispose === 'function' && !o.isScene) o.dispose();
  });
  w.tracked.forEach(x => x.dispose()); renderer.renderLists.dispose();
}
const wait = ms => new Promise(r => setTimeout(r, ms));

async function go(i, instant) {
  i = (i + WORLDS.length) % WORLDS.length; if (busy || i === index) return; busy = true;
  const def = WORLDS[i]; $('loading').textContent = COPY.t('ui.loading', { name: COPY.t(def.id + '.name') });
  document.body.classList.add('swap'); veil.classList.remove('clear'); await wait(instant ? 30 : 480);
  if (!started) { makeDetailTextures(renderer); started = true; }
  if (cur) { disposeWorld(cur); cur = null; }
  const scene = new THREE.Scene(), tracked = [];
  time = 0; T.value = 0; input.dx = input.dy = 0; errBox.style.display = 'none'; fly = null; sel = -1; heavy = 0; lastG = null;
  camera.fov = 50; camera.near = .4; camera.far = 400000; camera.up.set(0, 1, 0); resize();
  let w = {}, art = null; try { art = await loadArt(def.art, renderer); } catch (e) { console.error(e); showErr('Some files of this world could not be loaded. Check the connection and reload the page.'); }
  const tb = performance.now(); ageCur = ageTo = def.ages ? (boot && boot.age !== null && def.ages.stops[+boot.age] ? +boot.age : def.ages.now) : 0;
  if (art) try { w = def.build({ art, scene, camera, T, renderer, pmrem, controls, input, fovK, id: i, age: ageCur, track: x => (tracked.push(x), x) }) || {}; }
  catch (e) { console.error(e); showErr('This world failed to generate: ' + e.message); }
  console.log('BUILD ' + def.id + ' ' + Math.round(performance.now() - tb) + ' ms');
  camera.fov = w.fov || 50; if (w.far) camera.far = w.far; if (w.near) camera.near = w.near;
  camera.position.set(...(w.cam || [0, 10, 40])); controls.target.set(...(w.target || [0, 0, 0]));
  if (w.lift) { const up = w.lift(controls.target.x, controls.target.z); camera.position.y += up; controls.target.y += up; }   // opened in an age whose ground lies higher or lower
  Object.assign(controls, { minDistance: 1, maxDistance: 1e4, minPolarAngle: 0, maxPolarAngle: Math.PI, minAzimuthAngle: -Infinity, maxAzimuthAngle: Infinity, autoRotate: true, autoRotateSpeed: .2 }, w.orbit || {});
  if (reduced) controls.autoRotate = false;
  controls.enabled = !w.free;
  renderer.toneMappingExposure = def.exposure; bloom.strength = def.bloom[0]; bloom.radius = def.bloom[1]; bloom.threshold = def.bloom[2];
  grade.uniforms.uVig.value = def.vig ?? .28; grade.uniforms.uGrain.value = def.grain ?? .018;
  quality = w.quality || 1; dyn = 1; slow = 0; resize(); controls.update();
  renderPass.scene = scene; cur = { w, scene, tracked }; index = i; shadowFrames = 3;

  $('idx').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(WORLDS.length).padStart(2, '0'); put($('name'), def.id + '.name'); put($('tag'), def.id + '.tagline'); put($('style'), def.id + '.kind'); put($('tech'), def.id + '.howMade'); put($('aboutW'), def.id + '.name');
  document.documentElement.style.setProperty('--accent', def.accent);
  setupDock(); setupPois(); showLife(); sndWorld();
  [...$('nav').children].forEach((b, k) => { b.setAttribute('aria-current', k === i ? 'true' : 'false'); if (k === i) b.scrollIntoView({ block: 'nearest', inline: 'center' }); });
  if (boot) { const b = boot; boot = null; if (b.sun !== null && w.setSun && !w.sun.lock) { w.setSun(clamp(+b.sun / 1000, 0, 1)); w.refresh(true); sunIn.value = Math.round(w.sun.u * 1000); showSun(); } if (b.poi !== null && w.pois && w.pois[+b.poi - 1]) { sel = +b.poi - 1; showCard(); if (w.look) w.look(w.pois[sel]); else { flyTo(w.pois[sel]); if (fly) fly.dur = .01; } } }
  syncURL(); renderFrame(0);
  await wait(instant ? 0 : 60);
  veil.classList.add('clear'); document.body.classList.remove('swap'); last = performance.now(); busy = false;
}

function renderFrame(dt) {
  if (!cur) return;
  const w = cur.w; T.value = time; grade.uniforms.uTime.value = time; frameN++;
  // deep time: glide the age toward the chosen stop; the sky is re-baked small on the way and at full size on arrival
  if (ageCur !== ageTo && w.setAge) {
    const st = reduced ? 9 : Math.max(dt, realDt) / 2.6; ageCur = Math.abs(ageTo - ageCur) <= st ? ageTo : ageCur + Math.sign(ageTo - ageCur) * st;
    w.setAge(ageCur); heavy = ageCur === ageTo ? 2 : Math.max(heavy, 1); shadowFrames = 2;
  }
  if (heavy && w.refresh) { const now = performance.now(); if (heavy === 2 || now - heavyAt > 90) { w.refresh(heavy === 2); heavy = 0; heavyAt = now; shadowFrames = 2; holdUntil = now + 1500; } }
  if (fly) stepFly(Math.max(dt, realDt));
  if (controls.enabled) {
    // when the ground under the view rises or falls with the age (a glacier, a lake), ride up and down with it
    if (w.ground) { const tg = controls.target, g = w.ground(tg.x, tg.z); if (lastG && !fly && lastG.x === tg.x && lastG.z === tg.z && Math.abs(g - lastG.g) > 1e-4) { tg.y += g - lastG.g; camera.position.y += g - lastG.g; } lastG = { x: tg.x, z: tg.z, g }; }
    controls.update();
    if (w.ground) { const gy = w.ground(camera.position.x, camera.position.z) + (w.clearance || 2); if (camera.position.y < gy) camera.position.y = gy; }
  }
  if (w.update) w.update(time, dt);
  if (w.expo) renderer.toneMappingExposure = WORLDS[index].exposure * w.expo();
  if (shadowFrames > 0) { renderer.shadowMap.needsUpdate = true; shadowFrames--; }
  composer.render(dt); placeMarks();
}
function loop(now) {
  requestAnimationFrame(loop);
  const raw = (now - last) / 1000; last = now; if (paused || !cur) return;
  const dt = Math.min(raw, .1); time += dt; cineTick(Math.min(raw, .5));
  realDt = cine ? Math.min(raw, .5) : 0; renderFrame(dt); realDt = 0;   // the tour keeps real time even where frames are slow: its glides and age changes too, so they stay with the music
  if (!busy && raw < .5 && now > holdUntil && !heavy && ageCur === ageTo) { slow = raw > 1 / 26 ? slow + raw : Math.max(0, slow - raw * .5); if (slow > 1.6 && dyn > .45) { dyn *= .8; slow = 0; resize(); } }
}

/* ───────────── interface ───────────── */
WORLDS.forEach((d, i) => {
  const b = document.createElement('button'), nm = COPY.t(d.id + '.name'); b.type = 'button'; b.title = nm;
  b.innerHTML = `<span class="n">${String(i + 1).padStart(2, '0')}</span><span class="t" data-copy="${d.id}.name">${mdToHtml(nm)}</span>`;
  b.setAttribute('aria-label', `World ${i + 1}: ${nm}`); b.addEventListener('click', () => { stopCine(); go(i); }); $('nav').appendChild(b);
});
canvas.addEventListener('pointerdown', e => { input.down = true; input.px = e.clientX; input.py = e.clientY; if (!cine) fly = null; if (document.body.classList.contains('bare')) document.body.classList.remove('bare'); });
addEventListener('pointerup', () => { input.down = false; });
addEventListener('pointermove', e => { if (input.down) { input.dx += e.clientX - input.px; input.dy += e.clientY - input.py; input.px = e.clientX; input.py = e.clientY; } });

/* time dock: one strip for the day slider, the deep-time stops and the life switch */
const dock = $('dock'), sunIn = $('sun'), lifeBtn = $('lifeBtn'), stopsEl = $('stops');
const stopOf = () => { const a = WORLDS[index].ages; return a ? a.stops[ageTo] : null; };
const wid = () => WORLDS[index].id, ageKey = (f, k = ageTo) => `${wid()}.age.${WORLDS[index].ages.stops[k].k}.${f}`;
const dayKey = k => has(`${wid()}.day.${k}`) ? `${wid()}.day.${k}` : 'ui.day.' + k, dayT = k => COPY.t(dayKey(k));   // a world may word its own day, otherwise the shared wording
function sunWord() {
  const s = cur && cur.w.sun; if (!s) return ''; if (s.lock) return dayT('lockedShort');
  const e = s.elev(), am = s.am();
  return dayT(e < -7 ? 'night' : e < -1 ? 'twilight' : e < 5 ? (am ? 'sunrise' : 'sunset') : Math.abs(s.u - .5) < .09 ? 'midday' : am ? 'morning' : 'afternoon');
}
function showSun() {
  const s = cur && cur.w.sun, out = $('sunOut'); if (!s) return;
  if (s.lock) put(out, dayKey('locked'));
  else { const e = Math.round(s.elev()); delete out.dataset.copy; out.removeAttribute('contenteditable'); out.innerHTML = `${mdToHtml(sunWord())} <em>· ${mdToHtml(COPY.t(e < 0 ? 'ui.day.below' : 'ui.day.above', { body: dayT('body'), deg: Math.abs(e) }))}</em>`; }
  showPill();
}
function showPill() { const st = stopOf(); $('pillT').textContent = [sunWord(), st ? COPY.t(ageKey('title')) : '', COPY.t(st && st.x ? 'ui.life.none' : LIFE.value > .5 ? 'ui.life.on' : 'ui.life.off')].filter(Boolean).join(' · '); }
function showAge() {
  const st = stopOf(); if (!st) return;
  [...stopsEl.children].forEach((b, k) => b.setAttribute('aria-pressed', k === ageTo ? 'true' : 'false'));
  put($('ageW'), ageKey('when')); put($('ageT'), ageKey('story')); put($('data'), ageKey('conditions'));
  $('cap').textContent = COPY.t(wid() + '.name') + ' · ' + COPY.t(ageKey('title')) + (ageTo === WORLDS[index].ages.now ? '' : ' · ' + COPY.t(ageKey('when'))); showLife(); showCard(); showPill();
}
function setMode(m) {
  mode = m; $('mDay').setAttribute('aria-selected', m === 'day' ? 'true' : 'false'); $('mAges').setAttribute('aria-selected', m === 'ages' ? 'true' : 'false');
  $('pDay').hidden = m !== 'day'; $('pAges').hidden = m !== 'ages';
}
function setupDock() {
  const def = WORLDS[index], s = cur.w.sun || { lock: 1 }; cur.w.sun = s;
  $('sunRow').style.display = s.lock ? 'none' : ''; if (!s.lock) sunIn.value = Math.round(s.u0 * 1000);
  stopsEl.textContent = '';
  (def.ages ? def.ages.stops : []).forEach((st, k) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<span data-copy="${ageKey('title', k)}">${mdToHtml(COPY.t(ageKey('title', k)))}</span>`; b.title = COPY.t(ageKey('when', k)); b.addEventListener('click', () => { stopCine(); setAgeStop(k); }); stopsEl.appendChild(b); });
  $('mAges').disabled = !def.ages; if (!def.ages && mode === 'ages') setMode('day');
  showSun(); showAge();
}
function setAgeStop(k) { if (busy || !cur || !WORLDS[index].ages) return; ageTo = clamp(k, 0, WORLDS[index].ages.stops.length - 1); showAge(); syncURL(); if (paused) { while (ageCur !== ageTo) renderFrame(3); renderFrame(0); } }
sunIn.addEventListener('input', () => { if (!cur || !cur.w.setSun || cur.w.sun.lock) return; stopCine(); cur.w.setSun(sunIn.value / 1000); heavy = Math.max(heavy, 1); shadowFrames = 2; showSun(); if (paused) renderFrame(0); });
sunIn.addEventListener('change', () => { heavy = 2; syncURL(); if (paused) renderFrame(0); });
$('mDay').addEventListener('click', () => setMode('day')); $('mAges').addEventListener('click', () => setMode('ages'));
$('pill').addEventListener('click', () => { const o = dock.classList.toggle('open'); $('pill').setAttribute('aria-expanded', o ? 'true' : 'false'); tight(); });
const tight = () => document.body.classList.toggle('tight', dock.classList.contains('open') || sel >= 0);
function showLife() {
  const on = LIFE.value > .5, el = $('life'); if (index < 0) return; const st = stopOf();
  const none = !!(st && st.x);   // an age in which this place shows no life at all, so there is nothing to switch
  put(el, on || none ? (st && has(ageKey('life')) ? ageKey('life') : wid() + '.life') : 'ui.life.offNote');
  el.classList.toggle('off', !on && !none); lifeBtn.disabled = none; lifeBtn.setAttribute('aria-pressed', on && !none ? 'true' : 'false'); lifeBtn.textContent = COPY.t(none ? 'ui.life.none' : on ? 'ui.life.on' : 'ui.life.off'); showPill();
}
function toggleLife() { if (busy || !cur || lifeBtn.disabled) return; LIFE.value = LIFE.value > .5 ? 0 : 1; if (cur.w.setLife) cur.w.setLife(LIFE.value > .5); shadowFrames = 2; showLife(); syncURL(); if (paused) renderFrame(0); }
lifeBtn.addEventListener('click', toggleLife);

/* points of interest */
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), ptsBtn = $('ptsBtn');
const poiPos = (q, out) => q.d ? out.copy(q.d).multiplyScalar(1e5).add(camera.position) : out.copy(q.pos());
function setupPois() {
  const box = $('pois'), list = cur.w.pois || []; box.textContent = ''; marks = [];
  list.forEach((q, k) => { const b = document.createElement('button'), s = document.createElement('span'); b.type = 'button'; b.className = 'mk off'; const key = `${wid()}.place.${q.k}.title`; b.setAttribute('aria-label', 'Point of interest: ' + COPY.t(key)); s.dataset.copy = key; s.innerHTML = mdToHtml(COPY.t(key)); b.appendChild(s); b.addEventListener('click', () => pick(k)); box.appendChild(b); marks.push(b); });
  ptsBtn.disabled = !list.length; showCard();
}
function placeMarks() {
  if (!cur || !marks.length) return; const w = cur.w, W2 = canvas.clientWidth, H2 = canvas.clientHeight, occ = frameN % 12 === 0 && w.ground && !w.free;
  camera.updateMatrixWorld();
  w.pois.forEach((q, k) => {
    const m = marks[k]; poiPos(q, _v); _w.copy(_v).applyMatrix4(camera.matrixWorldInverse);
    if (_w.z > -.5) { m.classList.add('off'); return; }
    if (occ && !q.d) { let hid = false; for (let i = 1; i < 10 && !hid; i++) { _w.lerpVectors(camera.position, _v, i / 10); if (w.ground(_w.x, _w.z) > _w.y + .4) hid = true; } m.classList.toggle('hid', hid && k !== sel); }
    _v.project(camera); const x = (_v.x * .5 + .5) * W2, y = (-_v.y * .5 + .5) * H2;
    if (x < 8 || y < 8 || x > W2 - 8 || y > H2 - 8) { m.classList.add('off'); return; }
    m.classList.remove('off'); m.classList.toggle('flip', x > W2 * .62); m.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  });
}
function showCard() {
  const list = (cur && cur.w.pois) || [], q = list[sel], card = $('card'); marks.forEach((m, k) => m.classList.toggle('on', k === sel));
  card.hidden = !q; tight(); if (!q) return;
  const pk = `${wid()}.place.${q.k}.`; put($('poiN'), pk + 'title'); $('poiK').textContent = (sel + 1) + ' / ' + list.length; put($('poiT'), pk + 'text' + (q.ta ? '.' + WORLDS[index].ages.stops[ageTo].k : ''));
}
function pick(k) {
  const list = (cur && cur.w.pois) || []; if (busy || !list.length) return; stopCine();
  sel = (k + list.length) % list.length; document.body.classList.remove('nopts'); ptsBtn.setAttribute('aria-pressed', 'true');
  if (matchMedia('(max-width:640px),(max-height:600px)').matches) { dock.classList.remove('open'); $('pill').setAttribute('aria-expanded', 'false'); }
  showCard(); syncURL(); if (cur.w.look) cur.w.look(list[sel]); flyTo(list[sel]); if (paused) { while (fly) renderFrame(1); renderFrame(0); }
}
function closeCard() { if (sel < 0) return; sel = -1; showCard(); syncURL(); const w = cur.w; if (w.look) w.look(null); fly = { from: { p: camera.position.clone(), t: controls.target.clone(), f: camera.fov }, to: { p: camera.position.clone(), t: controls.target.clone(), f: w.fov || 50 }, k: 0, dur: .7 }; if (!reduced && !w.free) controls.autoRotate = true; }
/* Near points: move in and orbit them. Distant ones and things in the sky: stay put, turn to face them, zoom if asked. */
function flyTo(q) {
  const w = cur.w; if (w.free) return; const from = { p: camera.position.clone(), t: controls.target.clone(), f: camera.fov }, cl = w.clearance || 2; let to;
  if (q.d || q.look) {
    const home = new THREE.Vector3(...w.cam), cp = camera.position.distanceTo(home) < 90 ? camera.position.clone() : home; if (w.ground) cp.y = Math.max(cp.y, w.ground(cp.x, cp.z) + cl);
    const d = q.d ? q.d.clone().normalize() : poiPos(q, new THREE.Vector3()).sub(cp).normalize(); controls.maxPolarAngle = Math.PI - .04;
    to = { p: cp, t: cp.clone().addScaledVector(d, 30), f: q.fov || w.fov || 50 };
  } else {
    const P = q.pos().clone(), v = camera.position.clone().sub(P); v.y = 0; if (q.v) v.set(q.v[0], 0, q.v[1]).multiplyScalar(9); if (v.lengthSq() < 1) v.set(1, 0, 0); v.normalize();   // q.v: a fixed side to view from
    const D = q.dist || 22, el = q.el ?? .2, cp = P.clone().addScaledVector(v, D * Math.cos(el)); cp.y = P.y + D * Math.sin(el); if (w.ground) cp.y = Math.max(cp.y, w.ground(cp.x, cp.z) + cl);
    to = { p: cp, t: P, f: q.fov || w.fov || 50 };
  }
  fly = { from, to, k: 0, dur: reduced ? .01 : 1.9 }; controls.autoRotate = false;
}
function stepFly(dt) {
  const f = fly; f.k = Math.min(1, f.k + dt / f.dur); const e = f.k * f.k * (3 - 2 * f.k);
  camera.position.lerpVectors(f.from.p, f.to.p, e); if (f.arc) camera.position.y += f.arc * 4 * e * (1 - e); controls.target.lerpVectors(f.from.t, f.to.t, e);   // f.arc: rise on the way, so a long move clears what lies between
  camera.fov = lerp(f.from.f, f.to.f, e); camera.updateProjectionMatrix(); fovK.value = (canvas.clientHeight || innerHeight) / (2 * Math.tan(camera.fov * Math.PI / 360));
  if (f.k >= 1) fly = null;
}
const togglePts = () => { const off = document.body.classList.toggle('nopts'); ptsBtn.setAttribute('aria-pressed', off ? 'false' : 'true'); if (off) closeCard(); };
ptsBtn.addEventListener('click', togglePts);
$('poiPrev').addEventListener('click', () => pick(sel - 1)); $('poiNext').addEventListener('click', () => pick(sel + 1)); $('poiX').addEventListener('click', closeCard);

/* Cinematic mode (the play button, T, ?tour=1 and ?embed=1). The interface steps aside and each world is shown in one pass of two to three minutes:
   its name, a whole day as a time-lapse, its life, one place, then its three ages in order. Every caption is a text from copy.json, a sentence or two at a time. */
const tourBtn = $('tour'), EMBED = !!QS.get('embed'), CUT = Symbol('cut'), cEl = { tag: $('cTag'), title: $('cTitle'), k: $('cK'), h: $('cH'), b: $('cB'), d: $('cD') };
/* per world: the place its life is shown at, and one landmark */
const CINE = { ringrise: ['bandedBlock', 'theGiant'], thalassa: ['openWater', 'ringArc'], ochre: ['moundField', 'dunes'], terminus: ['fronds', 'iceFront'], cinder: ['reef', 'spatterCone'],
  tholin: ['strandLine', 'drownedValleys'], rimefall: ['iceBlock', 'jets'], aeolus: ['floater', 'ringArc'], erebus: ['tufaTowers', 'blackHole'], gemina: ['tussocks', 'twinSuns'] };
let cine = null, wake = null, barTimer = 0;
/* A caption line changes by fading out, taking its new text and fading in; an empty text leaves it hidden. capNow replaces the text on the spot (the running sun read-out). */
function capSet(el, html) {
  if (el._want === html) return; el._want = html; clearTimeout(el._t);
  const set = () => { el.innerHTML = html; el.classList.toggle('in', !!html); };
  if (el.classList.contains('in') && !reduced) { el.classList.remove('in'); el._t = setTimeout(set, 430); } else set();
}
const capNow = (el, html) => { el._want = html; clearTimeout(el._t); el.innerHTML = html; el.classList.add('in'); };
const capWipe = () => { for (const k of ['k', 'h', 'b', 'd']) capSet(cEl[k], ''); cEl.title.classList.remove('in'); cEl.tag.classList.remove('in'); };
/* A text is shown a sentence or two at a time; each piece stays for as long as it takes to read. How much fits in one piece is measured from the caption box,
   so a phone, a wide screen and a small frame on another page each get pieces that fit. A sentence too long for the box breaks at a clause; a very short one joins its neighbour. */
function chunks(s) {
  const fs = parseFloat(getComputedStyle(cEl.b).fontSize) || 16, wpx = cEl.b.clientWidth || Math.min(innerWidth * .9, fs * 34), cpl = wpx / (fs * .6), rows = Math.max(3, Math.round((cEl.b.clientHeight || fs * 5.7) / (fs * 1.42)));
  const lim = clamp(Math.floor(cpl * (rows - .75)), 60, 168), parts = [], out = [];
  for (let p of s.replace(/([.!?])\s+(?=[A-Z0-9“"‘(−+])/g, '$1\n').split('\n')) {
    while (p.length > lim * 1.06) { let cut = -1; for (const m of p.matchAll(/[;:,] /g)) if (m.index + 1 <= lim && m.index > lim * .35) cut = m.index + 1; if (cut < 0) cut = p.lastIndexOf(' ', lim); if (cut < 1) break; parts.push(p.slice(0, cut).trim()); p = p.slice(cut).trim(); }
    parts.push(p);
  }
  let c = ''; for (const p of parts) { if (c && c.length + p.length + 1 > lim) { out.push(c); c = p; } else c = c ? c + ' ' + p : p; } if (c) out.push(c);
  for (let k = 0; k < out.length && out.length > 1; k++) if (out[k].length < 48) { const n = k + 1 < out.length ? k : k - 1; if (out[n].length + out[n + 1].length + 1 <= lim * 1.22) { out.splice(n, 2, out[n] + ' ' + out[n + 1]); k = -1; } }
  return out;
}
const readT = s => clamp(2.2 + s.length / 15, 4, 15), sayT = s => chunks(s).reduce((a, x) => a + readT(x), 0);
/* Waits on the tour's own clock, which stands still while it is paused or a world is being generated. Leaving or skipping rejects them all with CUT. */
const cw = s => new Promise((res, rej) => cine ? cine.waits.push({ t: s, res, rej }) : rej(CUT));
const cu = f => new Promise((res, rej) => cine ? cine.waits.push({ f, res, rej }) : rej(CUT));
const sweep = (from, to, r = 1) => new Promise((res, rej) => { if (!cine) return rej(CUT); cine.sweep = { u: from, to, r, res, rej, n: 0 }; });
/* A text, a piece at a time. Given a time to end by, the pieces share what is left until then in proportion to their length, so the next step lands on its cue in the score. */
const say = async (s, until) => {
  const cs = chunks(s); let rest = cs.reduce((a, x) => a + readT(x), 0);
  for (const c of cs) { const r = readT(c); capSet(cEl.b, mdToHtml(c)); await cw(until == null ? r : Math.max(2.2, ((cine ? until - cine.t : 0) * r) / rest)); rest -= r; }
};
const at = s => s == null ? Promise.resolve() : cu(() => cine.t >= s);   // wait for a time on the tour's clock
/* How long the day's time-lapse takes at its own pace from a to b: the same speeds as in cineTick, summed over the sun's path */
const dayLen = (sun, a, b) => { let n = 0; const N = 300, du = (b - a) / N; for (let i = 0; i < N; i++) { const e = sun.elevAt(a + (i + .5) * du); n += du * 22 * (1 + 1.7 * Math.exp(-e * e / 50) + (e < -3 ? 1.3 : 0)); } return n; };
const dayLine = () => { const s = cur.w.sun, e = Math.round(s.elev()); return mdToHtml(sunWord() + ' · ' + COPY.t(e < 0 ? 'ui.day.below' : 'ui.day.above', { body: dayT('body'), deg: Math.abs(e) })); };
const fovSync = () => { camera.updateProjectionMatrix(); fovK.value = (canvas.clientHeight || innerHeight) / (2 * Math.tan(camera.fov * Math.PI / 360)); };
function cineTick(dt) {
  const c = cine; if (!c || c.paused || busy || !cur) return; const w = cur.w; dt *= window.__cr || 1; dt = musClock(c, dt); c.t += dt;
  // camera: a slow sway around the composed view, a slow orbit around a near place, or held still on something far away
  if (controls.enabled) {
    const mv = !fly && !input.down && !reduced && c.cam !== 'still'; controls.autoRotate = mv;
    if (mv) { if (c.cam === 'sway') { c.swT += dt; controls.autoRotateSpeed = .2 * Math.cos(c.swT * .11); } else controls.autoRotateSpeed = .09; }
    if (!fly && c.afterFly) { c.afterFly(); c.afterFly = null; }
  }
  // the day as a time-lapse: slower through sunrise and sunset, and slower still through the night so that it can be seen
  const s = c.sweep;
  if (s) {
    const e = w.sun.elev(), k = 1 / (1 + 1.7 * Math.exp(-e * e / 50) + (e < -3 ? 1.3 : 0)); s.u = Math.min(s.to, s.u + dt * k * s.r / 22); s.n += dt;
    w.setSun(s.u); heavy = Math.max(heavy, 1); shadowFrames = 2;
    if (s.n > .25 || s.u >= s.to) { s.n = 0; sunIn.value = Math.round(s.u * 1000); showSun(); capNow(cEl.k, dayLine()); }
    if (s.u >= s.to) { c.sweep = null; heavy = 2; s.res(); }
  }
  if (c.waits.length) { const done = []; c.waits = c.waits.filter(x => { if (x.f ? x.f() : (x.t -= dt) <= 0) { done.push(x); return false; } return true; }); for (const x of done) x.res(); }
  if (c.fill) c.fill.style.transform = `scaleX(${Math.min(1, c.t / c.est).toFixed(4)})`;
}
/* Stop whatever the tour is doing on this world. Anything it had switched for a moment (life off, the sun on its way) is put right. */
function cineCut() {
  const c = cine; if (!c) return; c.gen++; const ws = c.waits, s = c.sweep; c.waits = []; c.sweep = null; c.afterFly = null; veil.classList.remove('cut');
  const M = index >= 0 && MUSIC[WORLDS[index].id]; if (c.mus && M && c.t < M[0] - .5) musOff(1); c.mus = false;   // cut short: the score fades; at its end it rings on into the next world
  if (c.lifeOff) { c.lifeOff = false; if (LIFE.value < .5) toggleLife(); }
  for (const x of ws) x.rej(CUT); if (s) { s.rej(CUT); heavy = 2; }
}
/* A cut through black, for the jumps a glide cannot make: from one night to the next morning, or back to a world's opening state. */
async function cineDip(fn) {
  const c = cine, g = c.gen, alive = () => { if (cine !== c || c.gen !== g) throw CUT; };
  veil.classList.add('cut'); veil.classList.remove('clear'); await wait(reduced ? 30 : 520); alive();
  fn(); shadowFrames = 3; renderFrame(0); await wait(120); alive();
  veil.classList.add('clear'); setTimeout(() => { if (!busy) veil.classList.remove('cut'); }, 700);
}
/* A world's opening state: today, the composed light and view, life on. */
function cineReset() {
  const w = cur.w, def = WORLDS[index]; fly = null; if (sel >= 0) { sel = -1; showCard(); } if (w.look) w.look(null);
  if (def.ages && (ageTo !== def.ages.now || ageCur !== ageTo)) { ageTo = ageCur = def.ages.now; w.setAge(ageCur); showAge(); }
  if (LIFE.value < .5) { LIFE.value = 1; if (w.setLife) w.setLife(true); showLife(); }
  if (w.sun && !w.sun.lock && w.setSun) { w.setSun(w.sun.u0); sunIn.value = Math.round(w.sun.u0 * 1000); showSun(); }
  if (w.refresh) w.refresh(true); heavy = 0;
  if (!w.free) { camera.position.set(...(w.cam || [0, 10, 40])); controls.target.set(...(w.target || [0, 0, 0])); controls.maxPolarAngle = (w.orbit && w.orbit.maxPolarAngle) ?? Math.PI; }
  camera.fov = w.fov || 50; fovSync(); lastG = null; syncURL();
}
async function cineWorld() {
  const c = cine, g = c.gen, def = WORLDS[index], id = def.id, w = cur.w, A = def.ages, t = k => mdToHtml(COPY.t(k)), tx = k => COPY.t(k);
  const [lifeP, placeP] = (CINE[id] || []).map(k => (w.pois || []).find(q => q.k === k));
  const placeKey = q => `${id}.place.${q.k}.text` + (q.ta && A ? '.' + A.stops[ageTo].k : '');
  // move to a place: near ones are approached and slowly circled, far ones and things in the sky are turned to and held
  const shot = q => { if (!q) return; if (w.free) { if (w.look) w.look(q); return; } flyTo(q); if (fly && !reduced) { fly.dur = 3.2; if (!q.d && !q.look) fly.arc = clamp(fly.from.p.distanceTo(fly.to.p) * .16, 0, 26); } c.cam = q.d || q.look ? 'still' : 'orbit'; };
  const home = () => {
    if (w.free) { if (w.look) w.look(null); return; }
    fly = { from: { p: camera.position.clone(), t: controls.target.clone(), f: camera.fov }, to: { p: new THREE.Vector3(...w.cam), t: new THREE.Vector3(...w.target), f: w.fov || 50 }, k: 0, dur: reduced ? .01 : 3 };
    fly.arc = clamp(fly.from.p.distanceTo(fly.to.p) * .12, 0, 20); c.cam = 'sway'; c.swT = 0; c.afterFly = () => { controls.maxPolarAngle = (w.orbit && w.orbit.maxPolarAngle) ?? Math.PI; };
  };
  const day = w.sun && !w.sun.lock && w.setSun && !reduced, canLife = !lifeBtn.disabled && !!w.setLife;
  // the score's cues: when each step begins. Without a score each step takes as long as its texts take to read
  const M = MUSIC[id], T = M && { end: M[0], day: M[1], life: M[2], off: M[3], on: M[4], place: M[5], ages: M.slice(6) };
  c.t = 0; c.cam = 'sway'; c.swT = 0; c.fill = null; c.mus = !!T; c.noMus = false; c.stall = 0; musSync();
  c.est = T ? T.end : 9 +(day ? Math.max(40, sayT(tx(id + '.tagline'))) : sayT(tx(id + '.tagline')) + (w.sun && w.sun.lock ? sayT(dayT('locked')) : 0)) + 2 + sayT(tx(id + '.life')) + (canLife ? 7 : 0)
    + (placeP ? 2 + sayT(tx(placeKey(placeP))) : 0) + (A ? 4 + A.stops.reduce((a, st, k) => a + 4.5 + sayT(tx(ageKey('story', k))) + (k !== A.now && has(ageKey('life', k)) ? sayT(tx(ageKey('life', k))) : 0), 0) : 0) + 2;
  [...$('cProg').children].forEach((el, k) => { el.classList.toggle('done', k < index); el.firstChild.style.transform = 'scaleX(0)'; if (k === index) c.fill = el.firstChild; });
  try {
    // 1 · arrival: the name, large
    const n = String(index + 1).padStart(2, '0') + ' / ' + String(WORLDS.length).padStart(2, '0');
    $('cIdx').textContent = n; $('cName').innerHTML = t(id + '.name'); $('cKind').innerHTML = t(id + '.kind'); cEl.tag.innerHTML = `<b>${n}</b> · ${t(id + '.name')}`;
    for (const k of ['k', 'h', 'b', 'd']) capSet(cEl[k], ''); cEl.tag.classList.remove('in'); cEl.title.classList.add('in');
    await (T ? at(T.day - .9) : cw(7)); cEl.title.classList.remove('in'); await (T ? at(T.day) : cw(.9)); cEl.tag.classList.add('in');
    // 2 · a day: from the opening light on to night, a cut, then from the next morning back to where it began. With a score, the time-lapse runs at the pace that ends it on the cue for life
    if (day) {
      const s = w.sun; capSet(cEl.k, dayLine());
      const r = T ? clamp((dayLen(s, s.u, 1) + dayLen(s, 0, s.u0)) / Math.max(8, T.life - T.day - 5.2), .4, 4) : 1;
      const talk = say(tx(id + '.tagline'), T && T.life - 1.2).then(() => capSet(cEl.b, ''), () => { });
      await sweep(s.u, 1, r); await cw(1.5);
      await cineDip(() => { w.setSun(0); w.refresh(true); heavy = 0; sunIn.value = 0; showSun(); capNow(cEl.k, dayLine()); });
      await cw(.8); await sweep(0, s.u0, r); await talk; if (cine !== c || c.gen !== g) throw CUT; await (T ? at(T.life) : cw(1.2));
    } else {
      const lock = w.sun && w.sun.lock, tag = tx(id + '.tagline'), end = T && T.life - .5;
      capSet(cEl.k, w.sun && !lock ? dayLine() : t(dayKey('lockedShort')));
      await say(tag, T && (lock ? T.day + (end - T.day) * sayT(tag) / (sayT(tag) + sayT(dayT('locked'))) : end));
      if (lock) await say(dayT('locked'), end);
      await at(T && T.life);
    }
    // 3 · life: what lives here, then the same view with it switched off and on again
    capSet(cEl.b, ''); capSet(cEl.k, t('ui.label.life')); shot(lifeP); await cw(1.6);
    await say(tx(id + '.life'), T && (canLife ? T.off - .7 : T.place - .5));
    if (canLife) { capSet(cEl.b, ''); await (T ? at(T.off) : cw(.7)); toggleLife(); c.lifeOff = LIFE.value < .5; capNow(cEl.k, t('ui.life.off')); await (T ? at(T.on) : cw(3.2)); toggleLife(); c.lifeOff = false; capNow(cEl.k, t('ui.life.on')); await (T ? at(T.place) : cw(2.4)); }
    else await at(T && T.place);
    // 4 · one place
    if (placeP) { capSet(cEl.b, ''); capSet(cEl.k, t('ui.cine.place')); capSet(cEl.h, t(`${id}.place.${placeP.k}.title`)); shot(placeP); await cw(1.8); await say(tx(placeKey(placeP)), T && T.ages[0] - 4.4); }
    // 5 · deep time: back to the wide view, then the three ages from the oldest to the youngest, each beginning on its cue
    capSet(cEl.b, ''); capSet(cEl.h, ''); capSet(cEl.k, '');
    if (A && w.setAge) {
      home(); await cu(() => !fly); await cw(.4); await at(T && T.ages[0]);
      for (let k = 0; k < A.stops.length; k++) {
        const when = tx(ageKey('when', k)) === tx(ageKey('title', k)) ? t(id + '.name') : t(ageKey('when', k));   // today: the stop is called what its date is, so the world's name stands above it instead
        const next = T && (T.ages[k + 1] ?? T.end - 1.4), life = k !== A.now && has(ageKey('life', k)), story = tx(ageKey('story', k));
        setAgeStop(k); capSet(cEl.b, ''); capSet(cEl.k, when); capSet(cEl.h, t(ageKey('title', k))); capSet(cEl.d, t(ageKey('conditions', k)));
        await cu(() => ageCur === ageTo && !heavy); await cw(1.2);
        const end = T && next - .6, mid = T && (life ? c.t + (end - c.t) * sayT(story) / (sayT(story) + sayT(tx(ageKey('life', k)))) : end);
        await say(story, mid);
        if (life) { capSet(cEl.k, when + ' · ' + t('ui.label.life')); await say(tx(ageKey('life', k)), end); }
        capSet(cEl.b, ''); await (T ? at(next) : cw(.6));
      }
    }
    // 6 · on to the next world
    capWipe(); await (T ? at(T.end) : cw(1.4)); cineGo(index + 1);
  } catch (e) { if (e !== CUT) console.error(e); }
}
async function cineGo(i) {
  const c = cine; if (!c || busy) return; i = (i + WORLDS.length) % WORLDS.length; if (i === index) return;
  musCue(WORLDS[i].id); cineCut(); capWipe(); if (c.paused) cinePause(); await go(i); if (cine === c) cineWorld();
}
const cineBar = (ms = 2800) => { if (!cine) return; document.body.classList.add('cbar'); clearTimeout(barTimer); barTimer = setTimeout(() => { if (cine && !cine.paused) document.body.classList.remove('cbar'); }, ms); };
function cinePause() { const c = cine; if (!c) return; c.paused = !c.paused; $('cPause').setAttribute('aria-pressed', c.paused ? 'true' : 'false'); if (c.paused) controls.autoRotate = false; cineBar(); musSync(.15); }
const cineWake = on => {
  try {
    if (on) { if (navigator.wakeLock && !wake) navigator.wakeLock.request('screen').then(l => { wake = l; l.addEventListener('release', () => { if (wake === l) wake = null; }); if (!cine) l.release(); }).catch(() => { }); }
    else if (wake) { const l = wake; wake = null; l.release().catch(() => { }); }
  } catch (e) { }
};
async function startCine(fresh) {
  if (cine || busy || !cur) return; const c = cine = { gen: 0, waits: [], sweep: null, paused: false, t: 0, est: 150, cam: 'sway', swT: 0, fill: null };
  toggleInfo(false); if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  $('cProg').innerHTML = WORLDS.map(() => '<i><b></b></i>').join(''); $('cPause').setAttribute('aria-pressed', 'false');
  document.body.classList.remove('bare'); document.body.classList.add('cine'); tourBtn.setAttribute('aria-pressed', 'true'); cineBar(4500); cineWake(true); sndWorld(); musUnlock();
  if (!fresh) { try { await cineDip(cineReset); } catch (e) { return; } }
  if (cine === c) cineWorld();
}
function stopCine() {
  const c = cine; if (!c) return; cineCut(); cine = null; clearTimeout(barTimer); capWipe(); cineWake(false); if (AC) { musOff(1); musBufs.clear(); sndWorld(); }
  document.body.classList.remove('cine', 'cbar'); tourBtn.setAttribute('aria-pressed', 'false'); if (!busy) veil.classList.add('clear');
  if (!cur) return; const w = cur.w; if (w.look) w.look(null);
  if (w.sun && !w.sun.lock) { sunIn.value = Math.round(w.sun.u * 1000); showSun(); } showAge(); syncURL();
  controls.autoRotateSpeed = (w.orbit && w.orbit.autoRotateSpeed) ?? .2; controls.autoRotate = !reduced;
  if (!w.free && !busy) fly = { from: { p: camera.position.clone(), t: controls.target.clone(), f: camera.fov }, to: { p: camera.position.clone(), t: controls.target.clone(), f: w.fov || 50 }, k: 0, dur: .7 };
}
const toggleCine = () => { if (cine) { if (!EMBED) stopCine(); } else startCine(); };
tourBtn.addEventListener('click', toggleCine);
$('cPrev').addEventListener('click', () => { cineBar(); cineGo(index - 1); }); $('cNext').addEventListener('click', () => { cineBar(); cineGo(index + 1); });
$('cPause').addEventListener('click', cinePause); $('cExit').addEventListener('click', stopCine);
addEventListener('pointermove', () => { if (cine) cineBar(); }); addEventListener('pointerdown', () => { if (cine) cineBar(); });
document.addEventListener('visibilitychange', () => { if (cine && !document.hidden) cineWake(true); });
function syncURL() {
  if (index < 0 || !cur) return; const def = WORLDS[index], w = cur.w, q = [], ed = COPY.isEditing() || location.hash === '#edit';
  if (ed) q.push('w=' + def.id);
  if (TOP) { if (def.ages && ageTo !== def.ages.now) q.push('age=' + ageTo); if (w.sun && !w.sun.lock && Math.abs(w.sun.u - w.sun.u0) > .004) q.push('sun=' + Math.round(w.sun.u * 1000)); if (sel >= 0) q.push('poi=' + (sel + 1)); if (LIFE.value < .5) q.push('life=0'); for (const k of ['embed', 'tour']) if (QS.get(k)) q.push(k + '=' + QS.get(k)); }
  try { const u = (q.length ? '?' + q.join('&') : TOP ? location.pathname : '') + '#' + (ed ? 'edit' : def.id); if (TOP || ed || location.hash.slice(1) !== def.id) history.replaceState(null, '', u); } catch (e) { }
}
/* sound: a procedural bed for each world, made from filtered noise and a few slow oscillators. Nothing is loaded.
   Layers: ['n' noise | 't' ticks, filter, Hz, Q, gain, swell rate, swell depth, sweep rate, sweep Hz]  or  ['o', Hz, gain, wave, swell rate, swell depth] */
const SOUND = {
  ringrise: [['o', 44, .035, 'sine', .07, .5], ['o', 66.3, .012, 'sine', .11, .6]],                                   // no air: only the hum of your own suit
  thalassa: [['n', 'lowpass', 420, .5, .5, .11, .55], ['n', 'bandpass', 1900, .7, .12, .17, .8], ['n', 'bandpass', 320, .9, .1, .05, .5, .07, 90]],
  ochre: [['n', 'bandpass', 620, 1.4, .16, .09, .7, .05, 240], ['n', 'bandpass', 1500, 2.5, .035, .23, .9, .13, 500]],   // thin air, thin wind
  terminus: [['n', 'bandpass', 480, 1, .14, .07, .5, .04, 160], ['n', 'highpass', 4200, .5, .03, 7.3, .35], ['o', 55, .02, 'sine', .05, .5]],
  cinder: [['n', 'lowpass', 85, .8, 1.1, .21, .35], ['n', 'bandpass', 240, .8, .2, .13, .5], ['t', 'highpass', 2600, .5, .5]],
  tholin: [['n', 'lowpass', 190, .6, .5, .05, .5], ['t', 'bandpass', 1400, 1.5, .12], ['n', 'bandpass', 700, 1, .03, .08, .8]],
  rimefall: [['n', 'lowpass', 48, 1, .5, .31, .8], ['o', 39, .03, 'sine', .09, .6]],                                   // no air: jets felt through the ground
  aeolus: [['n', 'bandpass', 260, .7, .5, .08, .45, .05, 110], ['n', 'lowpass', 110, .7, .5, .13, .5], ['n', 'bandpass', 900, 1.2, .06, .19, .8, .11, 350]],
  erebus: [['o', 55, .03, 'sine', .03, .4], ['o', 55.4, .03, 'sine', .041, .4], ['o', 164.8, .006, 'sine', .07, .9]],
  gemina: [['n', 'bandpass', 520, .8, .13, .08, .6, .05, 180], ['n', 'highpass', 3800, .5, .025, .43, .8], ['n', 'lowpass', 300, .6, .12, .16, .7]],
};
let AC = null, master = null, sndOn = false, sndLayers = [], noiseBuf = null, tickBuf = null; const sndBtn = $('snd');
function sndInit() {
  AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = .6; master.connect(AC.destination);
  const sr = AC.sampleRate, n = sr * 5, F = sr >> 2; noiseBuf = AC.createBuffer(1, n, sr); const d = noiseBuf.getChannelData(0); let b = 0;
  for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; b = .97 * b + .03 * w; d[i] = w * .3 + b * 2.4; }
  for (let i = 0; i < F; i++) { const k = i / F; d[i] = d[i] * Math.sqrt(k) + d[n - F + i] * Math.sqrt(1 - k); }           // fold the tail into the head so the loop has no seam
  const m = sr * 4; tickBuf = AC.createBuffer(1, m, sr); const e = tickBuf.getChannelData(0); let a = 0;
  for (let i = 0; i < m; i++) { if (Math.random() < 1 / 2600) a = .3 + Math.random() * .7; e[i] = (Math.random() * 2 - 1) * a; a *= .992; }
}
function sndLayer(L) {
  const t = AC.currentTime, g = AC.createGain(), nodes = [g]; g.gain.value = 0; g.connect(master); let src, gain, lr, ld;
  if (L[0] === 'o') { src = AC.createOscillator(); src.type = L[3]; src.frequency.value = L[1]; src.connect(g); gain = L[2]; lr = L[4]; ld = L[5]; }
  else {
    src = AC.createBufferSource(); src.buffer = L[0] === 't' ? tickBuf : noiseBuf; src.loop = true; if (L[0] === 'n') src.loopEnd = 4.75; src.playbackRate.value = .85 + Math.random() * .3;
    const f = AC.createBiquadFilter(); f.type = L[1]; f.frequency.value = L[2]; f.Q.value = L[3]; src.connect(f); f.connect(g); nodes.push(f); gain = L[4]; lr = L[5]; ld = L[6];
    if (L[7]) { const lf = AC.createOscillator(), lg = AC.createGain(); lf.frequency.value = L[7]; lg.gain.value = L[8]; lf.connect(lg); lg.connect(f.frequency); lf.start(); nodes.push(lf, lg); }
  }
  if (lr) { const lf = AC.createOscillator(), lg = AC.createGain(); lf.frequency.value = lr; lg.gain.value = gain * ld; lf.connect(lg); lg.connect(g.gain); lf.start(); nodes.push(lf, lg); }
  g.gain.setTargetAtTime(gain, t, .9); src.start(t, L[0] === 'o' ? 0 : Math.random() * 3); nodes.push(src); return { g, nodes };
}
function sndWorld() {
  if (!AC) return; const t = AC.currentTime;
  for (const l of sndLayers) { l.g.gain.cancelScheduledValues(t); l.g.gain.setTargetAtTime(0, t, .25); setTimeout(() => l.nodes.forEach(n => { try { if (n.stop) n.stop(); n.disconnect(); } catch (e) { } }), 1600); }
  sndLayers = sndOn && index >= 0 && !(cine && MUSIC[WORLDS[index].id]) ? (SOUND[WORLDS[index].id] || []).map(sndLayer) : [];   // in the tour the score takes the bed's place
}
/* music: in the tour, each world has an orchestral score of its own (music/<id>.mp3), written to the tour's steps. While sound is on it plays from the tour's clock,
   and the clock follows it; with sound off the tour keeps the same timing without it.
   For each world: its length, then the times in seconds that its steps begin: the day (or the fixed sun), life, life off, life on, the place, and the three ages. */
const MUSIC = {
  ringrise: [176, 8, 48, 68, 72, 76, 92, 128, 144], thalassa: [170, 8, 48, 68, 70, 74, 88, 126, 140], ochre: [164, 8, 48, 68, 72, 76, 88, 120, 148],
  terminus: [172, 8, 32, 52, 56, 60, 80, 116, 132], cinder: [152, 8, 28, 50, 52, 56, 70, 104, 134], tholin: [180, 8, 40, 64, 66, 68, 88, 124, 140],
  rimefall: [178.67, 8, 48, 72, 74.67, 77.33, 98.67, 133.33, 146.67], aeolus: [160, 7.5, 40, 60, 62.5, 67.5, 77.5, 112.5, 125],
  erebus: [192, 8, 40, 64, 66, 68, 96, 132, 148], gemina: [177.5, 7.5, 47.5, 67.5, 70, 72.5, 90, 127.5, 142.5],
};
/* The scores play through Web Audio, decoded in full: once the sound is on, the page can start one at any moment, also when the tour moves on by itself.
   An <audio> player may start only from a tap in some browsers (Samsung Internet, Safari), so there a score the tour started on its own stayed silent.
   A decoded score takes about 70 MB, so only the ones for this world, the next and the one being gone to are kept. */
const musBufs = new Map();   // id -> { p, buf, failed }
let mus = null;              // the score that sounds: { id, buf, src, g, t0 }, t0 the context time its beginning would have had
function musLoad(id) {
  if (!AC || !MUSIC[id]) return null;
  let e = musBufs.get(id);
  if (!e) {
    e = { buf: null, failed: false };
    e.p = fetch(`music/${id}.mp3`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(b => new Promise((ok, no) => { const r = AC.decodeAudioData(b, ok, no); if (r && r.catch) r.catch(() => { }); }))
      .then(buf => { e.buf = buf; if (cine && index >= 0 && WORLDS[index].id === id) musSync(); }, () => { e.failed = true; if (cine && index >= 0 && WORLDS[index].id === id) musSync(); });
    musBufs.set(id, e);
  }
  const keep = new Set([id, mus && mus.id, index >= 0 && WORLDS[index].id, index >= 0 && WORLDS[(index + 1) % WORLDS.length].id]);
  for (const k of [...musBufs.keys()]) if (!keep.has(k)) musBufs.delete(k);
  return e;
}
const musPos = m => AC.currentTime - m.t0;
function musOff(fade = .25) {
  const m = mus; mus = null; if (!m) return; const t = AC.currentTime;
  m.g.gain.cancelScheduledValues(t); m.g.gain.setValueAtTime(m.g.gain.value, t); m.g.gain.setTargetAtTime(0, t, fade / 4);
  try { m.src.stop(t + fade + .1); } catch (e) { }
}
function musSync(fade) {   // play or stop the score to match the tour, from the tour's place in it
  const c = cine, def = index >= 0 ? WORLDS[index] : null, M = def && MUSIC[def.id];
  if (!(c && c.mus && M && sndOn && AC && !c.paused && !c.noMus && !busy && !document.hidden)) return musOff(fade);
  if (mus && mus.id !== def.id) musOff(.8);
  const e = musLoad(def.id);
  if (e.failed) { c.noMus = true; return; }   // missing or undecodable: the tour goes on without it
  if (!e.buf) return;                         // still loading: the tour waits for it (musClock), and musLoad calls back
  if (mus && Math.abs(musPos(mus) - c.t) > .3) musOff(.05);   // the tour jumped: start again from its place
  if (mus || c.t >= e.buf.duration) return;
  const t = AC.currentTime, g = AC.createGain(), src = AC.createBufferSource();
  src.buffer = e.buf; src.connect(g); g.connect(AC.destination); g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(1, t, .03); src.start(t, c.t);
  mus = { id: def.id, buf: e.buf, src, g, t0: t - c.t };
  const nx = WORLDS[(index + 1) % WORLDS.length].id;
  setTimeout(() => { if (mus && mus.id === def.id) musLoad(nx); }, 6000);
}
/* Going to another world: its score starts loading while the world is generated. A tap also wakes the audio engine, which some browsers start only from one. */
function musCue(id) { if (!AC || !sndOn) return; if (AC.state !== 'running') AC.resume(); musLoad(id); }
const musUnlock = () => { if (index >= 0) musCue(WORLDS[index].id); };
/* While the score plays, the tour's clock follows it: gently, by up to a quarter of the frame's time, so the motion stays smooth; far out (a stall, a seek), it jumps.
   While it loads, the tour waits, for up to 20 seconds. */
function musClock(c, dt) {
  if (!c.mus || c.noMus || index < 0 || !sndOn || !AC || AC.state !== 'running') return dt;
  const id = WORLDS[index].id;
  if (!mus || mus.id !== id) {
    const e = musBufs.get(id);
    if (e && !e.buf && !e.failed) { c.stall += dt; if (c.stall > 20) { c.noMus = true; musOff(); } return 0; }
    return dt;
  }
  const p = musPos(mus); if (p >= mus.buf.duration) return dt;   // it has ended: the clock runs on by itself
  c.stall = 0; const err = p - (c.t + dt);
  return Math.abs(err) > 1.5 ? Math.max(0, p - c.t) : dt * (1 + clamp(err * .5, -.25, .25));
}
function toggleSound() {
  try { if (!AC) sndInit(); sndOn = !sndOn; if (sndOn) AC.resume(); sndBtn.setAttribute('aria-pressed', sndOn ? 'true' : 'false'); sndWorld(); musUnlock(); musSync(); } catch (e) { console.warn(e); sndOn = false; }
  $('cSnd').setAttribute('aria-pressed', sndOn ? 'true' : 'false');
}
sndBtn.addEventListener('click', toggleSound); $('cSnd').addEventListener('click', toggleSound);
document.addEventListener('visibilitychange', () => { if (AC) { if (document.hidden) AC.suspend(); else if (sndOn) AC.resume(); musSync(); } });
const about = $('about'), infoBtn = $('info'), toggleInfo = on => { const o = on === undefined ? about.hidden : on; about.hidden = !o; infoBtn.setAttribute('aria-pressed', o ? 'true' : 'false'); };
infoBtn.addEventListener('click', () => toggleInfo()); $('aboutX').addEventListener('click', () => toggleInfo(false));
const toggleBare = () => document.body.classList.toggle('bare');
$('bare').addEventListener('click', toggleBare);
const toggleFull = () => { try { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { }); } catch (e) { } };
$('full').addEventListener('click', toggleFull); $('cFull').addEventListener('click', toggleFull);
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.target.isContentEditable || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; const k = e.key.toLowerCase();
  if (cine) {   // in the tour: Space pauses, the arrows and digits travel without leaving it, Esc or T leaves
    if (e.key === ' ' || k === 'k') { e.preventDefault(); cinePause(); } else if (e.key === 'ArrowRight') cineGo(index + 1); else if (e.key === 'ArrowLeft') cineGo(index - 1);
    else if (/^[0-9]$/.test(e.key)) cineGo(e.key === '0' ? 9 : +e.key - 1); else if (e.key === 'Escape' || k === 't') toggleCine(); else if (k === 'f') toggleFull(); else if (k === 'm') toggleSound();
    return;
  }
  if (e.key === 'ArrowRight') { stopCine(); go(index + 1); } else if (e.key === 'ArrowLeft') { stopCine(); go(index - 1); }
  else if (/^[0-9]$/.test(e.key)) { stopCine(); go(e.key === '0' ? 9 : +e.key - 1); }
  else if (k === 'h') toggleBare(); else if (k === 'l') toggleLife(); else if (k === 't') toggleCine(); else if (k === 'f') toggleFull();
  else if (k === 'i') toggleInfo(); else if (k === 'm') toggleSound(); else if (k === 'p') togglePts(); else if (e.key === ']') pick(sel + 1); else if (e.key === '[') pick(sel < 0 ? -1 : sel - 1); else if (e.key === 'Escape') { if (!about.hidden) toggleInfo(false); else closeCard(); }
});
/* The world is named by the #hash. While texts are being edited the hash is #edit, so the world moves into ?w= for that time. */
const fromHash = () => { const h = location.hash.slice(1); return Math.max(0, WORLDS.findIndex(d => d.id === (h && h !== 'edit' ? h : QS.get('w')))); };
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (!h || h === 'edit') return; const i = fromHash(); if (i !== index) go(i); });
COPY.onChange(() => { if (index >= 0 && cur) { showPill(); if (cur.w.sun && !cur.w.sun.lock) showSun(); } });
window.__aw = { go, WORLDS, toggleLife, LIFE, camera, controls, bloom, renderer, composer, pick, closeCard, age: setAgeStop, sun: u => { sunIn.value = Math.round(u * 1000); sunIn.dispatchEvent(new Event('input')); sunIn.dispatchEvent(new Event('change')); }, get cur() { return cur; }, pause: v => { paused = v; }, run: (n, dt) => { for (let i = 0; i < n; i++) { time += dt; cineTick(dt); renderFrame(dt); } }, cine: { start: startCine, stop: stopCine, pause: cinePause, go: cineGo, seek: t => { if (cine) { cine.t = t; musSync(); } }, get on() { return !!cine; }, get t() { return cine ? cine.t : -1; }, get est() { return cine ? cine.est : 0; } }, get music() { return mus && { id: mus.id, t: +musPos(mus).toFixed(2), gain: +mus.g.gain.value.toFixed(3), ctx: AC.state }; }, get scores() { return [...musBufs].map(([id, e]) => ({ id, ready: !!e.buf, failed: e.failed, playing: !!mus && mus.id === id })); }, step: t => { time = t; renderFrame(1 / 60); }, get busy() { return busy; } };
resize(); go(fromHash(), true).then(() => { if (EMBED || QS.get('tour')) startCine(true); }); requestAnimationFrame(loop);
