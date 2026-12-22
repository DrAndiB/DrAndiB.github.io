/* Used by the page of the machine and by the test page beside this file: the turbofan with the parts built in Blender, see _dev/turbofan-blender. */
import { THREE } from '../exploded.js';
import machine from '../turbofan/turbofan.js';
import { startBlender } from '../blender.js';
const file = n => new URL(n, import.meta.url).href;

const TURN = new THREE.Matrix4().makeRotationX(Math.PI), MIRROR = new THREE.Matrix4().makeScale(1, 1, -1), num = (name, list) => Object.fromEntries(list.map((id, i) => [id, name + i]));
const SWAP = {
  'inlet lip 1': 'inlet', 'fancowl paint 1': 'fancowl', 'fancowl paint 1#2': ['fancowl', MIRROR], 'reverser paint 1': 'reverser', 'reverser paint 1#2': ['reverser', MIRROR], 'corecowl cowl 1': 'corecowl', 'corecowl cowl 1#2': ['corecowl', MIRROR],
  'spinner spinner 1': 'spinner', 'fan titanium 1': 'fan', 'fan fanblade 24': 'fanblade', 'fancase alu 1': 'fancase', 'frame titanium 1': 'frame', 'frame alu 46': 'ogv', 'frame titanium 10': 'strut', 'agb castAl 1': 'agb',
  'booster titanium 1': 'booster', ...num('boostb', [62, 68, 72].map(n => 'booster titanium ' + n)), 'boosterstat alu 1': 'booststat', 'boosterstat alu 1#2': ['booststat', TURN], ...num('boosts', ['', '#2', '#3', '#4'].map(n => 'boosterstat alu 38' + n)), ...num('boosts', ['#5', '#6', '#7', '#8'].map(n => 'boosterstat alu 38' + n)),
  'hpc titanium 1': 'hpc', ...num('hpcb', ['titanium 38', 'titanium 48', 'titanium 56', 'titanium 64', 'titanium 70', 'nickel 76', 'nickel 80', 'nickel 80#2', 'nickel 76#2'].map(n => 'hpc ' + n)),
  'hpccase steel 1': 'hpccase', 'hpccase steel 1#6': ['hpccase', TURN], ...num('hpcs', [24, 26, 28, 31, 33, 35, 37, 40, 42, 44].map(n => 'hpccase steel ' + n)), ...num('hpcs', [24, 26, 28, 31, 33, 35, 37, 40, 42, 44].map(n => `hpccase steel ${n}#2`)),
  ...num('lever', ['', '#2', '#3', '#4'].map(n => 'hpccase alu 22' + n)), ...num('lever', ['#5', '#6', '#7', '#8'].map(n => 'hpccase alu 22' + n)),
  'combcase steel 1': 'combcase', 'combcase tiDark 20': null, 'combcase tiDark 2': null, 'fuel copper 1': 'fuelring', 'fuel steel 20': 'nozzlef', 'fuel gold 2': 'igniter',
  'liner linerHot 1': ['liner', null, 'glowing'], 'liner nickelDark 20': 'swirler', 'liner glowHole 36': 'keep', 'liner glowHole 36#2': 'keep', 'liner glowHole 24': 'keep',
  'ngv nickel 1': 'ngv', 'ngv tbc 38': ['ngvvane', null, 'warm'], 'hpt nickel 1': 'hpt', 'hpt tbc 80': ['hptblade', null, 'warm'],
  'lpt nickelDark 1': 'lpt', ...num('lptb', [108, 116, 120, 112].map(n => 'lpt nickel ' + n)), 'lptcase nickelDark 1': 'lptcase', 'lptcase nickelDark 1#4': ['lptcase', TURN], ...num('lpts', ['44', '48', '50', '48#2'].map(n => 'lptcase nickel ' + n)), ...num('lpts', ['44#2', '48#3', '50#2', '48#4'].map(n => 'lptcase nickel ' + n)),
  'trf nickelDark 1': 'trf', 'trf nickel 14': 'trfstrut', 'nozzle exhaust 1': 'nozzle', 'plug exhaust 1': 'plug', 'shaft steel 1': 'shaft' };
/* every other single mesh is contained in the first one of its assembly */
const swap = id => id in SWAP ? SWAP[id] : / 1(#\d+)?$/.test(id) ? null : undefined;
await startBlender(machine, { sets: ['cowl', 'fan', 'comp', 'hot', 'lp'], swap, glb: file('fan.glb'), small: .035, env: file('../radial-engine-blender/studio.hdr'), glow: { glowing: { set: 'hot', color: 0xff4a12, heat: .5 }, warm: { set: 'hot', color: 0xff3b12, heat: .18 } } });
