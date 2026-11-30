/* Grounds for Appeal — game rules, free of any interface. Used by game.js and by the test players. */

export function newRun(c) {
  return {
    week: 1, sentThisWeek: 0, used: 0, freeze: 0,
    ex: c.initial.map(id => ({ id, week: 1, read: false })),
    pending: [],                       // { req, gives, arrives }
    marks: {}, markOrder: [], facts: {}, order: [],
    fired: {}, flags: {}, sel: [],
    harm: 0, harmWeeks: 0,
    interim: null,                     // { week, status: 'pending' | 'force' | 'struck' }
    dec: { findings: [], measure: null, notify: [], claim: null },
    phase: 'intake', hinted: {}, result: null
  };
}

/* ---------- facts and findings ---------- */
export const has = (r, f) => Object.prototype.hasOwnProperty.call(r.facts, f);
const altOk = (r, a) => Array.isArray(a) ? a.every(f => has(r, f)) : has(r, a);
export const groupOk = (r, g) => g.some(a => altOk(r, a));
export const supported = (r, f) => f.truth && f.support.every(g => groupOk(r, g));
export const letterOf = (r, exId) => String.fromCharCode(65 + r.ex.findIndex(e => e.id === exId));
export function evidenceFor(r, f) {
  const ids = f.truth ? f.support.flat(2) : (f.lure || []);
  return [...new Set(ids.filter(x => has(r, x)).map(x => letterOf(r, r.facts[x])))].sort();
}
export function addFacts(r, exId, facts) {
  const fresh = [].concat(facts).filter(f => !has(r, f));
  fresh.forEach(f => { r.facts[f] = exId; r.order.push(f); });
  return fresh;
}
/* any line a player can mark: in Easy only evidence lines, in Hard every line except headings, questions and table heads */
export const markable = (c, l) => c.hard ? !(l.h || l.q || l.head) : !!l.fact;
export const isMarked = (r, exId, i) => (r.marks[exId] || []).includes(i);
export function recomputeFacts(c, r) {
  r.facts = {}; r.order = [];
  for (const [exId, i] of r.markOrder) { const l = c.exhibits[exId].lines[i]; if (l.fact) addFacts(r, exId, l.fact); }
}
/* returns the facts this mark added (Easy), or true/false for marked/unmarked (Hard) */
export function toggleMark(c, r, exId, i) {
  r.marks[exId] = r.marks[exId] || [];
  if (isMarked(r, exId, i)) {
    if (!c.hard) return null;
    r.marks[exId] = r.marks[exId].filter(x => x !== i);
    r.markOrder = r.markOrder.filter(([e, x]) => !(e === exId && x === i));
    recomputeFacts(c, r); return false;
  }
  if (c.hard && r.markOrder.length >= fileCap(c)) return 'full';
  r.marks[exId].push(i); r.markOrder.push([exId, i]);
  const l = c.exhibits[exId].lines[i];
  const fresh = l.fact ? addFacts(r, exId, l.fact) : [];
  return c.hard ? true : fresh;
}
export const fileCap = c => c.fileCap || 8;
export const padding = (c, r) => r.markOrder.filter(([e, i]) => !c.exhibits[e].lines[i].fact).length;
export function markAll(c, r, exId) {          // test players and the route finder: mark the lines a sharp reader would
  const need = new Set(c.findings.filter(f => f.truth).flatMap(f => f.support.flat(2)).concat(c.interim ? c.interim.needs : [], c.claim ? c.claim.clears.flat(2) : []));
  c.exhibits[exId].lines.forEach((l, i) => {
    if (!l.fact || isMarked(r, exId, i)) return;
    if ([].concat(l.fact).some(f => need.has(f) && !has(r, f))) toggleMark(c, r, exId, i);
  });
}

