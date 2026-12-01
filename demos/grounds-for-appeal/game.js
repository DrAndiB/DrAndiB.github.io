/* Grounds for Appeal — a game about AI market surveillance.
   Rules in rules.js, structure in cases.js, every text in copy.json (open the page with #edit to edit texts in place). */
import { setupCopy, mdToHtml } from './copy-edit.js';
import { CASES, CASES_HARD } from './cases.js';
import * as R from './rules.js';

const COPY = await setupCopy({ url: new URL('copy.json', import.meta.url), demo: 'grounds-for-appeal' });

/* ---------- text helpers ---------- */
const key = v => (typeof v === 'string' && v[0] === '@') ? v.slice(1) : v;
const T = (v, vars) => COPY.t(key(v), vars);
const U = (k, vars) => COPY.t('ui.' + k, vars);
const templated = k => /\{\w+\}/.test(COPY.t(k));
const strip = s => s.replace(/\*([^*]+)\*/g, '$1').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
const num = n => n.toLocaleString('en-GB');

function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
  return el;
}
/* text element bound to a copy key (editable in #edit mode unless it has {vars}) */
function tx(tag, v, attrs = {}, vars) {
  const k = key(v);
  const el = h(tag, attrs);
  if (!vars && !templated(k)) el.dataset.copy = k;
  el.innerHTML = mdToHtml(COPY.t(k, vars));
  return el;
}
const ux = (tag, k, attrs, vars) => tx(tag, 'ui.' + k, attrs, vars);

/* ---------- state ---------- */
const STORE_KEY = 'gfa:v3';
const fresh = () => ({ done: {}, runs: {}, attempts: {} });
let store = load();
function load() {
  try { const s = JSON.parse(localStorage.getItem(STORE_KEY)); if (s && s.v === 3) return s; } catch (e) {}
  try { const o = JSON.parse(localStorage.getItem('gfa:v2')); if (o && o.v === 2) return { v: 3, mode: 'easy', welcomed: !!o.welcomed, modes: { easy: { done: o.done || {}, runs: o.runs || {} }, hard: fresh() } }; } catch (e) {}
  return { v: 3, mode: 'easy', welcomed: false, modes: { easy: fresh(), hard: fresh() } };
}
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {} }

const view = { screen: 'ledger', caseId: null, tab: 'requests', ex: null, sheet: null, armedReset: 0 };
if (store.view && store.view.mode === store.mode) Object.assign(view, { screen: store.view.screen, caseId: store.view.caseId, tab: store.view.tab, ex: store.view.ex });
for (const m of Object.values(store.modes)) { m.attempts = m.attempts || {}; for (const r of Object.values(m.runs)) if (!Array.isArray(r.sel)) r.sel = []; }
const M = () => store.modes[store.mode];
const LIST = () => store.mode === 'hard' ? CASES_HARD : CASES;
const hard = () => store.mode === 'hard';
const C = id => LIST().find(c => c.id === id);
const idx = c => LIST().indexOf(c);
const run = () => M().runs[view.caseId];
const cur = () => C(view.caseId);
const unlocked = c => idx(c) === 0 || !!M().done[LIST()[idx(c) - 1].id];
const standing = () => R.standingOf(M().done);
const level = () => { const lv = R.standingLevel(standing()); return lv === 'untested' && Object.keys(M().done).length ? 'steady' : lv; };
const career = () => LIST().reduce((s, c) => s + ((M().done[c.id] || {}).score || 0), 0);
const wideMQ = matchMedia('(min-width: 1080px)');
const wide = () => wideMQ.matches;

/* ---------- actions ---------- */
function openCase(c) {
  view.caseId = c.id; view.ex = null;
  if (!store.welcomed) { view.screen = 'welcome'; go(); return; }
  const runs = M().runs;
  if (!runs[c.id] || runs[c.id].phase === 'done') runs[c.id] = R.newRun(c);
  const r = run();
  view.screen = r.phase === 'intake' ? 'intake' : r.phase === 'decided' ? 'appeal' : 'file';
  view.tab = r.ex.length > c.initial.length ? 'exhibits' : 'requests';
  save(); go();
  if (view.screen === 'file') queueEvents();
}
function sendRequest() {
  const c = cur(), r = run();
  const qs = r.sel.map(id => c.requests.find(x => x.id === id)).filter(Boolean);
  const sent = qs.filter(q => R.send(c, r, q));
  r.sel = [];
  save(); go(false);
  if (sent.length) toast(sent.map(q => U('req.pending', { w: r.week + q.weeks }) + ' · ' + strip(T(q.label))).join('  ·  '));
}
const selectable = (c, r) => Math.min(R.leftThisWeek(c, r), R.leftInFile(c, r));
function toggleSel(c, r, q) {
  if (r.sel.includes(q.id)) r.sel = r.sel.filter(x => x !== q.id);
  else if (r.sel.length < selectable(c, r)) r.sel = [...r.sel, q.id];
  else if (selectable(c, r) === 1) r.sel = [q.id];
  save(); go(false);
}
function nextWeek() {
  const c = cur(), r = run();
  const out = R.nextWeek(c, r);
  if (!out) return;
  if (out.arrived.length) view.tab = 'exhibits';
  save(); go(false);
  view.sheet = { type: 'week', out }; renderSheet();
}
function queueEvents() {
  const ev = R.dueEvent(cur(), run());
  if (ev) { view.sheet = { type: 'event', ev, done: null }; renderSheet(); }
}
function choose(ev, i) {
  R.applyChoice(cur(), run(), ev, i);
  view.sheet.done = (ev.choices || [])[i] || 'info';
  save(); go(false); renderSheet();
}
function mark(exId, li) {
  const c = cur(), r = run();
  const out = R.toggleMark(c, r, exId, li);
  if (out === 'full') { toast(U('toast.full', { n: R.fileCap(c) })); return; }
  r.hinted.exhibit = true;
  save(); go(false);
  if (c.hard) toast(U(out ? 'toast.marked' : 'toast.unmarked'));
  else toast(out && out.length ? U('toast.onBoard', { fact: strip(T(c.facts[out[0]].label)) }) : U('toast.already'));
}
function decide() {
  const c = cur(), r = run();
  if (!r.dec.measure || (c.claim && !r.dec.claim)) return;
  r.phase = 'decided'; r.result = R.resolve(c, r);
  const res = r.result;
  M().attempts[c.id] = (M().attempts[c.id] || 0) + 1;
  const prev = M().done[c.id];
  res.improved = !prev || res.score.total >= (prev.score || 0);
  if (res.improved) M().done[c.id] = { verdict: res.verdict, delta: res.delta, score: res.score.total, stars: (prev && prev.stars) || [] };
  else res.prevBest = prev.score;
  const st = M().done[c.id].stars || [];
  M().done[c.id].stars = res.score.stars.map((x, i) => !!(x || st[i]));
  view.newBest = false;
  if (LIST().every(x => M().done[x.id])) { const t = career(); if (t > (M().best || 0)) { M().best = t; view.newBest = true; } }
  save(); view.screen = 'appeal'; go();
}
function finishCase() { const r = run(); if (r) r.phase = 'done'; save(); }
function openExhibit(id) { view.ex = id; view.screen = wide() ? 'file' : 'exhibit'; go(!wide()); }
function toDecide() { const r = run(); r.hinted.file = true; save(); view.screen = 'decide'; go(); }

/* ---------- toast ---------- */
let toastEl, toastT;
function toast(msg) {
  if (!toastEl) { toastEl = h('div', { class: 'toast', role: 'status', 'aria-live': 'polite' }); document.body.append(toastEl); }
  toastEl.textContent = msg; toastEl.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2200);
}

