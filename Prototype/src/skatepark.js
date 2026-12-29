// The skate park of Parque Pozo Norte (OpenStreetMap w1015252750): a concrete strip of 51 by 11 metres with four small modules. Its place, size and the position of the
// modules come from the map and the public aerial photograph; the exact shape of each module cannot be seen from above, so the shapes here are an original
// approximation and are written down as such in Documentation/ASSET_REGISTRY.md. Riding surfaces are heights, like the bridges, so people and boards share them.
import * as THREE from 'three';
import { clamp, COVER, groundHeight } from './data.js';
import { Mesher } from './build3d.js';
import { addSegment } from './collide.js';
export const PARK = { id: 'w1015252750', x: 328.4, z: 769.15, dx: .733, dz: .6802, L: 51.4, W: 11.2 }, RINK = 'w783680942';
export const uw = (x, z) => { const a = x - PARK.x, b = z - PARK.z; return [a * PARK.dx + b * PARK.dz, b * PARK.dx - a * PARK.dz]; };
export const xz = (u, w) => [PARK.x + u * PARK.dx - w * PARK.dz, PARK.z + u * PARK.dz + w * PARK.dx];
const arc = (s, run, h) => { const R = (run * run + h * h) / (2 * h); return R - Math.sqrt(Math.max(0, R * R - s * s)); };
/** Modules along the strip: where they start and end, across and along, and the height of their profile. */
export const MODULES = [
  { id: 'quarter', u0: -25, u1: -21.2, w0: -2.6, w1: 2.6, h: u => u < -23.8 ? 1.2 : arc(-21.2 - u, 2.6, 1.2) },
  { id: 'box', u0: -12, u1: -8.8, w0: 1.1, w1: 2.3, h: () => .38 },
  { id: 'funbox', u0: -.6, u1: 6.4, w0: -1.9, w1: 1.9, h: u => u < 1.8 ? (u + .6) / 2.4 * .58 : u > 4 ? (6.4 - u) / 2.4 * .58 : .58 },
  { id: 'bank', u0: 22.4, u1: 25.2, w0: -2.6, w1: 2.6, h: u => clamp((u - 22.4) / 2.1, 0, 1) * .95 }, { id: 'rail', u0: 10, u1: 13.8, w0: -2.05, w1: -1.95, h: () => .36, rail: 1 }];
