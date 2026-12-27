// People inside vehicles: the player at the wheel, the driver of every car near enough to be seen, some passengers, and those who ride the bus. They sit in the
// seats of that model (carbody.js), so no head can go through a roof, and they are drawn with the same figures as everybody else.
import { Color } from 'three';
import { TYPES } from './vehicles.js';
import { seatsOf } from './carbody.js';
import { look } from './people.js';
const SEATS = TYPES.map(seatsOf), hash = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }, OUT = { hat: null, helmet: null, bag: null, shopR: null, shopL: null, cup: null, cig: null, phone: null };
export const seatsFor = t => SEATS[t];
/** Who goes in a vehicle that nobody has filled by hand. Always the same people for the same vehicle. */
export function crewOf(c, n) { const S = SEATS[c.type], T = TYPES[c.type], o = [n]; if (T.cls === 'bus' && !T.svc) { for (let i = 1; i < S.length; i++) if (hash(n + i * 7) < .38) o[i] = n + i * 31; } else if (T.pol) o[1] = n + 31; else for (let i = 1; i < S.length; i++) if (hash(n + i * 13) < (i === 1 ? .32 : .1)) o[i] = n + i * 31; return o; }
export class Occupants {
  /** Pose of somebody of size k in seat i of a vehicle. */
  pose(c, i, k, t) { const T = TYPES[c.type], s = SEATS[c.type][i], up = T.cls === 'bus' && !T.svc, hip = Math.min(s.hip, T.roof - .06 - .88 * k); return { t, car: { c, x: s.x, z: s.z - .04, hip, floor: s.floor, up, steer: c.steer, wheel: s.drive ? up ? [1.32 - hip, .46, .2] : [T.belt - .04 - hip, .43, .16] : null }, headYaw: s.drive ? (c.steer || 0) * .6 : Math.sin(t * .31 + i * 2.1) * .5 }; }
  seat(people, c, i, L, t, more) { const s = SEATS[c.type][i]; if (!s) return; people.add(c, { ...L, ...OUT }, { ...this.pose(c, i, L.k || 1, t), ...more }); }
  /** Traffic around the eye. list: vehicles that move or wait with somebody at the wheel. */
  draw(people, list, eye, t, max = 14) { const N = []; for (const c of list) { if (TYPES[c.type].bike || c.empty || c.afoot) continue; const d = Math.hypot(c.x - eye.x, c.z - eye.z); if (d < (TYPES[c.type].cls === 'bus' ? 60 : 46)) N.push([d, c]); } N.sort((a, b) => a[0] - b[0]); let n = 0; for (const [d, c] of N) { const C = c.crew ||= this.fill(c); for (const i in C) { if (n > max * 2 || +i && d > 32) break; this.seat(people, c, +i, C[i], t); n++; } if (n > max) break; } this.n = n; }
  fill(c) { const o = {}, T = TYPES[c.type]; crewOf(c, (c.n ?? 1) + 3000).forEach((s, i) => { const L = look(s); if (T.pol || T.svc) { L.top = L.sleeve = this.shirt(T); L.jacket = null; } o[i] = L; }); return o; }
  shirt(T) { return new Color(T.pol === 3 ? '#4a5a3c' : T.pol ? '#1d2a44' : T.id === 'ambulance' ? '#d8762a' : '#a02a20'); }
}