/* ---------- shared pieces ---------- */
const bar = right => h('header', { class: 'bar' }, ux('span', 'agency'), h('span', null, right));
const ctx = (c, k, vars) => `${U('file', { n: c.num })}${c.hard ? ' · ' + U('mode.hard').toUpperCase() : ''} · ${U('ctx.' + k, vars)}`;
const btn = (label, onclick, cls = 'btn', attrs = {}) => h('button', { class: cls, onclick, type: 'button', ...attrs }, label);
const verdictStamp = (v, big) => h('span', { class: 'stamp' + (big ? ' big' : '') }, U('verdict.' + v));
const harmText = (c, n) => U('harmSoFar', { n: num(n), unit: strip(T(c.harm.unit)) });
const split = (a, b, cls = '') => h('div', { class: 'split ' + cls }, h('div', { class: 'colA' }, ...a), h('div', { class: 'colB' }, ...b));
function hint(id, k) {
  const c = cur(), r = run();
  if (!(c.tutorial || idx(c) === 0) || r.hinted[id]) return null;
  return h('div', { class: 'hint' }, ux('span', 'hint.label', { class: 'lab' }), ux('span', k));
}
function standingStrip() {
  const lv = level();
  const order = ['removed', 'notice', 'watched', 'untested', 'reliable', 'trusted'];
  const pos = order.indexOf(lv === 'steady' ? 'untested' : lv);
  return h('div', { class: 'standing lv-' + lv },
    ux('span', 'standing', { class: 'lab' }),
    h('div', { class: 'scale', role: 'img', 'aria-label': U('standing.' + lv) }, ...order.slice(1).map(x => h('i', { class: order.indexOf(x) <= pos ? 'on' : '' }))),
    h('b', null, U('standing.' + lv)));
}
function careerStrip() {
  const best = M().best;
  return h('div', { class: 'careerline' }, ux('span', 'career', { class: 'lab' }),
    h('b', null, U('careerOf', { n: career(), max: LIST().length * 100 })),
    best ? h('span', { class: 'mono sub' }, U('best', { n: best })) : null);
}
function starsEl(st, big) {
  st = st || [];
  return h('span', { class: 'stars' + (big ? ' big' : ''), role: 'img', 'aria-label': st.filter(Boolean).length + ' / 3' }, ...[0, 1, 2].map(i => h('i', { class: st[i] ? 'on' : '' }, '★')));
}
function memoCard(lines) {
  return h('div', { class: 'memo' }, h('div', { class: 'memohead' }, ux('span', 'memo.label', { class: 'lab' }), ux('span', 'director', { class: 'lab' })), ...lines);
}
const lineText = (c, l) => { const v = l.t || l.a || l.row || ''; return strip(T(v)).split(' | ').join(' · '); };

/* ---------- ledger and story screens ---------- */
function Ledger() {
  if (level() === 'removed') return Removed();
  const L = LIST(), done = M().done, runs = M().runs;
  const next = L.find(c => unlocked(c) && !done[c.id]);
  const allDone = L.every(c => done[c.id]);
  const rows = L.map(c => {
    const open = unlocked(c), d = done[c.id], r = runs[c.id];
    let status;
    if (r && r.phase === 'file') status = h('span', { class: 'mono st' }, U('status.open', { week: r.week }));
    else if (d) status = verdictStamp(d.verdict);
    else if (open) status = h('span', { class: 'mono st' }, U('status.new'));
    else status = h('span', { class: 'mono st', style: 'font-weight:400' }, U('status.locked'));
    const titleCell = d && d.score != null ? h('div', null, tx('div', c.title, { class: 'rt' }), h('div', { class: 'sub' }, U('score.of', { n: d.score }) + '  ', starsEl(d.stars))) : tx('span', c.title, { class: 'rt' });
    const inner = [h('span', { class: 'n' }, c.num), titleCell, status];
    const cls = 'tr' + (next === c ? ' hl' : '') + (!open ? ' dim' : '');
    return open ? h('button', { class: 'rowbtn ' + cls, type: 'button', onclick: () => openCase(c) }, ...inner) : h('div', { class: cls }, ...inner);
  });
  const top = [...L].reverse().find(c => unlocked(c));
  const tools = ['docs', 'logs', 'interview', 'crossborder', 'expert'].map(t => {
    const first = L.find(c => c.tools.includes(t));
    const have = top.tools.includes(t), isNew = have && top.newTool === t && !done[top.id];
    return have ? h('span', { class: 'chip' + (isNew ? ' new' : '') }, U('tool.' + t)) : h('span', { class: 'chip later' }, U('tool.from', { tool: U('tool.' + t), n: first.num }));
  });
  const nr = next && runs[next.id];
  const main = next ? btn(U(nr && nr.phase !== 'intake' && nr.phase !== 'done' ? 'continue' : 'start', { n: next.num }), () => openCase(next))
    : btn(U('summary.title') + ' →', () => { view.screen = 'summary'; go(); });
  const anything = Object.values(store.modes).some(m => Object.keys(m.done).length || Object.keys(m.runs).length);
  const resetLabel = view.armedReset && Date.now() - view.armedReset < 3000 ? U('resetConfirm') : U('reset');
  const modeSwitch = modeSwitchEl();
  return h('main', { class: 'screen', tabindex: '-1' },
    bar(U('inspector')),
    split([
      h('div', { class: 'head' }, ux('h1', 'title', { class: 'title-xl' }), ux('p', 'tagline', { class: 'tagline' })),
      modeSwitch, standingStrip(), careerStrip(),
      h('div', { class: 'sec only-wide' }, ux('div', 'tools.h', { class: 'lab' }), h('div', { class: 'chips' }, ...tools))
    ], [
      h('div', { class: 'tbl ledger' }, h('div', { class: 'th' }, ux('span', 'ledger.no'), ux('span', 'ledger.case'), ux('span', 'ledger.status')), ...rows),
      h('div', { class: 'sec only-narrow' }, ux('div', 'tools.h', { class: 'lab' }), h('div', { class: 'chips' }, ...tools.map(t => t.cloneNode(true))))
    ], 'ledger-split'),
    h('div', { class: 'spacer' }),
    h('footer', { class: 'foot' }, main,
      h('div', { class: 'links' },
        btn(U('aboutLink'), () => { view.screen = 'about'; go(); }, 'link'),
        anything ? btn(resetLabel, resetAll, 'link') : null,
        h('a', { class: 'link', href: 'https://andreasbraun.lu/demos/' }, U('demos'))))
  );
}
function modeSwitchEl() {
  return h('div', { class: 'modes' },
    ux('span', 'mode.h', { class: 'lab' }),
    h('div', { class: 'seg', role: 'radiogroup' }, ...['easy', 'hard'].map(m => h('button', { type: 'button', role: 'radio', 'aria-checked': store.mode === m ? 'true' : 'false',
      onclick: () => { store.mode = m; view.screen = 'ledger'; save(); go(false); } }, U('mode.' + m)))),
    ux('p', hard() ? 'mode.descHard' : 'mode.descEasy', { class: 'modedesc' }));
}
function resetAll() {
  if (!view.armedReset || Date.now() - view.armedReset > 3000) { view.armedReset = Date.now(); go(false); setTimeout(() => { if (view.screen === 'ledger') go(false); }, 3100); return; }
  store = { v: 3, mode: store.mode, welcomed: false, modes: { easy: fresh(), hard: fresh() } }; view.armedReset = 0; save(); go();
}
function Welcome() {
  return h('main', { class: 'screen narrowcol', tabindex: '-1' },
    bar(U('inspector')),
    h('div', { class: 'head' }, ux('h1', 'memo.welcome.title', { class: 'title-l' })),
    h('div', { class: 'sec', style: 'margin-top:22px' }, memoCard([ux('p', 'memo.welcome', { class: 'memotext' })])),
    h('div', { class: 'spacer' }),
    h('footer', { class: 'foot' }, btn(U('memo.welcome.ok'), () => { store.welcomed = true; save(); openCase(cur() || LIST()[0]); }))
  );
}
function Removed() {
  const last = [...LIST()].reverse().find(c => M().done[c.id]);
  return h('main', { class: 'screen narrowcol', tabindex: '-1' },
    bar(U('inspector')),
    h('div', { class: 'head' }, ux('div', 'memo.label', { class: 'lab' }), ux('h1', 'removed.title', { class: 'title-l' })),
    h('div', { class: 'ruling', style: 'border-bottom:0;padding-bottom:0' }, h('span', { class: 'stamp big' }, U('standing.removed'))),
    h('div', { class: 'sec', style: 'margin-top:26px' }, memoCard([ux('p', 'removed.text', { class: 'memotext' })])),
    h('div', { style: 'margin-top:18px' }, modeSwitchEl()),
    h('div', { class: 'spacer' }),
    h('footer', { class: 'foot' },
      last ? btn(U('removed.replay', { n: last.num }), () => { delete M().done[last.id]; M().runs[last.id] = R.newRun(last); save(); openCase(last); }) : null,
      btn(view.armedWipe && Date.now() - view.armedWipe < 3000 ? U('removed.confirm') : U('removed.restart'), () => {
        if (!view.armedWipe || Date.now() - view.armedWipe > 3000) { view.armedWipe = Date.now(); go(false); return; }
        view.armedWipe = 0; store.modes[store.mode] = fresh(); save(); view.screen = 'ledger'; go(); }, 'btn ghost'),
      h('div', { class: 'links' }, btn(U('aboutLink'), () => { view.screen = 'about'; go(); }, 'link'), h('a', { class: 'link', href: 'https://andreasbraun.lu/demos/' }, U('demos'))))
  );
}