/** The rink is paved and the park has its own slab on the grass, instead of the green of an ordinary pitch. Runs before the ground is painted. */
export function pave(W, S) { const P = S.pitches.filter(p => p.id === PARK.id || p.id === RINK), key = p => p.map(v => Math.round(v)).slice(0, 4).join(); for (const p of P) for (const a of W.areas) if (a.k === COVER.PITCH && (key(a.ring) === key(p.p) || Math.abs(a.ring[0] - p.p[0]) < 1.5 && Math.abs(a.ring[1] - p.p[1]) < 1.5)) a.k = p.id === PARK.id ? COVER.GRASS : COVER.PLAZA; }
export class SkatePark {
  constructor(W, scene) {
    { let m = -1e9; for (let u = -PARK.L / 2; u <= PARK.L / 2; u += 1.5) for (let w = -PARK.W / 2; w <= PARK.W / 2; w += 1.4) m = Math.max(m, groundHeight(...xz(u, w))); this.y = m + .07; } const y = this.y; this.group = new THREE.Group(); const H = PARK.L / 2, V = PARK.W / 2;
    (W.platforms ||= []).push((x, z, yRef) => { if (Math.abs(x - PARK.x) > 32 || Math.abs(z - PARK.z) > 32) return null; const [u, w] = uw(x, z); if (Math.abs(u) > H || Math.abs(w) > V) return null; for (const m of MODULES) if (!m.rail && u >= m.u0 && u <= m.u1 && w >= m.w0 && w <= m.w1) return y + m.h(u); return y; }); void 0;
    const at = (u, w, h = 0) => { const [x, z] = xz(u, w); return [x, y + h, z]; }, edge = (u0, u1, w, h, id) => ({ id, a: xz(u0, w), b: xz(u1, w), y: y + h }); this.rails = [edge(-12, -8.8, 1.1, .38, 'box'), edge(-12, -8.8, 2.3, .38, 'box'), edge(1.8, 4, -1.9, .58, 'funbox'), edge(1.8, 4, 1.9, .58, 'funbox'), edge(10, 13.8, -2, .36, 'rail')];
    /** Places where a trick is safe: straight run-up, take-off, landing. Checked by Tests/phase10.mjs. */
    this.spots = [{ id: 'flat', a: at(-19, -3.6), b: at(-9, -3.8), t: 'flip' }, { id: 'funbox', a: at(-7, 0), b: at(9, 0), t: 'jump' }, { id: 'box', a: at(-19, 1.1), b: at(-5.5, 1.1), t: 'grind' }, { id: 'bank', a: at(14, 1), b: at(24.4, 1), t: 'turn' }, { id: 'quarter', a: at(-14, -1), b: at(-23.4, -1), t: 'turn' }]; this.at = at;
    const C = '#b9b6ae', C2 = '#a5a29a', C3 = '#8f8d86', M = '#8d959b', yaw = Math.atan2(PARK.dx, PARK.dz), m = new Mesher(), put = (g, c) => m.geo(g, c), loc = (u, w, h) => [u, h, w];
    // Everything is built along local axes (x along, z across) and turned once.
    m.box(C, 0, -.2, 0, PARK.L, .4, PARK.W); for (let u = -H + 4; u < H; u += 4.28) m.box(C3, u, .0015, 0, .025, .004, PARK.W - .1); m.box(C3, 0, .0015, 0, PARK.L - .1, .004, .025);
    for (const q of MODULES) { if (q.rail) { m.bar(M, loc(q.u0, -2, .36), loc(q.u1, -2, .36), .032, 10); for (const u of [q.u0 + .3, (q.u0 + q.u1) / 2, q.u1 - .3]) m.bar(M, loc(u, -2, 0), loc(u, -2, .36), .024, 8).box(M, u, .008, -2, .16, .014, .16); continue; } const s = new THREE.Shape(), n = q.id === 'quarter' ? 28 : 12; s.moveTo(q.u0, -.02); for (let i = 0; i <= n; i++) { const u = q.u0 + (q.u1 - q.u0) * i / n; s.lineTo(u, q.h(u)); } if (q.id === 'funbox') { s.curves.length = 0; s.currentPoint.set(q.u0, -.02); for (const [u, h] of [[q.u0, 0], [1.8, .58], [4, .58], [q.u1, 0]]) s.lineTo(u, h); } s.lineTo(q.u1, -.02); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: q.w1 - q.w0, bevelEnabled: false }); g.translate(0, 0, q.w0); put(g, C2); }
    for (const w of [1.1, 2.3]) m.box(M, -10.4, .368, w, 3.2, .028, .05); for (const w of [-1.9, 1.9]) m.box(M, 2.9, .568, w, 2.2, .028, .05); m.bar(M, loc(-23.8, -2.6, 1.205), loc(-23.8, 2.6, 1.205), .026, 8); m.bar(M, loc(24.5, -2.6, .955), loc(24.5, 2.6, .955), .02, 8);
    // Rail behind the two high platforms, so that nobody steps back off them by accident.
    for (const [u, h] of [[-24.95, 1.2], [25.15, .95]]) { for (const w of [-2.5, 0, 2.5]) m.bar(M, loc(u, w, 0), loc(u, w, h + 1), .025, 8); for (const k of [.5, 1]) m.bar(M, loc(u, -2.5, h + k), loc(u, 2.5, h + k), .02, 8); }
    for (const u of [-24.95, 25.15]) addSegment(...xz(u, -2.6), ...xz(u, 2.6), y - .5, y + 2.2, 7830);
    const mesh = new THREE.Mesh(m.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92 })); mesh.position.set(PARK.x, y, PARK.z); mesh.rotation.y = yaw - Math.PI / 2; mesh.castShadow = mesh.receiveShadow = true; this.group.add(mesh); scene.add(this.group);
  }
  update(P) { this.group.visible = Math.hypot(P.x - PARK.x, P.z - PARK.z) < 700; }
  has(x, z, m = 0) { const [u, w] = uw(x, z); return Math.abs(u) < PARK.L / 2 + m && Math.abs(w) < PARK.W / 2 + m; }
}
