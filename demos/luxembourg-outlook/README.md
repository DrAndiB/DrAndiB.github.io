# Luxembourg Outlook

Economic outlook simulator for Luxembourg: flows of people, money, trade and public funds, with 20 scenarios to 2046.

- `data/` holds the public data series. `data/fetch.py` downloads them in GitHub Actions (started by hand from the Actions tab); `data/REPORT.md` lists the last run. `data/calibrate.py` turns them into starting figures (`dev/src/calib.js`), `data/estimate.py` into the estimated responses with bootstrap intervals (`dev/src/shortrun.js`).
- `index.html` is the published page: one self-contained file, built from `dev/`. Do not edit it by hand.
- `report.js` makes the PDF report behind the "Report (PDF)" button. It holds jsPDF and the fonts (about 590 KB) and is loaded only when someone asks for a report. Built from `dev/src/report.js`; its wording is in `dev/src/copy.en.json` under `report.*`. `dev/fonts-pdf.py` cuts the site's Fraunces and Inter into the TrueType files the PDF needs (`dev/src/report-fonts.js`). `python test/report.py` (from `dev/`) makes four sample reports through the real button.
- `dev/` holds the source. `npm install`, then `npm run build` writes `dev/dist/index.html` for testing and `npm run publish` also writes the published `index.html` and `report.js`. `npm run check` prints the baseline and scenario tables; `node test/props.mjs` prints how the model answers standard experiments.
- Published as a demo at andreasbraun.lu/demos/luxembourg-outlook/ since 25 November 2026.

## Model version 0.4

What Luxembourg can sell sets the jobs firms want. Residents, immigrants and commuters set the workers available. Pay moves when the two differ, and pay feeds back on sales (through unit labour costs) and on the inflow of foreign workers (through relative income). Demand rules the first years, labour supply the long run.

Of 111 parameters, 36 are published data, 5 come from published models or projections, 6 are estimated from quarterly data and 64 are assumptions. All are listed with sources and ranges in the page's "How it works" panel.

Versions 0.1, 0.2 and 0.3 were each reviewed by an AI model briefed as a sceptical macroeconomist; `dev/test/review.mjs` re-checks the findings of all three rounds. Version 0.4 fixes what the third review said must be fixed and has not been reviewed again. No human economist has reviewed the model.