function Intake() {
  const c = cur(), r = run(), tool = c.newTool;
  return h('main', { class: 'screen', tabindex: '-1' },
    bar(ctx(c, 'intake')),
    h('div', { class: 'backrow' }, btn(U('back'), () => { view.screen = 'ledger'; go(); }, 'link')),
    h('div', { class: 'head', style: 'padding-top:8px' }, h('div', { class: 'numhead' }, h('div', { class: 'bignum' }, c.num),
      h('div', null, ux('div', 'newCase', { class: 'lab' }), tx('h1', c.title)))),
    split([
      h('div', { class: 'sec', style: 'margin-top:22px' }, h('div', { class: 'card' },
        tx('div', c.intake.label, { class: 'lab' }), tx('p', c.intake.quote, { class: 'quote' }), tx('p', c.intake.who, { class: 'who' }),
        h('span', { class: 'stamp' }, U('received')))),
      h('div', { class: 'sec' }, h('div', { class: 'bluebox' },
        h('p', null, U('rules', { r: c.budget.requests, c: c.capacity, t: c.maxWeeks })),
        tool ? h('p', null, h('b', null, U('newTool', { tool: U('tool.' + tool) })), ' ', ux('span', 'toolDesc.' + tool)) : null))
    ], [
      h('div', { class: 'tbl' }, ux('div', 'parties.h', { class: 'th thl' }),
        ...c.intake.parties.map(p => h('div', { class: 'kv' }, tx('span', p.k, { class: 'lab' }), tx('span', p.v))),
        h('div', { class: 'kv clockrow' }, ux('span', 'clock', { class: 'lab' }), tx('span', c.clock)))
    ]),
    h('div', { class: 'spacer' }),
    h('footer', { class: 'foot' }, btn(U('openFile'), () => { r.phase = 'file'; save(); view.screen = 'file'; view.tab = 'requests'; go(); queueEvents(); }))
  );
}

