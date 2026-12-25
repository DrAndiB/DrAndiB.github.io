# Blender parts for The AI Gigafactory and The Chip Factory

Used by `demos/ai-gigafactory/` and `demos/chip-factory/` since 25 December 2026. `demos/ai-gigafactory-blender/` and
`demos/chip-factory-blender/` are the unlisted test pages from before the switch. Nothing depends on them.

The Quantum Computer page has its own folder, `../quantum-blender/`. This one reuses its shape tools (`kitlib.py`) and its
picture and speed script (`shots.py`).

| File | What it does |
| --- | --- |
| `giga.py` | models the rack, compute tray, GPU package and hall fittings, bakes the soft shading |
| `chips.py` | models the lithography scanner, pods, carriers, load ports, wafer start, cleanroom tools, package and dicing frame |
| `simple.py` | plain shapes and the GPU package that both pages show |
| `kitout.py` | baking and writing the model file |
| `pack.mjs` | compresses the result into `demos/explainer-kit/` |
| `preview.py` | makes the preview pictures in `demos/img/`, half Model, half Blueprint. In use: `chip-factory .48` and `quantum-computer .38 --left 225` |
| `check.py` | walks through a page like a visitor, on a desktop and a phone view |

Colours are not in the models. Every point only knows its palette entry and how shaded it is; `demos/explainer-kit/kit.js`
works out the colours, so Model, Blueprint, Auto and the temperature view stay live. The palette of each page is at the top of
`gigafactory.js` and `chip.js`; these files are edited by hand.

## Build

    blender --background --factory-startup --python giga.py -- <work folder> [--quick] [--nobake]
    node pack.mjs <work folder> giga ../../demos/explainer-kit --tools <folder with npm/>
    python check.py giga [--gpu intel]
    python ../quantum-blender/shots.py shots --page ai-gigafactory --out <folder> --at .31,.585

The Chip Factory works the same way with `chips` and `chip-factory`; it has no shading picture.

Work files go outside the repository.

## Worth knowing

- A shading point hidden under another part turns black and smears. Cut the surface out, or keep flat marks in a group of their own.
- On weak graphics drawn lines cost more than triangles. Lines too faint to be seen are switched off.
- `warmUp` in `kit.js` draws everything once behind the loading screen. Without it the picture stops for up to half a second on weak
  graphics when a part first comes into view. Longer single stops at changing places came up in all versions, when the PC was busy.
- The clickable racks near the open one are still plain boxes, hidden inside the modelled ones.
- On phones the picture moves up at the training station. Without that the card covers all racks there and none can be tapped.
- The Chip Factory: the parts of the scanner are in the page's scanner frame and follow its light path. If a point of the path
  moves in the page, move it in `chips.py` too.
- Transparent covers fade out completely before the camera comes close. Whatever touches them (front supports, pump pipes) is
  part of the cover, so that nothing ends in mid-air.
- `mist` in `kit.js` lets the neighbouring machines sink into the background while the scanner is open.
- At the wafer start the sun comes from the other side, because that station is seen from the back.
- One layer: copper and insulator must not lie in the same plane, or they flicker. The copper stands out by a quarter
  of a nanometre.
