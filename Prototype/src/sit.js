// The player sits down on benches, terrace chairs, bus shelters and chairs inside buildings: walk up to the seat, turn round, lower the body, and the same way back.
import { clamp, lerp, wrapPi } from './data.js';
const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
export class Sitting {
  /** h: {P, G, seats(x, z) -> list near a point, floor(x, z, y), L, audio, people()} */
  constructor(h) { this.h = h; this.on = null; }
  get k() { return this.on ? ease(this.on.k) : 0; }
  /** The free seat the player means: near, and not behind a table or a wall. */
  find() { const { P } = this.h; if (this.on || P.car || P.tumble || P.air > .1 || P.v > 3.4) return null; let b = null, bd = 1.15; for (const s of this.h.seats(P.x, P.z)) { if (s.by && s.by !== P || s.off) continue; const y = this.yOf(s); if (Math.abs(y - P.y) > .8) continue; const f = this.front(s), d = Math.min(Math.hypot(s.x - P.x, s.z - P.z), Math.hypot(f.x - P.x, f.z - P.z) + .12) + Math.abs(wrapPi(Math.atan2(s.x - P.x, s.z - P.z) - P.yaw)) * .12; if (d < bd) { bd = d; b = s; } } return b; }
  yOf(s) { return s.y ?? this.h.floor(s.x, s.z, this.h.P.y); }
  front(s) { return { x: s.x + Math.sin(s.yaw) * .46, z: s.z + Math.cos(s.yaw) * .46 }; }
  start(s) { const { P } = this.h; if (this.on || s.by) return false; s.by = P; this.on = { s, m: 'go', k: 0, t: 0 }; return true; }
  leave() { const o = this.on; if (!o || o.m === 'out') return; if (o.m === 'go') return this.stop(); o.m = 'out'; }
  stop() { const o = this.on; if (!o) return; o.s.by = null; this.on = null; this.h.P.pose = null; }
  tick(dt, moves) {
    const o = this.on, { P } = this.h; if (!o) return; const s = o.s, f = this.front(s), y = this.yOf(s); o.t += dt; const turn = (a, r) => { const d = wrapPi(a - P.yaw); P.yaw = wrapPi(P.yaw + clamp(d * Math.min(1, dt * 9), -r * dt, r * dt)); return Math.abs(d); };
    if (o.m === 'go') { const dx = f.x - P.x, dz = f.z - P.z, d = Math.hypot(dx, dz); P.v = lerp(P.v, d > .04 ? Math.min(1.7, .35 + d * 2.4) : 0, Math.min(1, dt * 10)); if (d > .04) { const m = Math.min(d, P.v * dt); P.x += dx / d * m; P.z += dz / d * m; } const a = turn(d > .3 ? Math.atan2(dx, dz) : s.yaw, 7); P.y = lerp(P.y, this.h.floor(P.x, P.z, P.y), Math.min(1, dt * 14)); if (d <= .05 && a < .25 || o.t > 3) { o.m = 'in'; P.v = 0; this.h.audio?.item?.('wear'); } P.pose = null; return; }
    P.v = 0; o.k = clamp(o.k + (o.m === 'out' ? -dt / .75 : dt / .85), 0, 1); const e = ease(o.k); turn(s.yaw, 5); P.x = lerp(f.x, s.x, e); P.z = lerp(f.z, s.z, e); P.y = lerp(this.h.floor(f.x, f.z, P.y), y + (s.h || 0), e); const bow = Math.sin(Math.PI * o.k); P.pose = { sit: e, slope: 0, crouch: bow * .25, headPitch: bow * .25, sitdown: 1 };
    if (o.k >= 1) { o.m = 'sit'; P.st = Math.min(100, P.st + dt * 24); if (moves && o.t > 1.2) this.leave(); } if (o.m === 'out' && o.k <= 0) this.stop();
  }
}