/* ---------- requests and weeks ---------- */
export const sentOrGot = (r, id) => r.ex.some(e => e.req === id) || r.pending.some(p => p.req === id);
export const leftThisWeek = (c, r) => r.freeze > 0 ? 0 : Math.max(0, c.capacity - r.sentThisWeek);
export const leftInFile = (c, r) => c.budget.requests - r.used;
export function whyNot(c, r, q) {
  if (sentOrGot(r, q.id)) return 'sent';
  if (leftInFile(c, r) <= 0) return 'file';
  if (r.freeze > 0) return 'frozen';
  if (leftThisWeek(c, r) <= 0) return 'week';
  if (r.week + q.weeks > c.maxWeeks) return 'late';
  return null;
}
export const givesFor = (r, q) => (q.late && r.week > q.late.after) ? q.late.gives : q.gives;
export function send(c, r, q) {
  if (whyNot(c, r, q)) return false;
  r.used += 1; r.sentThisWeek += 1; r.sel = (Array.isArray(r.sel) ? r.sel : []).filter(x => x !== q.id);
  r.pending.push({ req: q.id, gives: givesFor(r, q), arrives: r.week + q.weeks });
  return true;
}
export const rateAt = (c, w) => (c.harm.rates || []).filter(x => x.from <= w).reduce((v, x) => x.perWeek, c.harm.perWeek);
export const interimActive = (r, w) => !!(r.interim && r.interim.status === 'force' && r.interim.week < w);
export const primaFacie = (c, r) => c.interim.needs.some(f => has(r, f));

/* end the current week: harm, interim review, deliveries */
export function nextWeek(c, r) {
  if (r.week >= c.maxWeeks) return null;
  const w = r.week, out = { from: w, harm: 0, arrived: [], struck: false };
  if (!interimActive(r, w)) { out.harm = rateAt(c, w); r.harm += out.harm; r.harmWeeks += 1; }
  if (r.interim && r.interim.status === 'pending') {
    if (r.interim.prima) r.interim.status = 'force'; else { r.interim.status = 'struck'; out.struck = true; }
  }
  r.week += 1; r.sentThisWeek = 0; if (r.freeze > 0) r.freeze -= 1;
  for (const p of r.pending.filter(p => p.arrives <= r.week)) { r.ex.push({ id: p.gives, week: r.week, read: false, req: p.req }); out.arrived.push(p.gives); }
  r.pending = r.pending.filter(p => p.arrives > r.week);
  return out;
}
export const canInterim = (c, r) => !r.interim && r.week < c.maxWeeks;
export function imposeInterim(c, r) {
  if (!canInterim(c, r)) return false;
  r.interim = { week: r.week, status: 'pending', prima: primaFacie(c, r) };
  return true;
}

/* ---------- events ---------- */
export function dueEvent(c, r) {
  return (c.events || []).filter(e => !(e.id in r.fired) && r.week >= e.week && !(e.unless && sentOrGot(r, e.unless)))
    .sort((a, b) => a.week - b.week)[0] || null;
}
export function applyChoice(c, r, ev, i) {
  r.fired[ev.id] = i;
  const ch = (ev.choices || [])[i];
  if (!ch) return;
  if (ch.slot) r.sentThisWeek += 1;
  if (ch.freeze) r.freeze = ch.freeze;
  if (ch.flag) r.flags[ch.flag] = true;
  if (ch.give && !r.ex.some(e => e.id === ch.give)) r.ex.push({ id: ch.give, week: r.week, read: false });
}

/* ---------- the appeal ---------- */
const allowedFor = (c, J) => {
  const ks = Object.keys(c.bands).map(Number).filter(k => k <= J).sort((a, b) => b - a);
  return c.bands[ks.length ? ks[0] : 0];
};
export const claimProven = (c, r) => !c.claim || c.claim.clears.every(g => groupOk(r, g));
export function claimResult(c, r) {
  if (!c.claim || !r.dec.claim) return null;
  const right = (r.dec.claim === 'yes') === c.claim.truth;
  return !right ? 'wrong' : claimProven(c, r) ? 'right' : 'unproven';
}
/* element-by-element progress of a finding (Easy checklists): true findings by support group, traps by their lure */
export const elementsDone = (c, r, f) => f.truth ? f.support.map(g => groupOk(r, g)) : [(f.lure || []).some(x => has(r, x))];
export const slips = r => ['delayed', 'commented', 'informal'].filter(f => r.flags[f]).length;
export const harmGrade = weeks => weeks <= 2 ? 'A' : weeks <= 3 ? 'B' : weeks <= 5 ? 'C' : 'D';

