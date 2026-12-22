# The modelled parts of Ten Alien Worlds

Everything in `demos/alien-worlds/art/` is made by the scripts in this folder. The land, sea, sky and light of the demo are not: they are generated live by `worlds.js`.

`WORK` below is any folder outside the site (the one used so far is `C:\Users\andib\dev\alien-worlds-work`). Blender is 5.3, always run as `blender -b --factory-startup --python SCRIPT.py -- ARGUMENTS`. The other scripts need Python with numpy, scipy, Pillow and Playwright.

| What | How |
|---|---|
| Stones, reef blocks, towers, mounds, cushion plants (`NAME.bin`, `NAME.webp`) | `python stones.py WORK [kit…]` breaks and wears the shapes, `bake.py` (Blender, `WORK kit…`) adds the hollow shading and three meshes each, `python pack.py WORK solids [kit…]` writes the files |
| Ground (`g-NAME.webp`) | `grounds.py` (Blender, `WORK [name…]`; needs the stones first), then `python pack.py WORK grounds [name…]` |
| Gemina's tussocks, Terminus's fronds (`tussock.bin`, `frond.bin`) | `plants.py` (Blender, `ART [name…]`) |
| Rimefall's jets (`jet.webp`) | `python jets.py ART` |
| The planets over Ringrise and Rimefall (`giant-*.webp`) | `python giants.py strips DIR`, then Gaseous Giganticus in Docker (the command is at the top of `giants.py`), then `python giants.py finish DIR ART` |
| Cinder's smoke (`smoke-a.webp`, `smoke-b.webp`) | taken from `demos/twelve-billion-years/fx/`, saved smaller |

`art.js` in the demo loads the files: which world uses which is the `art:` entry of each world in `worlds.js`. A world's files are released when it is left.

Pictures hold plain numbers, not colours. Each stone picture has four grey squares per shape: two for the direction of the surface, then hollow shading and tone. The shape is looked up by direction from the middle of the stone, so a stone can have no overhang seen from there.

## Checks

- `python shots.py OUT.jpg [--pair OLDCOPY] ringrise/age=1/poi=2 …`: pictures of any view, next to the same view in another copy of the site.
- `python perf.py nvidia|intel [--phone] [world…] [--root OLDCOPY]`: loading time, frame rate, sharpness, triangles.
- `python check.py switch|sliders|ages|missing|phone|tour OUTDIR [world…]`: everything a single picture does not cover.
- `view.py` (Blender, `WORK out.png kit…`): stone kits by themselves.
