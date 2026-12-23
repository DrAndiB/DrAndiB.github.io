# Blender parts for The AI Gigafactory and The Chip Factory

The Quantum Computer page has its own folder, `../quantum-blender/`. This one reuses its shape tools (`kitlib.py`) and its
picture and speed script (`shots.py`).

| File | What it does |
| --- | --- |
| `giga.py` | models the rack, compute tray, GPU package and hall fittings, bakes the soft shading |
| `kitout.py` | baking and writing the model file |
| `pack.mjs` | compresses the result into `demos/explainer-kit/` |
| `edit_giga.py`, `pagetools.py` | make the test page from the listed page. Change these, not the generated page |
| `check.py` | walks through a page like a visitor, on a desktop and a phone view |

Colours are not in the models. Every point only knows its palette entry and how shaded it is; `demos/explainer-kit/kit.js`
works out the colours, so Model, Blueprint, Auto and the temperature view stay live.

## Build

    blender --background --factory-startup --python giga.py -- <work folder> [--quick] [--nobake]
    node pack.mjs <work folder> giga ../../demos/explainer-kit --tools <folder with npm/>
    python edit_giga.py
    python check.py giga [--gpu intel]
    python ../quantum-blender/shots.py shots --page ai-gigafactory-blender --out <folder> --at .31,.585

Work files go outside the repository.

## Worth knowing

- A shading point hidden under another part turns black and smears. Cut the surface out, or keep flat marks in a group of their own.
- On weak graphics drawn lines cost more than triangles. Lines too faint to be seen are switched off.
- The clickable racks near the open one are still plain boxes, hidden inside the modelled ones.
- On phones the picture moves up at the training station. On the listed page the card covers all racks there, so none can be tapped.