export function resolve(c, r) {
  const asserted = c.findings.filter(f => r.dec.findings.includes(f.id));
  const measure = c.measures.find(m => m.id === r.dec.measure);
  const results = asserted.map(f => {
    if (!f.truth) return { f, ok: false, kind: 'wrong' };
    if (supported(r, f)) return { f, ok: true, kind: 'upheld' };
    return { f, ok: false, kind: 'missing', gi: f.support.findIndex(g => !groupOk(r, g)) };
  });
  const upheld = results.filter(x => x.ok);
  const J = upheld.length ? Math.max(...upheld.map(x => x.f.weight)) : 0;
  const allowed = allowedFor(c, J);
  let mres = 'ok';
  if (measure.level > 0 && !upheld.length) mres = 'void';
  else if (measure.level > Math.max(...allowed)) mres = 'reduced';
  else if (measure.level < Math.min(...allowed)) mres = 'lenient';
  const closed = !asserted.length && measure.level === 0;
  let verdict;
  if (closed) verdict = 'closed';
  else if (!upheld.length) verdict = 'overturned';
  else if (upheld.length === results.length && (mres === 'ok' || mres === 'lenient')) verdict = 'upheld';
  else verdict = 'part';

  let interim = null;
  if (r.interim) {
    if (r.interim.status === 'struck' || (r.interim.status === 'pending' && !r.interim.prima)) interim = 'struck';
    else interim = (J > 0 && c.interim.level <= Math.max(...allowed)) ? 'confirmed' : 'annulled';
  }
  const truths = c.findings.filter(f => f.truth);
  const missed = truths.filter(f => !upheld.some(x => x.f === f));
  let rs = upheld.length / truths.length - 0.25 * (results.length - upheld.length);
  rs += (c.notify || []).reduce((s, n) => s + (r.dec.notify.includes(n.id) ? (n.correct ? 0.08 : -0.08) : (n.correct ? -0.04 : 0)), 0);
  const pad = c.hard ? padding(c, r) : 0;
  rs -= 0.05 * pad;
  const g = s => s >= 0.85 ? 'A' : s >= 0.6 ? 'B' : s >= 0.35 ? 'C' : 'D';
  const grades = {
    rigour: g(rs),
    proportion: !upheld.length ? '—' : mres === 'ok' ? 'A' : mres === 'lenient' ? 'C' : 'D',
    harm: harmGrade(r.harmWeeks)
  };
  const res = { verdict, results, measure, mres, missed, grades, interim, harm: r.harm, harmWeeks: r.harmWeeks, padding: pad, claim: claimResult(c, r) };
  res.score = score(c, r, res);
  // standing with the director follows the score; slips of independence cost extra
  let delta = res.score.total >= 75 ? 1 : res.score.total >= 40 ? 0 : -1;
  if (slips(r)) delta -= 1;
  res.delta = Math.max(-2, delta);
  return res;
}

/* ---------- career ---------- */
export const standingOf = done => Object.values(done).reduce((s, d) => s + (d.delta || 0), 0);
export const standingLevel = s => s >= 3 ? 'trusted' : s >= 1 ? 'reliable' : s === 0 ? 'untested' : s === -1 ? 'watched' : s === -2 ? 'notice' : 'removed';

