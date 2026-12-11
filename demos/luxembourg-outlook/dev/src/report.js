/* The PDF report: a briefing on the chosen scenario against the baseline.
   Loaded on the first click of "Report (PDF)"; app.js hands over the model results as plain data (reportData),
   this file only lays them out. All wording is in copy.en.json under report.*, so it can be edited like any other text.
   Look: the website's Editorial style, on white pages for printing. */
import { jsPDF } from 'jspdf';
import { FONTS } from './report-fonts.js';

const PW = 210, PH = 297, ML = 18, MR = 18, MT = 22, MB = 20, CW = PW - ML - MR;
const C = { ink: '#1b1d21', muted: '#4f545c', faint: '#7a7f87', line: '#d9d5cb', rule: '#1b1d21', accent: '#1f5c4f', soft: '#e4ece8', paper: '#f7f6f2',
  base: '#8a8f96', com: '#3a6ea5', res: '#b5652a', good: '#2e7d4f', bad: '#b3382c',
  ext: '#3a6ea5', dom: '#8a8f96', stay: '#1f5c4f', leave: '#b5652a' };
const PT = 0.3528;                                     // mm per point

/* How each result is shown: decimals, multiplier, how a difference is measured (pct = relative, pts = points, abs = units)
   and whether up is good (1), bad (-1) or neither (0). */
const M = {
  gniPerHead: { d: 1, dm: 'pct', sense: 1 }, gdp: { d: 1, dm: 'pct', sense: 1 }, gniShare: { d: 1, mul: 100, dm: 'pts', sense: 0 }, wIdx: { d: 1, mul: 100, dm: 'pct', sense: 0 },
  jobs: { d: 0, dm: 'abs', sense: 1 }, commuters: { d: 0, dm: 'abs', sense: 0 }, resJobs: { d: 0, dm: 'abs', sense: 1 }, comShare: { d: 1, mul: 100, dm: 'pts', sense: 0 },
  unempRate: { d: 1, mul: 100, dm: 'pts', sense: -1 }, pop: { d: 0, dm: 'abs', sense: 0 },
  debtPct: { d: 1, dm: 'pts', sense: -1 }, balancePct: { d: 1, dm: 'pts', sense: 1 }, reserveYears: { d: 1, dm: 'abs', sense: 1 },
  housing: { d: 0, mul: 100, dm: 'pts', sense: -1 }, shortfall: { d: 1, dm: 'abs', sense: -1 },
};
const SECTIONS = [['income', ['gniPerHead', 'gdp', 'gniShare', 'wIdx']], ['jobs', ['jobsSplit', 'comShare', 'unempRate', 'pop']],
  ['public', ['debtPct', 'balancePct', 'reserveYears']], ['housing', ['housing', 'shortfall']]];
const SCORE = [['income', ['gdp', 'gniPerHead', 'gniShare', 'wIdx']], ['jobs', ['jobs', 'commuters', 'resJobs', 'comShare', 'unempRate', 'pop']],
  ['public', ['debtPct', 'balancePct', 'reserveYears']], ['housing', ['housing', 'shortfall']]];
const TILES = ['gdp', 'gniPerHead', 'jobs', 'debtPct', 'balancePct', 'housing'];
const BULLETS = ['gdp', 'gniPerHead', 'jobs', 'commuters', 'debtPct', 'housing'];

export function save(D, t, lang = 'en') {
  const doc = make(D, t, lang);
  const day = new Date().toISOString().slice(0, 10), slug = !D.on ? 'baseline' : D.scenarios.length === 1 ? D.scenarios[0].id : 'combined';
  doc.save(`${t('report.file')}-${slug}-${day}.pdf`);
  return doc;
}