/* ---------- investigation: building blocks ---------- */
function resources(c, r) {
  const left = R.leftThisWeek(c, r);
  const it = r.interim;
  const iStatus = !it ? null : it.status === 'struck' ? U('interim.struck') : it.status === 'pending' ? U('interim.pending', { w: it.week + 1 }) : U('interim.force', { w: it.week + 1 });
  return [
    h('div', { class: 'res' },
      h('div', null, ux('div', 'thisWeek', { class: 'lab' }),
        h('div', { class: 'pips', role: 'img', 'aria-label': U('leftThisWeek', { n: left, c: c.capacity }) },
          ...Array.from({ length: c.capacity }, (_, i) => h('span', { class: 'pip' + (i < left ? '' : ' used') })),
          h('b', null, U('leftThisWeek', { n: left, c: c.capacity }))),
        h('div', { class: 'sub' }, U('inFile', { n: R.leftInFile(c, r) }))),
      h('div', null, ux('div', 'week', { class: 'lab' }),
        h('div', { class: 'daybar' }, h('i', null, h('s', { style: `width:${(r.week / c.maxWeeks) * 100}%` })), h('b', null, U('weekOf', { w: r.week, t: c.maxWeeks }))))),
    h('div', { class: 'harmrow' },
      h('div', null, ux('div', 'harmLabel', { class: 'lab' }), h('b', null, harmText(c, r.harm))),
      it ? h('span', { class: 'istat' + (it.status === 'struck' ? ' bad' : '') }, iStatus)
        : R.canInterim(c, r) ? btn(U('interim.btn'), () => { view.sheet = { type: 'interim' }; renderSheet(); }, 'ibtn') : null)
  ];
}
function requestList(c, r) {
  return h('div', { class: 'list' }, ...c.requests.map(q => {
    const got = r.ex.some(e => e.req === q.id), pend = r.pending.find(p => p.req === q.id);
    const sel = r.sel.includes(q.id);
    const why = sel ? null : (R.whyNot(c, r, q) || (r.sel.length >= selectable(c, r) && selectable(c, r) > 1 ? 'week' : null));
    const meta = q.weeks === 1 ? U('req.metaOne', { from: strip(T(q.from)) }) : U('req.meta', { from: strip(T(q.from)), w: q.weeks });
    const right = got ? h('span', { class: 'stamp', style: 'justify-self:end' }, U('received'))
      : pend ? h('span', { class: 'mono pend' }, U('req.pending', { w: pend.arrives }))
      : sel ? h('span', { class: 'mono pend' }, U('selected'))
      : h('span', { class: 'box' + (why ? ' off' : '') });
    return h('button', { class: 'rowbtn req' + (got ? ' got' : '') + (pend ? ' pending' : '') + (!got && !pend && why ? ' off' : '') + (sel ? ' sel' : ''), type: 'button',
      disabled: !!(got || pend || why), 'aria-pressed': sel ? 'true' : 'false',
      onclick: () => toggleSel(c, r, q) },
      h('div', null, tx('div', q.label, { class: 'rt' }), h('div', { class: 'sub' + (q.weeks > 1 ? ' cb' : '') }, meta)), right);
  }), ux('p', 'req.note', { class: 'note', style: 'margin:14px 0 0' }));
}
function exhibitList(c, r) {
  return h('div', { class: 'list' }, ...r.ex.map((e, i) => {
    const x = c.exhibits[e.id], n = (r.marks[e.id] || []).length;
    const status = !e.read ? h('span', { class: 'tag blue' }, U('ex.new')) : h('span', { class: 'mono', style: 'font-size:10.5px;color:var(--muted)' }, n ? U('ex.read', { n }) : '');
    return h('button', { class: 'rowbtn exrow' + (wide() && view.ex === e.id ? ' cur' : ''), type: 'button', 'aria-current': view.ex === e.id ? 'true' : null, onclick: () => openExhibit(e.id) },
      h('span', { class: 'letter' }, String.fromCharCode(65 + i)),
      h('div', null, tx('div', x.title, { class: 'rt' }), h('div', { class: 'sub' }, U('ex.received', { w: e.week }))), status);
  }));
}
function elementList(c, r, f) {
  if (c.hard || !f.elements) return null;
  const done = R.elementsDone(c, r, f);
  return h('div', { class: 'els' }, ...f.elements.map((e, i) => h('span', { class: 'el' + (done[i] ? ' ok' : '') }, h('b', { 'aria-hidden': 'true' }, done[i] ? '✓' : '○'), tx('span', e))));
}
function possibleFindings(c, r) {
  return h('div', { class: 'possible' }, ux('div', 'board.possible', { class: 'lab' }),
    ...c.findings.map(f => h('div', { class: 'pf' }, h('div', null, tx('span', f.label), tx('span', f.ref, { class: 'refm' })), elementList(c, r, f))));
}
function boardBody(c, r) {
  return [...boardMain(c, r), possibleFindings(c, r)];
}
function boardMain(c, r) {
  if (c.hard) {
    const head = h('div', { class: 'boardh', style: 'display:flex;justify-content:space-between;gap:10px' }, ux('span', 'board.hHard'), h('span', { class: 'mono', style: 'font-size:11px;font-weight:600' }, U('board.cap', { n: r.markOrder.length, max: R.fileCap(c) })));
    if (!r.markOrder.length) return [head, ux('p', 'board.emptyHard', { class: 'empty' })];
    return [head, h('div', { class: 'quotes' }, ...r.markOrder.map(([exId, i]) => {
      const l = c.exhibits[exId].lines[i];
      return h('div', { class: 'quote-row' }, h('span', { class: 'letter sm' }, R.letterOf(r, exId)), h('p', null, '“' + lineText(c, l) + '”'),
        h('button', { class: 'unmark', type: 'button', 'aria-label': U('toast.unmarked'), onclick: () => mark(exId, i) }, '×'));
    }))];
  }
  const body = r.order.length ? h('div', { class: 'e7' },
    h('div', { class: 'th' }, h('span', null, ''), ux('span', 'board.declared'), ux('span', 'board.observed')),
    ...r.order.map(f => {
      const fd = c.facts[f], src = U('board.src', { x: R.letterOf(r, r.facts[f]) });
      return fd.observed ? h('div', { class: 'e7row vs' }, tx('b', fd.label), tx('span', fd.declared), h('span', null, tx('b', fd.observed), h('div', { class: 'src' }, src)))
        : h('div', { class: 'e7row' }, tx('span', fd.label, { class: 'full' }), h('span', { class: 'src' }, src));
    })) : ux('p', 'board.empty', { class: 'empty' });
  return [ux('div', 'board.h', { class: 'boardh' }), body];
}
function lineEl(c, r, exId, line, i, kind) {
  const can = R.markable(c, line);
  const done = can && R.isMarked(r, exId, i);
  const field = line.t ? 't' : line.h ? 'h' : line.q ? 'q' : line.a ? 'a' : 'row';
  const v = line[field];
  const cls = 'line mark' + (c.hard ? ' quiet' : '') + (done ? ' done' : '');
  const markBtn = (child, style) => h('button', { type: 'button', class: cls, 'data-stamp': U('ex.marked'),
    'aria-pressed': done ? 'true' : 'false', onclick: () => mark(exId, i), style }, child);
  if (field === 'h') return tx('h2', v);
  if (field === 'q' || field === 'a') return h('div', { class: 'qa ' + field }, h('span', { class: 'qk' }, field.toUpperCase()), can ? markBtn(tx('span', v, { class: 'txt' })) : tx('p', v, { class: 'txt' }));
  if (field === 'row') {
    const parts = T(v).split(' | ');
    if (kind === 'chat') {
      const who = parts[0], text = parts.slice(1).join(' | ');
      return h('div', { class: 'msg' + (who === 'USER' ? ' user' : '') }, h('span', { class: 'who2' }, who), can ? markBtn(h('span', { class: 'bubble' }, text)) : h('span', { class: 'bubble' }, text));
    }
    const cols = parts.length;
    const grid = h('div', { class: 'cells' + (line.head ? ' head' : ''), style: `grid-template-columns:${cols === 2 ? '1fr 1fr' : cols === 3 ? '1.1fr 1fr 1fr' : '0.9fr 1fr 0.8fr 1.3fr'}` }, ...parts.map(p => h('span', null, p)));
    return can ? markBtn(grid, 'display:block') : grid;
  }
  return can ? markBtn(tx('span', v)) : tx('p', v);
}
function exhibitBlock(c, r, exId) {
  const e = r.ex.find(x => x.id === exId), x = c.exhibits[exId];
  const L = R.letterOf(r, exId);
  const showHint = !r.hinted.exhibit && (c.hard || (c.tutorial && x.lines.some(l => l.fact)));
  if (!e.read) { e.read = true; save(); }
  return [
    h('div', { class: 'exhead' }, h('span', { class: 'letter' }, L), h('div', null, tx('h1', x.title), tx('div', x.meta, { class: 'sub' }), h('div', { class: 'sub' }, U('ex.received', { w: e.week })))),
    showHint ? h('div', { class: 'hint' }, ux('span', 'hint.label', { class: 'lab' }), ux('span', c.hard ? 'ex.markHintHard' : 'ex.markHint')) : null,
    h('div', { class: 'doc k-' + x.kind + (c.hard ? ' hard' : '') }, ...x.lines.map((l, i) => lineEl(c, r, exId, l, i, x.kind)))
  ];
}
function weekFoot(c, r, tab) {
  const n = r.sel.length;
  const atLimit = r.week >= c.maxWeeks;
  let meta = null;
  if (atLimit) meta = h('div', { class: 'meta strong' }, U('limit', { t: c.maxWeeks }));
  else if (tab === 'requests' && !n) {
    const why = R.leftInFile(c, r) <= 0 ? 'file' : r.freeze > 0 ? 'frozen' : R.leftThisWeek(c, r) <= 0 ? 'week' : null;
    if (why) meta = h('div', { class: 'meta' }, U('req.why.' + why));
  }
  if (atLimit) return [meta, h('div', { class: 'btns' }, btn(U('decide'), toDecide))];
  const primary = n ? btn(n === 1 ? U('req.send') : U('req.sendN', { n }), sendRequest) : btn(U('nextWeek'), nextWeek);
  return [meta, h('div', { class: 'btns' }, btn(U('decide'), toDecide, 'btn ghost'), primary)];
}
const caseHead = c => h('div', { class: 'head', style: 'padding-top:6px;padding-bottom:12px' }, h('div', { class: 'numhead small' }, h('div', { class: 'bignum' }, c.num), tx('h1', c.title)));
const tabsEl = (c, r, ids) => h('div', { class: 'tabs', role: 'tablist', style: `grid-template-columns:repeat(${ids.length},minmax(0,1fr))` }, ...ids.map(id => {
  const n = id === 'requests' ? R.leftInFile(c, r) : id === 'exhibits' ? r.ex.length : (c.hard ? r.markOrder.length : r.order.length);
  return h('button', { role: 'tab', type: 'button', 'aria-selected': view.tab === id ? 'true' : 'false', onclick: () => { view.tab = id; save(); go(false); } }, U('tab.' + id), h('small', null, String(n)));
}));

