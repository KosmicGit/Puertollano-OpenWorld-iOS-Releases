// Everybody else getting in and out of vehicles. It is the movement the player makes (seat.js), run for any figure: pick the door on the right side, walk round the
// bodywork, open, step over the sill, sit and shut it. One door serves one person at a time; the next one waits.
import { Seat, places, across } from './seat.js';
import { TYPES } from './vehicles.js';
export class Boarding {
  /** h: {W, sound(kind, x, z)} */
  constructor(h) { this.h = h; this.live = []; this.queue = []; }
  busy(c, right) { return this.live.some(q => q.c === c && q.right === right); }
  door(c, right) { const T = TYPES[c.type]; return right && !T.win && !T.bike ? across(places(c.type)) : T.id === 'bus' ? { ...places(c.type), stand: 1, seat: [-T.W * .14, T.L / 2 - 1.5, .52] } : places(c.type); }
  /** Is there room to stand beside that door? */
  free(c, right) { return new Seat({ P: {}, W: this.h.W }).room(c, this.h.W, this.door(c, right)); }
  make(a, c, right, done) { const q = { a, c, right, done, t: 0 }; q.S = new Seat({ P: a, W: this.h.W, sound: k => this.h.sound?.(k, a.x, a.z), take: v => v, board: () => { q.end = 1; } }); q.S.stay = 1; q.S.force = this.door(c, right); return q; }
  /** Get in. Returns false while somebody else uses that door or there is no room beside it. */
  in(a, c, right, done) { if (a.bd || this.busy(c, right) || Math.abs(c.vx ?? c.v ?? 0) > .4) return false; const q = this.make(a, c, right, done); if (!this.free(c, right) || !q.S.start(c)) return false; a.bd = q; q.m = 'in'; this.live.push(q); return true; }
  /** Get out. The figure is not drawn until its turn comes. */
  out(a, c, right, done) { a.bd = { wait: 1 }; a.hide = 1; a.x = c.x; a.z = c.z; a.y = c.y; this.queue.push({ a, c, right, done, t: 0 }); return a; }
  tick(dt) {
    this.queue = this.queue.filter(o => { const { a, c } = o; o.t += dt; a.x = c.x; a.z = c.z; a.y = c.y; if (this.busy(c, o.right) || Math.abs(c.vx ?? c.v ?? 0) > .4) return true; let r = o.right; if (!this.free(c, r)) { if (!TYPES[c.type].win && this.free(c, !r) && !this.busy(c, !r)) r = !r; else if (o.t < 6) return true; } const q = this.make(a, c, r, o.done); a.v = 0; if (!q.S.leave(c)) { a.hide = 0; a.bd = null; this.beside(a, c, r); o.done?.(a); return false; } q.m = 'out'; a.bd = q; this.live.push(q); q.S.tick(0); a.hide = 0; return false; });
    for (const q of [...this.live]) { q.t += dt; q.S.tick(dt); if (q.S.on && q.t < 14) continue; const ok = q.m === 'out' || q.end; if (q.S.on) q.S.stop(); this.live.splice(this.live.indexOf(q), 1); q.a.pose = null; q.a.bd = null; q.a.v = 0; if (ok) q.done?.(q.a); else q.fail?.(q.a); }
  }
  /** No room for the whole movement: stand beside the vehicle. */
  beside(a, c, right) { const L = this.door(c, right).door, s = Math.sin(c.yaw), k = Math.cos(c.yaw); a.x = c.x + k * L[0] + s * L[1]; a.z = c.z - s * L[0] + k * L[1]; }
  drop(a) { this.live = this.live.filter(q => q.a !== a || (q.S.stop(), false)); this.queue = this.queue.filter(q => q.a !== a); a.bd = null; a.pose = null; }
  clear() { for (const q of this.live) q.S.stop(); this.live = []; this.queue = []; }
}
