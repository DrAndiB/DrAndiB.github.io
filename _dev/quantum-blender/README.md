# The modelled refrigerator and chip package of The Quantum Computer

Used by `demos/quantum-computer/` since 23 December 2026. Modelled in Blender: the refrigerator with its frame, plates and cables, the three cans, the magnetic shield, the sample stage, the chip package with its lid. The lab, the hall, the chip, the qubit, the Bloch sphere and the error correction are code in `quantum.js`.

`demos/quantum-computer-blender/` is the unlisted test page from before the switch. Nothing depends on it.

`WORK` is any folder outside the site.

| Step | Command |
|---|---|
| Model and bake | `blender --background --factory-startup --python build.py -- WORK [--quick] [--nobake]` (Blender 5.3) writes `kit-raw.glb`, `plates-ao.png`, `kit.blend` |
| Compress | `node pack.mjs WORK ../../demos/quantum-computer [--tools FOLDER]` writes `kit.glb`, `plates-ao.webp` |

The page files, `kit.js` included, are edited by hand.

## How it works

- Colours are not baked. Each point of the model carries how shaded it is, which cooling stage it belongs to and a palette number (`ID` in `kitlib.py`, the same order in `kit.js`). `kit.js` turns these into the Model, Blueprint and temperature colours, so the temperature view and the switches work live and the refrigerator is one drawing call.
- The lines of the Blueprint look are chosen in `build.py`: `NAME-lines` are the outlines, `NAME-fine` the small ones, which fade from afar.
- A point that lies hidden under a screw or a flat trace bakes black and smears over its neighbours. Surfaces are cut out there, and flat things on the board are their own part (`board`).
- Cable and hose ends, for the signals and the coded hoses, travel in the extras of `kit.glb`.
- Shadows are drawn again only when the scroll position changes.

## Checks

- `python shots.py shots --out FOLDER [--only fridge,chip] [--view phone]`: pictures of the stations.
- `python shots.py perf [--gpu intel]`: frame times, drawing calls, triangles.
- `python check.py`: scrolls through the page, uses the buttons, clicks a qubit, turns the phone, lets the model fail to load. Long single hitches of one to two seconds came up with the old model as well, when the PC was busy: run it again before looking for a cause.