/* ---------- investigation: phone and desk ---------- */
function FileScreen() {
  const c = cur(), r = run();
  if (wide()) return Desk(c, r);
  const body = view.tab === 'requests' ? requestList(c, r) : view.tab === 'exhibits' ? exhibitList(c, r) : h('div', null, ...boardBody(c, r));
  return h('main', { class: 'screen', tabindex: '-1' },
    bar(ctx(c, 'file')),
    h('div', { class: 'backrow' }, btn(U('back'), () => { view.screen = 'ledger'; go(); }, 'link')),
    caseHead(c), ...resources(c, r), hint('file', 'hint.file'),
    tabsEl(c, r, ['requests', 'exhibits', 'board']),
    body,
    h('div', { class: 'spacer' }),
    h('footer', { class: 'foot' }, ...weekFoot(c, r, view.tab))
  );
}
function Exhibit() {
  const c = cur(), r = run();
  if (wide()) { view.screen = 'file'; return Desk(c, r); }
  const back = () => { r.hinted.exhibit = true; save(); view.screen = 'file'; view.tab = 'exhibits'; go(); };
  return h('main', { class: 'screen', tabindex: '-1' },
    bar(ctx(c, 'exhibit', { x: R.letterOf(r, view.ex) })),
    h('div', { class: 'backrow' }, btn(U('ex.back'), back, 'link')),
    ...exhibitBlock(c, r, view.ex),
    h('div', { class: 'spacer' }),
    h('footer', { class: 'foot' }, h('div', { class: 'btns' }, btn(U('ex.back'), back, 'btn ghost'), btn(U('decide'), toDecide)))
  );
}
function Desk(c, r) {
  if (view.tab === 'board') view.tab = 'exhibits';
  if (view.ex && !r.ex.some(e => e.id === view.ex)) view.ex = null;
  const left = h('section', { class: 'deskcol deskleft' },
    h('div', { class: 'backrow' }, btn(U('back'), () => { view.screen = 'ledger'; go(); }, 'link')),
    caseHead(c), ...resources(c, r), hint('file', 'hint.file'),
    tabsEl(c, r, ['requests', 'exhibits']),
    view.tab === 'requests' ? requestList(c, r) : exhibitList(c, r),
    h('div', { class: 'spacer' }),
    h('footer', { class: 'foot' }, ...weekFoot(c, r, view.tab)));
  const centre = h('section', { class: 'deskcol deskmid' },
    ...(view.ex ? exhibitBlock(c, r, view.ex) : [h('div', { class: 'deskempty' }, ux('div', 'desk.exhibits', { class: 'lab' }),
      ux('p', c.hard ? 'desk.pickHard' : 'desk.pick'),
      r.ex.length ? h('div', { class: 'list', style: 'padding:0;margin-top:12px' }, ...exhibitList(c, r).children) : null)]),
    h('div', { class: 'spacer', style: 'min-height:40px' }));
  const right = h('section', { class: 'deskcol deskright' }, ...boardBody(c, r), h('div', { class: 'spacer' }),
    h('footer', { class: 'foot' }, btn(U('decide'), toDecide)));
  return h('main', { class: 'screen desk', tabindex: '-1' }, bar(ctx(c, 'file')), h('div', { class: 'deskgrid' }, left, centre, right));
}

/* ---------- decision, appeal, debrief ---------- */
function claimEl(c, r) {
  if (!c.claim) return null;
  const d = r.dec;
  return h('div', { class: 'tbl claim', role: 'radiogroup', style: 'margin-bottom:14px' }, ux('div', 'claim.h', { class: 'th' }),
    tx('p', c.claim.text, { class: 'claimtext' }),
    ...['yes', 'no'].map(v => h('button', { class: 'opt radio', type: 'button', role: 'radio', 'aria-checked': d.claim === v ? 'true' : 'false',
      onclick: () => { d.claim = v; save(); go(false); } }, h('span', { class: 'rad', 'aria-hidden': 'true' }), h('span', { class: 'ol' }, U('claim.' + v)))));
}
function Decide() {
  const c = cur(), r = run(), d = r.dec;
  const anyEmpty = !c.hard && d.findings.some(id => { const f = c.findings.find(x => x.id === id); return R.elementsDone(c, r, f).some(x => !x); });
  const findings = h('div', { class: 'tbl' }, ux('div', 'decide.findings', { class: 'th' }),
    c.hard ? h('div', { class: 'sub', style: 'padding:8px 0 2px' }, U('decide.fileCount', { n: r.markOrder.length })) : null,
    ...c.findings.map(f => {
      const on = d.findings.includes(f.id);
      return h('button', { class: 'opt', type: 'button', 'aria-pressed': on ? 'true' : 'false',
        onclick: () => { d.findings = on ? d.findings.filter(x => x !== f.id) : [...d.findings, f.id]; save(); go(false); } },
        h('span', { class: 'chk', 'aria-hidden': 'true' }, on ? '✓' : ''),
        h('div', null, h('div', { class: 'ol' }, tx('span', f.label), tx('span', f.ref, { class: 'ref' })), elementList(c, r, f)));
    }));
  const measures = h('div', { class: 'tbl', role: 'radiogroup', style: 'margin-top:14px' }, ux('div', 'decide.measure', { class: 'th' }),
    ...c.measures.map(m => h('button', { class: 'opt radio', type: 'button', role: 'radio', 'aria-checked': d.measure === m.id ? 'true' : 'false',
      onclick: () => { d.measure = m.id; save(); go(false); } }, h('span', { class: 'rad', 'aria-hidden': 'true' }), tx('span', m.label, { class: 'ol' }))));
  const notify = c.notify ? h('div', { class: 'tbl', style: 'margin-top:14px' }, ux('div', 'decide.notify', { class: 'th' }),
    ...c.notify.map(n => { const on = d.notify.includes(n.id); return h('button', { class: 'opt', type: 'button', 'aria-pressed': on ? 'true' : 'false',
      onclick: () => { d.notify = on ? d.notify.filter(x => x !== n.id) : [...d.notify, n.id]; save(); go(false); } },
      h('span', { class: 'chk', 'aria-hidden': 'true' }, on ? '✓' : ''), tx('span', n.label, { class: 'ol', style: 'font-weight:500' })); })) : null;
  return h('main', { class: 'screen', tabindex: '-1' },
    bar(ctx(c, 'decision')),
    h('div', { class: 'backrow' }, btn('← ' + U('decide.back'), () => { view.screen = 'file'; go(); }, 'link')),
    h('div', { class: 'head', style: 'flex-direction:row;justify-content:space-between;align-items:flex-end;padding-top:6px' },
      ux('h1', 'decide.title', { class: 'title-l' }), h('span', { class: 'mono', style: 'font-size:11px;color:var(--muted)' }, U('weekOf', { w: r.week, t: c.maxWeeks }).toUpperCase())),
    hint('decide', 'hint.decide'),
    split([claimEl(c, r), findings], [measures, notify, anyEmpty ? h('div', { class: 'warn' }, ux('b', 'decide.warnLabel'), ' ', ux('span', 'decide.warn')) : null]),
    h('div', { class: 'spacer' }),
    h('footer', { class: 'foot' }, c.claim && !d.claim ? ux('div', 'claim.pick', { class: 'meta', style: 'justify-content:center' }) : !d.measure ? ux('div', 'decide.pickMeasure', { class: 'meta', style: 'justify-content:center' }) : null,
      h('div', { class: 'btns' }, btn(U('decide.back'), () => { r.hinted.decide = true; save(); view.screen = 'file'; go(); }, 'btn ghost'),
        btn(U('decide.issue'), () => { r.hinted.decide = true; decide(); }, 'btn', { disabled: !d.measure || (c.claim && !d.claim) })))
  );
}