export function make(D, t, lang = 'en') {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  doc.addFileToVFS('Fraunces.ttf', FONTS.serif); doc.addFont('Fraunces.ttf', 'Fraunces', 'normal');
  doc.addFileToVFS('Inter.ttf', FONTS.sans); doc.addFont('Inter.ttf', 'Inter', 'normal');
  doc.addFileToVFS('Inter-SemiBold.ttf', FONTS.sansBold); doc.addFont('Inter-SemiBold.ttf', 'Inter', 'bold');
  const T = D.T, Y = D.years, I5 = 6, I10 = 11, on = D.on;
  const nf = d => new Intl.NumberFormat('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const fmt = (x, d = 0) => nf(d).format(Math.abs(x) < Math.pow(10, -d) / 2 ? 0 : x).replace('-', '−');
  const signed = (x, d = 1) => { const r = +x.toFixed(d); return (r > 0 ? '+' : r < 0 ? '−' : '±') + nf(d).format(Math.abs(r)); };
  const md = s => String(s).replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*([^*]+)\*/g, '$1');
  const name = k => t('report.name.' + k), short = k => t('report.short.' + k);
  const mul = k => M[k].mul || 1;
  const val = (k, arr, i) => arr[k][i] * mul(k);
  const vtext = (k, arr, i) => t('report.v.' + k, { v: fmt(val(k, arr, i), M[k].d) });
  const delta = (k, i) => { const s = val(k, D.scen, i), b = val(k, D.base, i); return M[k].dm === 'pct' ? (s / b - 1) * 100 : s - b; };
  const dDec = k => M[k].dm === 'abs' ? M[k].d : 1;
  const flat = (k, x) => Math.abs(x) < Math.pow(10, -dDec(k)) / 2;
  const dtext = (k, x, sign = true) => { const n = sign ? signed(x, dDec(k)) : fmt(Math.abs(x), dDec(k)), m = M[k].dm;
    return m === 'pct' ? t('report.d.pct', { x: n }) : m === 'pts' ? t('report.d.pts', { x: n }) : t('report.d.abs', { x: n, u: t('report.du.' + k) }); };
  /* one sentence comparing a result with the baseline in 2046, and one on the year the gap is largest if it narrows later */
  const cmp = k => {
    if (!on) return t('report.cmp.base', { what: name(k), v0: vtext(k, D.base, 0), v: vtext(k, D.base, T) });
    const x = delta(k, T);
    if (flat(k, x)) return t('report.cmp.flat', { what: name(k), v: vtext(k, D.scen, T) });
    return t(x > 0 ? 'report.cmp.up' : 'report.cmp.down', { what: name(k), d: dtext(k, x, false), v: vtext(k, D.scen, T), b: vtext(k, D.base, T) });
  };
  const peak = k => {
    if (!on) return '';
    let ip = 0; for (let i = 1; i <= T; i++) if (Math.abs(delta(k, i)) > Math.abs(delta(k, ip))) ip = i;
    const p = delta(k, ip), f = delta(k, T);
    if (ip >= T - 1 || flat(k, p) || Math.abs(p) < 1.25 * Math.abs(f)) return '';
    return t(!flat(k, f) && Math.sign(f) !== Math.sign(p) ? 'report.cmp.peakTurn' : 'report.cmp.peakBack', { year: Y[ip], d: dtext(k, p) });
  };

  /* ---------- page flow ---------- */
  let y = MT, secNo = 0;
  const setText = (size, style = 'normal', color = C.ink, font = 'Inter') => { doc.setFont(font, style); doc.setFontSize(size); doc.setTextColor(color); };
  const runHead = () => { setText(7, 'bold', C.accent); doc.text(t('report.kicker').toUpperCase(), ML, 12, { charSpace: 0.25 }); setText(7, 'normal', C.muted); doc.text(md(title()), PW - MR, 12, { align: 'right' });
    doc.setDrawColor(C.line); doc.setLineWidth(0.2); doc.line(ML, 14.5, PW - MR, 14.5); };
  const newPage = () => { doc.addPage(); runHead(); y = MT; };
  const need = h => { if (y + h > PH - MB) newPage(); };
  const lineH = (size, lh = 1.45) => size * PT * lh;
  const lines = (s, w, size, style = 'normal', font = 'Inter') => { doc.setFont(font, style); doc.setFontSize(size); return doc.splitTextToSize(md(s), w); };
  const para = (s, o = {}) => {
    const { x = ML, w = CW, size = 9.5, style = 'normal', color = C.ink, lh = 1.45, gap = 2.5, font = 'Inter' } = o;
    const ls = lines(s, w, size, style, font), st = lineH(size, lh);
    setText(size, style, color, font);
    for (const l of ls) { need(st); doc.text(l, x, y + size * PT * 0.8); y += st; }
    y += gap;
  };
  const textAt = (s, x, y0, w, size, style = 'normal', color = C.ink, lh = 1.4, font = 'Inter') => {
    const ls = lines(s, w, size, style, font); setText(size, style, color, font);
    ls.forEach((l, i) => doc.text(l, x, y0 + size * PT * 0.8 + i * lineH(size, lh)));
    return ls.length * lineH(size, lh);
  };
  const textH = (s, w, size, style = 'normal', lh = 1.4, font = 'Inter') => lines(s, w, size, style, font).length * lineH(size, lh);
  const section = (key, intro) => {
    need(46); secNo++;
    doc.setDrawColor(C.rule); doc.setLineWidth(0.5); doc.line(ML, y, PW - MR, y); y += 7;
    setText(9, 'normal', C.accent, 'Fraunces'); doc.text(String(secNo).padStart(2, '0'), ML, y + 1);
    setText(20, 'normal', C.ink, 'Fraunces'); doc.text(t('report.h.' + key), ML + 9, y + 2); y += 9;
    if (intro) para(intro, { color: C.muted, gap: 4 });
  };
  const sub = s => { need(14); setText(10.5, 'bold'); doc.text(md(s), ML, y + 3.5); y += 7; };
  const alpha = (a, f) => { doc.saveGraphicsState(); doc.setGState(new doc.GState({ opacity: a, 'stroke-opacity': a })); f(); doc.restoreGraphicsState(); };
  const path = (pts, close) => { pts.forEach(([px, py], i) => i ? doc.lineTo(px, py) : doc.moveTo(px, py)); if (close) doc.close(); };
  const arrow = (x, y0, dir, col, size = 1.4) => { if (!dir) { doc.setFillColor(col); doc.rect(x - size, y0 - 0.3, size * 2, 0.6, 'F'); return; }
    doc.setFillColor(col); doc.triangle(x - size, y0 + dir * size * 0.6, x + size, y0 + dir * size * 0.6, x, y0 - dir * size * 0.8, 'F'); };
  const senseCol = (k, x) => flat(k, x) || !M[k].sense ? C.faint : Math.sign(x) === M[k].sense ? C.good : C.bad;

  const title = () => !on ? t('report.titleNone') : D.scenarios.length === 1 ? D.scenarios[0].name : t('report.titleMany', { n: D.scenarios.length });

  /* ---------- 1. cover and summary ---------- */
  doc.setFillColor(C.paper); doc.rect(0, 0, PW, 92, 'F');
  doc.setFillColor(C.accent); doc.rect(0, 0, PW, 2.2, 'F');
  setText(7.5, 'bold', C.accent); doc.text(t('report.kicker').toUpperCase(), ML, 20, { charSpace: 0.3 });
  y = 30; const tl = lines(title(), CW, 32, 'normal', 'Fraunces'); setText(32, 'normal', C.ink, 'Fraunces');
  tl.slice(0, 3).forEach((l, i) => doc.text(l, ML, y + 9 + i * 12)); y += 9 + Math.min(3, tl.length) * 12 - 2;
  y += textAt(!on ? t('report.subtitleNone') : D.scenarios.length > 1 ? t('report.subtitleMany') : t('report.subtitle'), ML, y, CW * 0.8, 11, 'normal', C.muted, 1.4) + 3;
  const dateStr = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  textAt(t('report.made', { date: dateStr }), ML, Math.max(y, 76), CW, 7.5, 'normal', C.muted);
  textAt(t('report.disclaimer'), ML, Math.max(y, 76) + 4.5, CW, 7.5, 'normal', C.muted);
  y = 102;
  // scenario summary in words
  const nm = s => s.name + (s.k !== 1 || s.year !== 2028 ? ` (${Math.round(s.k * 100)}%, ${s.year})` : '');
  para(!on ? t('report.sum.none') : D.scenarios.length === 1 ? t('report.sum.one', { name: D.scenarios[0].name, k: Math.round(D.scenarios[0].k * 100), year: D.scenarios[0].year })
    : t('report.sum.many', { n: D.scenarios.length, names: D.scenarios.map(nm).join('; ') }), { size: 10.5, lh: 1.5, gap: 6 });
  // tiles
  setText(7.5, 'bold', C.accent); doc.text(t('report.tilesTitle').toUpperCase(), ML, y + 2, { charSpace: 0.3 }); y += 5;
  const tw = (CW - 2 * 5) / 3, th = 27;
  TILES.forEach((k, j) => {
    const x = ML + (j % 3) * (tw + 5), ty = y + Math.floor(j / 3) * (th + 4);
    doc.setDrawColor(C.line); doc.setLineWidth(0.25); doc.line(x, ty, x + tw, ty);
    setText(8, 'bold', C.muted); doc.text(short(k), x, ty + 5.5);
    setText(21, 'normal', C.ink, 'Fraunces'); doc.text(fmt(val(k, D.scen, T), M[k].d), x, ty + 15.5);
    const vw = doc.getTextWidth(fmt(val(k, D.scen, T), M[k].d)); setText(7.5, 'normal', C.muted);
    doc.text(lines(t('report.unit.' + k), tw - vw - 2, 7.5)[0], x + vw + 1.5, ty + 15.5);
    if (on) { const x2 = delta(k, T); arrow(x + 1.4, ty + 21.3, flat(k, x2) ? 0 : Math.sign(x2), senseCol(k, x2)); setText(8, 'normal', C.ink); doc.text(t('report.tile.vsBase', { d: dtext(k, x2) }), x + 4.2, ty + 22.4); }
    else { setText(8, 'normal', C.muted); doc.text(t('report.tile.from', { v: vtext(k, D.base, 0) }), x, ty + 22.4); }
  });
  y += 2 * th + 4 + 6;
  // bullets
  setText(7.5, 'bold', C.accent); doc.text(t(on ? 'report.sum.points' : 'report.sum.pointsNone').toUpperCase(), ML, y + 2, { charSpace: 0.3 }); y += 6;
  for (const k of BULLETS) {
    const s = cmp(k), h = textH(s, CW - 6, 9.5, 'normal', 1.45);
    need(h + 1.5); doc.setFillColor(C.accent); doc.circle(ML + 1.2, y + 1.75, 0.7, 'F');
    y += textAt(s, ML + 5, y, CW - 6, 9.5, 'normal', C.ink, 1.45) + 1.6;
  }

  /* ---------- 2. scorecard ---------- */
  newPage();
  section('scorecard', on ? t('report.scorecard.intro') : t('report.scorecard.introNone'));
  const cols = [0, I5, I10, T], cx = [ML, ML + 62, ML + 90, ML + 118, ML + 146], cwid = 28;
  const rowH = on ? 8.8 : 6.4;
  setText(7, 'bold', C.muted); doc.text(t('report.col.result').toUpperCase(), cx[0], y + 3, { charSpace: 0.2 });
  cols.forEach((i, j) => doc.text(String(Y[i]), cx[j + 1] + cwid, y + 3, { align: 'right' }));
  y += 5; doc.setDrawColor(C.rule); doc.setLineWidth(0.35); doc.line(ML, y, PW - MR, y); y += 1;
  for (const [sec, keys] of SCORE) {
    need(6 + rowH); setText(7, 'bold', C.accent); doc.text(t('report.h.' + sec).toUpperCase(), ML, y + 4.4, { charSpace: 0.2 }); y += 6;
    for (const k of keys) {
      need(rowH);
      setText(9, 'normal', C.ink); doc.text(short(k), cx[0], y + 4);
      if (on) { setText(7, 'normal', C.faint); doc.text(t('report.unit.' + k), cx[0], y + 7.4); }
      else { setText(7, 'normal', C.faint); doc.text(t('report.unit.' + k), cx[0] + doc.getTextWidth(short(k)) * 9 / 7 + 2, y + 4); }
      cols.forEach((i, j) => {
        const xr = cx[j + 1] + cwid; setText(9, 'normal', C.ink); doc.text(fmt(val(k, D.scen, i), M[k].d), xr, y + 4, { align: 'right' });
        if (on && i > 0) { const x2 = delta(k, i), s = flat(k, x2) ? '±0' : signed(x2, dDec(k)) + (M[k].dm === 'pct' ? '%' : '');
          setText(7.5, 'normal', C.muted); doc.text(s, xr, y + 7.6, { align: 'right' }); arrow(xr - doc.getTextWidth(s) - 2.2, y + 6.6, flat(k, x2) ? 0 : Math.sign(x2), senseCol(k, x2), 1.1); }
      });
      y += rowH; doc.setDrawColor(C.line); doc.setLineWidth(0.15); doc.line(ML, y, PW - MR, y);
    }
  }
  if (on) { y += 2.5; para(t('report.scoreNote'), { size: 7.5, color: C.faint }); }
  y += 4;

  /* ---------- 3. assumptions ---------- */
  section('assumptions', on ? t('report.assum.intro') : t('report.assum.none'));
  if (on) {
    const ax = [ML, ML + 80, ML + 118, ML + 134, ML + 150];
    setText(7, 'bold', C.muted); [t('report.assum.colScen'), t('report.assum.colFamily'), t('report.assum.colSize'), t('report.assum.colStart'), t('report.assum.colBasis')].forEach((s, j) => doc.text(s.toUpperCase(), ax[j], y + 3, { charSpace: 0.2 }));
    y += 5; doc.setDrawColor(C.rule); doc.setLineWidth(0.35); doc.line(ML, y, PW - MR, y);
    let anyChanged = false;
    for (const s of D.scenarios) {
      const nl = lines(s.name, 74, 9), fl = lines(t('fam.' + s.family), 35, 8), bl = lines(t('basis.' + s.basis), CW - (ax[4] - ML), 8);
      const h = Math.max(7, nl.length * lineH(9, 1.35) + 3, Math.max(fl.length, bl.length) * lineH(8, 1.15) + 3.5); need(h);
      textAt(s.name, ax[0], y + 2, 74, 9, 'normal', C.ink, 1.35);
      if (s.twoSided && s.dir !== 1) { anyChanged = true; setText(9); doc.setFillColor(C.accent); doc.circle(ax[0] + doc.getTextWidth(nl[nl.length - 1]) + 1.8, y + 3.5 + (nl.length - 1) * lineH(9, 1.35), 0.75, 'F'); }
      setText(8, 'normal', C.muted); doc.text(fl, ax[1], y + 4.6, { lineHeightFactor: 1.15 });
      const cell = (txt, x, changed) => { setText(9, 'normal', C.ink); doc.text(txt, x, y + 4.6); if (changed) { anyChanged = true; doc.setFillColor(C.accent); doc.circle(x + doc.getTextWidth(txt) + 1.8, y + 3.5, 0.75, 'F'); } };
      cell(Math.round(s.k * 100) + '%', ax[2], s.k !== 1); cell(String(s.year), ax[3], s.year !== 2028);
      setText(8, 'normal', C.muted); doc.text(bl, ax[4], y + 4.6, { lineHeightFactor: 1.15 });
      y += h; doc.setDrawColor(C.line); doc.setLineWidth(0.15); doc.line(ML, y, PW - MR, y);
    }
    if (anyChanged) { y += 2.5; doc.setFillColor(C.accent); doc.circle(ML + 0.8, y + 1.6, 0.75, 'F'); setText(7.5, 'normal', C.muted); doc.text(t('report.assum.changed'), ML + 3, y + 2.6); y += 4; }
    y += 5;
    sub(t('report.assum.detail'));
    for (const s of D.scenarios) {
      const descH = textH(s.desc, CW, 9, 'normal', 1.45);
      need(10 + descH + 6 * s.rows.length + 22);
      setText(10, 'normal', C.ink, 'Fraunces'); doc.text(s.name, ML, y + 4); y += 6.5;
      para(s.desc, { size: 9, color: C.muted, gap: 1.5 });
      // what it changes
      for (const [l, v] of s.rows) { need(5); setText(8.5, 'normal', C.muted); const lw = lines(l, 120, 8.5); doc.text(lw, ML, y + 3.3); setText(8.5, 'bold', C.ink); doc.text(v, ML + 130, y + 3.3); y += Math.max(4.6, lw.length * lineH(8.5, 1.3)) + 0.4; }
      y += 1.5;
      // how it works: a chain of boxes
      const chain = s.chain, gap = 4.2, bw = (CW - gap * (chain.length - 1)) / chain.length;
      const bh = Math.max(...chain.map(c => textH(c[0].toUpperCase() + c.slice(1), bw - 4, 7.5, 'normal', 1.3))) + 4;
      need(bh + 4);
      chain.forEach((c, j) => { const x = ML + j * (bw + gap); doc.setFillColor(C.soft); doc.roundedRect(x, y, bw, bh, 1.2, 1.2, 'F');
        textAt(c[0].toUpperCase() + c.slice(1), x + 2, y + 2, bw - 4, 7.5, 'normal', C.ink, 1.3);
        if (j) { doc.setFillColor(C.accent); doc.triangle(x - gap + 1, y + bh / 2 - 1.2, x - gap + 1, y + bh / 2 + 1.2, x - 1, y + bh / 2, 'F'); } });
      y += bh + 3;
      // its effect on its own
      need(5 + 4.5 * s.effects.length);
      setText(7, 'bold', C.muted); doc.text(t('report.assum.alone').toUpperCase(), ML, y + 3, { charSpace: 0.2 }); s.cols.forEach((c, j) => doc.text(String(c), ML + 120 + j * 26, y + 3, { align: 'right' })); y += 4.5;
      for (const [l, ...v] of s.effects) { setText(8.5, 'normal', C.ink); doc.text(l, ML, y + 3.2); v.forEach((x, j) => doc.text(x, ML + 120 + j * 26, y + 3.2, { align: 'right' })); y += 4.5; }
      y += 5;
    }
  }
  para(t('report.assum.params', D.params), { size: 8, color: C.faint, gap: 2 });

  /* ---------- 4. charts by subject ---------- */
  const chart = (x, y0, w, key) => {
    const card = D.cards.flatMap(c => c.metrics).find(m => m.k === key), two = card.two, keys = two || [key], ml = card.mul || 1;
    const titleH = 9, plotH = 38, pad = { l: 11, r: two ? 17 : 13, t: 2, b: 5 };
    setText(9, 'bold', C.ink); doc.text(t('m.' + key), x, y0 + 3.5);
    setText(7, 'normal', C.faint); doc.text(t(card.unit), x, y0 + 7);
    const py = y0 + titleH, X = i => x + pad.l + (w - pad.l - pad.r) * i / T;
    const fanS = !two && D.scenFan && D.scenFan[key] ? D.scenFan[key].map(a => a.map(v => v * ml)) : null;
    let lo = Infinity, hi = -Infinity;
    for (const k of keys) for (const a of [D.scen[k], D.base[k]]) for (const v of a) { lo = Math.min(lo, v * ml); hi = Math.max(hi, v * ml); }
    if (fanS) { lo = Math.min(lo, ...fanS[0]); hi = Math.max(hi, ...fanS[4]); }
    if (hi - lo < 1e-9) { hi += 1; lo -= 1; }
    const pv = (hi - lo) * 0.06; lo -= pv; hi += pv;
    const step = (hi - lo) / 4, mag = Math.pow(10, Math.floor(Math.log10(step))), nice = [1, 2, 2.5, 5, 10].map(q => q * mag).find(q => q >= step) || step, dec = nice < 1 ? (nice < 0.1 ? 2 : 1) : 0;
    const Yv = v => py + pad.t + (plotH - pad.t - pad.b) * (1 - (v - lo) / (hi - lo));
    doc.setLineWidth(0.15); doc.setDrawColor(C.line); setText(6.5, 'normal', C.faint);
    for (let v = Math.ceil(lo / nice) * nice; v <= hi + 1e-9; v += nice) { doc.line(x + pad.l, Yv(v), x + w - pad.r, Yv(v)); doc.text(fmt(v, dec), x + pad.l - 1.5, Yv(v) + 0.9, { align: 'right' }); }
    if (lo < 0 && hi > 0) { doc.setDrawColor(C.muted); doc.setLineWidth(0.25); doc.line(x + pad.l, Yv(0), x + w - pad.r, Yv(0)); }
    for (const yr of [2025, 2031, 2036, 2046]) { const i = yr - Y[0]; setText(6.5, 'normal', C.faint); if (w > 70 || yr !== 2031) doc.text(String(yr), X(i), py + plotH + 0.2, { align: i === 0 ? 'left' : i === T ? 'right' : 'center' });
      if (i) { doc.setDrawColor(C.line); doc.setLineWidth(0.15); doc.setLineDashPattern([0.4, 0.8], 0); doc.line(X(i), py + pad.t, X(i), py + plotH - pad.b); doc.setLineDashPattern([], 0); } }
    const series = (a, col, lw, dash) => { doc.setDrawColor(col); doc.setLineWidth(lw); doc.setLineDashPattern(dash || [], 0); doc.setLineJoin('round'); doc.setLineCap('round'); path(a.map((v, i) => [X(i), Yv(v)])); doc.stroke(); doc.setLineDashPattern([], 0); };
    if (fanS) { const band = (p, q) => path([...p.map((v, i) => [X(i), Yv(v)]), ...q.map((v, i) => [X(i), Yv(v)]).reverse()], true);
      alpha(0.12, () => { doc.setFillColor(C.accent); band(fanS[0], fanS[4]); doc.fill(); }); alpha(0.16, () => { doc.setFillColor(C.accent); band(fanS[1], fanS[3]); doc.fill(); }); }
    const cols2 = [C.com, C.res], ends = [];
    keys.forEach((k, j) => {
      const s = D.scen[k].map(v => v * ml), b = D.base[k].map(v => v * ml), col = two ? cols2[j] : C.accent;
      if (on) series(b, two ? col : C.base, 0.35, [1.2, 1]);
      series(s, col, 0.6);
      doc.setFillColor(col); doc.setDrawColor('#ffffff'); doc.setLineWidth(0.35); [I5, I10, T].forEach(i => doc.circle(X(i), Yv(s[i]), 0.75, 'FD'));
      ends.push({ y: Yv(s[T]), txt: fmt(s[T], card.d), name: two ? t(k === 'commuters' ? 'out.com' : 'out.res') : '' });
    });
    // direct labels at the line ends, kept apart
    ends.sort((a, b) => a.y - b.y); for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 5.5) ends[i].y = ends[i - 1].y + 5.5;
    for (const e of ends) { setText(7, 'bold', C.ink); doc.text(e.txt, x + w - pad.r + 1.2, e.y + 1); if (e.name) { setText(6.3, 'normal', C.muted); doc.text(e.name, x + w - pad.r + 1.2, e.y + 3.8); } }
    let h = titleH + plotH + 3;
    // what it measures, and what the scenario does to it
    const what = t(`tipm.${key}.what`), say = (two ? ['commuters', 'resJobs'] : [key]).map(k => [cmp(k), peak(k)].filter(Boolean).join(' ')).join(' ');
    h += textAt(what, x, y0 + h, w, 7.5, 'normal', C.muted, 1.35) + 1.2;
    h += textAt(say, x, y0 + h, w, 8.3, 'normal', C.ink, 1.4);
    return h;
  };
  const chartH = (w, key) => { const card = D.cards.flatMap(c => c.metrics).find(m => m.k === key), two = card.two;
    const say = (two ? ['commuters', 'resJobs'] : [key]).map(k => [cmp(k), peak(k)].filter(Boolean).join(' ')).join(' ');
    return 50 + textH(t(`tipm.${key}.what`), w, 7.5, 'normal', 1.35) + 1.2 + textH(say, w, 8.3, 'normal', 1.4); };
  const legend = () => {
    need(8); let x = ML; setText(7.5, 'normal', C.muted);
    const item = (draw, label) => { draw(x, y + 2); x += 8; doc.text(label, x, y + 3); x += doc.getTextWidth(label) + 6; };
    item((x0, y0) => { doc.setDrawColor(C.accent); doc.setLineWidth(0.6); doc.line(x0, y0, x0 + 6, y0); }, t('report.chart.scen'));
    if (on) item((x0, y0) => { doc.setDrawColor(C.base); doc.setLineWidth(0.35); doc.setLineDashPattern([1.2, 1], 0); doc.line(x0, y0, x0 + 6, y0); doc.setLineDashPattern([], 0); }, t('report.chart.base'));
    item((x0, y0) => alpha(0.25, () => { doc.setFillColor(C.accent); doc.rect(x0, y0 - 1.3, 6, 2.6, 'F'); }), t('report.chart.band'));
    y += 7;
  };
  let firstCharts = true;
  for (const [sec, keys] of SECTIONS) {
    const per = keys.length === 3 ? 3 : 2, w = (CW - 8 * (per - 1)) / per, intro = t(`report.${sec}.intro`);
    // a subject starts on a new page unless its heading and first row of charts fit
    if (y + 30 + textH(intro, CW, 9.5, 'normal', 1.45) + (firstCharts ? 7 : 0) + Math.max(...keys.slice(0, per).map(k => chartH(w, k))) > PH - MB) newPage();
    section(sec, intro);
    if (firstCharts) { legend(); firstCharts = false; }
    for (let i = 0; i < keys.length; i += per) {
      const row = keys.slice(i, i + per), h = Math.max(...row.map(k => chartH(w, k)));
      need(h + 4); row.forEach((k, j) => chart(ML + j * (w + 8), y, w, k)); y += h + 6;
    }
    if (sec === 'public' && D.scen.debtPct[T] > 60) para(t('out.noPolicy'), { size: 8, color: C.faint });
  }

  /* ---------- 5. flows (Sankey) ---------- */
  newPage();
  section('flows', on ? t('report.flows.intro') : t('report.flows.introNone'));
  { // key
    let x = ML; setText(7.5, 'normal', C.muted);
    for (const [col, k] of [[C.ext, 'legend.in'], [C.dom, 'legend.domestic'], [C.stay, 'legend.stays'], [C.leave, 'legend.out']]) { doc.setFillColor(col); doc.rect(x, y + 0.8, 3, 3, 'F'); x += 4.5; doc.text(t(k), x, y + 3.3); x += doc.getTextWidth(t(k)) + 6; }
    if (on) { doc.setDrawColor(C.ink); doc.setLineWidth(0.25); doc.setLineDashPattern([0.8, 0.8], 0); doc.rect(x, y + 0.6, 3, 3.4); doc.setLineDashPattern([], 0); doc.text(t('report.flows.vsBase'), x + 4.5, y + 3.3); }
    y += 9;
  }
  const colOf = ty => ty === 'ext' ? C.ext : ty === 'dom' ? C.dom : ty === 'stay' ? C.stay : C.leave;
  for (const fl of D.flows) {
    const F = fl.scen, B = fl.base, unit = v => F.unit === 'bn' ? t('unit.bn', { v: fmt(v, v < 100 ? 1 : 0) }) : t('unit.k', { v: fmt(v, 0) });
    const sum = a => a.reduce((q, s) => q + s.val, 0), tot = Math.max(sum(F.sources), sum(F.uses)), btot = Math.max(sum(B.sources), sum(B.uses));
    const H = 27, gapB = 1.3, kk = H / Math.max(tot, btot), n = Math.max(F.sources.length, F.uses.length);
    const blockH = 15 + Math.max(H + gapB * (n - 1), n * 6.8) + 4;
    need(blockH);
    setText(10.5, 'bold', C.ink); doc.text(t('flow.' + fl.fam), ML, y + 3.5); const fw = doc.getTextWidth(t('flow.' + fl.fam));
    setText(8, 'normal', C.muted); doc.text(t('report.flows.' + fl.fam), ML + fw + 3, y + 3.5);
    y += 11;
    const xL = ML + 50, xP = ML + CW / 2 - 2.5, xR = ML + CW - 50 - 3, bw = 3, pw = 5;
    const pct = (it, list) => { const b = list.find(q => q.key === it.key); if (!on) return ''; if (!b || !b.val) return it.val > 0 ? '  ' + t('report.flows.new') : ''; const d = (it.val / b.val - 1) * 100; return Math.abs(d) >= 0.5 ? '  ' + signed(d, Math.abs(d) < 10 ? 1 : 0) + '%' : ''; };
    const stack = (list, x0) => { let yy = y, out = []; const span = list.reduce((q, s) => q + Math.max(0.4, s.val * kk), 0) + gapB * (list.length - 1), off = (H + gapB * (n - 1) - span) / 2; yy += Math.max(0, off);
      for (const it of list) { const h = Math.max(0.4, it.val * kk); out.push({ it, y0: yy, h, x0 }); yy += h + gapB; } return out; };
    const L = stack(F.sources, xL), R = stack(F.uses, xR), poolTop = y + (H + gapB * (n - 1) - tot * kk) / 2;
    // ribbons: source -> pool, pool -> use
    let pyS = poolTop + (tot - sum(F.sources)) * kk / 2, pyU = poolTop + (tot - sum(F.uses)) * kk / 2;
    const ribbon = (xa, ya, ha, xb, yb, hb, col) => { const mx = (xa + xb) / 2; alpha(0.28, () => { doc.setFillColor(col);
      doc.moveTo(xa, ya); doc.curveTo(mx, ya, mx, yb, xb, yb); doc.lineTo(xb, yb + hb); doc.curveTo(mx, yb + hb, mx, ya + ha, xa, ya + ha); doc.close(); doc.fill(); }); };
    for (const s of L) { const h = s.it.val * kk; ribbon(xL + bw, s.y0, s.h, xP, pyS, h, colOf(s.it.type)); pyS += h; }
    for (const s of R) { const h = s.it.val * kk; ribbon(xP + pw, pyU, h, xR, s.y0, s.h, colOf(s.it.type)); pyU += h; }
    for (const s of [...L, ...R]) { doc.setFillColor(colOf(s.it.type)); doc.rect(s.x0, s.y0, bw, s.h, 'F'); }
    doc.setFillColor(C.ink); doc.rect(xP, poolTop, pw, tot * kk, 'F');
    if (on && Math.abs(btot - tot) * kk > 0.4) { const bt = y + (H + gapB * (n - 1) - btot * kk) / 2; doc.setDrawColor(C.ink); doc.setLineWidth(0.25); doc.setLineDashPattern([0.8, 0.8], 0); doc.rect(xP - 1.2, bt, pw + 2.4, btot * kk); doc.setLineDashPattern([], 0); }
    // pool label above the pool
    const pool = t('pool.' + F.pool), dT = on && btot ? (tot / btot - 1) * 100 : 0, labTop = Math.min(poolTop, on ? y + (H + gapB * (n - 1) - btot * kk) / 2 : poolTop) - 0.8;
    setText(8, 'bold', C.ink); doc.text(pool, xP + pw / 2, labTop - 3.4, { align: 'center' });
    setText(7.3, 'normal', C.muted); doc.text(unit(tot) + (on && Math.abs(dT) >= 0.5 ? '  ' + signed(dT, 1) + '%' : ''), xP + pw / 2, labTop - 0.4, { align: 'center' });
    // side labels, pushed apart where bars are thin
    const place = (list, right) => { const ls = list.map(s => ({ s, y: s.y0 + s.h / 2 })); for (let i = 1; i < ls.length; i++) if (ls[i].y - ls[i - 1].y < 6.8) ls[i].y = ls[i - 1].y + 6.8;
      for (const l of ls) { const nm2 = t((right ? 'use.' : 'in.') + l.s.it.key), v = unit(l.s.it.val) + pct(l.s.it, right ? B.uses : B.sources), tx = right ? xR + bw + 2 : xL - 2, al = right ? 'left' : 'right';
        if (Math.abs(l.y - (l.s.y0 + l.s.h / 2)) > 0.6) { doc.setDrawColor(C.line); doc.setLineWidth(0.2); doc.line(right ? xR + bw + 0.4 : xL - 0.4, l.s.y0 + l.s.h / 2, tx + (right ? -0.6 : 0.6), l.y - 0.4); }
        setText(7.6, 'normal', C.ink); doc.text(lines(nm2, 46, 7.6)[0], tx, l.y - 0.3, { align: al }); setText(7, 'normal', C.muted); doc.text(v, tx, l.y + 2.9, { align: al }); } };
    place(L, false); place(R, true);
    y += blockH - 11;
  }

  /* ---------- 6. method and limits ---------- */
  newPage();
  section('method', '');
  const numbered = (items) => items.forEach((s, i) => { const h = textH(s, CW - 8, 9, 'normal', 1.45); need(Math.min(h, 12)); setText(9, 'normal', C.accent, 'Fraunces'); doc.text(String(i + 1), ML, y + 3.3); para(s, { x: ML + 7, w: CW - 8, size: 9, gap: 2.2 }); });
  numbered([1, 2, 3, 4, 5, 6].map(i => t('method.how.' + i)));
  y += 3;
  section('limits', '');
  for (const [h, ids] of [['hWhat', [11, 6, 5]], ['hGaps', [12, 13, 14]], ['hBasis', [17, 1, 2, 15, 7, 16]], ['hOut', [3, 4, 8, 9, 18]], ['hReview', [10]]]) {
    need(16); setText(9, 'bold', C.ink); doc.text(t('method.limits.' + h), ML, y + 3.5); y += 6;
    for (const i of ids) { const s = t('method.limits.' + i); need(Math.min(textH(s, CW - 5, 8.5), 10)); doc.setFillColor(C.accent); doc.circle(ML + 1, y + 1.6, 0.55, 'F'); para(s, { x: ML + 4.5, w: CW - 5, size: 8.5, gap: 1.6, color: C.ink }); }
    y += 2;
  }

  /* ---------- running footer ---------- */
  const n = doc.getNumberOfPages();
  for (let p = 1; p <= n; p++) {
    doc.setPage(p); doc.setDrawColor(C.line); doc.setLineWidth(0.2); doc.line(ML, PH - 12.5, PW - MR, PH - 12.5);
    setText(7, 'normal', C.faint); doc.text(t('report.footer'), ML, PH - 8.5); doc.text(t('report.page', { n: p, m: n }), PW - MR, PH - 8.5, { align: 'right' });
  }
  doc.setProperties({ title: md(t('report.kicker') + ': ' + title()), subject: t('report.subtitle'), author: 'Andreas Braun', creator: 'Luxembourg Outlook, andreasbraun.lu' });
  return doc;
}

window.__luxReport = { save, make };
