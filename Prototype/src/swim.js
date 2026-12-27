// Water people can get into: pools with walls, ladders and a deep end, and the mapped lagoons, whose bed goes down slowly from the shore. Up to the chest one
// walks, slower the deeper it is; beyond that one swims: treading water when still, breaststroke pace when moving and a front crawl in a hurry.
import { clamp, lerp, wrapPi, surfaceHeight, groundHeight, coverAt, COVER } from './data.js';
export const FLOAT = 1.3, WALK = 1.12;                                 // how deep the feet hang while floating, and the depth at which they leave the bottom
const seg = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = clamp(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(px - ax - dx * t, pz - az - dz * t); };
/** Depth of a lagoon by the distance to its shore. */
export const bed = d => clamp(d * .16, 0, 2.6);
/** Water at a place: {y: surface, d: depth, pool} or null. */
export function waterAt(W, x, z) {
  for (const p of W.pools || []) { const dx = x - p.x, dz = z - p.z, u = dx * p.s + dz * p.c, v = -dx * p.c + dz * p.s; if (u > p.u0 && u < p.u1 && v > p.v0 && v < p.v1) return { y: p.y, d: p.y - p.floor(u, v), pool: p, u, v }; }
  if (coverAt(x, z) !== COVER.WATER) return null; for (const a of lakes(W)) { if (x < a.x0 || x > a.x1 || z < a.z0 || z > a.z1) continue; const r = a.r; let inn = false, m = 1e9; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { const ax = r[i], az = r[i + 1], bx = r[j], bz = r[j + 1]; if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) inn = !inn; m = Math.min(m, seg(x, z, ax, az, bx, bz)); } if (inn) return { y: groundHeight(x, z) + .02, d: bed(m), lake: a }; } return null;
}
/** Ground under a lagoon, for everything that walks or rolls. */
export const bedOf = W => (x, z) => { if (coverAt(x, z) !== COVER.WATER) return null; const w = waterAt(W, x, z); return w?.lake ? w.y - w.d : null; };
const lakes = W => W.lakes_ ||= W.areas.filter(a => a.k === COVER.WATER).map(a => { const o = { r: a.ring, x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 }; for (let i = 0; i < a.ring.length; i += 2) { o.x0 = Math.min(o.x0, a.ring[i]); o.x1 = Math.max(o.x1, a.ring[i]); o.z0 = Math.min(o.z0, a.ring[i + 1]); o.z1 = Math.max(o.z1, a.ring[i + 1]); } return o; }).filter(a => a.x1 - a.x0 > 18 && a.z1 - a.z0 > 14);
export class Swim {
  /** h: {P, W, L, toast, audio, offer, fx} */
  constructor(h) { this.h = h; this.on = null; this.wade = 1; this.ph = 0; }
  stop() { this.on = null; this.h.P.pose = null; }
  /** Local direction of a pool in the world. */
  out(p, u, v) { return { x: p.x + u * p.s - v * p.c, z: p.z + u * p.c + v * p.s }; }
  splash(k) { this.h.audio.burst(900, .35, .22 * k, .5); this.h.audio.burst(2600, .5, .12 * k, .4); }
  /** True while the water moves the player; walking takes over again when the feet reach the bottom. */
  tick(dt, key, press, pad, yaw, lock) {
    const { P, W, L, toast } = this.h, q = waterAt(W, P.x, P.z), S = this.on; if (S?.climb) return this.climb(dt);
    if (!S) { this.wade = 1; if (!q || q.d < .15) return false; const wet = q.y - P.y; if (wet > .1) this.wade = 1 - .55 * clamp(wet / WALK, 0, 1); if (wet > .15 && P.v > .7 && (this.st = (this.st || 0) + dt * P.v) > .8) { this.st = 0; this.h.audio.burst(1300, .16, .1, .6); } if (q.d < WALK + .05 || wet < WALK - .06) return false; this.on = { t: 0, m: 0, v: P.v, y: P.y, low: 0 }; this.splash(P.vy < -3 ? 1.6 : .7); P.vy = 0; P.air = 0; P.crouch = 0; if (!this.told) { this.told = 1; toast(L('Al agua', 'Into the water'), L('Muévete como siempre; Mayús para nadar a crol. Gasta resistencia.', 'Move as usual; Shift for a front crawl. It uses stamina.')); } return true; }
    S.t += dt; if (!q || q.d < WALK - .04) { this.on = null; P.pose = null; P.v = Math.min(P.v, 1.2); if (q) P.y = q.y - q.d; return false; }
    let f = (key.KeyW || key.ArrowUp ? 1 : 0) - (key.KeyS || key.ArrowDown ? 1 : 0), s = (key.KeyA || key.ArrowLeft ? 1 : 0) - (key.KeyD || key.ArrowRight ? 1 : 0); if (pad.on && (pad.x || pad.y)) { f = -pad.y; s = -pad.x; } if (lock) f = s = 0; const m = Math.min(1, Math.hypot(f, s)), tired = P.st <= 1, fast = (key.ShiftLeft || key.ShiftRight) && m > .1 && !tired && !P.tired, drain = this.h.fx().drain;
    // Swimming costs breath, a crawl much more; floating still gives some of it back.
    P.st = clamp(P.st + dt * (m < .1 ? 5 : fast ? -8.5 * drain : -1.6 * drain), 0, 100); if (P.st <= 0) { S.low += dt; if (!S.warn) { S.warn = 1; toast(L('Sin aliento', 'Out of breath'), L('Quédate quieto y flota para recuperarte.', 'Stay still and float to recover.'), true); } } else if (P.st > 25) { S.warn = 0; S.low = 0; }
    const T = m * (fast ? 1.9 : tired ? .55 : 1.05) * (.94 + .06 * Math.sin(this.ph * 12.566)); P.v += (T - P.v) * Math.min(1, dt * (T > P.v ? 2.2 : 1.6)); if (m > .1) P.yaw = wrapPi(P.yaw + wrapPi(yaw + Math.atan2(s, f) - P.yaw) * Math.min(1, dt * 3.2)); S.m = lerp(S.m, clamp((P.v - .15) / .8, 0, 1), Math.min(1, dt * 3)); this.ph += dt * (.22 + P.v * .34);
    const nx = P.x + Math.sin(P.yaw) * P.v * dt, nz = P.z + Math.cos(P.yaw) * P.v * dt, n = waterAt(W, nx, nz), lim = q.pool; S.edge = 0;
    if (n && (!lim || this.inside(lim, n))) { P.x = nx; P.z = nz; } else if (lim) { S.edge = 1; const u = clamp(q.u, lim.u0 + .34, lim.u1 - .34), v = clamp(q.v, lim.v0 + .34, lim.v1 - .34), a = Math.sin(P.yaw) * lim.s + Math.cos(P.yaw) * lim.c, b = -Math.sin(P.yaw) * lim.c + Math.cos(P.yaw) * lim.s, w = this.out(lim, clamp(u + a * P.v * dt, lim.u0 + .34, lim.u1 - .34), clamp(v + b * P.v * dt, lim.v0 + .34, lim.v1 - .34)); P.x = w.x; P.z = w.z; P.v *= 1 - dt; } else P.v = 0;
    P.y = lerp(P.y, q.y - FLOAT + Math.sin(S.t * 1.7) * .025, Math.min(1, dt * 5)); P.vy = 0; P.air = 0; P.slope = 0; P.lean = 0; P.pose = { swim: { m: S.m, ph: this.ph, y: q.y + Math.sin(S.t * 1.7) * .02, t: S.t } }; if (Math.floor(this.ph * 2) !== this.beat) { this.beat = Math.floor(this.ph * 2); if (P.v > .5) this.h.audio.burst(1100 + Math.random() * 500, .22, fast ? .12 : .06, .5); }
    // Getting out: a ladder, or pulling oneself up over the edge.
    if (lim) { const l = this.ladder(q), e = !l && this.rim(q); if (l || e) { this.h.offer(l ? L('Salir por la escalerilla', 'Climb the ladder') : L('Salir por el borde', 'Climb out over the edge')); if (press.KeyE || press.Space) { press.KeyE = press.Space = 0; const g = l || e; S.climb = { t: 0, from: { x: P.x, y: P.y, z: P.z }, ...g, len: l ? 1.7 : 1.25, l: !!l }; P.v = 0; } } }
    return true;
  }
  inside(p, n) { return n.u > p.u0 + .3 && n.u < p.u1 - .3 && n.v > p.v0 + .3 && n.v < p.v1 - .3; }
  ladder(q) { const p = q.pool; for (const [u, v] of p.ladders || []) { const o = v < (p.v0 + p.v1) / 2 ? 1 : -1; if (Math.abs(q.u - u) < .9 && Math.abs(q.v - v) < 1.2) return { a: this.out(p, u, v + o * .3), b: this.out(p, u, v - o * .75), yaw: Math.atan2(...(d => [d.x, d.z])(this.dir(p, 0, -o))) }; } return null; }
  rim(q) { const p = q.pool, D = [[q.v - p.v0, 0, -1], [p.v1 - q.v, 0, 1], [q.u - p.u0, -1, 0], [p.u1 - q.u, 1, 0]].sort((a, b) => a[0] - b[0])[0]; if (D[0] > .85) return null; const [, du, dv] = D, u = du ? (du > 0 ? p.u1 : p.u0) : q.u, v = dv ? (dv > 0 ? p.v1 : p.v0) : q.v, y = this.dir(p, du, dv); return { a: this.out(p, u - du * .3, v - dv * .3), b: this.out(p, u + du * .7, v + dv * .7), yaw: Math.atan2(y.x, y.z) }; }
  dir(p, du, dv) { return { x: du * p.s - dv * p.c, z: du * p.c + dv * p.s }; }
  climb(dt) {
    const S = this.on, C = S.climb, { P, W } = this.h; C.t += dt; const k = clamp(C.t / C.len, 0, 1), up = clamp(k / .72, 0, 1), go = clamp((k - .55) / .45, 0, 1), e = t => t * t * (3 - 2 * t), top = surfaceHeight(W, C.b.x, C.b.z, P.y + 3); P.yaw = wrapPi(P.yaw + wrapPi(C.yaw - P.yaw) * Math.min(1, dt * 9)); const w = clamp(k / .15, 0, 1); P.x = lerp(lerp(C.from.x, C.a.x, e(w)), C.b.x, e(go)); P.z = lerp(lerp(C.from.z, C.a.z, e(w)), C.b.z, e(go)); P.y = lerp(C.from.y, top, e(up)); P.v = 0; P.air = 0; P.vy = 0; const step = C.l ? Math.sin(up * 9.4) : 0; P.pose = { crouch: Math.sin(Math.PI * k) * (C.l ? .25 : .9), climb: { k: 1 - go, s: step } };
    if (k >= 1) { this.on = null; P.pose = null; this.splash(.4); } return true;
  }
}
/** People swimming lengths while the municipal pool is open. */
export class Bathers {
  constructor(W, look) { this.W = W; this.look = look; }
  draw(people, P, t, hour, rain) { const p = this.W.pools?.[0]; if (!p || hour < 10.2 || hour > 20.8 || rain > .3 || Math.hypot(P.x - p.x, P.z - p.z) > 110) return; this.L ||= [0, 1, 2, 3].map(i => { const L = this.look(8110 + i * 17); return { ...L, top: L.skin, sleeve: null, jacket: null, legs: L.legs, bag: null, hat: null, cap: null, shopR: null, shopL: null }; }); this.n = 0; for (let i = 0; i < 4; i++) { const v = p.v0 + (p.v1 - p.v0) * ([1, 3, 4, 6][i] + .5) / 8, len = p.u1 - p.u0 - 9, sp = [.95, 1.2, .8, 1.05][i], a = (t * sp + i * 17) % (2 * len), back = a > len, u = p.u0 + 1.6 + (back ? 2 * len - a : a), d = { x: (back ? -1 : 1) * p.s, z: (back ? -1 : 1) * p.c }, x = p.x + u * p.s - v * p.c, z = p.z + u * p.c + v * p.s, me = Math.hypot(P.x - x, P.z - z) < 1.3; if (me) continue; people.add({ x, z, y: p.y - FLOAT, yaw: Math.atan2(d.x, d.z) }, this.L[i], { t: t + i, swim: { m: 1, ph: t * sp * .5 + i * .3, y: p.y, t } }); this.n++; } }
}