function Appeal() {
  const c = cur(), r = run(), res = r.result;
  const closed = res.verdict === 'closed';
  const party = strip(T(c.party));
  const mOk = res.mres === 'ok' || res.mres === 'lenient';
  const mtext = res.mres === 'ok' ? U('appeal.measureOk') : res.mres === 'lenient' ? U('appeal.measureLenient')
    : res.mres === 'void' ? U('appeal.measureVoid') : (c.overreach && c.overreach[res.measure.level] ? T(c.overreach[res.measure.level]) : U('appeal.measureReduced'));
  const why = x => x.kind === 'upheld' ? T(x.f.upheld) : x.kind === 'wrong' ? T(x.f.overturn) : U('appeal.insufficient', { why: strip(T(x.f.missing[x.gi])) });
  const row = (title, text, ok, tagOk = 'appeal.upheld', tagBad = 'appeal.overturned') => h('div', { class: 'res-row' + (ok ? '' : ' bad') }, h('div', null, title, h('p', null, text)),
    h('span', { class: ok ? 'tag' : 'tag out' }, U(ok ? tagOk : tagBad)));
  const rows = closed ? [ux('p', 'appeal.closedNote', { class: 'note' })] : [h('div', { class: 'tbl' },
    ...res.results.map(x => row(h('div', { class: 'rt' }, tx('span', x.f.label), tx('span', x.f.ref, { class: 'refm' })), why(x), x.ok)),
    row(h('div', { class: 'rt' }, U('appeal.measure') + ': ', tx('span', res.measure.label, { style: 'font-weight:500' })), mtext, mOk),
    res.claim ? row(h('div', { class: 'rt' }, U('appeal.claim') + ': ', h('span', { style: 'font-weight:500' }, U('claim.' + r.dec.claim))),
      U('appeal.claim' + res.claim[0].toUpperCase() + res.claim.slice(1)) + (res.claim === 'wrong' || res.claim === 'unproven' ? ' ' + strip(T(c.claim.why)) : ''), res.claim === 'right') : null,
    res.interim ? row(h('div', { class: 'rt' }, U('appeal.interim') + ': ', tx('span', c.interim.label, { style: 'font-weight:500' })), U('appeal.interim.' + res.interim, { party }), res.interim === 'confirmed') : null,
    c.hard ? h('div', { class: 'res-row' + (res.padding ? ' bad' : '') }, h('div', null, h('div', { class: 'rt' }, U('appeal.padding')),
      h('p', null, res.padding === 1 ? U('appeal.paddingTextOne') : res.padding ? U('appeal.paddingText', { n: res.padding }) : U('appeal.paddingNone'))), h('span', { class: 'tag' + (res.padding ? ' out' : '') }, String(res.padding))) : null)];
  return h('main', { class: 'screen', tabindex: '-1' },
    bar(ctx(c, 'appeal')),
    split([
      h('div', { class: 'ruling' },
        h('div', { class: 'lab', style: 'font-size:11px' }, closed ? U('appeal.noAppeal') : U('appeal.lodged', { party: party.toUpperCase() })),
        verdictStamp(res.verdict, true)),
      h('div', { class: 'scorebox' }, ux('span', 'score', { class: 'lab' }), h('b', null, String(res.score.total), h('small', null, '/100'))),
      h('div', { class: 'grades', style: `--n:${c.hard ? 3 : 4}` }, ...[['findings', res.score.fmax], ...(c.claim ? [['claim', 10]] : []), ['measure', 20], ['harm', 20], ['conduct', 10]].map(([k, max]) => h('div', null, ux('span', 'score.' + k, { class: 'lab' }),
        h('b', null, String(res.score[k]), h('small', null, '/' + max)))), c.hard ? h('div', null, ux('span', 'score.padding', { class: 'lab' }), h('b', null, res.score.padding ? '−' + res.score.padding : '0')) : null),
      h('div', { class: 'sec' }, starsEl(res.score.stars, true))
    ], rows, 'appeal-split'),
    h('div', { class: 'spacer' }),
    h('footer', { class: 'foot' }, btn(U('appeal.debrief'), () => { view.screen = 'debrief'; go(); }))
  );
}

