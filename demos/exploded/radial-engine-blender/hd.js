/* Used by the page of the machine and by the test page beside this file: the radial engine with the parts built in Blender, see _dev/radial-blender. */
import { THREE } from '../exploded.js';
import machine from '../radial-engine/radial-engine.js';
import { startBlender } from '../blender.js';
const file = n => new URL(n, import.meta.url).href;

const { Matrix4, Vector3, Quaternion } = THREE, DEG = Math.PI / 180;
/* the tappet guides are modelled in the pushrods' frame (as in the definition), their rows stand upright 9 degrees to either side */
const guide = s => { const B = new Vector3(s < 0 ? -.145 : -.125, .164 * Math.cos(9 * DEG), s * .164 * Math.sin(9 * DEG)), d = new Vector3(-.078, .612, s * .055).sub(B).normalize();
  return new Matrix4().makeRotationX(-s * 9 * DEG).multiply(new Matrix4().makeTranslation(B.x, B.y, B.z)).multiply(new Matrix4().makeRotationFromQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d))); };
const SWAP = {
  'prop steel 1': 'hub', 'prop lip 2': 'blade', 'nose caseGrey 1': 'nose', 'nose steel 1': 'thrust', 'nose caseGrey 9': ['guide', guide(-1)], 'nose caseGrey 9#2': ['guide', guide(1)],
  'cam steel 1': 'cam', 'cam gold 1': null, 'cam steel 1#2': null, 'push steel 18': 'push', 'tubes black 18': 'tube', 'rock steel 18': 'rock', 'valve nickel 18': 'valve',
  'head alu 9': 'head', 'barrel gunmetal 9': 'barrel', 'piston alu 9': 'piston', 'master steel 1': 'master', 'link tiDark 8': 'link', 'crank steel 1': 'crank', 'crank tiDark 1': null,
  'case caseGrey 1': 'case', 'case caseGrey 1#2': ['case', new Matrix4().makeRotationY(Math.PI)], 'imp alu 1': 'impeller', 'blower caseGrey 1': 'blower', 'blower black 9': 'pipe',
  'ign gold 1': 'ring', 'ign gold 9': null, 'ign ceramic 9': 'plugs', 'ign black 2': 'magneto', 'acc caseGrey 1': 'acc', 'acc castDark 1': 'starter', 'acc castDark 1#2': 'generator', 'acc blueAnod 1': 'pump', 'carb castAl 1': 'carb', 'carb gold 1': null };
await startBlender(machine, { sets: ['barrel', 'head', 'small', 'cases', 'rear', 'moving'], swap: SWAP, glb: file('radial.glb'), env: file('studio.hdr') });
