// Street furniture that a vehicle can knock over: signs, street lamps, park lamps, bins and traffic lights. A light touch leaves them standing; a hard one breaks the foot,
// the post falls the way it was hit and stays on the ground until nobody is near, and a lamp goes out. Weight and strength differ for each kind.
import * as THREE from 'three';
import { clamp, topHeight } from './data.js';
import { TYPES } from './vehicles.js';
/** v: speed that breaks it, metres per second. m: share of the car's speed it takes, for a car of 1200 kg. h: height. hurt: damage of the blow. */
export const KIND = { sign: { v: 4.5, m: .035, h: 2.8, hurt: 3.4 }, bin: { v: 3, m: .04, h: 1, hurt: 2.8 }, plamp: { v: 8, m: .12, h: 3.6, hurt: 5 }, signal: { v: 9.5, m: .2, h: 3.6, hurt: 6.5 }, lamp: { v: 12, m: .3, h: 6.8, hurt: 8.5 } };
export const breaks = (k, v, mass) => Math.abs(v) >= KIND[k].v * Math.sqrt(clamp(1200 / Math.max(120, mass), .55, 2.4));
const list = [], cells = new Map(), key = (x, z) => Math.floor(x / 24) * 9973 + Math.floor(z / 24);
/** o: {k, x, z, post: circle of the collision store, im: [[InstancedMesh, index], ...], mesh: () => [[geometry, original positions, first, last], ...]} */
export function addPost(o) { list.push(o); const k = key(o.x, o.z); let l = cells.get(k); if (!l) cells.set(k, l = []); l.push(o); return o; }
export const posts = list;
const M = new THREE.Matrix4(), A = new THREE.Matrix4(), Q = new THREE.Quaternion(), X = new THREE.Vector3(), V = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
export class Posts {
  /** h: {bang(force, kind), lamps(), broke(kind)} */
  constructor(h) { this.h = h; this.down = new Set(); }
  near(x, z, r, f) { for (let i = Math.floor((x - r) / 24); i <= Math.floor((x + r) / 24); i++) for (let j = Math.floor((z - r) / 24); j <= Math.floor((z + r) / 24); j++) for (const p of cells.get(i * 9973 + j) || []) if (Math.abs(p.x - x) < r && Math.abs(p.z - z) < r) f(p); }
  /** Before the cars move: whatever they are about to hit hard enough gives way. */
  update(dt, cars, F) {
    for (const c of cars) { const T = TYPES[c.type], v = c.vx ?? c.v ?? 0; if (!T || Math.abs(v) < 2.8 || Math.abs(c.x - F.x) > 160 || Math.abs(c.z - F.z) > 160) continue; const s = Math.sin(c.yaw), k = Math.cos(c.yaw), reach = T.L / 2 + Math.abs(v) * dt * 1.6 + .28; this.near(c.x, c.z, reach + 1, p => { if (p.fall) return; const dx = p.x - c.x, dz = p.z - c.z, l = dx * k - dz * s, f = dx * s + dz * k; if (Math.abs(l) > T.W / 2 + .2 || Math.abs(f) > reach || f * v < 0 && Math.abs(f) > T.L / 2 || Math.abs((p.y ?? 0) - c.y) > 1.6) return; if (!breaks(p.k, v, T.m)) return; this.hit(p, c, v, s, k, l, T); }); }
    for (const p of this.down) this.move(p, dt, F);
  }
  hit(p, c, v, s, k, l, T) {
    const K = KIND[p.k], g = Math.sign(v), side = clamp(l / (T.W / 2), -1, 1) * .45, dx = s * g + k * side, dz = k * g - s * side, d = Math.hypot(dx, dz); p.fall = { a: .05, w: clamp(Math.abs(v) / K.h * .75, .8, 5.5), d: [dx / d, dz / d], x: 0, z: 0, v: Math.min(7, Math.abs(v) * .32) * (p.k === 'bin' ? 2.2 : 1), t: 0 }; if (p.post) p.post.off = true; if (p.k === 'lamp' || p.k === 'plamp') { p.lamp ||= this.h.lamp?.(p); if (p.lamp) p.lamp.dead = 1; } this.down.add(p); this.keep(p);
    const loss = K.m * clamp(1200 / T.m, .4, 3); if (c.vx !== undefined) c.vx *= 1 - Math.min(.6, loss); else c.v *= 1 - Math.min(.6, loss); if (T.bike && c.vx !== undefined) { c.hit = Math.max(c.hit || 0, K.hurt * 1.4); } else c.crash?.(Math.min(K.hurt, Math.abs(v) * .5), T.L * .3 * g); this.h.bang?.(Math.min(9, Math.abs(v) * .6), p.k); this.h.broke?.(p, c);
  }
  keep(p) { p.base ||= p.im.map(([im, i]) => { const m = new THREE.Matrix4(); im.getMatrixAt(i, m); return m; }); }
  move(p, dt, F) {
    const f = p.fall, K = KIND[p.k]; f.t += dt; if (f.a < 1.52 || Math.abs(f.w) > .02 || f.v > .05) { f.w += 9.8 / K.h * 1.4 * Math.sin(f.a) * dt; f.a += f.w * dt; if (f.a > 1.52) { f.a = 1.52; if (f.w > 1.4) this.h.bang?.(Math.min(5, f.w * 1.3), p.k); f.w = f.w > .9 ? -f.w * .16 : 0; } f.x += f.d[0] * f.v * dt; f.z += f.d[1] * f.v * dt; f.v = Math.max(0, f.v - dt * (f.a > 1.4 ? 9 : 4)); this.paint(p); }
    if (f.t > 25 && Math.hypot(p.x - F.x, p.z - F.z) > 170) this.restore(p);
  }
  paint(p) {
    const f = p.fall, y = p.y ?? topHeight(p.x, p.z), nx = p.x + (f ? f.x : 0), nz = p.z + (f ? f.z : 0); if (f) { Q.setFromAxisAngle(X.set(f.d[1], 0, -f.d[0]), f.a); A.compose(V.set(nx, topHeight(nx, nz) + (y - topHeight(p.x, p.z)) + .06 * Math.sin(f.a), nz), Q, ONE).multiply(M.makeTranslation(-p.x, -y, -p.z)); } else A.identity();
    p.im.forEach(([im, i], n) => { im.setMatrixAt(i, M.multiplyMatrices(A, p.base[n])); im.instanceMatrix.needsUpdate = true; });
    for (const [g, P, a, b] of p.mesh?.() || []) { const q = g.attributes.position; for (let i = a; i < b; i++) { V.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).applyMatrix4(A); q.setXYZ(i, V.x, V.y, V.z); } q.clearUpdateRanges(); q.addUpdateRange(a * 3, (b - a) * 3); q.needsUpdate = true; }
  }
  restore(p) { p.fall = null; if (p.post) p.post.off = false; if (p.lamp) p.lamp.dead = 0; this.paint(p); this.down.delete(p); }
  restoreAll() { for (const p of [...this.down]) this.restore(p); }
}