function memoLines(c, res) {
  const lines = [];
  const low = (res.verdict === 'upheld' || res.verdict === 'part') && res.score.total < 50;
  lines.push(ux('p', low ? 'memo.lowScore' : res.verdict === 'closed' ? (res.missed.length ? 'memo.closed' : 'memo.closedClean') : 'memo.' + res.verdict, { class: 'memotext' }));
  if (res.interim === 'struck' || res.interim === 'annulled') lines.push(ux('p', 'memo.interim', { class: 'memotext' }));
  if (R.slips(run())) lines.push(ux('p', 'memo.independence', { class: 'memotext' }));
  const lv = level();
  if (lv === 'notice') lines.push(ux('p', 'memo.notice', { class: 'memotext strong' }));
  if (lv === 'removed') lines.push(ux('p', 'memo.removed', { class: 'memotext strong' }));
  if (lv === 'trusted' && standing() - res.delta < 3) lines.push(ux('p', 'memo.trusted', { class: 'memotext' }));
  return lines;
}
function keyEvidence(c, r) {
  const seen = new Set(), rows = [];
  for (const f of c.findings.filter(x => x.truth)) for (const g of f.support) {
    const alt = g.find(a => [].concat(a).every(x => R.has(r, x))) || g[0];
    for (const fid of [].concat(alt)) {
      if (seen.has(fid)) continue; seen.add(fid);
      const found = R.has(r, fid);
      const where = Object.entries(c.exhibits).filter(([id, e]) => r.ex.some(x => x.id === id) && e.lines.some(l => [].concat(l.fact || []).includes(fid))).map(([id]) => R.letterOf(r, id) + ' ' + strip(T(c.exhibits[id].title)));
      rows.push(h('div', { class: 'keyrow' + (found ? '' : ' miss') }, h('b', { 'aria-hidden': 'true' }, found ? '✓' : '✗'),
        h('div', null, tx('div', c.facts[fid].label), h('div', { class: 'sub' }, found ? U('debrief.found') : where.length ? U('debrief.notFound', { where: where.join(', ') }) : U('debrief.notRequested')))));
    }
  }
  return h('div', { class: 'sec' }, ux('div', 'debrief.key', { class: 'lab' }), h('div', { class: 'keylist' }, ...rows));
}
/* the inspector's note only shows once it has real text; in #edit mode it stays visible so it can be written */
function noteBlock(c) {
  const t = strip(T(c.debrief.note)).trim();
  if (!COPY.isEditing() && (!t || /^\[.*\]$/s.test(t))) return null;
  return h('div', { class: 'inote' }, ux('div', 'debrief.note', { class: 'lab' }), tx('p', c.debrief.note));
}
function scoreParts(c, res) {
  const s = res.score, unit = strip(T(c.harm.unit));
  const row = (k, v, max, note) => h('div', { class: 'sprow' }, h('div', null, h('b', null, U('score.' + k)), h('div', { class: 'sub' }, note)),
    h('span', { class: 'spv' }, max ? `${v}/${max}` : String(v)));
  return h('div', { class: 'sec' }, ux('div', 'score.parts', { class: 'lab' }), h('div', { class: 'sparts' },
    row('findings', s.findings, s.fmax, U('score.findingsNote')),
    c.claim ? row('claim', s.claim, 10, U('score.claimNote')) : null,
    row('measure', s.measure, 20, U('score.measureNote')),
    row('harm', s.harm, 20, U('score.harmNote', { n: s.harmWeeks, b: s.bestWeeks })),
    row('conduct', s.conduct, 10, U('score.conductNote')),
    c.hard ? row('padding', s.padding ? '−' + s.padding : '0', 0, U('score.paddingNote')) : null,
    h('div', { class: 'sprow total' }, h('b', null, U('score')), h('span', { class: 'spv' }, `${s.total}/100`)),
    res.prevBest != null ? h('p', { class: 'sub', style: 'margin:8px 0 0' }, U('debrief.notBest', { n: res.prevBest })) : null,
    h('div', { class: 'starlist' }, ...['proof', 'speed', 'clean'].map((k, i) => h('div', { class: 'el' + (s.stars[i] ? ' ok' : '') }, h('b', { 'aria-hidden': 'true' }, s.stars[i] ? '★' : '☆'), ux('span', 'stars.' + k))))));
}
function routeBlock(c, res) {
  const b = R.bestRoute(c), unit = strip(T(c.harm.unit));
  if ((M().attempts[c.id] || 0) < 2 && res.score.total < 90)
    return h('div', { class: 'sec' }, ux('div', 'route.h', { class: 'lab' }), h('div', { class: 'route' }, h('p', null, U('route.hint', { w: b.week, n: b.requests.length }))));
  const reqName = id => strip(T(c.requests.find(q => q.id === id).label));
  const list = xs => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1];
  const steps = b.log.map(e => h('div', { class: 'rstep' }, h('span', { class: 'rw' }, U('route.week', { w: e.week })),
    h('span', null, [e.sent.length ? U('route.ask', { list: list(e.sent.map(reqName)) }) : '', e.interim ? U('route.interim') : ''].filter(Boolean).join(' '))));
  steps.push(h('div', { class: 'rstep' }, h('span', { class: 'rw' }, U('route.week', { w: b.week })), h('span', null, U('route.decide', { w: b.week }))));
  const fnames = b.findings.map(id => strip(T(c.findings.find(f => f.id === id).label)));
  const notes = b.notify.map(id => strip(T(c.notify.find(n => n.id === id).label)));
  const group = (k, items) => h('div', { class: 'rgroup' }, ux('div', k, { class: 'lab' }), ...items.map(t => h('div', { class: 'ritem' }, h('b', { 'aria-hidden': 'true' }, '✓'), h('span', null, t))));
  return h('div', { class: 'sec' }, ux('div', 'route.h', { class: 'lab' }), h('div', { class: 'route' }, ...steps,
    c.claim ? group('claim.h', [strip(T(c.claim.text)) + ' → ' + U('claim.' + b.claim)]) : null,
    group('route.assert', fnames),
    group('route.measure', [strip(T(c.measures.find(m => m.id === b.measure).label))]),
    group('route.inform', notes.length ? notes : [U('route.informNone')]),
    (c.events || []).some(e => e.choices && e.choices.some(ch => ch.slot || ch.freeze || ch.flag)) ? h('p', { class: 'rnote' }, U('route.events')) : null,
    h('p', { class: 'rnote' }, U('route.harm', { n: num(b.harm), unit }))));
}
function Debrief() {
  const c = cur(), r = run(), res = r.result, i = idx(c), nextC = LIST()[i + 1];
  const mine = [];
  if (res.missed.length) res.missed.forEach(f => mine.push(h('p', null, U('debrief.missed', { finding: strip(T(f.label)) + ' (' + strip(T(f.ref)) + ')' }))));
  else mine.push(ux('p', 'debrief.allFound'));
  mine.push(h('p', null, U('debrief.harm', { n: num(res.harm), unit: strip(T(c.harm.unit)) })));
  (c.notify || []).forEach(n => {
    const on = r.dec.notify.includes(n.id);
    if (!on && !n.correct) return;
    const k = on && n.correct ? 'debrief.notifyRight' : on ? 'debrief.notifyWrong' : 'debrief.notifyMissed';
    mine.push(h('p', null, U(k, { label: strip(T(n.label)) }) + ' ', tx('span', n.why, { style: 'color:var(--muted)' })));
  });
  const removed = level() === 'removed';
  const onNext = () => { finishCase(); if (removed) { view.screen = 'ledger'; go(); } else if (nextC) openCase(nextC); else { view.screen = 'summary'; go(); } };
  return h('main', { class: 'screen', tabindex: '-1' },
    bar(ctx(c, 'debrief')),
    split([
      h('div', { class: 'sec', style: 'margin-top:20px' }, standingStrip(), memoCard(memoLines(c, res))),
      h('div', { class: 'sec' }, ux('div', 'debrief.yours', { class: 'lab' }), h('div', { class: 'mine' }, ...mine)),
      res.score ? scoreParts(c, res) : null,
      c.hard ? keyEvidence(c, r) : null,
      h('div', { class: 'sec' }, h('div', { class: 'card' }, h('div', { class: 'lab' }, U('debrief.ready', { party: strip(T(c.partyShort)) })),
        ...c.debrief.ready.map(x => h('div', { class: 'ready' }, h('b', { 'aria-hidden': 'true' }, '□'), tx('span', x))))),
      noteBlock(c)
    ], [
      h('div', { class: 'head', style: 'margin-top:8px' }, ux('h1', 'debrief.law', { class: 'title-l' })),
      h('div', { class: 'tbl' }, ...c.debrief.law.map(l => h('div', { class: 'law' }, tx('p', l.text), tx('span', l.ref, { class: 'ref' })))),
      routeBlock(c, res)
    ], 'debrief-split'),
    h('div', { class: 'spacer' }),
    h('footer', { class: 'foot' },
      !removed && nextC && T(c.debrief.unlock) ? h('div', { class: 'meta' }, h('span', null, U('debrief.unlock', { n: nextC.num })), tx('b', c.debrief.unlock)) : null,
      btn(removed ? U('summary.again') : nextC ? U('debrief.next') : U('debrief.finish'), onNext),
      h('div', { class: 'links' },
        btn(U('debrief.replay'), () => { M().runs[c.id] = R.newRun(c); save(); openCase(c); }, 'link'),
        removed ? null : btn(U('debrief.ledger'), () => { finishCase(); view.screen = 'ledger'; go(); }, 'link')))
  );
}

function Summary() {
  const lv = level(), closing = lv === 'trusted' ? 'summary.trusted' : (lv === 'reliable' || lv === 'untested' || lv === 'steady') ? 'summary.reliable' : 'summary.shaky';
  return h('main', { class: 'screen', tabindex: '-1' },
    bar(U('inspector')),
    split([
      h('div', { class: 'head' }, ux('div', 'summary.kicker', { class: 'lab' }), ux('h1', 'summary.title', { class: 'title-l' })),
      standingStrip(), careerStrip(),
      view.newBest ? h('div', { class: 'sec' }, h('span', { class: 'stamp', style: 'transform:rotate(-2deg)' }, U('newBest'))) : null,
      h('div', { class: 'sec' }, memoCard([ux('p', closing, { class: 'memotext' })])),
      ux('p', 'summary.text', { class: 'note', style: 'font-size:15px;margin-top:18px' }),
      ux('p', 'summary.pwc', { class: 'note', style: 'font-size:15px;margin-top:10px' })
    ], [
      h('div', { class: 'tbl' }, ...LIST().map(c => { const d = M().done[c.id];
        return h('div', { class: 'tr sumrow' }, h('span', { class: 'n' }, c.num),
          h('div', null, tx('div', c.title, { class: 'rt' }), d && d.score != null ? h('div', { class: 'sub' }, U('score.of', { n: d.score })) : null),
          d ? verdictStamp(d.verdict) : h('span', { class: 'mono', style: 'font-size:11px' }, '—')); }))
    ]),
    h('div', { class: 'spacer' }),
    h('footer', { class: 'foot' },
      !hard() ? btn(U('summary.tryHard'), () => { store.mode = 'hard'; save(); view.screen = 'ledger'; go(); }) : null,
      btn(U('summary.again'), () => { view.screen = 'ledger'; go(); }, hard() ? 'btn' : 'btn ghost'))
  );
}

