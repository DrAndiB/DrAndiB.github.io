# Grounds for Appeal

A browser game about enforcing the EU AI Act. The player is the first inspector at a fictional member state's AI market surveillance authority: five cases in an Easy and a Hard version, requests that take weeks to answer, a harm clock, interim measures, and a tribunal that tests every finding on appeal.

No build step. The page loads these files directly:

- `index.html` – the page shell.
- `game.js` – the interface (screens, desktop desk layout, sheets, progress saved in the browser under `gfa:v3`).
- `rules.js` – the game rules without any interface: weeks and requests, harm, interim measures, the tribunal's ruling, the score and the sharpest route.
- `cases.js` – the structure of the ten cases (`CASES` for Easy, `CASES_HARD` for Hard). Texts are not stored here; every `"@key"` points into `copy.json`.
- `copy.json` – every text in the game, keyed by path (for example `c3.exhibits.logs.lines.5.t`). Edit the values only; `{name}` placeholders are filled in by the game.
- `copy-edit.js` – the shared in-page text editor. Open the page with `#edit` to edit texts in place, then copy the changes into `copy.json`.
- `game.css`, `fonts/` – styles and self-hosted fonts (Archivo, JetBrains Mono; SIL Open Font License).

Adding `?test` to the address exposes `window.__gfa` (rules, cases, saved state) for scripted playthroughs.

The cases are set in 2028 and apply the AI Act as amended by Regulation (EU) 2026/1744. Everything in them is fictional.
