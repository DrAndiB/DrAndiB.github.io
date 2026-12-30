/* English and German. The small script in the head of index.html picks the language before anything is drawn: ?lang= in the address, then the last choice made here, then the browser's language.
   This module puts the texts of the markup in place (data-t, data-l) and works the language buttons; solar.js does the same for the texts of the film.
   It is loaded on its own before solar.js, so that the opening screen need not wait for the 3D library. */
import { DE } from './de.js';
export { DE };

const root = document.documentElement, EN = {ui:{}, labels:{}}, subs = [];
for (const el of document.querySelectorAll('[data-t]')) EN.ui[el.dataset.t] = el.innerHTML;
for (const el of document.querySelectorAll('[data-l]')) EN.labels[el.dataset.l] = [el.getAttribute('aria-label'), el.getAttribute('title')];

export let lang = root.lang === 'de' ? 'de' : 'en';
export const say = (en, de) => lang === 'de' ? de : en;   // for the few texts that are written by the scripts
export const onLang = f => subs.push(f);

function apply(){
  const own = lang === 'de' ? DE : EN;
  root.lang = lang;
  for (const el of document.querySelectorAll('[data-t]')) { const x = own.ui[el.dataset.t] ?? EN.ui[el.dataset.t]; if (el.innerHTML !== x) el.innerHTML = x; }
  for (const el of document.querySelectorAll('[data-l]')) { const [name, tip] = own.labels[el.dataset.l] || EN.labels[el.dataset.l]; el.setAttribute('aria-label', name); if (tip) el.title = tip; }
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', b.dataset.lang === lang);
  const b = document.getElementById('btnLang'); if (b) { b.textContent = say('DE', 'EN'); b.lang = say('de', 'en'); b.title = say('Auf Deutsch', 'In English'); b.setAttribute('aria-label', b.title); }
}
export function setLang(l){
  if (l === lang) return; lang = l; apply(); subs.forEach(f => f());
  try { localStorage.setItem('tby-lang', l); } catch (e) {}
  try { const u = new URL(location.href); u.searchParams.set('lang', l); history.replaceState(history.state, '', u); } catch (e) {}   // the address then opens in the language on the screen
}
for (const b of document.querySelectorAll('[data-lang]')) b.addEventListener('click', () => setLang(b.dataset.lang));
{ const b = document.getElementById('btnLang'); if (b) b.addEventListener('click', () => setLang(say('de', 'en'))); }
apply(); root.classList.remove('l10n');