function About() {
  return h('main', { class: 'screen narrowcol', tabindex: '-1' },
    bar(U('inspector')),
    h('div', { class: 'backrow' }, btn(U('about.back'), () => { view.screen = 'ledger'; go(); }, 'link')),
    h('div', { class: 'head', style: 'padding-top:6px' }, ux('div', 'about.kicker', { class: 'lab' }), ux('h1', 'about.title', { class: 'title-l' })),
    h('div', { class: 'sec', style: 'gap:12px;font-size:15px;line-height:1.5' }, ...['p1', 'p2', 'p3', 'p4', 'p5'].map(p => ux('p', 'about.' + p, { style: 'margin:0' }))),
    h('div', { class: 'spacer' }),
    h('footer', { class: 'foot' }, btn(U('about.back'), () => { view.screen = 'ledger'; go(); }))
  );
}

/* ---------- sheets: week summary, events, interim measure ---------- */
let veil = null;
function closeSheet(then) { view.sheet = null; renderSheet(); if (then) then(); }
function renderSheet() {
  if (veil) veil.remove(); veil = null;
  const s = view.sheet; if (!s) return;
  const c = cur(), r = run();
  let kids;
  if (s.type === 'week') {
    const o = s.out;
    const arrived = o.arrived.map(id => h('div', { class: 'arr' }, h('span', { class: 'letter sm' }, R.letterOf(r, id)), tx('span', c.exhibits[id].title)));
    kids = [ux('div', 'week', { class: 'lab', style: 'color:var(--blue)' }), h('h2', { id: 'sht' }, U('week.title', { w: r.week })),
      o.arrived.length ? h('div', { class: 'arrlist' }, ux('div', 'week.arrived', { class: 'lab' }), ...arrived) : ux('p', 'week.nothing', { class: 'from' }),
      r.pending.length ? h('p', { class: 'from' }, U('week.waiting', { n: r.pending.length === 1 ? strip(T(c.requests.find(q => q.id === r.pending[0].req).label)) : r.pending.length + ' answers' })) : null,
      h('p', { class: 'msgtxt' + (o.harm ? ' harm' : '') }, o.harm ? U('week.harm', { n: num(o.harm), unit: strip(T(c.harm.unit)) }) : U('week.noHarm')),
      o.struck ? ux('p', 'week.struck', { class: 'msgtxt harm' }) : null,
      btn(U('week.ok'), () => closeSheet(queueEvents))];
  } else if (s.type === 'event') {
    const ev = s.ev, ch = s.done;
    const text = ch && ch !== 'info' ? ch.result : (ev.textInterim && R.interimActive(r, r.week) ? ev.textInterim : ev.text);
    kids = [ux('div', 'event.label', { class: 'lab', style: 'color:var(--blue)' }), tx('h2', ev.title, { id: 'sht' }), tx('p', ev.from, { class: 'from' }),
      tx('p', text, { class: 'msgtxt' }),
      ...(ch || !ev.choices ? [btn(U('event.ok'), () => { if (!ch) R.applyChoice(c, r, ev, 0); save(); closeSheet(() => { go(false); queueEvents(); }); })]
        : ev.choices.map((x, i) => h('button', { class: 'choice', type: 'button', onclick: () => choose(ev, i) }, tx('span', x.label),
          x.slot ? h('small', null, U('event.slot')) : x.freeze ? h('small', null, U('event.freeze', { n: x.freeze })) : null)))];
  } else {
    const ev = c.hard ? null : [...new Set(c.interim.needs.filter(f => R.has(r, f)).map(f => R.letterOf(r, r.facts[f])))].sort();
    kids = [ux('div', 'interim.label', { class: 'lab', style: 'color:var(--blue)' }), tx('h2', c.interim.label, { id: 'sht' }),
      tx('p', c.interim.text, { class: 'msgtxt' }), ux('p', 'interim.explain', { class: 'from' }),
      ev ? h('div', { class: 'ev mono' + (ev.length ? '' : ' none') }, ev.length ? U('decide.onFile', { list: ev.join(', ') }) : U('decide.noEvidence'))
        : h('div', { class: 'ev mono' }, U('interim.fileCount', { n: r.markOrder.length })),
      h('div', { class: 'btns' }, btn(U('interim.cancel'), () => closeSheet(), 'btn ghost'),
        btn(U('interim.impose'), () => { R.imposeInterim(c, r); save(); closeSheet(() => go(false)); }, 'btn', { disabled: !R.canInterim(c, r) }))];
  }
  const sheet = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'sht' }, ...kids);
  veil = h('div', { class: 'veil' }, sheet);
  document.body.append(veil);
  applyEditable(veil);
  (sheet.querySelector('button') || sheet).focus();
}

/* ---------- render ---------- */
const app = document.getElementById('app');
const SCREENS = { ledger: Ledger, welcome: Welcome, intake: Intake, file: FileScreen, exhibit: Exhibit, decide: Decide, appeal: Appeal, debrief: Debrief, summary: Summary, about: About };
function go(fresh = true) {
  if (!['ledger', 'summary', 'about', 'welcome'].includes(view.screen) && !run()) view.screen = 'ledger';
  const y = window.scrollY;
  const mids = [...app.querySelectorAll('.deskcol')].map(el => el.scrollTop);
  const focusPath = !fresh && document.activeElement && document.activeElement.closest('#app') ? pathOf(document.activeElement) : null;
  app.classList.toggle('is-desk', wide() && (view.screen === 'file' || view.screen === 'exhibit'));
  app.replaceChildren(SCREENS[view.screen]());
  store.view = { mode: store.mode, screen: view.screen, caseId: view.caseId, tab: view.tab, ex: view.ex }; save();
  applyEditable(app);
  if (fresh) { window.scrollTo(0, 0); const m = app.querySelector('main'); if (m) m.focus({ preventScroll: true }); }
  else {
    window.scrollTo(0, y);
    app.querySelectorAll('.deskcol').forEach((el, i) => { if (mids[i] != null) el.scrollTop = mids[i]; });
    if (focusPath) { const el = byPath(focusPath); if (el) el.focus({ preventScroll: true }); }
  }
}
function pathOf(el) { const p = []; while (el && el !== app) { p.unshift([...el.parentNode.children].indexOf(el)); el = el.parentNode; } return p; }
function byPath(p) { let el = app; for (const i of p) el = el && el.children[i]; return el; }
function applyEditable(root) {
  if (!COPY.isEditing()) return;
  root.querySelectorAll('[data-copy]').forEach(el => {
    if (el.closest('button')) return;
    el.setAttribute('contenteditable', 'plaintext-only');
    if (el.contentEditable !== 'plaintext-only') el.setAttribute('contenteditable', 'true');
  });
}
COPY.onChange(k => { if (templated(k) && (!document.activeElement || !document.activeElement.closest('#app'))) go(false); });
addEventListener('hashchange', () => setTimeout(() => go(false), 0));
wideMQ.addEventListener('change', () => { if (view.screen === 'exhibit' && wide()) view.screen = 'file'; go(false); });

if ((view.screen === 'file' || view.screen === 'exhibit') && run()) setTimeout(queueEvents, 0);
if (/[?&]test\b/.test(location.search)) window.__gfa = { R, CASES, CASES_HARD, get store() { return store; }, get mode() { return store.mode; } };
go();
