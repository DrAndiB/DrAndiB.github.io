/* Used by the page of the machine and by the test page beside this file: the beam engine with the parts built in Blender, see _dev/beam-blender. */
import machine from '../beam-engine/beam-engine.js';
import { startBlender } from '../blender.js';
const file = n => new URL(n, import.meta.url).href;

const SWAP = {
  'frame stone 1': 'base', 'frame stoneDark 1': 'piers', 'frame timberV 1': 'posts', 'frame timberH 1': 'rails', 'frame iron 1': 'brackets',
  'beam timberH 1': 'beam', 'beam iron 1': 'straps', 'beam steel 1': 'beampins',
  'pmotion steel 1': 'linkmain', 'pmotion steel 1#2': 'linkback', 'pmotion steel 1#3': 'linkbridle', 'pmotion steel 1#4': 'linkpar',
  'pmotion steel 1#5': 'linkmain', 'pmotion steel 1#6': 'linkback', 'pmotion steel 1#7': 'linkbridle', 'pmotion steel 1#8': 'linkpar', 'pmotion iron 1': 'crosspin',
  'cyl green 1': 'cylinder', 'cyl iron 1': 'cylbase', 'cover iron 1': 'cover', 'cover steel 1': null, 'piston ironDark 1': 'piston', 'piston rope 1': null, 'piston steel 1': null, 'piston iron 1': null,
  'chest green 1': 'chest', 'chest gold 1': 'handle', 'chest gold 1#2': 'handle', 'plug steel 1': 'plugrod', 'plug timberH 1': null, 'steam copper 1': 'steampipe', 'steam iron 1': null,
  'cond iron 1': 'condenser', 'cond iron 1#2': null, 'cond iron 1#3': null, 'cond gold 1': null, 'pump iron 1': 'pump', 'pump iron 1#2': 'spout', 'pump ironDark 1': 'bucket', 'pump steel 1': null,
  'cistern timberH 1': 'cistern', 'cistern ironDark 1': null, 'cistern water 1': 'keep',
  'rod steel 1': 'conrod', 'planet iron 1': 'planet', 'planet steel 1': null, 'sun iron 1': 'sun', 'sun steel 1': null, 'sun steel 1#2': 'arm',
  'shaft steel 1': 'shaft', 'shaft iron 1': null, 'shaft iron 1#2': 'bearings', 'shaft gold 1': null, 'fly green 1': 'flywheel', 'fly iron 1': null,
  'gov green 1': 'govstand', 'gov iron 1': null, 'gov leather 1': null, 'gov steel 1': 'govrod', 'gov steel 1#2': 'govspindle', 'gov steel 1#3': 'govarm', 'gov steel 1#4': 'govlink', 'gov steel 1#5': 'govarm', 'gov steel 1#6': 'govlink',
  'gov gold 1': 'ball', 'gov gold 1#2': 'ball', 'gov gold 1#3': 'sleeve' };
await startBlender(machine, { sets: ['stone', 'timber', 'steam', 'motion', 'iron', 'wheel'], swap: SWAP, glb: file('beam.glb'), small: .06, env: file('../radial-engine-blender/studio.hdr') });
