/* Physical AI benchmark: no libraries. The data files are encrypted (AES-256-GCM, key from a passphrase through PBKDF2)
   and are opened in the browser. The passphrase is never sent anywhere.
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
const plainPass = p => p.normalize('NFKC').toLowerCase().replace(/[\s\-_.,]+/g, ' ').trim();   // same rule as in lock.mjs
async function makeKey(pass) {
  const raw = await crypto.subtle.importKey('raw', utf(plainPass(pass)), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({name: 'PBKDF2', hash: 'SHA-256', salt: Uint8Array.from(atob(LOCK.salt), c => c.charCodeAt(0)), iterations: LOCK.iter}, raw, {name: 'AES-GCM', length: 256}, false, ['decrypt']);
}
async function unlock(n) {                    // file = 12 bytes nonce + encrypted content; the name is checked too
  const r = await fetch(`data/${n}.bin?v=${LOCK.v}`); if (!r.ok) throw new Error(`Data file ${n} could not be loaded (${r.status}).`); const b = new Uint8Array(await r.arrayBuffer());
  return crypto.subtle.decrypt({name: 'AES-GCM', iv: b.subarray(0, 12), additionalData: utf(n)}, KEY, b.subarray(12));
}
const get = async n => JSON.parse(await new Response(new Blob([await unlock(n)]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
async function download(btn, n, name) { const t = btn.textContent; btn.disabled = true; btn.textContent = 'Preparing…'; try { save(name, new Blob([await unlock(n)])); btn.textContent = t; } catch (e) { btn.textContent = 'Could not be loaded'; } btn.disabled = false; }
/* "Remember on this device" keeps the key, not the passphrase, and the key cannot be read out again */
const keyStore = (mode, f) => new Promise((ok, no) => { const o = indexedDB.open(KEYS, 1); o.onupgradeneeded = () => o.result.createObjectStore('k'); o.onerror = () => no(o.error); o.onsuccess = () => { const db = o.result, t = db.transaction('k', mode), q = f(t.objectStore('k')); t.oncomplete = () => { db.close(); ok(q.result); }; t.onerror = () => { db.close(); no(t.error); }; }; });
const forget = () => keyStore('readwrite', k => k.delete('key')).catch(() => {});

