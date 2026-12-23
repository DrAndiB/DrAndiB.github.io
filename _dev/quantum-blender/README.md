# The modelled refrigerator and chip package of The Quantum Computer

A test page, `demos/quantum-computer-blender/`, unlisted and `noindex`. The listed page `demos/quantum-computer/` is not touched by anything here. Modelled in Blender: the refrigerator with its frame, plates and cables, the three cans, the magnetic shield, the sample stage, the chip package with its lid. The lab, the hall, the chip, the qubit, the Bloch sphere and the error correction are the code of the listed page.

`WORK` is any folder outside the site.

| Step | Command |
|---|---|
| Model and bake | `blender --background --factory-startup --python build.py -- WORK [--quick] [--nobake]` (Blender 5.3) writes `kit-raw.glb`, `plates-ao.png`, `kit.blend` |
| Compress | `node pack.mjs WORK ../../demos/quantum-computer-blender [--tools FOLDER]` writes `kit.glb`, `plates-ao.webp` |
| Page | `python edit_page.py` writes `index.html`, `quantum.js`, `copy.json`, `copy-edit.js` from the listed page |

**Do not edit those four page files by hand**: change `edit_page.py`, which stops with an error if the listed page no longer has the lines it replaces. `kit.js` is edited directly.

## How it works

- Colours are not baked. Each point of the model carries how shaded it is, which cooling stage it belongs to and a palette number (`ID` in `kitlib.py`, the same order in `kit.js`). `kit.js` turns these into the Model, Blueprint and temperature colours, so the switches work as on the listed page and the refrigerator is one drawing call.
- The lines of the Blueprint look are chosen in `build.py`: `NAME-lines` are the outlines, `NAME-fine` the small ones, which fade from afar.
- A point that lies hidden under a screw or a flat trace bakes black and smears over its neighbours. Surfaces are cut out there, and flat things on the board are their own part (`board`).
- Cable and hose ends, for the signals and the coded hoses, travel in the extras of `kit.glb`.
- Shadows are drawn again only when the scroll position changes.

## Checks

- `python shots.py shots --out FOLDER [--only fridge,chip] [--view phone] [--page quantum-computer]`: pictures of the stations.
- `python shots.py perf [--gpu intel] [--page quantum-computer]`: frame times, drawing calls, triangles.
- `python check.py`: scrolls through the page, uses the buttons, clicks a qubit, turns the phone, lets the model fail to load. Long single hitches of one to two seconds came up on the listed page as well: compare before looking for a cause.
