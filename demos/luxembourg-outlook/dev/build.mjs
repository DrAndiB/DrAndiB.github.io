import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { P } from './src/model.js';
const rd = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const copy = JSON.parse(rd('./src/copy.en.json'));
for (const k in P) copy['param.' + k] = P[k].src;                         // parameter notes join the editable text
let fonts = rd('../../ai-gigafactory/fonts/fonts.css').replace(/url\(([^)]+\.woff2)\)/g, (m, f) => 'url(data:font/woff2;base64,' + readFileSync(new URL('../../ai-gigafactory/fonts/' + f, import.meta.url)).toString('base64') + ')');
const res = await build({ entryPoints: ['src/app.js'], bundle: true, format: 'iife', minify: true, write: false, target: 'es2020', legalComments: 'none' });
const app = res.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
// the PDF report (jsPDF and fonts) is a second file, loaded only when someone asks for a report
const rep = await build({ entryPoints: ['src/report.js'], bundle: true, format: 'iife', minify: true, write: false, target: 'es2020', legalComments: 'none',
  external: ['html2canvas', 'dompurify', 'canvg'] });          // jsPDF's optional HTML import; never used here
const report = rep.outputFiles[0].text;
const reportV = createHash('sha1').update(report).digest('hex').slice(0, 10);
const safe = s => s.replace(/</g, '\\u003c');
let html = rd('./src/template.html').replace('/*FONTS*/', () => fonts).replace('/*GEO*/', () => safe(rd('./src/geo.json'))).replace('/*COPY*/', () => safe(JSON.stringify({ en: copy })) + `;window.__REPORT_V__="${reportV}"`).replace('/*APP*/', () => app);
mkdirSync(new URL('./dist/', import.meta.url), { recursive: true });
writeFileSync(new URL('./dist/index.html', import.meta.url), html);
writeFileSync(new URL('./dist/report.js', import.meta.url), report);
if (process.argv.includes('--publish')) { writeFileSync(new URL('../index.html', import.meta.url), html); writeFileSync(new URL('../report.js', import.meta.url), report); console.log('published copy written to demos/luxembourg-outlook/index.html and report.js'); }
console.log('dist/index.html', (html.length / 1024).toFixed(0) + ' KB', '| report.js', (report.length / 1024).toFixed(0) + ' KB', '| text keys', Object.keys(copy).length);
