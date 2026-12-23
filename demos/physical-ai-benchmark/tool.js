/* Physical AI benchmark: no libraries. The data files are encrypted (AES-256-GCM, key from a passphrase through PBKDF2)
   and are opened in the browser. The passphrase is never sent anywhere.
   The names of possible interview partners are a separate file with a passphrase of its own.
   Interview entries live only in this browser (localStorage); the page's security policy blocks requests to other sites. */
'use strict';
(() => {
const RG = ['EU', 'USA', 'CHN', 'JPN', 'KOR', 'GBR'], ALL = [...RG, 'WLD'];
const NM = {EU: 'EU', EU27: 'EU', USA: 'US', CHN: 'China', JPN: 'Japan', KOR: 'South Korea', GBR: 'UK', WLD: 'World', EUR: 'Europe'};
const THE = {EU: 'the EU', USA: 'the US', GBR: 'the UK'}, the = g => THE[g] || NM[g];
const VIEWS = [['benchmark', 'Benchmark'], ['findings', 'Findings'], ['scorecard', 'Scorecard'], ['trends', 'Trends'], ['members', 'Inside the EU'], ['directory', 'Directory'], ['interviews', 'Interviews'], ['method', 'Method'], ['about', 'About the data']];
const COMP = {High: 'Good comparison', Medium: 'Fair comparison', Low: 'Weak comparison, do not rank'};
const GRADE = ['A: official source', 'B: association or research body', 'C: commercial provider, company or press', 'D: seen only in a search result'];
const CONTEXT = 'Framework conditions', STORE = 'physical-ai-benchmark-interviews';
const $ = q => document.querySelector(q);
let D, OBS = null, DIR = null, obsP = null, dirP = null;

/* ------------------------------------------------------------------ helpers */
function put(e, attrs, kids) {
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style') for (const [a, b] of Object.entries(v)) e.style.setProperty(a, b);
    else if (k === 'value' || k === 'checked' || k === 'disabled') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat(9).filter(x => x != null && x !== false && x !== '')); return e;
}
const add = (e, ...k) => put(e, null, k);
const fill = (e, ...k) => { e.replaceChildren(); return put(e, null, k); };
const h = (t, a, ...k) => put(document.createElement(t), a, k);
const s = (t, a, ...k) => put(document.createElementNS('http://www.w3.org/2000/svg', t), a, k);
const opt = (v, t, sel) => { const o = h('option', {value: v}, t); if (sel) o.selected = true; return o; };
const field = (label, ctl) => h('label', {class: 'f'}, h('span', {}, label), ctl);
const select = (list, val, on, attrs) => h('select', {...attrs, onchange: e => on(e.target.value)}, list.map(([v, t]) => opt(v, t, v === val)));
const link = (url, text) => /^https?:\/\//.test(url || '') ? h('a', {href: url, target: '_blank', rel: 'noopener noreferrer'}, text) : text;
const cssv = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const clean = u => (u || '').replace(/ \(more than\)| \(over\)/, '');
function fmt(v, big) {
  if (v == null || !isFinite(v)) return '–';
  const a = Math.abs(v);
  if (a >= (big || 1e7)) return new Intl.NumberFormat('en', {notation: 'compact', maximumSignificantDigits: 4}).format(v);
  const d = a >= 1000 || v === Math.round(v) ? 0 : a >= 10 ? 1 : a >= 0.095 ? 2 : 3;
  return new Intl.NumberFormat('en', {minimumFractionDigits: d === 3 ? 0 : d, maximumFractionDigits: d}).format(v).replace('-', '\u2212');
}
const csvCell = v => { let t = v == null ? '' : String(v); if (typeof v === 'string' && /^[=+@]/.test(t)) t = ' ' + t; return /[",\n;]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
function save(name, blob) { const a = h('a', {href: URL.createObjectURL(blob), download: name}); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
const saveCsv = (name, rows) => save(name, new Blob(['\ufeff' + rows.map(r => r.map(csvCell).join(',')).join('\r\n')], {type: 'text/csv'}));

/* ------------------------------------------------------------------ encrypted data files */
const KEYS = 'physical-ai-benchmark', utf = t => new TextEncoder().encode(t);
let LOCK = null, KEY = null;
const bytes = t => Uint8Array.from(atob(t), c => c.charCodeAt(0)), base64 = b => { let t = ''; for (const c of new Uint8Array(b)) t += String.fromCharCode(c); return btoa(t); };
const plainPass = p => p.normalize('NFKC').toLowerCase().replace(/[\s\-_.,]+/g, ' ').trim();   // same rule as in lock.mjs
async function makeKey(pass, salt, uses) {
  const raw = await crypto.subtle.importKey('raw', utf(plainPass(pass)), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({name: 'PBKDF2', hash: 'SHA-256', salt: bytes(salt || LOCK.salt), iterations: LOCK.iter}, raw, {name: 'AES-GCM', length: 256}, false, uses || ['decrypt']);
}
async function unlock(n, key) {               // file = 12 bytes nonce + encrypted content; the name is checked too
  const r = await fetch(`data/${n}.bin?v=${LOCK.v}`); if (!r.ok) throw new Error(`Data file ${n} could not be loaded (${r.status}).`); const b = new Uint8Array(await r.arrayBuffer());
  return crypto.subtle.decrypt({name: 'AES-GCM', iv: b.subarray(0, 12), additionalData: utf(n)}, key || KEY, b.subarray(12));
}
const get = async (n, key) => JSON.parse(await new Response(new Blob([await unlock(n, key)]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
async function download(btn, n, name) { const t = btn.textContent; btn.disabled = true; btn.textContent = 'Preparing…'; try { save(name, new Blob([await unlock(n)])); btn.textContent = t; } catch (e) { btn.textContent = 'Could not be loaded'; } btn.disabled = false; }
/* "Remember on this device" keeps the key, not the passphrase, and the key cannot be read out again */
const keyStore = (mode, f) => new Promise((ok, no) => { const o = indexedDB.open(KEYS, 1); o.onupgradeneeded = () => o.result.createObjectStore('k'); o.onerror = () => no(o.error); o.onsuccess = () => { const db = o.result, t = db.transaction('k', mode), q = f(t.objectStore('k')); t.oncomplete = () => { db.close(); ok(q.result); }; t.onerror = () => { db.close(); no(t.error); }; }; });
const forget = () => keyStore('readwrite', k => { k.delete('people'); return k.delete('key'); }).catch(() => {});

/* ------------------------------------------------------------------ state, kept in the address */
const DEF = {focus: 'EU', vs: 'USA', dim: '', kind: '', order: 'topic', ind: 'robotics_publications_share', brk: '', mode: '', idx: '', all: '', tab: 'companies', q: '', reg: '', w: '', r: '', px: '', sub: 'people', per: '', doc: 'data'};
let S = {view: 'benchmark', ...DEF};
let W = {dim: {}, row: {}, on: {}};           // weights: topic weights, indicator weights, indicator on/off
function readHash() {
  const [v, q] = location.hash.slice(1).split('?'), p = new URLSearchParams(q || '');
  S = {view: VIEWS.some(x => x[0] === v) ? v : 'benchmark', ...DEF};
  for (const k in DEF) if (p.has(k)) S[k] = p.get(k);
  if (!RG.includes(S.focus)) S.focus = 'EU';
  if (!RG.includes(S.vs) || S.vs === S.focus) S.vs = S.focus === 'USA' ? 'EU' : 'USA';
  W = {dim: {}, row: {}, on: {}};
  const wl = S.w ? S.w.split(',').map(Number) : [];
  D.dims.forEach((d, i) => { W.dim[d] = wl[i] >= 0 && wl[i] <= 3 ? wl[i] : 1; });
  D.rows.forEach(x => { W.row[x.id] = x.w; W.on[x.id] = x.score === 'Y'; });
  for (const t of (S.r || '').split(',')) { const m = /^(B\d\d):([\d.]+)$/.exec(t); if (m && W.row[m[1]] != null) { W.row[m[1]] = Math.min(10, +m[2]); W.on[m[1]] = +m[2] > 0; } }
}
function hash(over) {
  const x = {...S, ...over}, p = new URLSearchParams();
  for (const k in DEF) if (String(x[k]) !== DEF[k]) p.set(k, x[k]);
  const q = p.toString(); return '#' + x.view + (q ? '?' + q : '');
}
const keep = () => history.replaceState(null, '', hash());
function set(o) { Object.assign(S, o); keep(); }
function keepWeights() {
  S.w = D.dims.every(d => W.dim[d] === 1) ? '' : D.dims.map(d => W.dim[d]).join(',');
  S.r = D.rows.filter(x => W.on[x.id] !== (x.score === 'Y') || (W.on[x.id] && W.row[x.id] !== x.w)).map(x => x.id + ':' + (W.on[x.id] ? W.row[x.id] : 0)).join(',');
  keep();
}

/* ------------------------------------------------------------------ interview entries */
let IV = {data: [], ratings: []};
const str = (v, n) => String(v == null ? '' : v).slice(0, n || 600);
function okData(e) { const v = Number(e && e.value); return e && D.rows.some(x => x.id === e.row && !x.ratio) && ['EU27', 'EUR', 'USA', 'CHN', 'JPN', 'KOR', 'GBR', 'WLD'].includes(e.region) && e.value !== '' && e.value != null && isFinite(v)
  ? {row: e.row, region: e.region, value: v, period: str(e.period, 30), who: str(e.who, 80), type: str(e.type, 80), conf: str(e.conf, 1), note: str(e.note, 2000), use: !!e.use, from: e.from === 'workbook' ? 'workbook' : 'here'} : null; }
function okRating(e) { if (!e || !D.dims.includes(e.dim)) return null; const v = {}; for (const g of RG) { const n = Number((e.v || {})[g]); if (n >= 1 && n <= 5) v[g] = n; } return Object.keys(v).length ? {who: str(e.who, 80), type: str(e.type, 80), dim: e.dim, v, note: str(e.note, 2000), from: e.from === 'workbook' ? 'workbook' : 'here'} : null; }
const sane = o => ({data: (Array.isArray(o && o.data) ? o.data : []).map(okData).filter(Boolean), ratings: (Array.isArray(o && o.ratings) ? o.ratings : []).map(okRating).filter(Boolean)});
let storeOk = true;
function loadIV() { try { IV = sane(JSON.parse(localStorage.getItem(STORE) || '{}')); } catch (e) { IV = {data: [], ratings: []}; } }
function saveIV() { try { localStorage.setItem(STORE, JSON.stringify(IV)); storeOk = true; } catch (e) { storeOk = false; } }

/* ------------------------------------------------------------------ the benchmark itself */
const R = id => D.rows.find(x => x.id === id);
function overrides(x, g) {                    // an EU27 value wins over a Europe value, as in the workbook
  for (const r of g === 'EU' ? (x.covers === 'EUR' ? ['EU27', 'EUR'] : ['EU27']) : [g]) { const l = IV.data.filter(e => e.use && e.row === x.id && e.region === r); if (l.length) return l; }
  return [];
}
function val(x, g, desk) {
  if (x.ratio) { const a = val(R(x.ratio[0]), g, desk), b = val(R(x.ratio[1]), g, desk); return a == null || !b ? null : a / b * x.ratio[2]; }
  const o = desk ? [] : overrides(x, g); if (o.length) return mean(o.map(e => e.value));
  return x.v[g] == null ? null : x.v[g];
}
const touched = (x, g) => x.ratio ? touched(R(x.ratio[0]), g) || touched(R(x.ratio[1]), g) : overrides(x, g).length > 0;
function period(x, g) { if (x.ratio) return ''; return overrides(x, g).length ? 'interview' : (x.p || {})[g] || ''; }
const vals = x => RG.map(g => val(x, g)).filter(v => v != null);
const signed = x => vals(x).some(v => v < 0);
/* share of the best region, 0 to 1; null where a comparison would mislead */
function share(x, g) {
  const v = val(x, g), l = vals(x); if (v == null || l.length < 2 || x.better === '-' || x.comp === 'Low' || signed(x)) return null;
  if (x.better === 'Higher') { const m = Math.max(...l); return m > 0 ? v / m : null; }
  return v > 0 ? Math.min(...l) / v : 1;
}
const scored = x => W.on[x.id] && W.row[x.id] > 0 && !(x.proxy && S.px === '0') && x.better !== '-' && vals(x).length >= 3 && !signed(x);
function score(x, g) { const v = val(x, g), l = vals(x); if (v == null) return null; return x.better === 'Higher' ? v / Math.max(...l) * 100 : Math.min(...l) / v * 100; }
const isKind = (x, k) => !k || x.kind === k || (k === 'Relative' && x.kind !== 'Scale');
function dimScore(d, g, kind) {
  let a = 0, w = 0, n = 0;
  for (const x of D.rows) if (x.dim === d && isKind(x, kind) && scored(x)) { const v = score(x, g); if (v != null) { a += v * W.row[x.id]; w += W.row[x.id]; n++; } }
  return {v: w ? a / w : null, n};
}
/* overall score: only for regions with a score on every topic that has a weight */
function overall(kind) {
  const ds = D.dims.filter(d => W.dim[d] > 0 && RG.some(g => dimScore(d, g, kind).v != null)), out = {};
  for (const g of RG) {
    const p = ds.map(d => [d, dimScore(d, g, kind).v]), miss = p.filter(q => q[1] == null).map(q => q[0]);
    out[g] = {v: miss.length || !p.length ? null : p.reduce((t, q) => t + q[1] * W.dim[q[0]], 0) / p.reduce((t, q) => t + W.dim[q[0]], 0), miss, p: p.map(q => q[1])};
  }
  return {ds, out};
}
function stability(kind) {                    // 2,000 random topic weightings, same random numbers every time
  const {ds, out} = overall(kind), gs = RG.filter(g => out[g].v != null); if (gs.length < 2 || ds.length < 2) return null;
  let z = 20261223; const rnd = () => { z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const c = Object.fromEntries(gs.map(g => [g, gs.map(() => 0)])), N = 2000;
  for (let i = 0; i < N; i++) {
    const w = ds.map(() => -Math.log(1 - rnd())), t = gs.map(g => [g, out[g].p.reduce((a, v, j) => a + v * w[j], 0)]).sort((a, b) => b[1] - a[1]);
    t.forEach((q, j) => c[q[0]][j]++);
  }
  return {gs, c, N};
}
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'], cap = t => t[0].toUpperCase() + t.slice(1);
function stableText(z) { const pct = n => Math.round(n / z.N * 100) + '%', f = [...z.gs].sort((a, b) => z.c[b][0] - z.c[a][0])[0], t = z.c[S.focus], pos = t && t.indexOf(Math.max(...t)); return `${cap(the(f))} comes first in ${pct(z.c[f][0])} of all weightings` + (t && f !== S.focus ? `, ${the(S.focus)} is ${ORD[pos]} in ${pct(t[pos])}.` : '.') + (z.c[f][0] / z.N < .7 ? ' Who leads depends on what you find important.' : ''); }
const missText = o => { const m = RG.filter(g => o[g].v == null && o[g].miss.length); return m.length ? 'No overall score: ' + m.map(g => `${NM[g]} (nothing on ${o[g].miss.map(d => d.toLowerCase()).join(', ')})`).join('; ') + '.' : ''; };
function rating(d, g) { const l = IV.ratings.filter(e => e.dim === d && e.v[g]); return l.length ? {v: mean(l.map(e => e.v[g])), n: l.length} : null; }
/* gap between the focus region and the comparison region */
function gap(x) {
  const a = val(x, S.focus), b = val(x, S.vs); if (a == null || b == null) return {t: 'No data for ' + (a == null ? NM[S.focus] : NM[S.vs]), none: 1};
  if (x.comp === 'Low') return {t: 'Weak comparison', none: 1};
  if (x.better === '-' || x.dim === CONTEXT) return {t: b > 0 ? fmt(a / b) + '× ' + the(S.vs) : '', none: 1};
  if (/^% change/.test(x.unit)) return {t: fmt(Math.abs(a - b)) + ' points ' + (a >= b ? 'ahead' : 'behind'), s: a >= b ? 1 : -1};
  if (a <= 0 || b <= 0) return a === b ? {t: 'Level', s: 0} : {t: (a > b) === (x.better === 'Higher') ? 'Ahead' : 'Behind', s: (a > b) === (x.better === 'Higher') ? 1 : -1};
  if (signed(x)) return {t: a > b ? 'Ahead' : 'Behind', s: a > b ? 1 : -1};
  const r = x.better === 'Higher' ? a / b : b / a;
  if (r > 1 / 1.05 && r < 1.05) return {t: 'Level', s: 0, r};
  const f = q => (q >= 10 ? Math.round(q) : q.toFixed(1)) + '×';
  return r >= 1 ? {t: f(r) + ' ahead', s: 1, r} : {t: f(1 / r) + ' behind', s: -1, r};
}

/* then and now: how the distance between the two chosen regions has changed over about five years; null without a consistent series */
function moved(x) {
  const t = x.then, f = S.focus, u = S.vs; if (!t || x.better === '-' || [t.v0, t.v1].some(o => !(o[f] > 0) || !(o[u] > 0))) return null;
  const r = o => x.better === 'Higher' ? o[f] / o[u] : o[u] / o[f], a = r(t.v0), b = r(t.v1), c = b / a, up = c > 1.03, down = c < 1 / 1.03;
  const say = v => v > 1 / 1.05 && v < 1.05 ? 'level' : (v >= 1 ? v : 1 / v).toFixed(1) + '× ' + (v >= 1 ? 'ahead' : 'behind');
  return {a, b, s: up ? 1 : down ? -1 : 0, y: t.y0, t: !up && !down ? 'no change' : up ? (b < 1 / 1.05 ? 'catching up' : a < 1 ? 'caught up' : 'pulling ahead') : b > 1.05 ? 'lead shrinking' : a > 1.05 ? 'lead lost' : 'falling back', long: `${t.y0}: ${say(a)}. ${t.y1}: ${say(b)}.`};
}

/* ------------------------------------------------------------------ tooltip */
const tip = $('#tip');
function showTip(e, head, rows) {
  tip.replaceChildren(h('div', {class: 'h'}, head), ...rows.map(r => h('div', {class: 's'}, r.c && h('i', {style: {background: r.c}}), h('b', {}, r.v), h('span', {}, r.n))));
  tip.hidden = false; const b = tip.getBoundingClientRect(), x = e.clientX, y = e.clientY;
  tip.style.left = Math.max(6, x + 16 + b.width > innerWidth ? x - b.width - 14 : x + 16) + 'px'; tip.style.top = Math.max(6, Math.min(innerHeight - b.height - 6, y - b.height / 2)) + 'px';
}
const hideTip = () => { tip.hidden = true; };
addEventListener('scroll', hideTip, {passive: true, capture: true});

/* ------------------------------------------------------------------ charts (plain SVG, also used for PNG export) */
const LIGHT = {ink: '#1b1d21', muted: '#4f545c', surface: '#ffffff', grid: '#e7e4dc', axis: '#bdb8ac', mute: '#b9bcc2', c: ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'], w: '#8b9099'};
const theme = () => ({ink: cssv('--ink'), muted: cssv('--muted'), surface: cssv('--surface'), grid: cssv('--grid'), axis: cssv('--axis'), mute: cssv('--mutebar'), c: [1, 2, 3, 4, 5, 6, 7, 8].map(i => cssv('--c' + i)), w: cssv('--cw')});
const SLOT = {EU: 0, EU27: 0, USA: 1, CHN: 2, JPN: 3, KOR: 4, GBR: 5, EUR: 6};
const colour = (g, T) => g === 'WLD' ? T.w : SLOT[g] != null ? T.c[SLOT[g]] : T.c[7];
const FONT = 'Inter, system-ui, "Segoe UI", Arial, sans-serif';
const mctx = document.createElement('canvas').getContext('2d');
const tw = (t, px, bold) => { mctx.font = (bold ? '600 ' : '') + px + 'px ' + FONT; return mctx.measureText(t).width; };
const text = (x, y, t, a) => s('text', {x, y, 'font-family': FONT, 'font-size': 12.5, ...a}, t);
function ticks(lo, hi, n) { const st = (hi - lo) / n || 1, p = 10 ** Math.floor(Math.log10(st)), k = [1, 2, 2.5, 5, 10].find(m => m * p >= st) * p, o = []; for (let v = Math.ceil(lo / k - 1e-9) * k; v <= hi + k * 1e-9; v += k) o.push(Math.abs(v) < k * 1e-9 ? 0 : +v.toPrecision(12)); return o; }
const axisFmt = v => new Intl.NumberFormat('en', Math.abs(v) >= 1e4 ? {notation: 'compact', maximumFractionDigits: 1} : {maximumFractionDigits: 3}).format(v).replace('-', '\u2212');
const bar = (x0, x1, y, t, r, a) => { const w = x1 - x0, q = Math.min(r, Math.abs(w) / 2, t / 2), d = Math.sign(w) || 1; return s('path', {d: `M${x0},${y}H${x1 - d * q}Q${x1},${y} ${x1},${y + q}V${y + t - q}Q${x1},${y + t} ${x1 - d * q},${y + t}H${x0}Z`, ...a}); };

function lineChart(series, ctx, o, T, w) {     // series: {key, name, pts: [{x, y, n, f}]}; ctx: grey background lines
  const every = [...series, ...ctx].flatMap(q => q.pts), narrow = w < 560; if (!every.length) return null;
  let xs = [...new Set(every.map(p => p.x))].sort((a, b) => a - b), x0 = xs[0], x1 = xs[xs.length - 1]; if (x0 === x1) { x0--; x1++; }
  let lo = Math.min(...every.map(p => p.y)), hi = Math.max(...every.map(p => p.y)); if (lo > 0 && (lo < hi * .5 || o.zero)) lo = 0; if (hi < 0) hi = 0; if (lo === hi) { lo -= 1; hi += 1; }
  const yt = ticks(lo, hi, 5), st = yt.length > 1 ? yt[1] - yt[0] : 1; if (yt[yt.length - 1] < hi) yt.push(+(yt[yt.length - 1] + st).toPrecision(12)); if (yt[0] > lo) yt.unshift(+(yt[0] - st).toPrecision(12)); lo = yt[0]; hi = yt[yt.length - 1];
  const H = narrow ? 300 : 380, ml = Math.max(...yt.map(t => tw(axisFmt(t), 12.5))) + 12, mr = narrow ? 14 : Math.max(20, ...series.map(q => tw(q.name, 12.5, 1))) + 26, mt = 12, mb = 30;
  const X = v => ml + (v - x0) / (x1 - x0) * (w - ml - mr), Y = v => mt + (hi - v) / (hi - lo) * (H - mt - mb);
  const svg = s('svg', {viewBox: `0 0 ${w} ${H}`, width: w, height: H, role: 'img', tabindex: 0, 'aria-label': o.label});
  for (const t of yt) svg.append(s('line', {x1: ml, x2: w - mr, y1: Y(t), y2: Y(t), stroke: t === 0 ? T.axis : T.grid, 'stroke-width': 1}), text(ml - 8, Y(t) + 4, axisFmt(t), {'text-anchor': 'end', fill: T.muted}));
  const step = Math.max(1, Math.ceil((x1 - x0) / ((w - ml - mr) / 52))); for (let y = x1; y >= x0; y -= step) svg.append(text(X(y), H - 8, String(y), {'text-anchor': 'middle', fill: T.muted}));
  const path = pts => pts.map((p, i) => (i ? 'L' : 'M') + X(p.x).toFixed(1) + ',' + Y(p.y).toFixed(1)).join('');
  for (const q of ctx) svg.append(s('path', {d: path(q.pts), fill: 'none', stroke: T.mute, 'stroke-width': 1, opacity: .7}));
  const ends = [];
  for (const q of series) {
    const c = colour(q.key, T), k = q.pts.findIndex(p => p.f), solid = k < 0 ? q.pts : q.pts.slice(0, k), fc = k < 0 ? [] : q.pts.slice(Math.max(0, k - 1));
    if (solid.length > 1) svg.append(s('path', {d: path(solid), fill: 'none', stroke: c, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round'}));
    if (fc.length > 1) svg.append(s('path', {d: path(fc), fill: 'none', stroke: c, 'stroke-width': 2, 'stroke-dasharray': '2 5', 'stroke-linecap': 'round'}));
    const e = q.pts[q.pts.length - 1]; svg.append(s('circle', {cx: X(e.x), cy: Y(e.y), r: 4, fill: e.f ? T.surface : c, stroke: e.f ? c : T.surface, 'stroke-width': 2}));
    if (q.pts.length === 1 || solid.length === 1) for (const p of q.pts.slice(0, -1)) svg.append(s('circle', {cx: X(p.x), cy: Y(p.y), r: 4, fill: c, stroke: T.surface, 'stroke-width': 2}));
    ends.push({q, c, x: X(e.x), y: Y(e.y), ly: Y(e.y)});
  }
  if (!narrow) {                               // names at the line ends, spread apart, with a leader where they moved
    ends.sort((a, b) => a.y - b.y); for (let i = 1; i < ends.length; i++) ends[i].ly = Math.max(ends[i].ly, ends[i - 1].ly + 16);
    const over = ends.length ? ends[ends.length - 1].ly - (H - mb) : 0; if (over > 0) { ends[ends.length - 1].ly -= over; for (let i = ends.length - 2; i >= 0; i--) ends[i].ly = Math.min(ends[i].ly, ends[i + 1].ly - 16); }
    for (const e of ends) { if (Math.abs(e.ly - e.y) > 3 || e.x < w - mr - 2) svg.append(s('path', {d: `M${e.x + 6},${e.y}L${w - mr + 12},${e.ly}`, stroke: T.axis, 'stroke-width': 1, fill: 'none'})); svg.append(text(w - mr + 16, e.ly + 4, e.q.name, {fill: T.ink, 'font-weight': e.q.key === o.focus ? 600 : 400})); }
  }
  if (o.still) return svg;
  const cross = s('line', {y1: mt, y2: H - mb, stroke: T.axis, 'stroke-width': 1, visibility: 'hidden'}), dots = s('g', {}); svg.append(cross, dots); let at = xs.length - 1;
  const show = (i, e) => {
    at = i; const y = xs[i]; cross.setAttribute('x1', X(y)); cross.setAttribute('x2', X(y)); cross.setAttribute('visibility', 'visible'); dots.replaceChildren();
    const l = series.map(q => ({q, p: q.pts.find(p => p.x === y)})).filter(z => z.p).sort((a, b) => b.p.y - a.p.y);
    for (const z of l) dots.append(s('circle', {cx: X(y), cy: Y(z.p.y), r: 4, fill: colour(z.q.key, T), stroke: T.surface, 'stroke-width': 2}));
    showTip(e, String(y), l.map(z => ({c: colour(z.q.key, T), v: fmt(z.p.y), n: z.q.name + (z.p.f ? ', forecast' : '') + (z.p.n > 1 ? `, mean of ${z.p.n} records` : '')})));
  };
  const off = () => { cross.setAttribute('visibility', 'hidden'); dots.replaceChildren(); hideTip(); };
  const near = e => { const b = svg.getBoundingClientRect(), v = x0 + ((e.clientX - b.left) / b.width * w - ml) / (w - ml - mr) * (x1 - x0); return xs.reduce((k, x, i) => Math.abs(x - v) < Math.abs(xs[k] - v) ? i : k, 0); };
  svg.addEventListener('pointermove', e => show(near(e), e)); svg.addEventListener('pointerdown', e => show(near(e), e)); svg.addEventListener('pointerleave', off); svg.addEventListener('blur', off);
  svg.addEventListener('keydown', e => { const m = {ArrowLeft: -1, ArrowRight: 1}[e.key]; if (!m) return; e.preventDefault(); const i = Math.max(0, Math.min(xs.length - 1, at + m)), b = svg.getBoundingClientRect(); show(i, {clientX: b.left + X(xs[i]) / w * b.width, clientY: b.top + 60}); });
  return svg;
}

function barChart(rows, o, T, w) {             // rows: {key, name, v, sub}
  if (!rows.length) return null;
  const rh = 30, H = rows.length * rh + 6, vt = r => fmt(r.v), ml = Math.min(w * .42, Math.max(...rows.map(r => tw(r.name, 13, 1))) + 14);
  const hi = Math.max(0, ...rows.map(r => r.v)), lo = Math.min(0, ...rows.map(r => r.v)), room = Math.max(...rows.map(r => tw(vt(r) + (r.sub ? '  ' + r.sub : ''), 12.5, 1))) + 14, l0 = ml + (lo < 0 ? room : 0), span = Math.max(30, w - l0 - room);
  const X = v => l0 + (v - lo) / (hi - lo || 1) * span, svg = s('svg', {viewBox: `0 0 ${w} ${H}`, width: w, height: H, role: 'img', 'aria-label': o.label});
  rows.forEach((r, i) => {
    const y = i * rh + 3, on = r.key === o.focus, g = s('g', {}); g.append(s('rect', {x: 0, y, width: w, height: rh, fill: 'transparent'}));
    g.append(text(ml - 10, y + 19, r.name, {'text-anchor': 'end', 'font-size': 13, fill: T.ink, 'font-weight': on ? 600 : 400}), bar(X(0), X(r.v), y + 6, 18, 4, {fill: on || o.all ? T.c[0] : T.mute}));
    const v = text(r.v < 0 ? X(r.v) - 7 : X(r.v) + 7, y + 19, '', {'text-anchor': r.v < 0 ? 'end' : 'start', fill: T.ink}); v.append(s('tspan', {'font-weight': 600}, vt(r)), r.sub ? s('tspan', {fill: T.muted, dx: 6}, r.sub) : ''); g.append(v); svg.append(g);
    if (!o.still) { g.addEventListener('pointermove', e => showTip(e, r.name, [{v: fmt(r.v) + ' ' + (o.unit || ''), n: r.tip || r.sub || ''}])); g.addEventListener('pointerleave', hideTip); }
  });
  svg.append(s('line', {x1: X(0), x2: X(0), y1: 3, y2: H - 3, stroke: T.axis, 'stroke-width': 1})); return svg;
}

function dumbbell(rows, o, T, w) {             // rows: {name, a, b, thin}; scale 0 to 100
  const narrow = w < 560, ml = Math.min(w * .4, Math.max(...rows.map(r => tw(r.name, 13))) + 16), rh = 34, top = 8, H = top + rows.length * rh + 26, X = v => ml + v / 100 * (w - ml - 34);
  const svg = s('svg', {viewBox: `0 0 ${w} ${H}`, width: w, height: H, role: 'img', 'aria-label': o.label});
  for (const t of [0, 25, 50, 75, 100]) svg.append(s('line', {x1: X(t), x2: X(t), y1: top, y2: H - 22, stroke: t ? T.grid : T.axis, 'stroke-width': 1}), text(X(t), H - 6, String(t), {'text-anchor': 'middle', fill: T.muted}));
  const ca = colour(o.focus, T), cb = colour(o.vs, T);
  rows.forEach((r, i) => {
    const y = top + i * rh + rh / 2, g = s('g', {}); g.append(s('rect', {x: 0, y: y - rh / 2, width: w, height: rh, fill: 'transparent'}), text(ml - 12, y + 4, narrow && r.name.length > 20 ? r.name.replace(/ & .*/, '') : r.name, {'text-anchor': 'end', 'font-size': 13, fill: r.thin ? T.muted : T.ink, 'font-style': r.thin ? 'italic' : 'normal'}));
    if (r.a != null && r.b != null) g.append(s('line', {x1: X(r.a), x2: X(r.b), y1: y, y2: y, stroke: T.mute, 'stroke-width': 2}));
    for (const [v, c, f] of [[r.b, cb, 0], [r.a, ca, 1]]) if (v != null) { g.append(s('circle', {cx: X(v), cy: y, r: 6, fill: c, stroke: T.surface, 'stroke-width': 2})); const other = f ? r.b : r.a, left = other != null && v < other; g.append(text(X(v) + (left ? -11 : 11), y + 4, String(Math.round(v)), {'text-anchor': left ? 'end' : 'start', fill: T.ink, 'font-weight': f ? 600 : 400})); }
    svg.append(g); if (!o.still) { g.addEventListener('pointermove', e => showTip(e, r.name + (r.thin ? ' (one or two indicators only)' : ''), [{c: ca, v: r.a == null ? '–' : r.a.toFixed(0), n: NM[o.focus]}, {c: cb, v: r.b == null ? '–' : r.b.toFixed(0), n: NM[o.vs]}])); g.addEventListener('pointerleave', hideTip); }
  });
  return svg;
}

const plots = new Set();
function plot(draw) {                          // draws at the real width and again when it changes
  const box = h('div', {class: 'plot'}); let last = 0;
  const go = () => { const w = Math.round(box.clientWidth); if (!w || !box.isConnected) return; if (Math.abs(w - last) < 2) return; last = w; box.replaceChildren(draw(theme(), w) || h('p', {class: 'mut'}, 'No values to show.')); };
  const ro = new ResizeObserver(go); ro.observe(box); box.redraw = () => { last = 0; go(); }; box.end = () => ro.disconnect(); plots.add(box); return box;
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => plots.forEach(p => p.isConnected && p.redraw()));
function wrapText(t, px, max, bold) { const o = []; let l = ''; for (const w of t.split(' ')) { if (l && tw(l + ' ' + w, px, bold) > max) { o.push(l); l = w; } else l = l ? l + ' ' + w : w; } if (l) o.push(l); return o; }
function png(name, title, sub, foot, draw) {   // light picture for slides, twice the size
  const w = 960, p = 28, inner = draw(LIGHT, w - 2 * p); if (!inner) return; let y = p + 18; const all = s('svg', {xmlns: 'http://www.w3.org/2000/svg'}), bg = s('rect', {width: w, fill: '#ffffff'}); all.append(bg);
  for (const l of wrapText(title, 21, w - 2 * p, 1)) { all.append(text(p, y, l, {'font-size': 21, 'font-weight': 600, fill: LIGHT.ink})); y += 27; }
  for (const l of wrapText(sub, 14, w - 2 * p)) { all.append(text(p, y, l, {'font-size': 14, fill: LIGHT.muted})); y += 20; }
  inner.setAttribute('x', p); inner.setAttribute('y', y); all.append(inner); y += +inner.getAttribute('height') + 24;
  for (const l of wrapText(foot, 11.5, w - 2 * p).slice(0, 4)) { all.append(text(p, y, l, {'font-size': 11.5, fill: LIGHT.muted})); y += 16; }
  y += 10; for (const [k, v] of [['width', w], ['height', y], ['viewBox', `0 0 ${w} ${y}`]]) all.setAttribute(k, v); bg.setAttribute('height', y);
  const im = new Image(); im.onload = () => { const c = h('canvas', {width: w * 2, height: y * 2}), x = c.getContext('2d'); x.scale(2, 2); x.drawImage(im, 0, 0, w, y); c.toBlob(b => save(name + '.png', b)); };
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(all));
}

/* ------------------------------------------------------------------ observations */
function needObs() { return obsP || (obsP = get('observations').then(o => {
  o.by = new Map(); o.name = new Map(o.ind.map((x, i) => [x[0], i])); o.rows.forEach(r => { let l = o.by.get(r[0]); if (!l) o.by.set(r[0], l = []); l.push(r); }); return OBS = o;
}).catch(e => { obsP = null; throw e; })); }
const needDir = () => dirP || (dirP = get('directory').then(d => DIR = d).catch(e => { dirP = null; throw e; }));
const PUB = r => OBS.src[r[9]] || ['', 'Own calculation', '', ''];
const geoName = g => ({EU27: 'EU', EUR: 'Europe', USA: 'US', GBR: 'UK', WLD: 'World', ROW: 'Mixed group', ASIA: 'Asia', NAM: 'North America', AMERICAS: 'Americas'})[g] || D.regions[g] || g;
function seriesOf(i, brk) {                    // yearly values per region
  const out = {};
  for (const r of OBS.by.get(i) || []) { if (OBS.brk[r[1]] !== brk || !/^(19|20)\d\d$/.test(OBS.per[r[3]])) continue; const g = OBS.geo[r[2]], y = +OBS.per[r[3]], f = ['forecast', 'target', 'announced'].includes(OBS.typ[r[6]]); ((out[g] = out[g] || {})[y] = out[g][y] || []).push([r[4], f]); }
  for (const g in out) out[g] = Object.keys(out[g]).map(Number).sort((a, b) => a - b).map(y => { const l = out[g][y], real = l.filter(q => !q[1]), u = real.length ? real : l; return {x: y, y: mean(u.map(q => q[0])), n: u.length, f: !real.length}; });
  return out;
}
const periodKey = p => { const y = (p.match(/(?:19|20)\d\d/g) || ['0']).pop(), m = /(?:H|Q)([1-4])/.exec(p); return +y + (m ? m[1] / 10 : .9); };
function latestOf(i, brk) {
  const out = {};
  for (const r of OBS.by.get(i) || []) { if (OBS.brk[r[1]] !== brk || ['forecast', 'target', 'announced'].includes(OBS.typ[r[6]])) continue; const g = OBS.geo[r[2]], p = OBS.per[r[3]], k = periodKey(p); if (!out[g] || k > out[g].k) out[g] = {k, p, l: [r[4]]}; else if (p === out[g].p) out[g].l.push(r[4]); }
  return Object.entries(out).map(([g, o]) => ({g, v: mean(o.l), p: o.p, n: o.l.length}));
}
function sourceList(rows, limit) {
  const box = h('div', {}), one = r => { const p = PUB(r); return h('div', {class: 'src'},
    h('div', {class: 't'}, h('span', {}, h('b', {}, geoName(OBS.geo[r[2]])), ' ', OBS.per[r[3]], OBS.brk[r[1]] ? ', ' + OBS.brk[r[1]] : ''), h('b', {class: 'num'}, fmt(r[4]) + ' ' + OBS.unit[r[5]])),
    h('p', {}, link(p[3], p[0] || p[1]), p[0] && p[1] ? ', ' + p[1] : '', p[2] ? ', ' + p[2] : ''),
    r[11] && h('p', {}, h('q', {}, r[11])), r[12] && h('p', {class: 'mut'}, 'As published: ' + r[12]), r[10] > 0 && OBS.note[r[10]] && h('p', {class: 'mut'}, OBS.note[r[10]]),
    h('p', {class: 'mut small'}, 'Reliability ' + GRADE[r[7]] + '. ' + OBS.ev[r[8]] + '.' + (r[13] ? ' Sources disagree by more than 2%.' : ''))); };
  const draw = n => { box.replaceChildren(...rows.slice(0, n).map(one)); if (rows.length > n) box.append(h('p', {}, h('button', {class: 'btn sm', type: 'button', onclick: () => draw(n + 60)}, `Show more (${rows.length - n} left)`))); };
  draw(limit || 12); return box;
}

/* ------------------------------------------------------------------ view: benchmark */
const kindList = [['', 'All kinds'], ['Scale', 'Scale (grows with size)'], ['Intensity', 'Intensity (relative to size)'], ['Quality', 'Quality'], ['Momentum', 'Change'], ['Context', 'Context']];
const regionCtl = (label, key) => field(label, select(RG.filter(g => key === 'focus' || g !== S.focus).map(g => [g, NM[g]]), S[key], v => { const o = {[key]: v}; if (key === 'focus' && v === S.vs) o.vs = S.focus; set(o); render(); }));
const PHONE = () => h('p', {class: 'phone mut small', style: {margin: '.6rem 0 0'}}, 'On a small screen only the two chosen regions are shown.');
const tint = v => v == null ? null : {background: `color-mix(in srgb, var(--heat) ${Math.round(5 + 45 * Math.max(0, Math.min(1, v)))}%, transparent)`};
function vBenchmark(ctl, out) {
  add(ctl, regionCtl('Region', 'focus'), regionCtl('Compare with', 'vs'), field('Topic', select([['', 'All topics'], ...D.dims.filter(d => D.rows.some(x => x.dim === d)).map(d => [d, d])], S.dim, v => { set({dim: v}); draw(); })),
    field('Kind', select(kindList, S.kind, v => { set({kind: v}); draw(); })), field('Order', select([['topic', 'By topic'], ['lead', 'Biggest lead first'], ['lag', 'Biggest gap first'], ['up', 'Gaining most'], ['down', 'Losing most']], S.order, v => { set({order: v}); draw(); })),
    h('button', {class: 'btn', type: 'button', onclick: () => saveCsv('benchmark.csv', [['ID', 'Topic', 'Indicator', 'Unit', 'Kind', 'Comparability', 'Proxy for', ...ALL.map(g => NM[g]), ...ALL.map(g => 'Period ' + NM[g]), 'Note'], ...pick().map(x => [x.id, x.dim, x.name, x.unit, x.kind, x.comp, x.proxy, ...ALL.map(g => val(x, g)), ...ALL.map(g => period(x, g)), x.note])])}, 'Download CSV'));
  const pick = () => D.rows.filter(x => (!S.dim || x.dim === S.dim) && (!S.kind || x.kind === S.kind));
  const tiles = h('div', {class: 'tiles', role: 'group', 'aria-label': 'Head to head'}), trend = h('p', {class: 'dirline'}), body = h('div', {}); add(out, tiles, trend, body);
  function draw() {
    tiles.replaceChildren(...RG.filter(g => g !== S.focus).map(g => {
      const keepVs = S.vs; let a = 0, e = 0, b = 0; S.vs = g; for (const x of D.rows) if (scored(x) && x.dim !== CONTEXT && x.comp !== 'Low') { const q = gap(x); if (q.none) continue; q.s > 0 ? a++ : q.s < 0 ? b++ : e++; } S.vs = keepVs; const n = a + b + e;
      return h('button', {class: 'tile', type: 'button', 'aria-pressed': String(g === S.vs), onclick: () => { set({vs: g}); render(); }}, h('span', {class: 'l'}, `${NM[S.focus]} against ${the(g)}`), h('span', {class: 'v'}, `${a} `, h('small', {}, `of ${n} ahead`)), h('span', {class: 'split', 'aria-hidden': 'true'}, a > 0 && h('i', {class: 'a', style: {flex: a}}), e > 0 && h('i', {class: 'e', style: {flex: e}}), b > 0 && h('i', {class: 'b', style: {flex: b}})), h('span', {class: 'l'}, `${e ? e + ' level, ' : ''}${b} behind`)); }));
    const mv = D.rows.filter(x => x.dim !== CONTEXT).map(moved).filter(Boolean), up = mv.filter(m => m.s > 0).length, dn = mv.filter(m => m.s < 0).length;
    trend.textContent = mv.length ? `Direction: over about five years ${the(S.focus)} has gained on ${the(S.vs)} on ${up} and lost ground on ${dn} of the ${mv.length} indicators with a consistent series.` : '';
    const cols = [S.focus, ...RG.filter(g => g !== S.focus), 'WLD'], cls = g => 'c' + (g === S.focus ? ' foc' : g === S.vs ? ' vs' : ' oth'), tb = h('tbody', {});
    let rows = pick(), lead = x => { const q = gap(x); return q.none || q.r == null ? null : Math.log(q.r); };
    if (S.order === 'up' || S.order === 'down') { const d = S.order === 'up' ? 1 : -1; rows = rows.map(x => [x, moved(x)]).filter(q => q[1]).map(q => [q[0], Math.log(q[1].b / q[1].a)]).sort((p, q) => d * (q[1] - p[1])).map(q => q[0]); }
    else if (S.order !== 'topic') { const u = rows.map(x => [x, lead(x)]).filter(q => q[1] != null).sort((p, q) => S.order === 'lead' ? q[1] - p[1] : p[1] - q[1]); rows = u.map(q => q[0]); }
    let dim = null;
    for (const x of rows) {
      if (S.order === 'topic' && x.dim !== dim) { dim = x.dim; tb.append(h('tr', {class: 'grp'}, h('th', {colspan: 9, scope: 'colgroup'}, dim))); }
      const m = moved(x), q = gap(x), len = q.r ? Math.min(1, Math.abs(Math.log10(q.r))) * 50 : 0, p = period(x, S.focus);
      tb.append(h('tr', {class: 'it', onclick: () => openRow(x)}, h('th', {scope: 'row'}, h('button', {class: 'nm', type: 'button', onclick: e => { e.stopPropagation(); openRow(x); }}, x.name), x.proxy && [' ', h('span', {class: 'px'}, 'Proxy')], h('small', {}, x.unit + (p ? ' · ' + p : '') + (x.covers === 'EUR' ? ' · Europe, not only the EU' : x.covers === 'DEU' ? ' · Germany stands for the EU' : '') + (x.comp === 'Low' ? ' · weak comparison' : ''))),
        cols.map(g => { const v = val(x, g), t = g === 'WLD' ? null : share(x, g); return h('td', {class: 'r ' + (g === 'WLD' ? 'c oth wld' : cls(g))}, h('span', {class: 'cell num' + (v == null ? ' none' : '') + (touched(x, g) ? ' ivm' : ''), style: tint(t), title: touched(x, g) ? 'From your interviews' : null}, fmt(v))); }),
        h('td', {}, h('div', {class: 'gap'}, h('span', {class: 'gb', 'aria-hidden': 'true'}, len > 0 && h('i', {class: q.s > 0 ? 'a' : 'b', style: {width: len + '%'}})), h('span', {class: 't' + (q.none ? ' mut' : '')}, q.t, m && h('small', {class: 'mv' + (m.s > 0 ? ' up' : m.s < 0 ? ' dn' : ''), title: `Since ${m.y}`}, m.t))))));
    }
    const head = h('thead', {}, h('tr', {}, h('th', {scope: 'col'}, 'Indicator'), cols.map(g => h('th', {scope: 'col', class: 'r ' + (g === 'WLD' ? 'c oth wld' : cls(g))}, NM[g])), h('th', {scope: 'col'}, `${NM[S.focus]} against ${the(S.vs)}`)));
    body.replaceChildren(rows.length ? h('div', {class: 'tw'}, h('table', {class: 'bm'}, head, tb)) : h('p', {class: 'mut'}, 'No indicator matches this selection.'), PHONE(),
      h('p', {class: 'key'}, h('span', {}, h('span', {class: 'sw'}), 'Darker = closer to the best region'), h('span', {class: 'bars'}, 'Bars: longer = bigger distance, full length = 10 times or more'), IV.data.some(e => e.use) && h('span', {}, h('span', {class: 'dot'}), 'From your interviews')),
      h('p', {class: 'mut small'}, 'The tiles count only the indicators that are used in the scorecard. Values within 5% count as level. Select an indicator for its sources and history.' + (S.order === 'topic' ? '' : S.order === 'up' || S.order === 'down' ? ' Only indicators with a consistent series over about five years.' : ' Indicators without a fair ratio are left out in this order.')));
  }
  draw();
}

/* ------------------------------------------------------------------ indicator panel */
const drawer = $('#drawer'), shade = $('#shade'); let back = null;
function closeRow() { if (drawer.hidden) return; drawer.hidden = shade.hidden = true; document.body.style.overflow = ''; hideTip(); if (back && back.isConnected) back.focus(); }
shade.addEventListener('click', closeRow);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeRow(); });   // also when a button that had the focus is switched off
drawer.addEventListener('keydown', e => { if (e.key === 'Tab') { const l = [...drawer.querySelectorAll('a[href],button,select,input,textarea,summary,[tabindex="0"]')].filter(n => n.offsetParent); if (!l.length) return; if (e.shiftKey && document.activeElement === l[0]) { e.preventDefault(); l[l.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === l[l.length - 1]) { e.preventDefault(); l[0].focus(); } } });
function panel(title, ...kids) {              // the same drawer for the report form and for a person
  const again = !drawer.hidden; if (!again) back = document.activeElement; fill(drawer, h('button', {class: 'btn x', type: 'button', 'aria-label': 'Close', onclick: closeRow}, '×'), h('h2', {id: 'dr-h'}, title), kids);
  drawer.hidden = shade.hidden = false; document.body.style.overflow = 'hidden'; drawer.scrollTop = 0; drawer.querySelector('.x').focus();
}
function openRow(x) {
  back = document.activeElement; const wasOpen = !drawer.hidden, focus = S.focus, foot = 'Source: ', later = h('div', {}, h('p', {class: 'mut'}, 'Loading sources…'));
  const rows = RG.map(g => ({key: g, name: NM[g], v: val(x, g), sub: period(x, g)})).filter(r => r.v != null).sort((a, b) => x.better === 'Lower' ? a.v - b.v : b.v - a.v), same = new Set(rows.map(r => r.sub)).size === 1; if (same) rows.forEach(r => { r.tip = r.sub; r.sub = ''; });
  const cov = x.covers === 'EUR' ? ' The EU value covers Europe as a whole.' : x.covers === 'DEU' ? ' The EU value is that of Germany.' : '', year = same && rows[0] && rows[0].tip ? ', ' + rows[0].tip : '', draw = still => (T, w) => barChart(rows, {focus, unit: x.unit, label: `${x.name}: ` + rows.map(r => `${r.name} ${fmt(r.v)}`).join(', '), still}, T, w);
  const wv = val(x, 'WLD'), qs = D.guide.filter(q => (q.rows || '').split('; ').includes(x.id));
  fill(drawer, h('button', {class: 'btn x', type: 'button', 'aria-label': 'Close', onclick: closeRow}, '×'), h('h2', {id: 'dr-h'}, x.name),
    h('p', {class: 'mut'}, x.unit + year + (x.better === 'Lower' ? ' · lower is better' : '') + ' · ' + COMP[x.comp]), x.proxy && h('p', {}, h('b', {}, `Proxy for ${x.proxy}. `), 'No public robotics figure covers the regions fairly, so this broader number stands in for it.'), h('p', {}, x.note), plot(draw(false)), wv != null && h('p', {class: 'mut'}, `World: ${fmt(wv)} ${x.unit}${period(x, 'WLD') ? ' (' + period(x, 'WLD') + ')' : ''}`),
    h('div', {class: 'row'}, h('button', {class: 'btn sm', type: 'button', onclick: () => png('benchmark-' + x.id, x.name, x.unit + year + '.' + cov, foot + srcText(x), draw(true))}, 'Save as picture'), !x.ratio && h('button', {class: 'btn sm', type: 'button', onclick: () => { pre = {row: x.id}; closeRow(); go({view: 'interviews', sub: 'enter'}); }}, 'Add an interview value')), later);
  drawer.hidden = shade.hidden = false; document.body.style.overflow = 'hidden'; drawer.scrollTop = 0; drawer.querySelector('.x').focus(); plots.forEach(p => p.redraw && drawer.contains(p) && p.redraw());
  if (wasOpen) back = null;
  needObs().then(() => { later.replaceChildren(...[
    x.ratio && [h('h3', {}, 'How it is calculated'), h('p', {}, h('button', {class: 'link', onclick: () => openRow(R(x.ratio[0]))}, R(x.ratio[0]).name), ' divided by ', h('button', {class: 'link', onclick: () => openRow(R(x.ratio[1]))}, R(x.ratio[1]).name.toLowerCase()), x.ratio[2] !== 1 ? `, times ${x.ratio[2]}` : '', '.')],
    movedIn(x), trendIn(x), ivIn(x), qs.length > 0 && [h('h3', {}, 'Ask in interviews'), ...qs.map(q => h('p', {}, q.q, ' ', h('span', {class: 'mut'}, q.who))), whoFor(qs.map(q => q.id))],
    !x.ratio && [h('h3', {}, 'Sources'), sourceList(OBS.rows.filter(r => r[14] === x.id).sort((a, b) => order(OBS.geo[a[2]]) - order(OBS.geo[b[2]])), 20)]].flat(3).filter(Boolean)); plots.forEach(p => drawer.contains(p) && p.redraw()); }).catch(e => later.replaceChildren(h('p', {class: 'msg bad'}, e.message)));
}
const order = g => { const i = ['EU27', 'EUR', 'USA', 'CHN', 'JPN', 'KOR', 'GBR', 'WLD'].indexOf(g); return i < 0 ? 99 : i; };
function srcText(x) { const l = x.ratio ? x.ratio.slice(0, 2) : [x.id]; if (!OBS) return 'see Physical AI benchmark'; return [...new Set(OBS.rows.filter(r => l.includes(r[14])).map(r => PUB(r)[1]))].slice(0, 6).join('; ') + '. Physical AI benchmark, data as of 23 December 2026.' + (RG.some(g => touched(x, g)) ? ' Includes values from interviews.' : ''); }
function movedIn(x) {
  if (!x.then) return null; const l = RG.filter(g => x.then.v0[g] != null), m = moved(x);
  return [h('h3', {}, `${x.then.y0} and ${x.then.y1}`), x.then.unit !== x.unit && h('p', {class: 'mut'}, 'Shown as ' + x.then.unit + ', ' + (x.then.why || 'because totals of different years do not compare well') + '.'), m && h('p', {}, `${NM[S.focus]} against ${the(S.vs)}: ${m.long}`), h('table', {}, h('thead', {}, h('tr', {}, h('th', {scope: 'col'}, 'Region'), h('th', {scope: 'col', class: 'r'}, String(x.then.y0)), h('th', {scope: 'col', class: 'r'}, String(x.then.y1)), h('th', {scope: 'col', class: 'r'}, 'Change'))),
    h('tbody', {}, l.map(g => { const a = x.then.v0[g], b = x.then.v1[g], pt = /%/.test(x.then.unit); return h('tr', {}, h('th', {scope: 'row'}, NM[g]), h('td', {class: 'r'}, fmt(a)), h('td', {class: 'r'}, fmt(b)), h('td', {class: 'r'}, a > 0 ? (b >= a ? '+' : '\u2212') + (pt ? fmt(Math.abs(b - a)) + ' points' : Math.round(Math.abs(b / a - 1) * 100) + '%') : '')); })))];
}
function trendIn(x) {
  if (!x.ind) return null; const i = OBS.name.get(x.ind), se = seriesOf(i, ''), eu = ['EUR', 'DEU'].includes(x.covers) ? x.covers : 'EU27', keys = [eu, 'USA', 'CHN', 'JPN', 'KOR', 'GBR'].filter(g => (se[g] || []).length > 2); if (!keys.length) return null;
  const l = keys.map(g => ({key: g, name: geoName(g), pts: se[g]}));
  return [h('h3', {}, 'Over time'), h('p', {class: 'mut small'}, OBS.ind[i][4]), l.length > 1 && h('div', {class: 'legend'}, l.map(q => h('span', {class: 'row small'}, h('i', {style: {background: colour(q.key, theme())}}), q.name))), plot((T, w) => lineChart(l, [], {focus: eu, label: x.name + ' over time'}, T, w)), h('p', {}, h('button', {class: 'btn sm', type: 'button', onclick: () => { closeRow(); go({view: 'trends', ind: x.ind, brk: '', mode: ''}); }}, 'Open in Trends'))];
}
function ivIn(x) { const l = IV.data.filter(e => e.row === x.id); return l.length ? [h('h3', {}, 'From your interviews'), ...l.map(e => h('p', {}, h('b', {}, `${geoName(e.region)} ${fmt(e.value)}`), ` ${e.period} · ${e.who || 'no code'}${e.type ? ', ' + e.type : ''}${e.use ? '' : ' · not used'}`, e.note && h('span', {class: 'mut'}, ' ' + e.note)))] : null; }

/* ------------------------------------------------------------------ view: scorecard */
let openDims = new Set();
function vScorecard(ctl, out) {
  const changed = h('button', {class: 'btn', type: 'button', onclick: () => { for (const d of D.dims) W.dim[d] = 1; for (const x of D.rows) { W.row[x.id] = x.w; W.on[x.id] = x.score === 'Y'; } S.px = ''; keepWeights(); render(); }}, 'Reset weights');
  const copy = h('button', {class: 'btn', type: 'button', onclick: async () => { try { await navigator.clipboard.writeText(location.href); copy.textContent = 'Link copied'; } catch (e) { copy.textContent = 'Copy the address instead'; } setTimeout(() => { copy.textContent = 'Copy link with these weights'; }, 2000); }}, 'Copy link with these weights');
  add(ctl, regionCtl('Region', 'focus'), regionCtl('Compare with', 'vs'), field('Kind of indicator', select(kindList.slice(0, 4), ['Scale', 'Intensity', 'Quality'].includes(S.kind) ? S.kind : '', v => { set({kind: v}); render(); })), field('Score based on', select([['', 'Robot figures and proxies'], ['0', 'Robot figures only']], S.px, v => { set({px: v}); render(); })), changed, copy, h('button', {class: 'btn main', type: 'button', onclick: openReport}, 'Create report (PDF)'));
  const kind = ['Scale', 'Intensity', 'Quality'].includes(S.kind) ? S.kind : '', ds = D.dims.filter(d => D.rows.some(x => x.dim === d)), upd = [], tb = h('tbody', {});
  const oth = g => g === S.focus || g === S.vs ? '' : ' oth', cell = (g, fn, thin) => { const c = h('span', {class: 'cell num'}), sm = h('span', {class: 'ir'}), td = h('td', {class: 'r c' + oth(g)}, c, sm); upd.push(() => { const o = fn(); c.textContent = o.v == null ? '–' : Math.round(o.v); c.classList.toggle('none', o.v == null); c.classList.toggle('thin', !!(thin && o.n < 3)); c.title = o.n ? `${o.n} indicator${o.n > 1 ? 's' : ''}` : ''; c.style.background = o.v == null ? '' : tint(o.v / 100 * (thin && o.n < 3 ? .45 : 1)).background; sm.textContent = o.r ? `interviews ${o.r.v.toFixed(1)}` : ''; sm.hidden = !o.r; }); return td; };
  for (const d of D.dims) {
    const has = ds.includes(d), rows = D.rows.filter(x => x.dim === d && (!kind || x.kind === kind)), able = rows.filter(x => x.better !== '-' && !signed(x) && vals(x).length >= 3 && !(x.proxy && S.px === '0')), subs = [], o = h('output', {class: 'r'}, String(W.dim[d])), wl = h('span', {class: 'wl'}), offTxt = h('span', {class: 'mut small'}, 'Context only, not scored');
    const t = h('button', {class: 'tg', type: 'button', 'aria-expanded': String(openDims.has(d)), onclick: () => { const on = !openDims.has(d); on ? openDims.add(d) : openDims.delete(d); t.setAttribute('aria-expanded', String(on)); subs.forEach(q => { q.hidden = !on; }); }}, d);
    tb.append(h('tr', {}, h('th', {scope: 'row'}, able.length ? t : h('span', {class: 'mut'}, d)), h('td', {class: 'w'}, able.length ? [offTxt, put(wl, {}, [h('input', {type: 'range', min: 0, max: 3, step: .5, value: W.dim[d], 'aria-label': 'Weight of ' + d, oninput: e => { W.dim[d] = +e.target.value; o.textContent = e.target.value; keepWeights(); upd.forEach(f => f()); }}), o])] : h('span', {class: 'mut small'}, 'No fair number')), RG.map(g => cell(g, () => ({...dimScore(d, g, kind), r: rating(d, g)}), true))));
    upd.push(() => { const on = able.some(x => W.on[x.id]); wl.hidden = !on; offTxt.hidden = on; });
    for (const x of able) { const tr = h('tr', {class: 'sub', hidden: !openDims.has(d)}, h('th', {scope: 'row'}, h('label', {class: 'check'}, h('input', {type: 'checkbox', checked: W.on[x.id], onchange: e => { W.on[x.id] = e.target.checked; if (!W.row[x.id]) W.row[x.id] = x.w; keepWeights(); upd.forEach(f => f()); }}), x.name, x.proxy && [' ', h('span', {class: 'px'}, 'Proxy')])), h('td', {class: 'mut'}, x.kind), RG.map(g => cell(g, () => ({v: score(x, g), n: 1})))); subs.push(tr); tb.append(tr); }
  }
  tb.append(h('tr', {class: 'tot'}, h('th', {scope: 'row'}, 'Overall, with your weights'), h('td', {}), RG.map(g => cell(g, () => ({v: overall(kind).out[g].v, n: 9})))));
  if (!kind) for (const [k, t] of [['Scale', 'Only rows that grow with size'], ['Relative', 'Only rows relative to size, or on quality']]) tb.append(h('tr', {class: 'part'}, h('th', {scope: 'row'}, t), h('td', {}), RG.map(g => cell(g, () => ({v: overall(k).out[g].v, n: 9})))));
  const why = h('p', {class: 'mut small'}), chart = plot((T, w) => dumbbell(prof(), {focus: S.focus, vs: S.vs, label: 'Scores by topic'}, T, w)), stab = h('div', {});
  const prof = () => ds.map(d => { const a = dimScore(d, S.focus, kind), b = dimScore(d, S.vs, kind); return {name: d, a: a.v, b: b.v, thin: Math.max(a.n, b.n) < 3}; }).filter(r => r.a != null || r.b != null);
  upd.push(() => {
    const miss = missText(overall(kind).out); why.textContent = miss ? miss + ' Set the weight of a missing topic to 0 to include the region.' : '';
    chart.redraw(); const z = stability(kind);
    stab.replaceChildren(...(z ? [h('p', {}, stableText(z)), h('div', {class: 'tw'}, h('table', {}, h('thead', {}, h('tr', {}, h('th', {scope: 'col'}, 'Region'), z.gs.map((g, i) => h('th', {class: 'r', scope: 'col'}, ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'][i])))), h('tbody', {}, z.gs.map(g => h('tr', {}, h('th', {scope: 'row'}, NM[g]), z.c[g].map(n => h('td', {class: 'r c'}, h('span', {class: 'cell num', style: tint(n / z.N)}, Math.round(n / z.N * 100) + '%')))))))), h('p', {class: 'mut small', style: {'margin-top': '.7rem'}}, 'Share of 2,000 random topic weightings in which the region takes each place. Topics with weight 0 stay out.')] : [h('p', {class: 'mut'}, 'At least two regions need a score on every weighted topic.')]));
  });
  const size = h('p', {class: 'prose', style: {'margin-top': '1rem'}}); upd.push(() => { const f = S.focus, r = k => { const o = overall(k).out, l = RG.filter(g => o[g].v != null); return o[f].v == null ? null : [1 + l.filter(g => o[g].v > o[f].v).length, l.length, RG.filter(g => o[g].v == null)]; }, a = r('Scale'), b = r('Relative'), num = ['', 'one', 'two', 'three', 'four', 'five', 'six'], place = q => (q[0] === q[1] ? 'last' : ORD[q[0] - 1]) + ' of ' + num[q[1]] + (q[2].length ? ` (no score for ${q[2].map(the).join(' and ')})` : ''); size.hidden = !!kind || !a || !b; if (a && b) size.textContent = `Size matters a lot here: on the rows that grow with the size of a region, ${the(f)} is ${place(a)}, on the others ${place(b)}. A region is averaged over the rows for which it has a value, so a missing number can also shift its score.`; });
  add(out, h('div', {class: 'tw'}, h('table', {class: 'sc'}, h('thead', {}, h('tr', {}, h('th', {scope: 'col'}, 'Topic'), h('th', {scope: 'col'}, 'Weight'), RG.map(g => h('th', {scope: 'col', class: 'r c' + (g === S.focus ? ' foc' : '') + oth(g)}, NM[g])))), tb)), PHONE(), h('p', {class: 'key'}, h('span', {}, '100 = best region on every indicator'), h('span', {}, 'Grey italics = only one or two indicators, not a finding'), h('span', {}, 'Open a topic to switch indicators on and off'), !S.px && h('span', {}, 'A proxy counts half')), size, why,
    h('div', {class: 'two', style: {'margin-top': '1.4rem'}}, h('div', {class: 'card2'}, h('h2', {}, `${NM[S.focus]} and ${NM[S.vs]} by topic`), h('div', {class: 'row small', style: {margin: '.2rem 0 .8rem'}}, [S.focus, S.vs].map(g => h('span', {class: 'row'}, h('span', {style: {width: '.75rem', height: '.75rem', 'border-radius': '50%', background: `var(--c${SLOT[g] + 1})`}}), NM[g]))), chart, h('p', {style: {'margin-top': '1rem'}}, h('button', {class: 'btn sm', type: 'button', onclick: () => png('scores', `${NM[S.focus]} (${['blue', 'orange', 'turquoise', 'yellow', 'pink', 'green'][SLOT[S.focus]]}) and ${NM[S.vs]} (${['blue', 'orange', 'turquoise', 'yellow', 'pink', 'green'][SLOT[S.vs]]}) by topic`, 'Score: best region = 100 on each indicator, weighted average. Italics: only one or two indicators.', 'Physical AI benchmark, data as of 23 December 2026.', (T, w) => dumbbell(prof(), {focus: S.focus, vs: S.vs, still: true, label: ''}, T, w))}, 'Save as picture'))),
      h('div', {class: 'card2'}, h('h2', {}, 'How stable is the order?'), stab)));
  upd.forEach(f => f());
}

/* ------------------------------------------------------------------ view: trends */
function combo(current, onpick) {
  const all = OBS.ind.map((x, i) => ({id: x[0], name: x[1], dim: D.dims[x[2]], n: (OBS.by.get(i) || []).length})), box = h('div', {class: 'list', role: 'listbox', id: 'cb-list', hidden: true}); let act = -1, items = [];
  const inp = h('input', {type: 'search', role: 'combobox', 'aria-expanded': 'false', 'aria-controls': 'cb-list', autocomplete: 'off', value: current, placeholder: `Search ${D.counts.ind} indicators`});
  const show = q => {
    const w = q.toLowerCase().split(/\s+/).filter(Boolean), l = all.filter(x => w.every(t => (x.name + ' ' + x.id + ' ' + x.dim).toLowerCase().includes(t))); items = []; act = -1; const kids = [];
    for (const d of D.dims) { const u = l.filter(x => x.dim === d).sort((a, b) => b.n - a.n).slice(0, w.length ? 40 : 12); if (!u.length) continue; kids.push(h('div', {class: 'g'}, d)); for (const x of u) { const o = h('div', {role: 'option', id: 'cb-' + items.length, 'aria-selected': 'false', onpointerdown: e => { e.preventDefault(); choose(x); }}, x.name, h('span', {}, x.n + (x.n === 1 ? ' record' : ' records'))); items.push([o, x]); kids.push(o); } }
    box.replaceChildren(...(kids.length ? kids : [h('div', {class: 'g'}, 'Nothing found')])); box.hidden = false; box.scrollTop = 0; inp.setAttribute('aria-expanded', 'true');
  };
  const hide = () => { box.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); }, choose = x => { hide(); inp.value = x.name; onpick(x.id); };
  const move = d => { if (box.hidden) show(''); if (!items.length) return; if (act >= 0) items[act][0].setAttribute('aria-selected', 'false'); act = (act + d + items.length) % items.length; const o = items[act][0]; o.setAttribute('aria-selected', 'true'); inp.setAttribute('aria-activedescendant', o.id); o.scrollIntoView({block: 'nearest'}); };
  inp.addEventListener('focus', () => { inp.select(); show(''); }); inp.addEventListener('input', () => show(inp.value)); inp.addEventListener('blur', () => { hide(); inp.value = OBS.ind[OBS.name.get(S.ind)][1]; });
  inp.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); move(1); } else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); } else if (e.key === 'Enter' && !box.hidden && items.length) { e.preventDefault(); choose(items[Math.max(0, act)][1]); inp.blur(); } else if (e.key === 'Escape') hide(); });
  return h('div', {class: 'f combo'}, h('label', {class: 'small mut', for: 'cb-in'}, 'Indicator'), put(inp, {id: 'cb-in'}, []), box);
}
const hiddenGeo = new Set();
function vTrends(ctl, out) {
  if (!OBS.name.has(S.ind)) S.ind = DEF.ind;
  const i = OBS.name.get(S.ind), I = OBS.ind[i], recs = OBS.by.get(i) || [], brks = [...new Set(recs.map(r => OBS.brk[r[1]]))].sort((a, b) => (a ? 1 : 0) - (b ? 1 : 0) || a.localeCompare(b)); if (!brks.includes(S.brk)) S.brk = brks[0];
  const se = seriesOf(i, S.brk), can = Object.values(se).some(l => l.length > 2), mode = S.mode === 'latest' || !can ? 'latest' : 'time', main = ['EU27', 'EUR', 'USA', 'CHN', 'JPN', 'KOR', 'GBR', 'WLD'], lat = latestOf(i, S.brk), others = mode === 'time' ? Object.keys(se).filter(g => !main.includes(g) && se[g].length > 1) : lat.filter(r => !main.includes(r.g)).map(r => r.g);
  add(ctl, combo(I[1], id => { hiddenGeo.clear(); set({ind: id, brk: '', mode: '', idx: ''}); render(); }), brks.length > 1 && field('Breakdown', select(brks.map(b => [b, b || 'Total']), S.brk, v => { set({brk: v}); render(); })),
    can && h('div', {class: 'seg', role: 'group', 'aria-label': 'Chart'}, [['time', 'Over time'], ['latest', 'Latest value']].map(([k, t]) => h('button', {type: 'button', 'aria-pressed': String(mode === k), onclick: () => { set({mode: k === 'time' ? '' : k}); render(); }}, t))),
    others.length > 0 && h('label', {class: 'check'}, h('input', {type: 'checkbox', checked: !!S.all, onchange: e => { set({all: e.target.checked ? '1' : ''}); render(); }}), `Other countries (${others.length})`),
    mode === 'time' && h('label', {class: 'check'}, h('input', {type: 'checkbox', checked: !!S.idx, onchange: e => { set({idx: e.target.checked ? '1' : ''}); render(); }}), 'Index, common first year = 100'));
  const title = I[1] + (S.brk ? ': ' + S.brk : ''), srcs = () => 'Source: ' + [...new Set(recs.filter(r => OBS.brk[r[1]] === S.brk).map(r => PUB(r)[1]))].slice(0, 5).join('; ') + '. Physical AI benchmark, data as of 23 December 2026.', eu = se.EU27 && se.EU27.length ? 'EU27' : 'EUR';
  const card = h('div', {class: 'card2'}); add(out, card);
  if (mode === 'time') {
    const keys = main.filter(g => (se[g] || []).length), vis = keys.filter(g => !hiddenGeo.has(g)), only = keys.length === 0; let base = null, unit = I[4];
    const build = () => { const v = keys.filter(g => !hiddenGeo.has(g)); let l = v.map(g => ({key: g, name: geoName(g), pts: se[g]})), c = S.all || only ? others.map(g => ({key: g, name: geoName(g), pts: se[g]})) : []; if (only && c.length <= 1) { l = c; c = []; }
      if (S.idx && l.length) { const ys = l.map(q => q.pts.filter(p => p.y > 0).map(p => p.x)); base = ys[0].find(y => ys.every(a => a.includes(y))); const f = q => { const b = q.pts.find(p => p.x === base); return b && b.y > 0 ? {...q, pts: q.pts.filter(p => p.x >= base).map(p => ({...p, y: p.y / b.y * 100}))} : null; }; if (base != null) { l = l.map(f).filter(Boolean); c = c.map(f).filter(Boolean); } else base = null; } else base = null; return [l, c]; };
    const sub = h('p', {class: 'mut'}), ch = plot((T, w) => { const [l, c] = build(); return lineChart(l, c, {focus: eu, label: title + ' over time'}, T, w); }), setSub = () => { build(); unit = base != null ? `Index, ${base} = 100` : I[4]; sub.textContent = unit + (S.idx && base == null ? ' (no common first year for the regions shown)' : '') + '.' + ((S.all || only) && others.length > 1 ? ' Grey lines: other countries.' : '') + (Object.values(se).some(l => l.some(p => p.f)) ? ' Dotted: forecast.' : '') + (keys.some(g => se[g].some(p => p.x === 2026 && !p.f)) ? ' 2026 is not a full year in most sources.' : ''); };
    setSub(); add(card, h('h2', {}, title), sub, keys.length > 1 && h('div', {class: 'legend', role: 'group', 'aria-label': 'Regions'}, keys.map(g => h('button', {type: 'button', 'aria-pressed': String(!hiddenGeo.has(g)), onclick: e => { hiddenGeo.has(g) ? hiddenGeo.delete(g) : hiddenGeo.add(g); e.currentTarget.setAttribute('aria-pressed', String(!hiddenGeo.has(g))); setSub(); ch.redraw(); }}, h('i', {style: {background: `var(${g === 'WLD' ? '--cw' : '--c' + (SLOT[g] + 1)})`}}), geoName(g)))), ch,
      h('div', {class: 'row', style: {'margin-top': '1rem'}}, h('button', {class: 'btn sm', type: 'button', onclick: () => { const [l, c] = build(); png(I[0], title, sub.textContent, srcs(), (T, w) => lineChart(l, c, {focus: eu, still: true, label: ''}, T, w)); }}, 'Save as picture')));
    const tg = [...keys, ...(S.all || only ? others : [])], years = [...new Set(tg.flatMap(g => se[g].map(p => p.x)))].sort((a, b) => b - a);
    const data = years.map(y => [y, ...tg.map(g => { const p = se[g].find(q => q.x === y); return p ? p.y : null; })]);
    add(out, h('div', {class: 'row spread', style: {margin: '0 0 .6rem'}}, h('h2', {class: 'm0'}, 'Values'), h('button', {class: 'btn sm', type: 'button', onclick: () => saveCsv(I[0] + '.csv', [['Year', ...tg.map(geoName)], ...data])}, 'Download CSV')), h('div', {class: 'tw', style: {'margin-bottom': '1.6rem'}}, h('table', {}, h('thead', {}, h('tr', {}, h('th', {scope: 'col'}, 'Year'), tg.map(g => h('th', {class: 'r', scope: 'col'}, geoName(g))))), h('tbody', {}, data.map(r => h('tr', {}, h('th', {scope: 'row'}, String(r[0])), r.slice(1).map(v => h('td', {class: 'r'}, fmt(v)))))))));
  } else {
    const l = lat.filter(r => main.includes(r.g) || S.all || !lat.some(q => main.includes(q.g))).sort((a, b) => b.v - a.v), one = new Set(l.map(r => r.p)).size === 1, rows = l.map(r => ({key: r.g, name: geoName(r.g), v: r.v, sub: one ? '' : r.p, tip: r.p + (r.n > 1 ? `, mean of ${r.n} records` : '')})), sub = I[4] + (one && l[0] ? ', ' + l[0].p : ', latest value per region');
    add(card, h('h2', {}, title), h('p', {class: 'mut'}, sub), plot((T, w) => barChart(rows, {focus: lat.some(r => r.g === 'EU27') ? 'EU27' : 'EUR', unit: I[4], label: title + ': ' + rows.map(r => r.name + ' ' + fmt(r.v)).join(', ')}, T, w)), rows.length > 0 && h('div', {class: 'row', style: {'margin-top': '1rem'}}, h('button', {class: 'btn sm', type: 'button', onclick: () => png(I[0], title, sub, srcs(), (T, w) => barChart(rows, {focus: lat.some(r => r.g === 'EU27') ? 'EU27' : 'EUR', still: true, label: ''}, T, w))}, 'Save as picture'), h('button', {class: 'btn sm', type: 'button', onclick: () => saveCsv(I[0] + '.csv', [['Region', 'Value', 'Unit', 'Period'], ...l.map(r => [geoName(r.g), r.v, I[4], r.p])])}, 'Download CSV')));
  }
  const x = D.rows.find(q => q.ind === I[0]), rs = recs.filter(r => OBS.brk[r[1]] === S.brk).sort((a, b) => order(OBS.geo[a[2]]) - order(OBS.geo[b[2]]) || OBS.geo[a[2]].localeCompare(OBS.geo[b[2]]) || periodKey(OBS.per[b[3]]) - periodKey(OBS.per[a[3]]));
  add(out, I[3] && h('p', {class: 'prose'}, h('b', {}, 'What is counted: '), I[3]), x && h('p', {}, h('button', {class: 'link', type: 'button', onclick: () => openRow(x)}, 'Compare the regions in the benchmark')), h('h2', {style: {'margin-top': '1.6rem'}}, `Records and sources (${rs.length})`), h('div', {class: 'card2'}, sourceList(rs, 10)));
}

/* ------------------------------------------------------------------ view: directory */
let sortBy = {}; const opened = new Set(), GROUPS = ['EU', 'Europe', 'Other Europe', 'US', 'China', 'Japan', 'South Korea', 'Other', 'World'], rr = a => { const i = GROUPS.indexOf(a); return i < 0 ? 50 : i; };
function vDirectory(ctl, out) {
  const t = DIR.find(x => x.key === S.tab) || DIR[0], regs = t.region < 0 ? [] : [...new Set(t.rows.map(r => r[t.region]))].sort((a, b) => rr(a) - rr(b) || a.localeCompare(b)), body = h('div', {}); if (!regs.includes(S.reg)) S.reg = '';
  const names = [...t.cols, ...t.more], srt = sortBy[t.key] || {c: -1, d: 1};
  add(ctl, field('List', select(DIR.map(x => [x.key, `${x.title} (${x.rows.length})`]), t.key, v => { opened.clear(); set({tab: v, reg: '', q: ''}); render(); })), field('Search', h('input', {type: 'search', value: S.q, placeholder: 'Name, city, topic…', oninput: e => { set({q: e.target.value}); draw(); }})), regs.length > 0 && field(t.regname || 'Region', select([['', t.regname ? 'All member states' : 'All regions'], ...regs.map(r => [r, r])], S.reg, v => { set({reg: v}); draw(); })),
    h('button', {class: 'btn', type: 'button', onclick: () => saveCsv(t.key + '.csv', [[...names, 'Source URL'], ...pick()])}, 'Download CSV'));
  if (t.charts) add(out, h('p', {}, t.lead), h('div', {class: 'two'}, t.charts.map(c => h('div', {class: 'card2'}, h('h2', {}, c.title), h('p', {class: 'mut'}, c.cap || c.unit), plot((T, w) => barChart(c.rows, {all: true, unit: c.unit, label: `${t.title}, ${c.title.toLowerCase()}: ` + c.rows.map(r => `${r.name} ${fmt(r.v)}`).join(', ')}, T, w))))));
  add(out, body); if (t.credit) add(out, h('p', {class: 'mut small'}, t.credit[0].replace(/Tech.*/, ''), link(t.credit[1], t.credit[0].replace(/^Data: /, '')), t.credit[2]));
  const pick = () => { const w = S.q.toLowerCase().split(/\s+/).filter(Boolean); let l = t.rows.filter(r => (!S.reg || r[t.region] === S.reg) && w.every(q => r.some(c => String(c == null ? '' : c).toLowerCase().includes(q)))); if (srt.c >= 0) { const e = v => v == null || v === ''; l = [...l].sort((a, b) => { const p = a[srt.c], q = b[srt.c]; if (e(p) || e(q)) return e(p) - e(q); return (typeof p === 'number' && typeof q === 'number' ? p - q : String(p).localeCompare(String(q))) * srt.d; }); } return l; };
  function draw(n = 80) {
    const l = pick(), tb = h('tbody', {});
    for (const r of l.slice(0, n)) {
      const id = t.key + t.rows.indexOf(r), more = h('tr', {class: 'more', hidden: !opened.has(id)}, h('td', {colspan: t.cols.length}, h('dl', {}, t.more.map((m, j) => { const v = r[t.cols.length + j]; return v !== '' && v != null ? [h('dt', {}, m), h('dd', {}, m === 'Quote' ? h('q', {}, v) : v)] : null; }), h('dt', {}, 'Source'), h('dd', {}, link(r[r.length - 1], r[r.length - 1]))))), b = h('button', {class: 'nm', type: 'button', 'aria-expanded': String(opened.has(id))}, r[0]);
      const flip = () => { more.hidden = !more.hidden; more.hidden ? opened.delete(id) : opened.add(id); b.setAttribute('aria-expanded', String(!more.hidden)); };
      tb.append(h('tr', {class: 'it', onclick: flip}, r.slice(0, t.cols.length).map((v, j) => t.num.includes(j) ? h('td', {class: 'r'}, v == null ? '–' : fmt(v)) : j ? h('td', {}, String(v == null ? '' : v)) : h('th', {scope: 'row'}, b))), more);
    }
    fill(body, h('p', {class: 'mut'}, `${l.length === t.rows.length ? l.length : l.length + ' of ' + t.rows.length} entries. ${t.sub}`), l.length > 0 && h('div', {class: 'tw'}, h('table', {class: 'dir'}, h('thead', {}, h('tr', {}, t.cols.map((c, j) => h('th', {scope: 'col', class: t.num.includes(j) ? 'r' : '', 'aria-sort': srt.c === j ? (srt.d > 0 ? 'ascending' : 'descending') : null}, h('button', {type: 'button', onclick: () => { srt.d = srt.c === j ? -srt.d : t.num.includes(j) ? -1 : 1; srt.c = j; sortBy[t.key] = srt; draw(n); }}, (c === 'Region group' ? 'Region' : c) + (srt.c === j ? (srt.d > 0 ? ' ↑' : ' ↓') : '')))))), tb)), l.length > n ? h('p', {style: {'margin-top': '1rem'}}, h('button', {class: 'btn', type: 'button', onclick: () => draw(n + 200)}, `Show more (${l.length - n} left)`)) : '');
  }
  draw();
}

/* ------------------------------------------------------------------ reading the workbook in the browser */
async function unzip(buf) {
  const v = new DataView(buf); let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('This is not an Excel workbook.');
  const f = {}, td = new TextDecoder(); let p = v.getUint32(e + 16, true);
  for (let i = v.getUint16(e + 10, true); i > 0; i--) { const n = v.getUint16(p + 28, true); f[td.decode(new Uint8Array(buf, p + 46, n))] = [v.getUint16(p + 10, true), v.getUint32(p + 20, true), v.getUint32(p + 42, true)]; p += 46 + n + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); }
  return async name => { const q = f[name]; if (!q) return null; const raw = new Uint8Array(buf, q[2] + 30 + v.getUint16(q[2] + 26, true) + v.getUint16(q[2] + 28, true), q[1]); return q[0] === 0 ? td.decode(raw) : new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text(); };
}
async function readWorkbook(buf) {
  const file = await unzip(buf), xml = async n => { const t = await file(n); return t == null ? null : new DOMParser().parseFromString(t, 'application/xml'); }, tags = (n, t) => [...n.getElementsByTagNameNS('*', t)];
  const wb = await xml('xl/workbook.xml'), rel = await xml('xl/_rels/workbook.xml.rels'); if (!wb || !rel) throw new Error('This is not an Excel workbook.');
  const ss = await xml('xl/sharedStrings.xml'), txt = n => tags(n, 't').filter(t => t.parentNode.localName !== 'rPh').map(t => t.textContent).join(''), strings = ss ? tags(ss, 'si').map(txt) : [], target = Object.fromEntries(tags(rel, 'Relationship').map(r => [r.getAttribute('Id'), r.getAttribute('Target')]));
  return async name => {                       // rows as {A: value, B: value}
    const sh = tags(wb, 'sheet').find(x => x.getAttribute('name') === name); if (!sh) throw new Error(`The sheet "${name}" is missing. Please choose the benchmark workbook.`);
    const t = target[sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id')], doc = await xml(t.startsWith('/') ? t.slice(1) : 'xl/' + t), rows = {};
    for (const r of tags(doc, 'row')) { const o = {}; for (const c of tags(r, 'c')) { const k = c.getAttribute('r').replace(/\d+/, ''), y = c.getAttribute('t'), v = tags(c, 'v')[0]; const z = y === 's' ? strings[+(v && v.textContent)] : y === 'inlineStr' ? txt(c) : !v ? '' : y === 'str' ? v.textContent : y === 'e' ? '' : Number(v.textContent); if (z !== '' && z != null) o[k] = z; } rows[r.getAttribute('r')] = o; }
    return rows;
  };
}
async function importWorkbook(buf) {
  const sheet = await readWorkbook(buf), log = await sheet('Interview_Log'), dat = await sheet('Interview_Data'), rat = await sheet('Interview_Ratings'), ben = await sheet('Benchmark'), body = o => Object.entries(o).filter(([n]) => +n >= 5).map(q => q[1]);
  const type = {}; body(log).forEach(r => { if (r.A) type[r.A] = r.C || ''; });
  let bad = 0; const real = r => r.B !== 'EXAMPLE', data = body(dat).filter(r => real(r) && r.D && r.H != null).map(r => { const e = okData({row: r.D, region: r.F, value: r.H, period: r.G, who: r.B, type: type[r.B], conf: r.N, note: r.R, use: r.L === 'Y', from: 'workbook'}); if (!e) bad++; return e; }).filter(Boolean);
  const ratings = body(rat).filter(r => r.A && r.A !== 'EXAMPLE' && r.B).map(r => okRating({who: r.A, type: type[r.A], dim: r.B, v: {EU: r.C, USA: r.D, CHN: r.E, JPN: r.F, KOR: r.G, GBR: r.H}, note: r.I, from: 'workbook'})).filter(Boolean);
  const old = !(ben[5] || {}).AE; S.px = (ben[3] || {}).G === 'N' ? '0' : '';   // workbooks from before the proxies started with weight 1 and without B29
  let w = 0; for (const r of Object.values(ben)) if (W.row[r.A] != null) { const x = R(r.A), on = r.G === 'Y', w0 = old ? 1 : x.w, q = typeof r.H === 'number' ? Math.max(0, Math.min(10, r.H)) : w0, same = on === (x.score === 'Y' && !(old && x.id === 'B29')) && q === w0; if (!same) w++; W.on[r.A] = same ? x.score === 'Y' : on && q > 0; W.row[r.A] = same ? x.w : q || x.w; }
  IV = {data: [...IV.data.filter(e => e.from !== 'workbook'), ...data], ratings: [...IV.ratings.filter(e => e.from !== 'workbook'), ...ratings]}; saveIV(); keepWeights();
  const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`; return `Loaded ${pl(data.length, 'number', 'numbers')} (${data.filter(e => e.use).length} used in the benchmark) and ratings from ${pl(new Set(ratings.map(e => e.who)).size, 'interview', 'interviews')}.` + (w ? ` ${pl(w, 'indicator has a changed weight', 'indicators have changed weights')}.` : '') + (bad ? ` ${pl(bad, 'row was', 'rows were')} skipped: the benchmark row, region or value is not valid, or the row is calculated from other rows.` : '');
}

/* ------------------------------------------------------------------ view: interviews */
let pre = null, note = null;
function vInterviews(ctl, out) {
  add(ctl, h('div', {class: 'seg', role: 'group', 'aria-label': 'Section'}, [['people', 'Whom to ask'], ['guide', 'Questions to ask'], ['gaps', 'Open gaps'], ['enter', 'Enter and load']].map(([k, t]) => h('button', {type: 'button', 'aria-pressed': String(S.sub === k), onclick: () => { set({sub: k}); render(); }}, t))));
  if (S.sub === 'guide') return vGuide(ctl, out); if (S.sub === 'gaps') return vGaps(ctl, out); if (S.sub !== 'enter') return vPeople(ctl, out);
  const say = (t, bad) => { note = [t, bad]; render(); }, file = h('input', {type: 'file', accept: '.xlsx,.json', hidden: true, onchange: async e => { const f = e.target.files[0]; if (!f) return; try { if (/\.json$/i.test(f.name)) { const o = sane(JSON.parse(await f.text())); if (!o.data.length && !o.ratings.length) throw new Error('This file holds no interview entries.'); IV = o; saveIV(); say(`Backup loaded. Numbers: ${o.data.length}, ratings: ${o.ratings.length}. They replace what was here before.`); } else say(await importWorkbook(await f.arrayBuffer())); } catch (x) { say(x instanceof SyntaxError ? 'This file could not be read.' : x.message, true); } }}), any = IV.data.length + IV.ratings.length > 0;
  if (note) { add(out, h('p', {class: 'msg' + (note[1] ? ' bad' : ''), role: 'status'}, note[0])); note = null; } if (!storeOk) add(out, h('p', {class: 'msg bad'}, 'This browser does not keep the entries. Save a backup before you close the page.'));
  add(out, h('div', {class: 'card2'}, h('h2', {}, 'Load your workbook'), h('p', {}, 'Choose the Excel workbook that you filled in. The tool reads the numbers, ratings and weights and shows them in all views. Loading it again replaces what came from the workbook before.'), h('p', {}, h('b', {}, 'Everything stays in this browser. '), 'Nothing is sent to the website or to anyone else. On a shared computer, remove the entries when you are done.'), file,
    h('div', {class: 'row'}, h('button', {class: 'btn main', type: 'button', onclick: () => file.click()}, 'Choose workbook or backup'), h('button', {class: 'btn', type: 'button', disabled: !any, onclick: () => save('interviews-backup.json', new Blob([JSON.stringify(IV, null, 1)], {type: 'application/json'}))}, 'Save backup'), h('button', {class: 'btn', type: 'button', disabled: !any, onclick: () => saveCsv('interviews.csv', [['Interview', 'Type of person', 'Benchmark row or topic', 'Indicator', 'Region', 'Period', 'Value', 'Unit', 'Used', 'Confidence', 'Comment'], ...IV.data.map(e => [e.who, e.type, e.row, R(e.row).name, e.region, e.period, e.value, R(e.row).unit, e.use ? 'Y' : 'N', e.conf, e.note]), ...IV.ratings.flatMap(e => RG.filter(g => e.v[g]).map(g => [e.who, e.type, e.dim, 'Rating 1-5', g, '', e.v[g], '1-5', 'Y', '', e.note]))])}, 'Download CSV'), h('button', {class: 'btn', type: 'button', disabled: !any, onclick: () => { if (confirm('Remove all interview entries from this browser? Save a backup first if you still need them.')) { IV = {data: [], ratings: []}; saveIV(); render(); } }}, 'Remove all'))));
  /* a number */
  const F = {}, rows = D.rows.filter(x => !x.ratio), g = (k, e) => F[k] = e, people = [['', 'Not given'], ...D.people.map(p => [p, p])], unit = h('p', {class: 'mut wide m0'});
  const rowSel = g('row', h('select', {onchange: () => hint()}, D.dims.map(d => { const l = rows.filter(x => x.dim === d); return l.length ? h('optgroup', {label: d}, l.map(x => opt(x.id, x.name, pre && pre.row === x.id))) : null; })));
  const hint = () => { const x = R(F.row.value), r = F.region.value, d = r === 'EUR' ? (x.covers === 'EUR' ? x.v.EU : null) : r === 'EU27' ? (x.covers === 'EUR' ? null : x.v.EU) : x.v[r]; unit.textContent = `Unit: ${x.unit}. ` + (d == null ? 'No desk value for this region' + (r === 'EU27' && x.covers === 'EUR' ? ' (only for Europe as a whole). Your value would replace it.' : '.') : `Desk value: ${fmt(d)} (${(x.p || {})[r === 'EU27' || r === 'EUR' ? 'EU' : r] || 'no year'}).`) + (r === 'EUR' && x.covers !== 'EUR' ? ' A value for Europe is kept but does not replace the EU value.' : ''); };
  const addN = () => { const e = okData({row: F.row.value, region: F.region.value, value: F.value.value.trim().replace(/\s/g, ''), period: F.period.value, who: F.who.value.trim(), type: F.type.value, conf: F.conf.value, note: F.note.value.trim(), use: F.use.checked}); if (!e) { err.hidden = false; F.value.focus(); return; } IV.data.push(e); saveIV(); pre = {row: e.row, who: e.who, type: e.type}; say(`Saved: ${R(e.row).name}, ${geoName(e.region)} ${fmt(e.value)}.` + (e.use ? ' It is now used in the benchmark.' : '')); };
  const err = h('p', {class: 'msg bad wide', hidden: true}, 'Please enter a number, with a point for decimals.');
  const formN = h('div', {class: 'card2'}, h('h2', {}, 'Add a number'), h('div', {class: 'form'}, put(field('Indicator', rowSel), {class: 'f wide'}, []), field('Region', g('region', h('select', {onchange: () => hint()}, [['EU27', 'EU'], ['EUR', 'Europe'], ...RG.slice(1).map(r => [r, NM[r]]), ['WLD', 'World']].map(([v, t]) => opt(v, t))))), field('Value', g('value', h('input', {type: 'text', inputmode: 'decimal'}))), field('Period', g('period', h('input', {type: 'text', value: '2026'}))), unit,
    field('Interview code (no name)', g('who', h('input', {type: 'text', placeholder: 'I-001', value: pre && pre.who || ''}))), field('Type of person', g('type', select(people, pre && pre.type || '', () => {}))), field('Confidence', g('conf', select([['', 'Not given'], ['1', '1, a guess'], ['2', '2, informed'], ['3', '3, from records']], '', () => {}))), put(field('Comment or quote', g('note', h('textarea', {}))), {class: 'f wide'}, []), h('label', {class: 'check wide'}, g('use', h('input', {type: 'checkbox', checked: true})), 'Use in the benchmark instead of the desk value'), err, h('div', {}, h('button', {class: 'btn main', type: 'button', onclick: addN}, 'Save number'))));
  /* ratings */
  const Q = {}, rw = h('input', {type: 'text', placeholder: 'I-001', value: pre && pre.who || ''}), rt = select(people, pre && pre.type || '', () => {});
  const addR = () => { const l = D.dims.map(d => okRating({who: rw.value.trim(), type: rt.value, dim: d, v: Object.fromEntries(RG.map(r => [r, Q[d][r].value]))})).filter(Boolean); if (!l.length) { rerr.hidden = false; return; } IV.ratings.push(...l); saveIV(); say(`Saved ratings on ${l.length} ${l.length === 1 ? 'topic' : 'topics'}. They appear in the scorecard.`); }, rerr = h('p', {class: 'msg bad', hidden: true}, 'Please rate at least one region.');
  const formR = h('div', {class: 'card2'}, h('h2', {}, 'Add ratings'), h('p', {class: 'mut'}, 'One interview, all topics. 1 = weak, 5 = world-leading. Leave empty for "do not know".'), h('div', {class: 'form', style: {'margin-bottom': '1rem'}}, field('Interview code (no name)', rw), field('Type of person', rt)), h('div', {class: 'tw', style: {'margin-bottom': '1rem'}}, h('table', {class: 'rate'}, h('thead', {}, h('tr', {}, h('th', {scope: 'col'}, 'Topic'), RG.map(r => h('th', {scope: 'col'}, NM[r])))), h('tbody', {}, D.dims.map(d => { Q[d] = {}; return h('tr', {}, h('th', {scope: 'row'}, d), RG.map(r => h('td', {}, Q[d][r] = select(['', '1', '2', '3', '4', '5'].map(v => [v, v || '–']), '', () => {}, {'aria-label': `${d}, ${NM[r]}`})))); })))), rerr, h('button', {class: 'btn main', type: 'button', onclick: addR}, 'Save ratings'));
  add(out, h('div', {class: 'two iv'}, formN, formR)); hint();
  if (IV.data.length) add(out, h('h2', {}, `Numbers (${IV.data.length})`), h('div', {class: 'tw', style: {'margin-bottom': '1.6rem'}}, h('table', {}, h('thead', {}, h('tr', {}, ['Used', 'Indicator', 'Region', 'Value', 'Desk value', 'Interview', 'Comment', ''].map((t, i) => h('th', {scope: 'col', class: i === 3 || i === 4 ? 'r' : ''}, t)))), h('tbody', {}, IV.data.map((e, i) => { const x = R(e.row), k = e.region === 'EU27' || e.region === 'EUR' ? 'EU' : e.region; return h('tr', {}, h('td', {}, h('input', {type: 'checkbox', checked: e.use, 'aria-label': 'Use in the benchmark', onchange: q => { e.use = q.target.checked; saveIV(); }})), h('td', {}, h('button', {class: 'nm', type: 'button', onclick: () => openRow(x)}, x.name), h('br'), h('span', {class: 'mut small'}, x.unit)), h('td', {}, geoName(e.region)), h('td', {class: 'r'}, fmt(e.value)), h('td', {class: 'r'}, fmt(x.v[k])), h('td', {}, e.who || '–', e.type && h('span', {class: 'mut small'}, h('br'), e.type)), h('td', {}, e.note), h('td', {}, h('button', {class: 'btn sm', type: 'button', onclick: () => { IV.data.splice(i, 1); saveIV(); render(); }}, 'Delete'))); })))));
  if (IV.ratings.length) add(out, h('h2', {}, `Ratings (${IV.ratings.length})`), h('div', {class: 'tw'}, h('table', {}, h('thead', {}, h('tr', {}, h('th', {scope: 'col'}, 'Interview'), h('th', {scope: 'col'}, 'Topic'), RG.map(r => h('th', {class: 'r', scope: 'col'}, NM[r])), h('th', {}))), h('tbody', {}, IV.ratings.map((e, i) => h('tr', {}, h('td', {}, e.who || '–', e.type && h('span', {class: 'mut small'}, h('br'), e.type)), h('td', {}, e.dim), RG.map(r => h('td', {class: 'r'}, e.v[r] || '–')), h('td', {}, h('button', {class: 'btn sm', type: 'button', onclick: () => { IV.ratings.splice(i, 1); saveIV(); render(); }}, 'Delete'))))))));
  const jump = pre && (pre.row || pre.who); pre = null; if (jump) { const f = F.value; requestAnimationFrame(() => { formN.scrollIntoView({block: 'start'}); f.focus({preventScroll: true}); }); }
}
let who = '', prio = '';
function vGuide(ctl, out) {
  const sheetBtn = h('button', {class: 'btn', type: 'button', onclick: e => makePdf(e.currentTarget, 'sheet', sheetData(null, who), 'interview-sheet.pdf')}, 'Interview sheet (PDF)');
  add(ctl, field('Person', select([['', 'Everyone'], ...D.people.map(p => [p, p])], who, v => { who = v; draw(); })), field('Priority', select([['', 'All questions'], ['Core', 'Core only']], prio, v => { prio = v; draw(); })), h('button', {class: 'btn', type: 'button', onclick: () => saveCsv('interview-questions.csv', [['ID', 'Part', 'Question', 'Follow-up', 'Answer', 'Unit', 'Whom to ask', 'Priority'], ...pick().map(q => [q.id, q.module, q.q, q.follow, q.type, q.unit, q.who, q.prio])])}, 'Download CSV'), sheetBtn);
  const pick = () => D.guide.filter(q => (!who || q.who === 'Everyone' || q.who.split('; ').includes(who)) && (!prio || q.prio === prio)), box = h('div', {}); add(out, box);
  function draw() { sheetBtn.hidden = !who; const l = pick(), k = []; let m = null; for (const q of l) { if (q.module !== m) { m = q.module; k.push(h('h2', {style: {'margin-top': '1.6rem'}}, m)); } const u = q.unit && !/sheet/.test(q.unit) ? q.unit : ''; k.push(h('div', {class: 'q'}, h('span', {class: 'mut'}, q.id), h('div', {}, h('p', {}, q.q), q.follow && h('p', {class: 'follow'}, q.follow), h('p', {class: 'mut small'}, [q.type + (u ? `, ${u}` : ''), q.prio === 'Core' ? '' : q.prio, who ? '' : q.who].filter(Boolean).join(' · '), (q.rows || '').split('; ').filter(Boolean).map(id => R(id) && [' · ', h('button', {class: 'link', type: 'button', onclick: () => openRow(R(id))}, R(id).name)]))))); } box.replaceChildren(h('p', {class: 'mut'}, `${l.length} questions. For 45 minutes, take the opening, the closing and two parts that fit the person.${who ? ' The interview sheet picks nine to ten for this group.' : ' Choose a person to get an interview sheet for printing.'}`), ...k); }
  draw();
}
let gq = '', gk = '';
function vGaps(ctl, out) {
  const box = h('div', {}); add(ctl, field('Show', select([['', 'All gaps'], ['1', 'Most important only']], gk, v => { gk = v; draw(); })), field('Search', h('input', {type: 'search', value: gq, placeholder: 'Topic or organisation…', oninput: e => { gq = e.target.value; draw(); }}))); add(out, box);
  function draw() { const w = gq.toLowerCase().split(/\s+/).filter(Boolean), l = D.gaps.filter(g => (!gk || D.partners.key.includes(g.id)) && w.every(t => (g.topic + g.why + g.who + g.q + g.found).toLowerCase().includes(t))); const op = l.filter(g => g.status !== 'Closed'), cl = l.filter(g => g.status === 'Closed'), one = g => h('div', {class: 'src'}, h('b', {}, g.topic), g.status === 'Partly closed' && [' ', h('span', {class: 'px'}, 'Partly closed')], h('p', {class: 'mut'}, g.why), g.found && h('p', {}, h('b', {}, 'Found since: '), g.found), g.status !== 'Closed' && [h('p', {}, h('b', {}, 'Ask: '), g.who), h('p', {}, h('q', {}, g.q)), gapWho(g)]);
    fill(box, h('p', {class: 'mut'}, `${op.length} things that desk research could not find or only in part, with the person most likely to know.`), op.length > 0 && h('div', {class: 'card2'}, op.map(one)), cl.length > 0 && [h('h2', {style: {'margin-top': '1.6rem'}}, 'Closed since the first round'), h('div', {class: 'card2'}, cl.map(one))]); }
  draw();
}

/* ------------------------------------------------------------------ interview partners
   Names come from data/people.bin, which has a passphrase of its own. Status, dates and notes are kept in this browser only,
   encrypted with the same key; the backup file is the same encrypted text. */
const CSTORE = 'physical-ai-benchmark-contacts', STATUS = ['', 'Invited', 'Reminded', 'Agreed', 'Done', 'Refused', 'No answer'], stName = t => t || 'Not contacted', today = () => new Date().toLocaleDateString('sv-SE');
let PEOPLE = null, KEY2 = null, CT = {st: {}, own: []}, ctChain = Promise.resolve(), ctBad = '';
const longDate = t => String(t || '').replace(/(\d{4})-(\d\d)-(\d\d)/g, (m, y, o, d) => `${+d} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][o - 1]} ${y}`).replace(/(\d+) (\w+ \d{4}) to (\d+) \2/g, '$1 to $3 $2');
const gapOf = id => D.gaps.find(g => g.id === id), openGaps = p => p.gaps.map(gapOf).filter(g => g && g.status !== 'Closed'), title2 = p => p.name || p.role, stOf = p => CT.st[p.id] || {};
function saneCT(o) {
  const st = {}; for (const [id, v] of Object.entries(o && o.st || {})) if (/^[PX]\d{3}$/.test(id) && v) st[id] = {st: STATUS.includes(v.st) ? v.st : '', inv: str(v.inv, 10), on: str(v.on, 10), code: str(v.code, 20), note: str(v.note, 3000)};
  return {st, own: (Array.isArray(o && o.own) ? o.own : []).filter(p => p && /^X\d{3}$/.test(p.id)).slice(0, 300).map(p => ({id: p.id, name: str(p.name, 120), role: str(p.role, 200), org: str(p.org, 160), country: str(p.country, 60), eu: !!p.eu, group: D.people.includes(p.group) ? p.group : D.people[0], why: str(p.why, 600), gaps: [], plan: [], bias: str(p.bias, 200), access: str(p.access, 80), route: str(p.route, 300), url: str(p.url, 400), date: str(p.date, 10), wave: null, own: true}))};
}
async function readCT(t) { const o = JSON.parse(t); if (o.salt !== LOCK.people) throw new Error('These notes belong to an earlier passphrase of the list and cannot be opened.'); return saneCT(JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name: 'AES-GCM', iv: bytes(o.iv), additionalData: utf('contacts')}, KEY2, bytes(o.c))))); }
async function packCT() { const iv = crypto.getRandomValues(new Uint8Array(12)); return JSON.stringify({salt: LOCK.people, iv: base64(iv), c: base64(await crypto.subtle.encrypt({name: 'AES-GCM', iv, additionalData: utf('contacts')}, KEY2, utf(JSON.stringify(CT))))}); }
function saveCT() { return ctChain = ctChain.then(async () => { if (KEY2) localStorage.setItem(CSTORE, await packCT()); ctBad = ''; }).catch(() => { ctBad = 'This browser does not keep the notes. Save a backup before you close the page.'; }); }
async function openPeople(key) {
  const d = await get('people', key); KEY2 = key; PEOPLE = d.people; CT = {st: {}, own: []}; ctBad = '';
  try { const t = localStorage.getItem(CSTORE); if (t) CT = await readCT(t); } catch (e) { ctBad = e.name === 'OperationError' ? 'Your earlier notes on these people could not be read.' : e.message; }
}
function recallPeople() { if (LOCK.people) keyStore('readonly', k => k.get('people')).then(async kept => { if (!kept || kept.salt !== LOCK.people || PEOPLE) return; await openPeople(kept.key); if (S.view === 'interviews' && S.sub !== 'enter' && drawer.hidden) render(); }).catch(() => {}); }
const everyone = () => [...PEOPLE, ...CT.own], askable = id => everyone().filter(p => p.gaps.includes(id));
const nextCode = () => { const used = new Set([...Object.values(CT.st).map(v => v.code), ...IV.data.map(q => q.who), ...IV.ratings.map(q => q.who)]); let n = 1; while (used.has('I-' + String(n).padStart(3, '0'))) n++; return 'I-' + String(n).padStart(3, '0'); };
function setStatus(p, o) {                    // changes one person; fills the date and the code where they follow from the status
  const v = {st: '', inv: '', on: '', code: '', note: '', ...stOf(p), ...o};
  if (o.st === 'Invited' && !v.inv) v.inv = today(); if ((o.st === 'Agreed' || o.st === 'Done') && !v.code) v.code = nextCode(); if (o.st === 'Done' && !v.on) v.on = today();
  CT.st[p.id] = v; saveCT(); return v;
}
const late = p => { const v = stOf(p); return v.st === 'Invited' && v.inv && (Date.now() - new Date(v.inv)) / 864e5 >= 7; };
const personBtn = p => h('button', {class: 'nm', type: 'button', onclick: () => openPerson(p)}, title2(p));
/* names (or only their number) next to an open gap and next to an indicator */
function gapWho(g) {
  const better = D.partners.better[g.id], n = D.partners.gaps[g.id] || 0; if (!n && !better) return null;
  const l = PEOPLE ? askable(g.id) : [], say = () => { pf = {...PF, gap: g.id, wave: ''}; go({view: 'interviews', sub: 'people'}); };
  return h('p', {class: 'who'}, n > 0 && [h('b', {}, 'On the list: '), PEOPLE ? [l.slice(0, 6).map((p, i) => [i > 0 && ', ', personBtn(p)]), l.length > 6 && [', ', h('button', {class: 'link', type: 'button', onclick: say}, `${l.length - 6} more`)]] : h('button', {class: 'link', type: 'button', onclick: say}, `${n} ${n === 1 ? 'person' : 'people'} could answer this`)], better && [n > 0 && h('br'), h('b', {}, 'Better than an interview: '), better]);
}
function whoFor(ids) {
  const gs = new Set(D.gaps.filter(g => ids.includes(g.guide) && g.status !== 'Closed').map(g => g.id)); if (!PEOPLE) return h('p', {}, h('button', {class: 'link', type: 'button', onclick: () => { closeRow(); go({view: 'interviews', sub: 'people'}); }}, 'See whom to ask'));
  const l = everyone().filter(p => p.plan.some(q => ids.includes(q)) || p.gaps.some(q => gs.has(q))).sort((a, b) => (b.wave || 0) - (a.wave || 0)); return l.length > 0 && h('p', {class: 'who'}, h('b', {}, 'On the list: '), l.slice(0, 6).map((p, i) => [i > 0 && ', ', personBtn(p)]), l.length > 6 && ` and ${l.length - 6} more`);
}
const PF = {wave: '1', group: '', country: '', gap: '', st: '*', q: ''}; let pf = {...PF};
function vPeople(ctl, out) {
  const T = D.partners, groups = h('div', {class: 'tw'}), where = [h('h2', {style: {'margin-top': '1.8rem'}}, 'Where to meet many of them'), h('p', {class: 'mut'}, `${T.events.length} events and bodies with a good chance of several interviews in one place.`), h('div', {class: 'tw'}, h('table', {class: 'ev'}, h('tbody', {}, T.events.map(v => h('tr', {}, h('th', {scope: 'row'}, link(v.url, v.name), h('small', {}, v.place)), h('td', {}, longDate(v.dates)), h('td', {}, v.why))))))];
  const drawGroups = l => { const has = !!l, by = (g, s) => l.filter(p => p.group === g && s.includes(stOf(p).st)).length; fill(groups, h('table', {class: 'pg'}, h('thead', {}, h('tr', {}, ['Group', 'Minimum', has ? 'Done' : 'First wave', has ? 'Agreed' : 'On the list', has && 'On the list'].filter(Boolean).map((t, i) => h('th', {scope: 'col', class: i ? 'r' : ''}, t)))), h('tbody', {}, T.groups.map(g => h('tr', {}, h('th', {scope: 'row'}, g.g), [g.min, ...(has ? [by(g.g, ['Done']), by(g.g, ['Agreed']), l.filter(p => p.group === g.g).length] : [g.wave, g.all])].map(n => h('td', {class: 'r'}, n)))), h('tr', {class: 'sum'}, h('th', {scope: 'row'}, 'Total'), [T.groups.reduce((a, g) => a + g.min, 0), ...(has ? [l.filter(p => stOf(p).st === 'Done').length, l.filter(p => stOf(p).st === 'Agreed').length, l.length] : [T.wave, T.n])].map(n => h('td', {class: 'r'}, n)))))); };
  const covered = T.key.filter(id => T.gaps[id]).length;
  if (!PEOPLE) {
    drawGroups(null); add(out, h('p', {class: 'prose'}, `${T.n} possible interview partners from ${T.countries} countries, ${T.wave} of them proposed for a first wave. Together they could answer ${covered} of the ${T.key.length} most important open questions.`),
      h('div', {class: 'two'}, LOCK.people ? passForm('pass2', 'Open the list of names', 'The names are personal data, so they have a second passphrase. The rest of the tool works without it.', '', async (pass, keepIt) => { const key = await makeKey(pass, LOCK.people, ['encrypt', 'decrypt']); await openPeople(key); if (keepIt) await keyStore('readwrite', k => k.put({salt: LOCK.people, key}, 'people')).catch(() => {}); render(); }) : h('div', {class: 'card2'}, h('p', {}, 'The list of names is not part of this version.')), groups), where); return;
  }
  const all = everyone(), uniq = a => [...new Set(a)].sort((a, b) => a.localeCompare(b)), gapList = T.key.filter(id => askable(id).length).map(id => [id, `${gapOf(id).topic} (${askable(id).length})`]); if (pf.gap && !gapList.some(g => g[0] === pf.gap)) gapList.push([pf.gap, gapOf(pf.gap).topic]);
  const f = (k, label, list) => field(label, select(list, pf[k], v => { pf[k] = v; draw(); }));
  add(ctl, f('wave', 'Show', [['1', 'First wave'], ['', 'Everyone']]), f('group', 'Group', [['', 'All groups'], ...D.people.map(g => [g, g])]), f('country', 'Country', [['', 'All countries'], ['-', 'Outside the EU'], ...uniq(all.map(p => p.country)).map(c => [c, c])]), f('gap', 'Can answer', [['', 'Any question'], ...gapList]), f('st', 'Status', [['*', 'Any status'], ...STATUS.map(t => [t, stName(t)])]),
    field('Search', h('input', {type: 'search', value: pf.q, placeholder: 'Name, firm, topic…', oninput: e => { pf.q = e.target.value; draw(); }})));
  const top = h('div', {class: 'stats'}), box = h('div', {}), bal = h('ul', {}), file = h('input', {type: 'file', accept: '.json', hidden: true, onchange: async e => { const q = e.target.files[0]; if (!q) return; try { const o = await readCT(await q.text()); CT = o; await saveCT(); note = ['Backup loaded. It replaces the earlier status and notes.', false]; } catch (x) { note = [x.name === 'OperationError' || x instanceof SyntaxError ? 'This file could not be read with the passphrase of the list.' : x.message, true]; } render(); }});
  if (note) { add(out, h('p', {class: 'msg' + (note[1] ? ' bad' : ''), role: 'status'}, note[0])); note = null; } if (ctBad) add(out, h('p', {class: 'msg bad'}, ctBad));
  add(out, top, box, h('div', {class: 'two', style: {'margin-top': '1.6rem'}}, h('div', {}, h('h2', {}, 'Is the choice balanced?'), h('p', {class: 'mut'}, 'Counted over people who agreed or were interviewed.'), bal, h('h2', {style: {'margin-top': '1.4rem'}}, 'Your notes'), h('p', {}, 'Status, dates and notes stay in this browser, encrypted. The backup file opens only with the passphrase of the list.'), file,
    h('div', {class: 'row'}, h('button', {class: 'btn', type: 'button', onclick: async () => save('interview-partners-backup.json', new Blob([await packCT()], {type: 'application/json'}))}, 'Save backup'), h('button', {class: 'btn', type: 'button', onclick: () => file.click()}, 'Load backup'), h('button', {class: 'btn', type: 'button', onclick: addPerson}, 'Add a person'), h('button', {class: 'btn', type: 'button', onclick: async () => { await keyStore('readwrite', k => k.delete('people')).catch(() => {}); PEOPLE = KEY2 = null; CT = {st: {}, own: []}; pf = {...PF}; closeRow(); render(); }}, 'Lock the list'))), groups), where);
  function draw() {
    const w = pf.q.toLowerCase().split(/\s+/).filter(Boolean), l = all.filter(p => (!pf.wave || p.wave || p.own) && (!pf.group || p.group === pf.group) && (!pf.country || (pf.country === '-' ? !p.eu : p.country === pf.country)) && (!pf.gap || p.gaps.includes(pf.gap)) && (pf.st === '*' || (stOf(p).st || '') === pf.st) && w.every(t => [p.name, p.role, p.org, p.country, p.group, p.why, ...openGaps(p).map(g => g.topic)].join(' ').toLowerCase().includes(t)));
    fill(box, h('p', {class: 'mut'}, `${l.length} ${l.length === 1 ? 'person' : 'people'}${pf.wave && !pf.q ? ' in the proposed first wave' : ''}. Select a name for the reason, the official route, the questions and a draft invitation.`), l.length > 0 && h('div', {class: 'tw'}, h('table', {class: 'pp'}, h('thead', {}, h('tr', {}, ['Name', 'Group', 'Country', 'Open questions', 'Status'].map((t, i) => h('th', {scope: 'col', class: ['', 'oth', 'oth', 'r oth', ''][i]}, t)))),
      h('tbody', {}, l.map(p => h('tr', {}, h('th', {scope: 'row'}, personBtn(p), h('small', {}, p.name ? `${p.role}, ${p.org}` : p.org)), h('td', {class: 'oth'}, p.group), h('td', {class: 'oth'}, p.country), h('td', {class: 'r oth'}, openGaps(p).length || '–'), h('td', {}, select(STATUS.map(t => [t, stName(t)]), stOf(p).st || '', v => { setStatus(p, {st: v}); head(); }, {'aria-label': 'Status of ' + title2(p)}), late(p) && h('small', {}, 'Reminder due'))))))));
  }
  function head() {
    const cnt = (...s) => all.filter(p => s.includes(stOf(p).st)).length, sure = all.filter(p => ['Agreed', 'Done'].includes(stOf(p).st)), cov = T.key.filter(id => sure.some(p => p.gaps.includes(id))).length, stat = (n, t) => h('div', {}, h('b', {}, n), h('span', {}, t));
    fill(top, stat(cnt('Invited', 'Reminded', 'Agreed', 'Done', 'Refused', 'No answer'), 'invited'), stat(sure.length, 'agreed or done'), stat(cnt('Done'), 'interviewed, plan: 30'), stat(`${cov} of ${T.key.length}`, 'important questions covered'));
    const by = {}; sure.forEach(p => { by[p.country] = (by[p.country] || 0) + 1; }); const most = Object.entries(by).sort((a, b) => b[1] - a[1])[0], li = (ok, t) => h('li', {}, h('b', {}, ok ? 'Yes: ' : 'Not yet: '), t);
    fill(bal, li(sure.filter(p => !p.eu).length >= 7, `at least 7 from outside the EU (now ${sure.filter(p => !p.eu).length})`), li(sure.filter(p => p.eu && !['Germany', 'France'].includes(p.country)).length >= 6, `at least 6 from member states other than Germany and France (now ${sure.filter(p => p.eu && !['Germany', 'France'].includes(p.country)).length})`), h('li', {}, h('b', {}, most && most[1] > 10 ? 'Too many: ' : 'Yes: '), `at most 10 from one country (now ${most ? `${most[1]} from ${most[0]}` : 0})`)); drawGroups(all);
  }
  head(); draw();
}
/* the invitation of the method text, filled in as far as the list allows */
function invitation(p) {
  const t = (D.docs.map(x => x.text).join('\n').split(/^## Invitation\s*$/m)[1] || '').split(/^## /m)[0].split('\n').filter(l => l[0] === '>').map(l => l.replace(/^> ?/, '')).join('\n').replace(/\*\*/g, ''), g = openGaps(p).sort((a, b) => D.partners.key.includes(b.id) - D.partners.key.includes(a.id))[0], low = q => /^[A-Z][a-z]/.test(q) ? q[0].toLowerCase() + q.slice(1) : q, q = g && D.guide.find(x => x.id === g.guide);
  return t.replace('[topic]', q && q.dim !== 'All dimensions' ? low(q.dim) : '[topic]').replace('[name]', p.name || '[name]').replace('[gap in one sentence]', g ? low(g.topic) : '[gap in one sentence]').replace('[page, link]', p.url || '[page, link]');
}
function openPerson(p) {
  const v = {st: '', inv: '', on: '', code: '', note: '', ...stOf(p)}, F = {}, gs = openGaps(p), qs = p.plan.map(id => D.guide.find(q => q.id === id)).filter(Boolean), dl = (t, x) => x && [h('dt', {}, t), h('dd', {}, x)], put2 = o => { const n = setStatus(p, o); for (const k of ['st', 'inv', 'on', 'code']) F[k].value = n[k]; results(); };
  const inp = (k, label, type) => field(label, F[k] = h('input', {type, value: v[k], onchange: e => put2({[k]: e.target.value.trim()})})), inv = h('textarea', {rows: 14}), copy = h('button', {class: 'btn sm', type: 'button', onclick: async () => { try { await navigator.clipboard.writeText(inv.value); copy.textContent = 'Copied'; } catch (e) { inv.focus(); inv.select(); copy.textContent = 'Press Ctrl+C'; } setTimeout(() => { copy.textContent = 'Copy the text'; }, 2000); }}, 'Copy the text'), res = h('p', {class: 'mut small'}); inv.value = invitation(p);
  const results = () => { const c = stOf(p).code, a = c ? IV.data.filter(e => e.who === c).length : 0, b = c ? IV.ratings.filter(e => e.who === c).length : 0; res.textContent = a + b ? `Entered under ${c}: ${a} ${a === 1 ? 'number' : 'numbers'}, ${b} ${b === 1 ? 'rating' : 'ratings'}.` : 'Results are entered under the code, never under the name.'; };
  panel(title2(p), h('p', {class: 'mut'}, [p.name && p.role, p.org, p.country].filter(Boolean).join(', ')), h('p', {}, h('span', {class: 'px'}, p.group), ' ', p.wave && h('span', {class: 'px'}, 'First wave')),
    h('div', {class: 'row'}, h('button', {class: 'btn main', type: 'button', onclick: e => makePdf(e.currentTarget, 'sheet', sheetData(p), `interview-sheet-${stOf(p).code || p.id}.pdf`)}, 'Interview sheet (PDF)'), h('button', {class: 'btn', type: 'button', onclick: () => { const c = stOf(p).code || setStatus(p, {code: nextCode()}).code; pre = {who: c, type: p.group}; closeRow(); go({view: 'interviews', sub: 'enter'}); }}, 'Enter results')),
    h('h3', {}, 'Progress'), h('div', {class: 'form'}, field('Status', F.st = select(STATUS.map(t => [t, stName(t)]), v.st, t => put2({st: t}))), inp('inv', 'Invited on', 'date'), inp('on', 'Interview on', 'date'), inp('code', 'Interview code', 'text'), put(field('Notes', h('textarea', {value: v.note, onchange: e => setStatus(p, {note: e.target.value.trim()})})), {class: 'f wide'}, [])), res,
    h('h3', {}, 'About this person'), h('dl', {}, dl('Why', p.why), dl('Official route', p.route && cap(p.route)), dl('Access', p.access && cap(p.access)), dl('Own interest', p.bias && cap(p.bias)), dl('Found on', p.url && [link(p.url, p.url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]), p.date && `, ${longDate(p.date)}`, h('br'), h('span', {class: 'mut small'}, 'Check the function again before you write.')])),
    gs.length > 0 && [h('h3', {}, `Open questions they could answer (${gs.length})`), gs.map(g => h('div', {class: 'src'}, h('b', {}, g.topic), g.status === 'Partly closed' && [' ', h('span', {class: 'px'}, 'Partly closed')], h('p', {}, g.q)))],
    qs.length > 0 && [h('h3', {}, 'Questions for 45 minutes'), qs.map(q => h('div', {class: 'q'}, h('span', {class: 'mut'}, q.id), h('p', {}, q.q)))],
    h('h3', {}, 'Draft of the invitation'), h('p', {class: 'mut small'}, 'Nothing is sent from here. Fill in the brackets, and have data protection cleared first.'), inv, h('p', {}, copy), p.own && h('p', {}, h('button', {class: 'btn sm', type: 'button', onclick: () => { if (!confirm('Remove this person from your list?')) return; CT.own = CT.own.filter(x => x.id !== p.id); delete CT.st[p.id]; saveCT(); closeRow(); }}, 'Remove this person')));
  results(); fresh = true;
}
let fresh = false;                            // the list is drawn again when the panel closes, because a status may have changed
new MutationObserver(() => { if (drawer.hidden && fresh) { fresh = false; if (S.view === 'interviews' && S.sub === 'people') render(); } }).observe(drawer, {attributes: true, attributeFilter: ['hidden']});
function addPerson() {
  const F = {}, t = (k, label, wide) => put(field(label, F[k] = h('input', {type: 'text'})), wide ? {class: 'f wide'} : {}, []), err = h('p', {class: 'msg bad', hidden: true}, 'Please enter a name or a function, and a country.');
  const EU = new Set(D.members.rows.map(r => r[1]));
  panel('Add a person', h('p', {class: 'mut'}, 'For example somebody recommended in an interview. The entry stays in this browser, encrypted.'), h('div', {class: 'form'}, t('name', 'Name'), t('role', 'Function'), t('org', 'Organisation'), t('country', 'Country'), put(field('Group', F.group = select(D.people.map(g => [g, g]), D.people[0], () => {})), {class: 'f wide'}, []), t('why', 'Why this person', 1), t('route', 'Official route, for example press office', 1), t('url', 'Page where you found the name', 1)), err,
    h('p', {}, h('button', {class: 'btn main', type: 'button', onclick: () => { const v = Object.fromEntries(Object.entries(F).map(([k, e]) => [k, e.value.trim()])); if (!(v.name || v.role) || !v.country) { err.hidden = false; return; } let n = 1; while (CT.own.some(p => p.id === 'X' + String(n).padStart(3, '0'))) n++; CT = saneCT({st: CT.st, own: [...CT.own, {...v, id: 'X' + String(n).padStart(3, '0'), eu: EU.has(v.country), date: today()}]}); saveCT(); fresh = true; closeRow(); }}, 'Add')));
}

/* ------------------------------------------------------------------ PDF: report and interview sheet (report.js is loaded on the first click) */
let pdfP = null;
const needPdf = () => pdfP || (pdfP = new Promise((ok, no) => document.head.append(h('script', {src: 'report.js?v=' + LOCK.v, onload: () => window.PAIReport ? ok(window.PAIReport) : no(new Error('The report could not be prepared.')), onerror: () => no(new Error('The report could not be loaded. Please check the connection.'))}))).catch(e => { pdfP = null; throw e; }));
async function makePdf(btn, kind, data, name, after) {
  const t = btn.textContent; btn.disabled = true; btn.textContent = 'Creating…';
  try { const lib = await needPdf(), doc = lib[kind](await data); save(name, doc.output('blob')); if (after) after(doc); btn.textContent = t; } catch (e) { console.error(e); btn.textContent = 'Did not work'; if (after) after(null, e); setTimeout(() => { btn.textContent = t; }, 2500); } btn.disabled = false; if (document.activeElement === document.body) btn.focus({preventScroll: true});
}
const shortName = (g, narrow) => narrow && g === 'KOR' ? 'S. Korea' : NM[g];
const years = (x, l) => { const p = [...new Set(l.map(g => period(x, g)).filter(q => q && q !== 'interview'))]; if (p.length < 2) return p[0] || ''; return p.every(q => /^\d{4}$/.test(q)) ? `${Math.min(...p)} to ${Math.max(...p)}` : period(x, S.focus).replace('interview', ''); };
function sheetData(p, group) {
  const g = p ? p.group : group, plan = p && p.plan.length ? p.plan : ['Q02', ...D.guide.filter(q => q.who.split('; ').includes(g)).sort((a, b) => (b.prio === 'Core') - (a.prio === 'Core')).slice(0, 5).map(q => q.id), 'Q95', 'Q03', 'Q96', 'Q97'], qs = plan.map(id => D.guide.find(q => q.id === id)).filter(Boolean), gen = new Set(['Q02', 'Q03', 'Q95', 'Q96', 'Q97']), core = qs.filter(q => !gen.has(q.id));
  const ids = new Set(core.flatMap(q => (q.rows || '').split('; '))), dims = new Set(core.map(q => q.dim)), rows = [...D.rows.filter(x => ids.has(x.id)), ...D.rows.filter(x => !ids.has(x.id) && dims.has(x.dim) && x.score === 'Y')].filter(x => vals(x).length > 1).slice(0, 14);
  return {who: p && {...p, date: longDate(p.date), route: p.route && cap(p.route), access: p.access && cap(p.access), bias: p.bias && cap(p.bias)}, group: g, regions: RG, nm: g2 => shortName(g2, 1), fmt, gaps: p ? openGaps(p).sort((a, b) => D.partners.key.includes(b.id) - D.partners.key.includes(a.id)).slice(0, 5) : [], qs: qs.map(q => ({id: q.id, q: q.q, follow: q.follow, type: q.type, unit: /sheet/i.test(q.unit || '') ? '' : q.unit})), rows: rows.map(x => ({name: x.name, unit: x.unit, py: years(x, RG), v: Object.fromEntries(RG.map(r => [r, val(x, r, true)]))})),
    plan: [['0 to 5', 'Opening: thanks, purpose, consent, recording, how to be quoted'], ['5 to 10', 'Big picture (Q02)'], ['10 to 30', `Core: ${core.map(q => q.id).join(', ')}, numbers first`], ['30 to 38', 'Test: show the table at the end. Which number is wrong? (Q95)'], ['38 to 43', 'Outlook (Q03, Q96)'], ['43 to 45', 'Close: whom else to ask, quotation, next steps (Q97)']]};
}
/* everything the report needs, as plain data: no names, codes or comments from interviews */
async function reportData(o) {
  if (o.parts.includes('sources')) await needObs();
  const keep2 = [S.focus, S.vs]; S.focus = o.focus; S.vs = o.vs;
  try {
    const all = overall(''), big = overall('Scale'), rel = overall('Relative'), z = stability(''), pickV = q => Object.fromEntries(RG.map(g => [g, q.out[g].v])), num = v => Math.round(v * 100) / 100;
    const row = x => ({id: x.id, dim: x.dim, name: x.name, unit: x.unit, better: x.better, covers: x.covers, proxy: !!x.proxy, low: x.comp === 'Low', scored: scored(x) && x.dim !== CONTEXT, v: Object.fromEntries(ALL.map(g => [g, val(x, g)])), p: Object.fromEntries(ALL.map(g => [g, period(x, g)])), py: years(x, RG), iv: RG.filter(g => touched(x, g)), gap: gap(x), moved: x.then && x.dim !== CONTEXT && moved(x) ? {...moved(x), y0: x.then.y0, y1: x.then.y1} : null});
    const rows = D.rows.map(row), used = D.rows.filter(x => !x.ratio).reduce((n, x) => n + RG.filter(g => touched(x, g)).length, 0), desk = (x, r) => r === 'EUR' ? (x.covers === 'EUR' ? x.v.EU : null) : r === 'EU27' ? (x.covers === 'EUR' ? null : x.v.EU) : x.v[r];
    const by = new Map(); IV.data.forEach(e => { const k = e.row + e.region + e.use; by.set(k, [...(by.get(k) || []), e]); });
    const people = l => new Set(l.map((e, i) => e.who || '?' + i)).size, rate = D.dims.map(d => { const l = IV.ratings.filter(e => e.dim === d); return {d, n: people(l), v: Object.fromEntries(RG.map(g => [g, (rating(d, g) || {}).v]))}; }).filter(q => q.n);
    const key = D.partners.key.map(gapOf).filter(g => g && g.status !== 'Closed').filter(g => { const q = D.guide.find(x => x.id === g.guide); return !q || !D.dims.includes(q.dim) || o.dims.includes(q.dim); }), M = D.members, base = M.cols.findIndex(c => c.kind === 'base'), mc = [0, 1, 4, 7, 8, 9, 11, 12].filter(i => M.cols[i]);
    const src = !o.parts.includes('sources') ? [] : D.rows.filter(x => !x.ratio).map(x => { const seen = new Map(); OBS.rows.filter(r => r[14] === x.id).sort((a, b) => order(OBS.geo[a[2]]) - order(OBS.geo[b[2]]) || a[7] - b[7]).forEach(r => { const q = PUB(r), k = q[1] + '|' + q[0]; if (!seen.has(k)) seen.set(k, {pub: q[1], t: q[0], date: q[2], url: q[3]}); }); const l = [...seen.values()]; return {dim: x.dim, name: x.name, items: l.slice(0, 4), more: Math.max(0, l.length - 4)}; }).filter(q => q.items.length);
    const others = RG.filter(g => g !== o.focus && g !== o.vs).map(the), changed = [...D.dims.filter(d => W.dim[d] !== 1).map(d => `${d} ${W.dim[d]}`), ...D.rows.filter(x => W.on[x.id] !== (x.score === 'Y') || (W.on[x.id] && W.row[x.id] !== x.w)).map(x => `${x.name} ${W.on[x.id] ? num(W.row[x.id]) : 'left out'}`)];
    return {focus: o.focus, vs: o.vs, regions: RG, nm: shortName, the, fmt: v => fmt(v), asof: '23 December 2026', title: o.title || autoTitle(o), sub: `Robots, companies, research, talent, money and supply chains compared, with ${others.slice(0, -1).join(', ')} and ${others[others.length - 1]} for reference.`, for: o.for, intro: o.intro, parts: o.parts, dims: o.dims, link: o.link ? location.href.split('#')[0] + hash({view: 'scorecard'}) : '',
      score: {dims: D.dims.map(d => ({d, w: W.dim[d], has: D.rows.some(x => x.dim === d && scored(x)), c: Object.fromEntries(RG.map(g => [g, dimScore(d, g, '')]))})), overall: pickV(all), scale: pickV(big), relative: pickV(rel), miss: missText(all.out), px: S.px === '0', changed: changed.length > 14 ? [...changed.slice(0, 14), `and ${changed.length - 14} more`] : changed, stable: z && {text: stableText(z), rows: z.gs.map(g => ({g, p: z.c[g].map(n => n / z.N)}))}},
      rows, tiles: ['B05', 'B10', 'B88', 'B68', 'B34', 'B72', 'B04', 'B80', 'B60', 'B14', 'B63'].map(id => rows.find(x => x.id === id)).filter(x => x && x.v[o.focus] != null && x.v[o.vs] != null && !x.gap.none), picture: o.focus !== 'EU' ? null : {...D.picture, groups: D.picture.groups.map(q => ({...q, rows: q.rows.map(([id, v]) => [R(id).name, v])}))},
      findings: o.focus !== 'EU' ? [] : D.findings.filter(f => (f.dim ? [f.dim] : f.rows.map(id => R(id).dim)).some(d => o.dims.includes(d))).map(f => { const g = f.gap && gapOf(f.gap); return {kind: f.kind, head: f.head, short: f.short, means: f.means, sure: f.sure, because: f.because, ask: g ? g.q : '', chart: {...f.chart, unit: chartUnit(f.chart)}}; }), kinds: KIND, notes: D.notes, check: D.check,
      members: o.focus !== 'EU' ? null : {cols: mc.map(i => ({...M.cols[i], max: Math.max(...M.rows.map(r => r[2 + i] || 0))})), rows: [...M.rows].sort((a, b) => b[2 + base] - a[2 + base]).map(r => [r[1], ...mc.map(i => r[2 + i])])},
      iv: {n: people([...IV.data, ...IV.ratings]), used, values: [...by.values()].map(l => ({name: R(l[0].row).name, unit: R(l[0].row).unit, region: geoName(l[0].region), desk: desk(R(l[0].row), l[0].region), v: mean(l.map(e => e.value)), n: people(l), used: l[0].use})), ratings: rate}, open: key.slice(0, 14).map(g => ({topic: g.topic, q: g.q, ask: g.who, part: g.status === 'Partly closed'})), sources: src};
  } finally { [S.focus, S.vs] = keep2; }
}
const autoTitle = o => `${cap(the(o.focus))} and ${the(o.vs)} in physical AI`;
const PARTS = [['glance', 'The picture in short', 'EU'], ['findings', 'Findings one by one, with charts', 'EU'], ['score', 'Scorecard, with the stability of the order'], ['gaps', 'Strengths and gaps'], ['topics', 'Topic by topic, with charts'], ['change', 'What has changed in five years'], ['members', 'Inside the EU', 'EU'], ['open', 'Interviews and open questions'], ['method', 'Method and limits'], ['numbers', 'Appendix: all numbers'], ['sources', 'Appendix: sources with links']], SHORT = ['glance', 'score', 'gaps', 'method'];
const RP = {title: '', for: '', intro: '', link: false, parts: new Set(PARTS.map(p => p[0])), off: new Set()};
function openReport() {
  let focus = S.focus, vs = S.vs; const box = h('div', {}), msg = h('p', {class: 'mut small', role: 'status'}), btn = h('button', {class: 'btn main', type: 'button'}, 'Create PDF'), text = (k, label, hint) => put(field(label, h(k === 'intro' ? 'textarea' : 'input', {type: k === 'intro' ? null : 'text', value: RP[k], placeholder: hint, oninput: e => { RP[k] = e.target.value; }})), {class: 'f wide'}, []);
  const ti = text('title', 'Title', ''), tIn = ti.querySelector('input'), regs = h('div', {class: 'form'}), check = (on, label, f, off) => h('label', {class: 'check'}, h('input', {type: 'checkbox', checked: on, disabled: !!off, onchange: e => f(e.target.checked)}), label);
  const same = a => a.length === RP.parts.size && a.every(k => RP.parts.has(k));
  function draw() {
    tIn.placeholder = autoTitle({focus, vs}); fill(regs, field('Region', select(RG.map(g => [g, NM[g]]), focus, v => { if (v === vs) vs = focus; focus = v; draw(); })), field('Compare with', select(RG.filter(g => g !== focus).map(g => [g, NM[g]]), vs, v => { vs = v; draw(); })));
    const full = PARTS.map(p => p[0]); fill(box, h('h3', {}, 'Contents'), h('div', {class: 'seg', role: 'group', 'aria-label': 'Length'}, [['Full report', full], ['Short version', SHORT]].map(([t, l]) => h('button', {type: 'button', 'aria-pressed': String(same(l)), onclick: () => { RP.parts = new Set(l); draw(); }}, t))),
      h('div', {class: 'checks'}, PARTS.map(([k, t, only]) => check(RP.parts.has(k) && (!only || only === focus), t + (only && only !== focus ? ' (only for the EU)' : ''), v => { v ? RP.parts.add(k) : RP.parts.delete(k); draw(); }, only && only !== focus))),
      h('details', {open: RP.off.size > 0}, h('summary', {}, 'Topics in detail'), h('p', {class: 'mut small'}, 'The score always covers all topics. Here you choose which ones the other chapters show.'), h('div', {class: 'checks'}, D.dims.map(d => check(!RP.off.has(d), d, v => { v ? RP.off.delete(d) : RP.off.add(d); })))), h('div', {class: 'checks'}, check(RP.link, 'Add a link to this selection in the tool', v => { RP.link = v; })));
  }
  btn.onclick = () => {
    const parts = PARTS.filter(([k, , only]) => RP.parts.has(k) && (!only || only === focus)).map(p => p[0]), dims = D.dims.filter(d => !RP.off.has(d)); if (!dims.length) { msg.textContent = 'Please choose at least one topic.'; return; }
    const o = {focus, vs, title: RP.title.trim(), for: RP.for.trim(), intro: RP.intro.trim(), link: RP.link, parts, dims}, name = `Physical-AI-Benchmark-${[focus, vs].map(g => NM[g].replace(' ', '-')).join('-')}-${today()}.pdf`; msg.textContent = '';
    makePdf(btn, 'benchmark', reportData(o), name, (doc, e) => { if (!doc) { msg.textContent = e.message; return; } msg.replaceChildren(`Saved as ${name}, ${doc.getNumberOfPages()} pages. `, h('a', {href: URL.createObjectURL(doc.output('blob')), target: '_blank'}, 'Open it here')); });
  };
  const n = IV.data.filter(e => e.use).length, w = S.w || S.r;
  draw(); panel('Create a report', h('p', {class: 'mut'}, 'A PDF for printing or sending. It uses ' + (w ? 'your changed weights' : 'the standard weights') + (S.px === '0' ? ', leaves the proxies out' : '') + (n ? ` and includes ${n} ${n === 1 ? 'value' : 'values'} from your interviews, marked and without names` : '') + '.'), regs, h('div', {class: 'form', style: {'margin-top': '.9rem'}}, ti, text('for', 'Prepared for (optional)', ''), text('intro', 'Your own introduction (optional)', 'Appears on the first page')), box, h('div', {class: 'row', style: {'margin-top': '1.2rem'}}, btn), msg);
}

/* ------------------------------------------------------------------ view: findings (sentences and charts written from the data by scripts/findings.py) */
const KIND = {Strong: 'Where the EU is strong', Weak: 'Where it is weak', Changing: 'What is changing', Uncertain: 'What is still uncertain'};
const chartUnit = c => [c.unit, c.row && years(R(c.row), RG)].filter(Boolean).join(', ');
/* numbers in the small charts: without zeros at the end */
const fmtS = v => fmt(v).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
const partSay = (c, r) => c.parts ? `${fmtS(Math.round((r[2] - r[3]) * 10) / 10)} ${c.say} ${fmtS(r[2])}` : fmtS(r[2]);
/* one small chart: bars (also with an uncertain part), then and now, or a range. The EU is blue, the others grey */
function miniChart(c, T, w) {
  const rh = 25, nameOf = r => r[0] ? NM[r[0]] : r[1], ml = Math.min(w * .46, Math.max(...c.rows.map(r => tw(nameOf(r), 13, r[0] === 'EU'))) + 12), H = c.rows.length * rh + 6, all = c.rows.flatMap(r => r.slice(2, c.type === 'bars' ? 3 : 4)).filter(v => v != null), hi = Math.max(0, ...all), lo = Math.min(0, ...all);
  const end = r => c.type === 'bars' ? partSay(c, r) : c.type === 'move' ? '' : `${fmtS(r[2])} to ${fmtS(r[3])}`, room = c.type === 'move' ? 40 : Math.max(...c.rows.map(r => r[2] == null ? 0 : tw(end(r), 12.5, 1))) + 12, l0 = ml + (lo < 0 ? room : c.type === 'move' ? 34 : 0), span = Math.max(30, w - l0 - room), X = v => l0 + (v - lo) / (hi - lo || 1) * span;
  const say = r => r[2] == null ? `${nameOf(r)}: no value` : c.type === 'move' ? `${nameOf(r)}: ${c.legend[0]} ${fmtS(r[2])}, ${c.legend[1]} ${fmtS(r[3])}` : `${nameOf(r)} ${end(r)}`, svg = s('svg', {viewBox: `0 0 ${w} ${H}`, width: w, height: H, role: 'img', 'aria-label': `${c.title}, ${chartUnit(c)}. ${c.rows.map(say).join('; ')}`});
  c.rows.forEach((r, i) => {
    const y = i * rh + 3, m = y + rh / 2, eu = r[0] === 'EU', col = eu || c.all || c.type === 'range' ? T.c[0] : T.mute, g = s('g', {}); g.append(s('rect', {x: 0, y, width: w, height: rh, fill: 'transparent'}), text(ml - 9, m + 4.5, nameOf(r), {'text-anchor': 'end', 'font-size': 13, fill: T.ink, 'font-weight': eu ? 600 : 400}));
    if (r[2] == null) g.append(text(X(0) + 7, m + 4.5, 'no value', {fill: T.muted}));
    else if (c.type === 'move') { const [a, b] = [r[2], r[3]], left = b < a, near = Math.abs(X(a) - X(b)) < 13; g.append(s('line', {x1: X(a), x2: X(b), y1: m, y2: m, stroke: col, 'stroke-width': 2}), s('circle', {cx: X(a), cy: m, r: 5, fill: T.surface, stroke: col, 'stroke-width': 2}), s('circle', {cx: X(b), cy: m, r: 5.5, fill: col, stroke: T.surface, 'stroke-width': near ? 1 : 0}), text(X(b) + (left ? -10 : 10), m + 4.5, fmtS(b), {'text-anchor': left ? 'end' : 'start', fill: T.ink, 'font-weight': 600}), text(X(a) + (left ? 10 : -10), m + 4.5, fmtS(a), {'text-anchor': left ? 'start' : 'end', fill: T.muted})); }
    else if (c.type === 'range') g.append(bar(X(r[2]), X(r[3]), m - 8, 16, 4, {fill: col}), text(X(r[3]) + 7, m + 4.5, end(r), {fill: T.ink, 'font-weight': 600}));
    else { const f = c.parts ? r[2] - r[3] : r[2]; if (c.parts && r[3]) g.append(bar(X(0), X(r[2]), m - 8, 16, 4, {fill: col, 'fill-opacity': .32})); if (f) g.append(bar(X(0), X(f), m - 8, 16, c.parts && r[3] ? 0 : 4, {fill: col})); g.append(text(r[2] < 0 ? X(r[2]) - 7 : X(r[2]) + 7, m + 4.5, end(r), {'text-anchor': r[2] < 0 ? 'end' : 'start', fill: T.ink, 'font-weight': 600})); }
    if (r[2] != null) { g.addEventListener('pointermove', e => showTip(e, nameOf(r), c.type === 'move' ? [{v: fmtS(r[2]), n: c.legend[0]}, {v: fmtS(r[3]), n: c.legend[1]}] : c.type === 'range' ? [{v: fmtS(r[2]), n: 'lowest count'}, {v: fmtS(r[3]), n: 'highest count'}] : c.parts ? [{v: fmtS(Math.round((r[2] - r[3]) * 10) / 10), n: c.parts[0]}, {v: fmtS(r[3]), n: c.parts[1]}] : [{v: fmtS(r[2]), n: c.unit}])); g.addEventListener('pointerleave', hideTip); }
    svg.append(g);
  });
  if (c.type === 'bars') svg.append(s('line', {x1: X(0), x2: X(0), y1: 3, y2: H - 3, stroke: T.axis, 'stroke-width': 1})); return svg;
}
function chartBox(c) {
  const key = c.parts ? [['full', c.parts[0]], ['part', c.parts[1]]] : c.type === 'move' ? [['ring', c.legend[0]], ['ball', c.legend[1]]] : null;
  return h('figure', {class: 'fc'}, h('figcaption', {}, h('b', {}, c.title), c.unit && h('span', {}, chartUnit(c))), key && h('div', {class: 'ck'}, key.map(([k, t]) => h('span', {}, h('i', {class: k}), t))),
    c.type === 'list' ? h('table', {}, h('tbody', {}, c.rows.map(r => h('tr', {}, h('th', {scope: 'row'}, r[0]), h('td', {}, r[1]))))) : plot((T, w) => miniChart(c, T, w)));
}
/* the EU as a share of the best region: one bar per indicator, a line at the typical value */
function pictureBox(P) {
  const list = q => h('div', {class: 'pl', style: {'--m': q.typical + '%'}}, h('h3', {}, q.name), h('p', {class: 'big'}, h('b', {}, q.typical + '%'), h('span', {}, 'of the best region, typically')),
    h('details', {open: matchMedia('(min-width:901px)').matches}, h('summary', {}, `The ${q.rows.length} measures`), h('ul', {}, q.rows.map(([id, v]) => h('li', {}, h('button', {class: 'nm', type: 'button', onclick: () => openRow(R(id))}, R(id).name), h('span', {class: 'tr', 'aria-hidden': 'true'}, h('i', {style: {width: Math.max(1, v) + '%'}})), h('span', {class: 'r'}, Math.round(v) + '%'))))));
  return h('div', {class: 'card2 pic'}, h('h2', {}, P.head), h('p', {class: 'lead'}, P.lead), h('div', {class: 'three'}, P.points.map(([a, b]) => h('div', {}, h('h3', {}, a), h('p', {}, b)))),
    h('div', {class: 'pls'}, list(P.groups[0]), h('div', {}, list(P.groups[1]), h('table', {class: 'reg'}, h('caption', {}, 'Typical share of the best region'), h('thead', {}, h('tr', {}, h('th', {scope: 'col'}, 'Region'), h('th', {scope: 'col', class: 'r'}, 'Robotics as a whole'), h('th', {scope: 'col', class: 'r'}, 'New generation'))), h('tbody', {}, P.regions.map(([g, a, b]) => h('tr', {class: g === 'EU' ? 'me' : ''}, h('th', {scope: 'row'}, NM[g]), h('td', {class: 'r'}, a + '%'), h('td', {class: 'r'}, b + '%'))))))),
    h('details', {}, h('summary', {}, 'How this picture is made'), h('p', {}, P.note)));
}
function vFindings(ctl, out) {
  add(ctl, h('button', {class: 'btn main', type: 'button', onclick: openReport}, 'Create report (PDF)'));
  const all = Object.entries(KIND).map(([k, t]) => [k, t, D.findings.filter(f => f.kind === k).map(f => {
    const g = f.gap && gapOf(f.gap);
    return h('article', {tabindex: -1}, h('div', {}, h('h3', {}, f.head), h('p', {}, f.short), h('p', {class: 'means'}, h('b', {}, 'What it means'), f.means), h('p', {class: 'mut small'}, h('span', {class: 'px'}, f.sure), ' ', f.because),
      h('details', {}, h('summary', {}, 'All numbers' + (f.rows.length ? ' and sources' : '')), h('p', {}, f.text), f.rows.length ? h('p', {class: 'fr'}, f.rows.map(id => h('button', {class: 'nm', type: 'button', onclick: () => openRow(R(id))}, R(id).name))) : h('p', {class: 'fr'}, h('button', {class: 'nm', type: 'button', onclick: () => go({view: 'directory'})}, 'Companies in the directory'))),
      g && h('details', {}, h('summary', {}, 'Still open'), h('p', {}, g.q), gapWho(g))), chartBox(f.chart));
  })]);
  const jump = a => { a.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'}); a.focus({preventScroll: true}); };
  add(out, pictureBox(D.picture), h('h2', {}, `${D.findings.length} findings at a glance`), h('p', {class: 'mut'}, 'The numbers come from published sources; interview values are not included. “What it means” is our reading, not data. Select a finding to jump to it.'),
    h('div', {class: 'glance'}, all.map(([k, t, l]) => h('div', {}, h('h3', {}, t), h('ul', {}, l.map(a => h('li', {}, h('button', {class: 'nm', type: 'button', onclick: () => jump(a)}, a.querySelector('h3').textContent))))))),
    all.map(([k, t, l]) => h('div', {class: 'fd'}, h('h2', {}, t), h('div', {class: 'card2'}, l))),
    h('h2', {style: {'margin-top': '1.8rem'}}, 'Dates that could change the picture'), h('ul', {class: 'prose'}, D.notes.dates.map(t => h('li', {}, t))),
    h('p', {class: 'mut small prose'}, 'Firm = good and comparable sources. Likely = own counts, estimates or small numbers. Open = the data cannot settle it.'));
}

/* ------------------------------------------------------------------ view: inside the EU */
let mSort = {c: -1, d: -1};
function vMembers(ctl, out) {
  const M = D.members, base = M.cols.findIndex(c => c.kind === 'base'), rel = S.per === '1', cols = M.cols.map((c, i) => ({...c, i})).filter(c => c.kind !== 'base'), val = (r, c) => { const v = r[2 + c.i]; return v == null ? null : rel && c.kind === 'sum' ? v / r[2 + base] : v; };
  add(ctl, h('div', {class: 'seg', role: 'group', 'aria-label': 'Values'}, [['', 'Totals'], ['1', 'Per million inhabitants']].map(([k, t]) => h('button', {type: 'button', 'aria-pressed': String(S.per === k), onclick: () => { set({per: k}); render(); }}, t))),
    h('button', {class: 'btn', type: 'button', onclick: () => saveCsv('member-states.csv', [['Code', 'Member state', ...M.cols.map(c => `${c.name} (${c.unit}, ${c.per})`)], ...M.rows])}, 'Download CSV'));
  const name = r => r[1], rows = [...M.rows].sort((a, b) => { if (mSort.c < 0) return mSort.c === -2 ? mSort.d * name(a).localeCompare(name(b)) : b[2 + base] - a[2 + base]; const c = cols[mSort.c], p = val(a, c), q = val(b, c); if (p == null || q == null) return (p == null) - (q == null); return mSort.d * (p - q); });
  const th = (i, label, extra) => h('th', {scope: 'col', class: i >= 0 ? 'r' : '', 'aria-sort': mSort.c === i ? (mSort.d > 0 ? 'ascending' : 'descending') : null}, h('button', {type: 'button', onclick: () => { mSort = {c: i, d: mSort.c === i ? -mSort.d : i === -2 ? 1 : -1}; render(); }}, label, mSort.c === i ? (mSort.d > 0 ? ' ↑' : ' ↓') : ''), extra && h('small', {}, extra));
  const max = cols.map(c => Math.max(...M.rows.map(r => val(r, c) || 0)));
  add(out, h('div', {class: 'tw'}, h('table', {class: 'ms dir'}, h('thead', {}, h('tr', {}, th(-2, 'Member state'), cols.map((c, i) => th(i, c.name, `${rel && c.kind === 'sum' ? c.unit + ' per million' : c.unit}, ${c.per}`)))),
    h('tbody', {}, rows.map(r => h('tr', {}, h('th', {scope: 'row'}, name(r)), cols.map((c, i) => { const v = val(r, c); return h('td', {class: 'r c'}, h('span', {class: 'cell num' + (v == null ? ' none' : ''), style: v ? tint(v / max[i]) : null}, fmt(v))); })))))),
    h('p', {class: 'key'}, h('span', {}, h('span', {class: 'sw'}), 'Darker = closer to the best member state'), h('span', {}, '– = not published separately, not zero')),
    h('p', {class: 'mut small prose'}, M.note));
}

/* ------------------------------------------------------------------ view: method (text files with a few simple marks) */
function inline(t) {
  const o = []; let i = 0, m; const rx = /\*\*(.+?)\*\*|\[([^\]]+)\]\((https?:\/\/(?:[^()\s]|\([^()\s]*\))+)\)/g;
  while ((m = rx.exec(t))) { if (m.index > i) o.push(t.slice(i, m.index)); o.push(m[1] ? h('b', {}, inline(m[1])) : link(m[3], m[2])); i = m.index + m[0].length; } if (i < t.length) o.push(t.slice(i)); return o;
}
function textBlocks(src, base) {
  const L = src.split('\n'), out = []; let i = 0; const cells = l => l.replace(/^\||\|$/g, '').split('|').map(x => x.trim());
  while (i < L.length) {
    const l = L[i];
    if (!l.trim() || /^<!--.*-->$/.test(l)) { i++; continue; }
    if (/^---+$/.test(l)) { out.push(h('hr', {})); i++; continue; }
    const hd = /^(#+) (.*)$/.exec(l); if (hd) { out.push(h('h' + Math.min(4, hd[1].length + base), {}, inline(hd[2]))); i++; continue; }
    if (l[0] === '|') { const r = []; while (i < L.length && L[i][0] === '|') r.push(cells(L[i++])); const head = r[0], body = r.slice(2); out.push(h('div', {class: 'tw'}, h('table', {class: 'doc'}, h('thead', {}, h('tr', {}, head.map(c => h('th', {scope: 'col'}, inline(c))))), h('tbody', {}, body.map(q => h('tr', {}, q.map((c, j) => h(j ? 'td' : 'th', j ? {} : {scope: 'row'}, inline(c))))))))); continue; }
    if (l[0] === '>') { const q = []; while (i < L.length && L[i][0] === '>') q.push(L[i++].replace(/^> ?/, '')); out.push(h('blockquote', {}, textBlocks(q.join('\n'), base))); continue; }
    const li = /^( *)(- |\d+\. )/.exec(l); if (li) { const ord = /\d/.test(li[2]), k = []; while (i < L.length && /^ *(- |\d+\. )/.test(L[i])) k.push(h('li', {}, inline(L[i++].replace(/^ *(- |\d+\. )/, '')))); out.push(h(ord ? 'ol' : 'ul', {}, k)); continue; }
    const p = [l]; i++; while (i < L.length && L[i].trim() && !/^(#|\||>| *- |\d+\. |---)/.test(L[i])) p.push(L[i++]); out.push(h('p', {}, inline(p.join(' '))));
  }
  return out;
}
/* everything the method report needs: the text, a few counts and figures, and an appendix. Published values and original weights only, no interview entries */
function methodData(d) {
  const n = v => v.toLocaleString('en'), head = /^# (.*)$/m.exec(d.text), o = {kicker: 'Physical AI benchmark', title: head ? head[1] : d.title, text: d.text, asof: longDate(D.asof), figures: {}, small: 'Working version.'};
  if (d.key === 'interviews') {
    const m = /(\d+) expert interviews of (\d+) minutes/.exec(d.text) || [0, D.partners.wave, 45];
    return {...o, tiles: [[String(m[1]), 'interviews planned'], [m[2] + ' min', 'for each interview'], [String(D.partners.groups.length), 'groups of people, each with a minimum'], [String(D.guide.length), 'questions in the guide, eight to ten for each person']],
      questions: {title: 'All questions', intro: 'The whole guide by subject. The number links a question to the workbook and the interview sheet. Core questions come first in an interview; the others are marked “if time allows”.', rows: D.guide.map(q => ({id: q.id, group: q.module, q: q.q, follow: q.follow, who: q.who.replaceAll('; ', ', '), type: q.type, unit: /sheet/i.test(q.unit || '') ? '' : q.unit, core: q.prio === 'Core'}))}};
  }
  const Y = x => x.score === 'Y', x = R('B05'), l = RG.map(g => [g, val(x, g, true)]).filter(q => q[1] != null), top = Math.max(...l.map(q => q[1]));
  return {...o, small: 'Working version. The values and their sources are in the benchmark report.', tiles: [[n(D.counts.obs), 'numbers, each with its source'], [n(D.counts.src), 'sources'], [String(D.rows.length), 'indicators in the benchmark'], [String(D.rows.filter(Y).length), 'of them count in the score']],
    figures: {topics: {title: 'Indicators in each topic', sub: 'Indicators that are shown only give context, compare poorly between regions or repeat a subject.', rows: D.dims.map(t => { const r = D.rows.filter(q => q.dim === t); return {name: t, a: r.filter(q => Y(q) && !q.proxy).length, p: r.filter(q => Y(q) && q.proxy).length, n: r.filter(q => !Y(q)).length}; })},
      score: {title: 'Example: ' + x.name.toLowerCase(), sub: 'The best region gets 100 points, the others their share of its value.', unit: x.unit, rows: l.sort((a, b) => b[1] - a[1]).map(([g, v]) => ({name: NM[g], v: fmt(v), p: v / top * 100, best: v === top}))}},
    indicators: {title: 'All indicators', intro: 'What each number measures, whether it counts in the score, and how well it compares between the regions. The number (B01 and so on) is the row in the workbook. The values and their sources are in the benchmark report.', rows: D.dims.flatMap(t => D.rows.filter(q => q.dim === t)).map(q => ({id: q.id, group: q.dim, name: q.name, unit: q.unit, note: q.note, on: Y(q), score: Y(q) ? (q.proxy ? 'Proxy, half weight' : q.w === 1 ? 'Yes' : 'Yes, weight ' + q.w) : 'Shown only', comp: q.comp}))}};
}
function vMethod(ctl, out) {
  const l = D.docs, d = l.find(x => x.key === S.doc) || l[0];
  add(ctl, h('div', {class: 'seg', role: 'group', 'aria-label': 'Document'}, l.map(x => h('button', {type: 'button', 'aria-pressed': String(x === d), onclick: () => { set({doc: x.key}); render(); }}, x.title))), h('button', {class: 'btn main', type: 'button', onclick: e => makePdf(e.currentTarget, 'method', methodData(d), `Physical-AI-Benchmark-Method-${d.title.replace(/\W+/g, '-')}-${today()}.pdf`)}, 'Create report (PDF)'));
  add(out, h('article', {class: 'prose doc'}, textBlocks(d.text, 1)));
}

/* ------------------------------------------------------------------ view: about */
function vAbout(ctl, out) {
  const li = l => h('ul', {}, l.map(t => h('li', {}, t))), n = v => v.toLocaleString('en');
  add(out, h('div', {class: 'prose'}, h('p', {class: 'lede', style: {'margin-top': '1.6rem'}}, `${n(D.counts.obs)} data points on ${D.counts.ind} indicators from about ${n(D.counts.src)} sources, collected in December 2026.`),
    h('div', {class: 'row'}, h('button', {class: 'btn main', type: 'button', onclick: e => download(e.currentTarget, 'workbook', 'EU_Physical_AI_Benchmark.xlsx')}, 'Excel workbook'), h('button', {class: 'btn', type: 'button', onclick: e => download(e.currentTarget, 'csv', 'EU_Physical_AI_Benchmark_csv.zip')}, 'CSV files')),
    h('h2', {}, 'How the score works'), h('p', {}, 'On each indicator the best region gets 100 and the others their share of it. A topic is the weighted average of its indicators, and the overall score is the weighted average of the topics. An indicator needs values for at least three regions. The score rewards size: about two thirds of the scored rows grow with the size of a region. The scorecard therefore shows both groups of rows separately. A region without a value on a row is averaged over its other rows.'),
    h('p', {}, 'Policy and general economic conditions have no score, because no number compares the regions fairly on robotics. Interview ratings can fill that gap. A score in grey italics rests on one or two indicators only, so treat it as a first hint.'),
    h('h2', {}, 'What a proxy is'), h('p', {}, 'Some robotics numbers do not exist, or not for all regions. There the tool uses a broader number and marks it as a proxy: for example research spending of the machinery industry instead of that of robot makers. A proxy points in a direction but does not measure robots, so it counts half. In the scorecard you can leave the proxies out.'),
    h('h2', {}, 'How far to trust a number'), li(['A: official statistics, laws and government sources.', 'B: industry associations and research bodies with a stated method, such as the International Federation of Robotics (IFR), OpenAlex or Stanford.', 'C: commercial data providers, consultancies, companies and press.', 'D: seen only in a search result. Confirm before use.']),
    h('p', {}, D.check), h('h2', {}, 'Read this before you compare'), li(D.notes.compare), h('h2', {}, 'Dates to watch'), li(D.notes.dates),
    h('h2', {}, 'Access'), h('p', {}, 'The data and the downloads are encrypted and open only with the passphrase. The names of possible interview partners are personal data and need a second passphrase. Lock the page when you have used it on a computer that is not yours. Interview entries stay in this browser until you remove them under Interviews.'),
    h('p', {}, h('button', {class: 'btn', type: 'button', onclick: async () => { await forget(); location.reload(); }}, 'Lock the page on this device'))));
}

/* ------------------------------------------------------------------ frame */
const DRAW = {benchmark: vBenchmark, findings: vFindings, scorecard: vScorecard, trends: vTrends, members: vMembers, directory: vDirectory, interviews: vInterviews, method: vMethod, about: vAbout}, NEED = {trends: needObs, directory: needDir};
let turn = 0;
async function render() {
  const me = ++turn, ctl = $('#controls'), out = $('#view'); hideTip();
  $('#tabs').replaceChildren(...VIEWS.map(([k, t]) => h('a', {href: hash({view: k}), 'aria-current': k === S.view ? 'page' : null, onclick: e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); go({view: k}); }}, t)));
  try {
    if (NEED[S.view] && !(S.view === 'trends' ? OBS : DIR)) { ctl.replaceChildren(); out.replaceChildren(h('p', {class: 'mut', style: {'margin-top': '1.2rem'}}, 'Loading data…')); await NEED[S.view](); if (me !== turn) return; }
    const act = document.activeElement, i = ctl.contains(act) ? [...ctl.querySelectorAll('select,input,button')].indexOf(act) : -1;
    plots.forEach(p => { p.end(); }); plots.clear(); const c = document.createDocumentFragment(), o = document.createDocumentFragment(); DRAW[S.view](c, o); ctl.replaceChildren(c); out.replaceChildren(o); keep();
    plots.forEach(p => p.redraw()); if (i >= 0 && S.view !== 'trends') { const n = ctl.querySelectorAll('select,input,button')[i]; if (n) n.focus({preventScroll: true}); }
  } catch (e) { console.error(e); out.replaceChildren(h('p', {class: 'msg bad', style: {'margin-top': '1.2rem'}}, 'Something went wrong: ' + e.message + ' '), h('button', {class: 'btn', type: 'button', onclick: () => location.reload()}, 'Load again')); }
}
function go(o) { const v = o.view !== S.view; Object.assign(S, o); history.pushState(null, '', hash()); render(); if (v) { const t = $('#tabs').getBoundingClientRect().top; if (t <= 0) scrollTo(0, scrollY + t); } }
addEventListener('popstate', () => { closeRow(); readHash(); render(); });
$('#skip').addEventListener('click', e => { e.preventDefault(); $('#main').focus(); });
function run(d) { D = d; loadIV(); readHash(); render(); (window.requestIdleCallback || setTimeout)(() => needObs().catch(() => {})); recallPeople(); window.PAI = {D, val, dimScore, overall, stability, IV: () => IV, W, obs: () => OBS, people: () => PEOPLE, contacts: () => CT, reportData, sheetData}; }
function passForm(id, head, text, msg, open) {  // open(passphrase, remember) throws an OperationError if the passphrase is wrong
  const inp = h('input', {type: 'password', id, autocomplete: id === 'pass' ? 'current-password' : 'off', autocapitalize: 'none', spellcheck: 'false', required: true}), keepBox = h('input', {type: 'checkbox'}), err = h('p', {class: 'msg bad', role: 'alert', hidden: !msg}, msg), btn = h('button', {class: 'btn main', type: 'submit'}, 'Open');
  const go = async e => {
    e.preventDefault(); if (!plainPass(inp.value)) return; err.hidden = true; btn.disabled = true; btn.textContent = 'Opening…';
    try { await open(inp.value, keepBox.checked); }
    catch (x) { err.textContent = x.name === 'OperationError' ? 'This passphrase is not right. Please check the words.' : x.message; err.hidden = false; btn.disabled = false; btn.textContent = 'Open'; inp.focus(); inp.select(); }
  };
  return h('form', {class: 'card2 lock', onsubmit: go}, h('h2', {}, head), h('p', {class: 'mut'}, text), err, field('Passphrase', inp),
    h('label', {class: 'check'}, h('input', {type: 'checkbox', onchange: e => { inp.type = e.target.checked ? 'text' : 'password'; }}), 'Show the passphrase'), h('label', {class: 'check'}, keepBox, 'Remember on this device'), btn);
}
function askPass(msg) {
  $('#view').replaceChildren(passForm('pass', 'Enter the passphrase', 'The data on this page is encrypted. If you do not have the passphrase, ask the person who gave you the address.', msg, async (pass, keepIt) => {
    let d; try { KEY = await makeKey(pass); d = await get('core'); } catch (x) { KEY = null; throw x; }
    if (keepIt) await keyStore('readwrite', k => k.put({salt: LOCK.salt, key: KEY}, 'key')).catch(() => {}); run(d); $('#main').focus({preventScroll: true});
  })); $('#pass').focus();
}
async function start() {
  if (!window.isSecureContext || !crypto.subtle || !window.DecompressionStream) throw new Error('This browser cannot open the encrypted data. Please use a current version of Chrome, Edge, Firefox or Safari.');
  const r = await fetch('data/lock.json', {cache: 'no-cache'}); if (!r.ok) throw new Error(`The page could not be loaded (${r.status}).`); LOCK = await r.json();
  const kept = await keyStore('readonly', k => k.get('key')).catch(() => null);
  if (kept && kept.salt === LOCK.salt) { KEY = kept.key; try { return run(await get('core')); } catch (e) { KEY = null; if (e.name !== 'OperationError') throw e; } }
  if (kept) { await forget(); return askPass('The passphrase has changed. Please enter the new one.'); }
  askPass();
}
start().catch(e => $('#view').replaceChildren(h('p', {class: 'msg bad'}, e.message)));
})();