/* ------------------------------------------------------------------ state, kept in the address */
const DEF = {focus: 'EU', vs: 'USA', dim: '', kind: '', order: 'topic', ind: 'robotics_publications_share', brk: '', mode: '', idx: '', all: '', tab: 'companies', q: '', reg: '', w: '', r: '', px: '', sub: 'enter', per: '', doc: 'data'};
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
drawer.addEventListener('keydown', e => { if (e.key === 'Escape') closeRow(); if (e.key === 'Tab') { const l = [...drawer.querySelectorAll('a[href],button,select,input,[tabindex="0"]')].filter(n => n.offsetParent); if (!l.length) return; if (e.shiftKey && document.activeElement === l[0]) { e.preventDefault(); l[l.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === l[l.length - 1]) { e.preventDefault(); l[0].focus(); } } });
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
    movedIn(x), trendIn(x), ivIn(x), qs.length > 0 && [h('h3', {}, 'Ask in interviews'), ...qs.map(q => h('p', {}, q.q, ' ', h('span', {class: 'mut'}, q.who)))],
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
  add(ctl, regionCtl('Region', 'focus'), regionCtl('Compare with', 'vs'), field('Kind of indicator', select(kindList.slice(0, 4), ['Scale', 'Intensity', 'Quality'].includes(S.kind) ? S.kind : '', v => { set({kind: v}); render(); })), field('Score based on', select([['', 'Robot figures and proxies'], ['0', 'Robot figures only']], S.px, v => { set({px: v}); render(); })), changed, copy);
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
    const o = overall(kind).out, m = RG.filter(g => o[g].v == null && o[g].miss.length);
    why.textContent = m.length ? 'No overall score: ' + m.map(g => `${NM[g]} (nothing on ${o[g].miss.map(d => d.toLowerCase()).join(', ')})`).join('; ') + '. Set the weight of a missing topic to 0 to include the region.' : '';
    chart.redraw(); const z = stability(kind);
    stab.replaceChildren(...(z ? [h('p', {}, sentence(z)), h('div', {class: 'tw'}, h('table', {}, h('thead', {}, h('tr', {}, h('th', {scope: 'col'}, 'Region'), z.gs.map((g, i) => h('th', {class: 'r', scope: 'col'}, ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'][i])))), h('tbody', {}, z.gs.map(g => h('tr', {}, h('th', {scope: 'row'}, NM[g]), z.c[g].map(n => h('td', {class: 'r c'}, h('span', {class: 'cell num', style: tint(n / z.N)}, Math.round(n / z.N * 100) + '%')))))))), h('p', {class: 'mut small', style: {'margin-top': '.7rem'}}, 'Share of 2,000 random topic weightings in which the region takes each place. Topics with weight 0 stay out.')] : [h('p', {class: 'mut'}, 'At least two regions need a score on every weighted topic.')]));
  });
  const size = h('p', {class: 'prose', style: {'margin-top': '1rem'}}); upd.push(() => { const f = S.focus, r = k => { const o = overall(k).out, l = RG.filter(g => o[g].v != null); return o[f].v == null ? null : [1 + l.filter(g => o[g].v > o[f].v).length, l.length, RG.filter(g => o[g].v == null)]; }, a = r('Scale'), b = r('Relative'), num = ['', 'one', 'two', 'three', 'four', 'five', 'six'], place = q => (q[0] === q[1] ? 'last' : ord[q[0] - 1]) + ' of ' + num[q[1]] + (q[2].length ? ` (no score for ${q[2].map(the).join(' and ')})` : ''); size.hidden = !!kind || !a || !b; if (a && b) size.textContent = `Size matters a lot here: on the rows that grow with the size of a region, ${the(f)} is ${place(a)}, on the others ${place(b)}. A region is averaged over the rows for which it has a value, so a missing number can also shift its score.`; });
  const ord = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'], cap = t => t[0].toUpperCase() + t.slice(1), pct = (z, n) => Math.round(n / z.N * 100) + '%';
  const sentence = z => { const f = [...z.gs].sort((a, b) => z.c[b][0] - z.c[a][0])[0], t = z.c[S.focus], pos = t && t.indexOf(Math.max(...t)); return `${cap(the(f))} comes first in ${pct(z, z.c[f][0])} of all weightings` + (t && f !== S.focus ? `, ${the(S.focus)} is ${ord[pos]} in ${pct(z, t[pos])}.` : '.') + (z.c[f][0] / z.N < .7 ? ' Who leads depends on what you find important.' : ''); };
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
  add(ctl, h('div', {class: 'seg', role: 'group', 'aria-label': 'Section'}, [['enter', 'Enter and load'], ['guide', 'Questions to ask'], ['gaps', 'Open gaps']].map(([k, t]) => h('button', {type: 'button', 'aria-pressed': String(S.sub === k), onclick: () => { set({sub: k}); render(); }}, t))));
  if (S.sub === 'guide') return vGuide(ctl, out); if (S.sub === 'gaps') return vGaps(ctl, out);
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
  if (pre && pre.row) { const f = F.value; pre = null; requestAnimationFrame(() => { formN.scrollIntoView({block: 'start'}); f.focus({preventScroll: true}); }); }
}
let who = '', prio = '';
function vGuide(ctl, out) {
  add(ctl, field('Person', select([['', 'Everyone'], ...D.people.map(p => [p, p])], who, v => { who = v; draw(); })), field('Priority', select([['', 'All questions'], ['Core', 'Core only']], prio, v => { prio = v; draw(); })), h('button', {class: 'btn', type: 'button', onclick: () => saveCsv('interview-questions.csv', [['ID', 'Part', 'Question', 'Follow-up', 'Answer', 'Unit', 'Whom to ask', 'Priority'], ...pick().map(q => [q.id, q.module, q.q, q.follow, q.type, q.unit, q.who, q.prio])])}, 'Download CSV'));
  const pick = () => D.guide.filter(q => (!who || q.who === 'Everyone' || q.who.split('; ').includes(who)) && (!prio || q.prio === prio)), box = h('div', {}); add(out, box);
  function draw() { const l = pick(), k = []; let m = null; for (const q of l) { if (q.module !== m) { m = q.module; k.push(h('h2', {style: {'margin-top': '1.6rem'}}, m)); } const u = q.unit && !/sheet/.test(q.unit) ? q.unit : ''; k.push(h('div', {class: 'q'}, h('span', {class: 'mut'}, q.id), h('div', {}, h('p', {}, q.q), q.follow && h('p', {class: 'follow'}, q.follow), h('p', {class: 'mut small'}, [q.type + (u ? `, ${u}` : ''), q.prio === 'Core' ? '' : q.prio, who ? '' : q.who].filter(Boolean).join(' · '), (q.rows || '').split('; ').filter(Boolean).map(id => R(id) && [' · ', h('button', {class: 'link', type: 'button', onclick: () => openRow(R(id))}, R(id).name)]))))); } box.replaceChildren(h('p', {class: 'mut'}, `${l.length} questions. For 45 minutes, take the opening, the closing and two parts that fit the person.`), ...k); }
  draw();
}
let gq = '';
function vGaps(ctl, out) {
  const box = h('div', {}); add(ctl, field('Search', h('input', {type: 'search', value: gq, placeholder: 'Topic or organisation…', oninput: e => { gq = e.target.value; draw(); }}))); add(out, box);
  function draw() { const w = gq.toLowerCase().split(/\s+/).filter(Boolean), l = D.gaps.filter(g => w.every(t => (g.topic + g.why + g.who + g.q + g.found).toLowerCase().includes(t))); const op = l.filter(g => g.status !== 'Closed'), cl = l.filter(g => g.status === 'Closed'), one = g => h('div', {class: 'src'}, h('b', {}, g.topic), g.status === 'Partly closed' && [' ', h('span', {class: 'px'}, 'Partly closed')], h('p', {class: 'mut'}, g.why), g.found && h('p', {}, h('b', {}, 'Found since: '), g.found), g.status !== 'Closed' && [h('p', {}, h('b', {}, 'Ask: '), g.who), h('p', {}, h('q', {}, g.q))]);
    fill(box, h('p', {class: 'mut'}, `${op.length} things that desk research could not find or only in part, with the person most likely to know.`), op.length > 0 && h('div', {class: 'card2'}, op.map(one)), cl.length > 0 && [h('h2', {style: {'margin-top': '1.6rem'}}, 'Closed since the first round'), h('div', {class: 'card2'}, cl.map(one))]); }
  draw();
}

/* ------------------------------------------------------------------ view: findings (sentences written from the data by scripts/findings.py) */
const KIND = {Strong: 'Where the EU is strong', Weak: 'Where it is weak', Changing: 'What is changing', Uncertain: 'What is still uncertain'};
const SURE = {Firm: 'Good and comparable sources', Likely: 'Own counts or small numbers', Open: 'The data cannot settle it'};
function vFindings(ctl, out) {
  add(ctl, h('button', {class: 'btn', type: 'button', onclick: () => print()}, 'Print or save as PDF'));
  add(out, h('p', {class: 'prose'}, 'The most important results in words. The numbers come from the benchmark; interview values are not included. Select an indicator to see its sources.'),
    Object.entries(KIND).map(([k, t]) => h('div', {class: 'fd'}, h('h2', {}, t), h('div', {class: 'card2'}, D.findings.filter(f => f.kind === k).map(f => h('article', {}, h('h3', {}, f.head), h('p', {}, f.text),
      h('p', {class: 'fr'}, h('span', {class: 'px', title: SURE[f.sure]}, f.sure), f.rows.map(id => { const x = D.rows.find(r => r.id === id); return h('button', {class: 'nm', type: 'button', onclick: () => openRow(x)}, x.name); }))))))),
    h('p', {class: 'mut small prose'}, 'Firm = good and comparable sources. Likely = own counts or small numbers. Open = the data cannot settle it.'));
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
    if (!l.trim()) { i++; continue; }
    if (/^---+$/.test(l)) { out.push(h('hr', {})); i++; continue; }
    const hd = /^(#+) (.*)$/.exec(l); if (hd) { out.push(h('h' + Math.min(4, hd[1].length + base), {}, inline(hd[2]))); i++; continue; }
    if (l[0] === '|') { const r = []; while (i < L.length && L[i][0] === '|') r.push(cells(L[i++])); const head = r[0], body = r.slice(2); out.push(h('div', {class: 'tw'}, h('table', {class: 'doc'}, h('thead', {}, h('tr', {}, head.map(c => h('th', {scope: 'col'}, inline(c))))), h('tbody', {}, body.map(q => h('tr', {}, q.map((c, j) => h(j ? 'td' : 'th', j ? {} : {scope: 'row'}, inline(c))))))))); continue; }
    if (l[0] === '>') { const q = []; while (i < L.length && L[i][0] === '>') q.push(L[i++].replace(/^> ?/, '')); out.push(h('blockquote', {}, textBlocks(q.join('\n'), base))); continue; }
    const li = /^( *)(- |\d+\. )/.exec(l); if (li) { const ord = /\d/.test(li[2]), k = []; while (i < L.length && /^ *(- |\d+\. )/.test(L[i])) k.push(h('li', {}, inline(L[i++].replace(/^ *(- |\d+\. )/, '')))); out.push(h(ord ? 'ol' : 'ul', {}, k)); continue; }
    const p = [l]; i++; while (i < L.length && L[i].trim() && !/^(#|\||>| *- |\d+\. |---)/.test(L[i])) p.push(L[i++]); out.push(h('p', {}, inline(p.join(' '))));
  }
  return out;
}
function vMethod(ctl, out) {
  const l = D.docs, d = l.find(x => x.key === S.doc) || l[0];
  add(ctl, h('div', {class: 'seg', role: 'group', 'aria-label': 'Document'}, l.map(x => h('button', {type: 'button', 'aria-pressed': String(x === d), onclick: () => { set({doc: x.key}); render(); }}, x.title))), h('button', {class: 'btn', type: 'button', onclick: () => print()}, 'Print or save as PDF'));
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
    h('h2', {}, 'Access'), h('p', {}, 'The data and the downloads are encrypted and open only with the passphrase. Lock the page when you have used it on a computer that is not yours. Interview entries stay in this browser until you remove them under Interviews.'),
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
function run(d) { D = d; loadIV(); readHash(); render(); (window.requestIdleCallback || setTimeout)(() => needObs().catch(() => {})); window.PAI = {D, val, dimScore, overall, stability, IV: () => IV, W, obs: () => OBS}; }
function askPass(msg) {
  const inp = h('input', {type: 'password', id: 'pass', autocomplete: 'current-password', autocapitalize: 'none', spellcheck: 'false', required: true}), keepBox = h('input', {type: 'checkbox'}), err = h('p', {class: 'msg bad', role: 'alert', hidden: !msg}, msg), btn = h('button', {class: 'btn main', type: 'submit'}, 'Open');
  const go = async e => {
    e.preventDefault(); if (!plainPass(inp.value)) return; err.hidden = true; btn.disabled = true; btn.textContent = 'Opening…';
    try { KEY = await makeKey(inp.value); const d = await get('core'); if (keepBox.checked) await keyStore('readwrite', k => k.put({salt: LOCK.salt, key: KEY}, 'key')).catch(() => {}); run(d); $('#main').focus({preventScroll: true}); }
    catch (x) { KEY = null; err.textContent = x.name === 'OperationError' ? 'This passphrase is not right. Please check the words.' : x.message; err.hidden = false; btn.disabled = false; btn.textContent = 'Open'; inp.focus(); inp.select(); }
  };
  $('#view').replaceChildren(h('form', {class: 'card2 lock', onsubmit: go}, h('h2', {}, 'Enter the passphrase'), h('p', {class: 'mut'}, 'The data on this page is encrypted. If you do not have the passphrase, ask the person who gave you the address.'), err, field('Passphrase', inp),
    h('label', {class: 'check'}, h('input', {type: 'checkbox', onchange: e => { inp.type = e.target.checked ? 'text' : 'password'; }}), 'Show the passphrase'), h('label', {class: 'check'}, keepBox, 'Remember on this device'), btn)); inp.focus();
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
