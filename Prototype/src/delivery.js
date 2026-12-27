// Lika fetches the player's favourite vehicle: she drives it along real streets from out of sight, parks it, gets out, hands over the keys and runs off.
// One vehicle, one Lika, one errand at a time. The vehicle in the garage is the one that arrives: its fuel, damage and parts are not touched.
import { Color } from 'three';
import { clamp, wrapPi, surfaceHeight, nearestEdge, edgePoint, edgesAround, topHeight } from './data.js';
import { TYPES } from './vehicles.js';
import { places, world } from './seat.js';
import { likaLook, NAME } from './lika.js';
import { rideOf } from './people.js';
export const REST = 150;                                               // seconds before she runs another errand
/** Why she cannot bring it now. Pure, covered by Tests/unit.mjs. */
export const refuse = c => c.out ? 'coming' : !c.garage ? 'none' : c.room ? 'inside' : c.car ? 'driving' : c.wanted ? 'police' : c.jail ? 'jail' : c.lika ? 'lika' : c.near ? 'near' : c.rest > 0 ? 'rest' : null;
/** The favourite, or the vehicle in use when none has been chosen or the chosen one was sold. */
export const favourite = (garage, fav, now) => garage[fav] ? fav : garage[now] ? now : garage.length ? 0 : -1;
const SAY = { coming: ['Ya va de camino', 'She is on her way'], none: ['No tienes ningún vehículo', 'You own no vehicle'], inside: ['Sal a la calle para pedirlo', 'Go outside to ask for it'], driving: ['Ya vas conduciendo', 'You are already driving'], police: ['«¿Con la policía detrás? ¡Ni loca!»', '“With the police after you? No way!”'], jail: ['Ahora no puedes llamar', 'You cannot call now'], lika: ['Lika está ocupada con un encargo', 'Lika is busy with a job'], near: ['Lo tienes aquí al lado', 'It is right here'], rest: ['«¡Déjame-respirar-un-poco!»', '“Let-me-breathe-a-bit!”'] };
export class Delivery {
  constructor(sys) { this.s = sys; this.v = null; this.rest = 0; }
  reset() { this.v = null; this.rest = 0; this.a = null; this.st = ''; }
  get vid() { const x = this.s.x, o = x.own(); return favourite(x.G.garage || [], x.G.fav, o ? o.vid : -1); }
  why() { const x = this.s.x, G = x.G, o = x.own(), i = this.vid; return refuse({ out: !!this.v || this.st === 'keys', garage: G.garage?.length, room: !!G.room, car: !!x.P.car || !!this.s.ride, wanted: this.s.law.level > 0, jail: !!(this.s.cuff || this.s.jail), lika: this.s.lika.inMission(), near: o && o.vid === i && Math.hypot(o.x - x.P.x, o.z - x.P.z) < 35, rest: this.rest }); }
  call() {
    const x = this.s.x, L = (a, b) => this.s.L(a, b), no = this.why(); if (no) { x.audio.ui('bad'); if (no === 'near') { const o = x.own(); x.setDest(o.x, o.z, TYPES[o.type].name); } x.toast(L(...SAY[no]), no === 'rest' ? L(`Podrás pedírselo otra vez en ${Math.ceil(this.rest)} s`, `You can ask again in ${Math.ceil(this.rest)} s`) : '', true); return false; }
    const i = this.vid, g = x.G.garage[i], T = TYPES[g.t], S = this.start(T); if (!S) { x.audio.ui('bad'); x.toast(L('Lika no encuentra el camino hasta aquí', 'Lika cannot find the way here'), L('Prueba cerca de una calle', 'Try near a street'), true); return false; }
    this.s.syncOwn(); if (this.s.lika.a) this.s.lika.a = null; this.v = { type: g.t, vid: i, x: S.p.x, z: S.p.z, y: topHeight(S.p.x, S.p.z), yaw: S.yaw, v: 0, vx: 0, color: new Color(g.c), L: T.L, len: T.L, spin: 0, steer: 0, pitch: 0, roll: 0, n: -9, fixed: 0, keep: 1, svcLika: 1 }; this.to = S.to; this.pts = S.pts; this.st = 'drive'; this.t = 0; this.re = 0; this.moved = 0; x.toast(L(`Lika trae tu ${T.name}`, `Lika is bringing your ${T.name}`), L(`Está a ${Math.round(S.len / 10) * 10} m por calle`, `${Math.round(S.len / 10) * 10} m away by road`)); this.s.msg?.(NAME, `Voy-voy-voy-con-tu-${T.name}-no-te-muevas-mucho. (Lika te trae el ${T.name}.)`, `Coming-coming-with-your-${T.name}-do-not-move-much. (Lika is bringing your ${T.name}.)`); return true;
  }
  /** A place by the kerb near the player, and a street out of sight from which it can be reached. */
  start(T) {
    const x = this.s.x, P = x.P, to = this.kerb(P.x, P.z, T); if (!to) return null; const L = edgesAround(P.x, P.z, 300, e => e.c >= 2 && e.c <= 7 && e.len > 24 && !(e.f & 7) && !e.shut); let best = null;
    for (let i = 0; i < 40 && L.length; i++) { const e = L[Math.random() * L.length | 0], p = edgePoint(e, e.len * (.3 + Math.random() * .4), 1, e.one ? 0 : e.w / 4, {}), d = Math.hypot(p.x - P.x, p.z - P.z); if (d < 75 || x.crowd().visible(p.x, topHeight(p.x, p.z) + 1.2, p.z) || x.traffic().cars.some(c => Math.hypot(c.x - p.x, c.z - p.z) < 9)) continue; const R = x.nav.route(p.x, p.z, to.x, to.z); if (!R?.pts?.length || R.len > 520) continue; const a = R.pts[1] || R.pts[0], q = { p, to, pts: [...R.pts, { x: to.x, z: to.z }], len: R.len, yaw: Math.atan2(a.x - p.x, a.z - p.z) }; if (!best || Math.abs(q.len - 170) < Math.abs(best.len - 170)) best = q; if (i > 14 && best) break; }
    return best;
  }
  kerb(px, pz, T) { let n = null; for (const r of [6, 14, 30, 60]) if (!n) n = nearestEdge(px, pz, e => e.c >= 2 && e.c <= 7 && !(e.f & 7) && e.len > T.L * 2 + 6 && !e.shut, r); if (!n) return null; const e = n.e, own = this.s.x.own(); for (let k = 0; k < 12; k++) { const s = clamp(n.s + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 3.4, T.L, e.len - T.L), q = edgePoint(e, s, 1, Math.max(.6, e.w / 2 - 1.15), {}); const busy = [...this.s.x.traffic().parkedNear(q.x, q.z, 12), ...this.s.x.traffic().cars, own, ...this.s.vehicles()].some(c => c && c !== this.v && Math.hypot(c.x - q.x, c.z - q.z) < 4.9); if (!busy) return { x: q.x, z: q.z, yaw: Math.atan2(q.dx, q.dz) }; } const q = edgePoint(e, clamp(n.s, T.L, e.len - T.L), 1, Math.max(.6, e.w / 2 - 1.15), {}); return { x: q.x, z: q.z, yaw: Math.atan2(q.dx, q.dz) }; }
  tick(dt) {
    const x = this.s.x, P = x.P, G = x.G; this.rest = Math.max(0, this.rest - dt); if (this.beep && (this.beep -= dt) <= 0) { this.beep = 0; x.audio.horn(0); } if (!this.v) return; const v = this.v, T = TYPES[v.type], L = (a, b) => this.s.L(a, b), o = x.own(); this.t += dt;
    if (P.car && o?.vid === v.vid && P.car === o) return this.cancel(L('Ya lo has cogido tú', 'You already have it')); if (this.s.law.level > 0 && this.st === 'drive' && this.t > 4) return this.cancel(L('Lika ve a la policía y da la vuelta', 'Lika sees the police and turns back')); if (!G.garage[v.vid]) return this.cancel('');
    if (this.st === 'drive') {
      if ((this.re += dt) > 3) { this.re = 0; const far = Math.hypot(P.x - this.to.x, P.z - this.to.z); if (far > 45 && !P.car && !G.room) { const to = this.kerb(P.x, P.z, T), R = to && x.nav.route(v.x, v.z, to.x, to.z); if (R?.pts?.length) { this.to = to; this.pts = [...R.pts, { x: to.x, z: to.z }]; v.i = 0; if (this.pts.length > 2 && Math.hypot(this.pts[0].x - v.x, this.pts[0].z - v.z) < 9) v.i = 1; } } }
      const near = this.s.events.drive(v, this.pts, 11.5, dt, .3); v.vx = v.v; const d = Math.hypot(v.x - this.to.x, v.z - this.to.z); if (T.bike) v.roll = clamp(-(v.steer || 0) * v.v * .06, -.4, .4);
      if (v.stuck > 9 && !x.crowd().visible(v.x, v.y + 1, v.z) || this.t > 110) { v.x = this.to.x; v.z = this.to.z; v.yaw = this.to.yaw; v.y = topHeight(v.x, v.z); }
      if ((near || d < 3.4) && v.v < 3 || Math.hypot(v.x - this.to.x, v.z - this.to.z) < .5) { this.st = 'park'; this.t = 0; this.from = [v.x, v.z, v.yaw]; x.audio.horn(1); this.beep = .22; } return;
    }
    if (this.st === 'park') { v.v = v.vx = 0; const k = clamp(this.t / 1.3, 0, 1), e = k * k * (3 - 2 * k), d = Math.hypot(this.to.x - this.from[0], this.to.z - this.from[1]); if (d < 7) { v.x = this.from[0] + (this.to.x - this.from[0]) * e; v.z = this.from[1] + (this.to.z - this.from[1]) * e; v.yaw = wrapPi(this.from[2] + wrapPi(this.to.yaw - this.from[2]) * e); v.spin += d / 1.3 * dt / .32; } v.y = surfaceHeight(x.W, v.x, v.z, v.y + .8); v.roll = 0; if (k < 1) return; this.hand(); }
  }
  /** From here on the vehicle is the player's own, and she stands beside it with the keys. */
  hand() { const x = this.s.x, v = this.v, T = TYPES[v.type], c = this.s.bring(v.vid, { x: v.x, z: v.z, yaw: v.yaw }); this.v = null; this.st = ''; this.rest = REST; if (!c) return; if (x.G.story) x.G.story.got.delivery = 1; c.lights = x.sky().night > .3; const p = world(c, places(v.type).door), lk = this.s.lika, n = nearestEdge(p.x, p.z, x.crowd().ok, 1) || { e: x.W.edges[0], s: 0 }; if (!lk.a && !lk.inMission()) { lk.a = { x: p.x, z: p.z, y: surfaceHeight(x.W, p.x, p.z, v.y + .5), yaw: c.yaw, v: 0, av: 0, ph: 0, t: 0, stuck: 0, e: n.e, s: n.s, dir: 1, k: 1, L: likaLook(), mode: 'keys', met: 1 }; c.door = T.bike ? 0 : 1; this.car = c; } x.setDest?.(c.x, c.z, T.name); x.toast(this.s.L('Tu coche está listo', 'Your vehicle is ready').replace('coche', T.bike ? 'moto' : 'coche').replace('listo', T.bike ? 'lista' : 'listo'), T.name); x.audio.ui('ok'); }
  cancel(why) { if (!this.v) return; this.v = null; this.st = ''; this.rest = 30; if (why) this.s.x.toast(why, '', true); }
  draw(people, cars, t) { const v = this.v; if (!v) return; const T = TYPES[v.type]; cars.add(v, this.s.x.sky().night > .25); if (T.bike) people.add(v, this.L ||= likaLook(), { ride: rideOf(v, T, t) }); else { const q = places(v.type).seat, w = world(v, q); people.add({ x: w.x, z: w.z, y: v.y + q[2], yaw: v.yaw }, this.Lc ||= { ...likaLook(), lika: 0 }, { sit: 1, drive: 1, t }); } }
}