/* ---------- the sharpest route: lowest harm, then fewest requests, then no interim, then earliest decision ---------- */
function simulateRoute(c, pick, useInterim) {
  const truths = c.findings.filter(f => f.truth);
  const r = newRun(c); r.phase = 'file';
  const queue = [...pick].sort((a, b) => b.weeks - a.weeks);
  const log = [];
  const handle = () => { let ev; while ((ev = dueEvent(c, r))) { const i = (ev.choices || []).findIndex(ch => !ch.slot && !ch.freeze && !ch.flag); applyChoice(c, r, ev, i < 0 ? 0 : i); } };
  const readAll = () => r.ex.forEach(e => markAll(c, r, e.id));
  handle(); readAll();
  for (;;) {
    if (truths.every(f => supported(r, f)) && claimProven(c, r)) break;
    const entry = { week: r.week, sent: [], interim: false };
    for (const q of [...queue]) if (!whyNot(c, r, q)) { send(c, r, q); queue.splice(queue.indexOf(q), 1); entry.sent.push(q.id); }
    if (useInterim && !r.interim && primaFacie(c, r)) { imposeInterim(c, r); entry.interim = true; }
    if (entry.sent.length || entry.interim) log.push(entry);
    if (!queue.length && !r.pending.length) return null;
    if (r.week >= c.maxWeeks) return null;
    nextWeek(c, r); handle(); readAll();
  }
  if (useInterim && !r.interim) return null;
  if (queue.length) return null;                     // a request in this set was not needed
  return { harm: r.harm, harmWeeks: r.harmWeeks, week: r.week, log };
}
const lexLess = (a, b) => { for (let i = 0; i < a.length; i++) { if (a[i] !== b[i]) return a[i] < b[i]; } return false; };
const BEST = new Map();
export function bestRoute(c) {
  if (BEST.has(c.id)) return BEST.get(c.id);
  const n = c.requests.length; let best = null;
  for (let m = 1; m < (1 << n); m++) {
    const pick = c.requests.filter((_, i) => m & (1 << i));
    if (pick.length > c.budget.requests) continue;
    for (const useInterim of [false, true]) {
      const out = simulateRoute(c, pick, useInterim);
      if (!out) continue;
      const k = [out.harm, pick.length, useInterim ? 1 : 0, out.week];
      if (!best || lexLess(k, best.k)) best = { k, ...out, interim: useInterim, requests: pick.map(q => q.id) };
    }
  }
  const truths = c.findings.filter(f => f.truth);
  const J = Math.max(...truths.map(f => f.weight));
  const allowed = allowedFor(c, J);
  best.findings = truths.map(f => f.id);
  best.measure = c.measures.find(m => m.level === Math.min(...allowed)).id;
  best.notify = (c.notify || []).filter(n => n.correct).map(n => n.id);
  best.claim = c.claim ? (c.claim.truth ? 'yes' : 'no') : null;
  BEST.set(c.id, best);
  return best;
}

/* ---------- score out of 100: findings 50, measure 20, harm 20, conduct 10 ---------- */
export function score(c, r, res) {
  const best = bestRoute(c);
  const truths = c.findings.filter(f => f.truth).length;
  const up = res.results.filter(x => x.ok).length, over = res.results.length - up;
  const fmax = c.claim ? 40 : 50;
  const findings = Math.max(0, Math.min(fmax, Math.round(fmax * up / truths - 15 * over)));
  const claim = c.claim ? (res.claim === 'right' ? 10 : res.claim === 'unproven' ? 5 : 0) : null;
  const measure = !up ? 0 : res.mres === 'ok' ? 20 : res.mres === 'lenient' ? 10 : 0;
  const extra = Math.max(0, res.harmWeeks - best.harmWeeks);
  const harm = !up ? 0 : Math.max(0, 20 - 5 * extra);
  let conduct = 10;
  for (const n of c.notify || []) { const on = r.dec.notify.includes(n.id); if (on !== n.correct) conduct -= 3; }
  if (res.interim === 'struck' || res.interim === 'annulled') conduct -= 5;
  conduct -= 5 * slips(r);
  conduct = Math.max(0, conduct);
  const padPts = c.hard ? 2 * (res.padding || 0) : 0;
  const total = Math.max(0, findings + (claim || 0) + measure + harm + conduct - padPts);
  const stars = [findings === fmax && measure === 20, harm === 20, conduct === 10 && !padPts && (claim === null || claim === 10)];
  return { total, findings, fmax, claim, measure, harm, conduct, padding: padPts, harmWeeks: res.harmWeeks, bestWeeks: best.harmWeeks, bestHarm: best.harm, stars };
}
