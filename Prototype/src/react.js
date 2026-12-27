// How people answer to what the player does around them: a bump, a car that passes too close, a crash, a blocked street. Everybody has a temper of their own,
// so the same thing gets a complaint from one, a step back from another and nothing at all from a third.
import { hash } from './data.js';
export const TEMPERS = ['calm', 'sharp', 'shy'];
export const temper = id => { const h = hash(id * 1.73 + 11); return h < .5 ? 'calm' : h < .78 ? 'sharp' : 'shy'; };
/** Seconds that a driver waits behind an obstacle before using the horn, and between one time and the next. */
export const patience = n => { const h = hash(n * 2.31 + 5); return { first: 2.4 + h * 6, again: 5 + hash(n * 3.7) * 8, short: h < .3 }; };
const LINES = {
  bump: { calm: [['Uy, perdona.', 'Oh, sorry.'], ['Cuidado, hombre.', 'Careful there.'], ['No pasa nada.', 'No harm done.']], sharp: [['¡Mira por dónde vas!', 'Watch where you are going!'], ['¿Pero tú qué prisa llevas?', 'What is the hurry?'], ['¡Oye, que no soy transparente!', 'Hey, I am not made of glass!']], shy: [['Perdón, perdón.', 'Sorry, sorry.'], ['Ay, qué susto.', 'Oh, you scared me.']] },
  near: { calm: [['Madre mía, cómo vamos.', 'Goodness, what a way to drive.']], sharp: [['¡Que vas a matar a alguien!', 'You are going to kill somebody!'], ['¡Animal, que esto es una calle!', 'This is a street, you brute!']], shy: [['¡Ay!', 'Oh!']] },
  crash: { calm: [['¿Estás bien?', 'Are you all right?'], ['Vaya golpe.', 'What a crash.']], sharp: [['Si es que no miran.', 'They never look.']], shy: [['Qué barbaridad…', 'Good grief…']] },
  drive: [['¡Venga, que es para hoy!', 'Come on, some time today!'], ['¿Nos apartamos o qué?', 'Are we moving or what?'], ['¡Oiga, que hay cola!', 'Excuse me, there is a queue!']]
};
export class Reactions {
  constructor(sys) { this.s = sys; this.rest = 0; this.shook = 0; this.n = { bump: 0, near: 0, crash: 0, horn: 0, said: 0 }; }
  say(p, list, f = false) { const x = this.s.x, l = list[Math.floor(Math.random() * list.length)], t = this.s.L(l[0], l[1]); if (this.rest > 0 || x.G.bub || x.talking?.()) return; this.rest = 3.2; this.off = 1.5 + t.length * .045; this.n.said++; x.bubble?.(p, t, ''); x.audio.murmur?.(f ? 'Remedios' : 'Eusebio', t.length * .5, .35); }
  tick(dt) {
    const x = this.s.x, { P, G, cs } = x; x.crowd().eye = P; this.rest = Math.max(0, this.rest - dt); if (this.off > 0 && (this.off -= dt) <= 0) x.bubble?.(null); if (G.room || G.mode !== 'play') return;
    const car = P.car, v = car ? Math.hypot(car.vx, car.vy || 0) : P.v, crash = cs.shake > .45 && this.shook < .3; this.shook = cs.shake;
    for (const p of x.crowd().list) {
      if (p.look > 0) p.look -= dt; if (p.sore > 0) p.sore -= dt; if (p.down > 0 || p.flee > 0 || p.sore > 0) continue; const dx = p.x - P.x, dz = p.z - P.z, d = Math.hypot(dx, dz); if (d > 22) continue; const T = temper(p.id);
      if (!car && d < .85 && v > 2.4) { this.n.bump++; p.sore = 9; p.look = 2.6; p.gest = T === 'sharp' ? 1.8 : 0; if (T === 'shy') { p.flee = .45; p.fx = dx / (d || 1); p.fz = dz / (d || 1); } this.say(p, LINES.bump[T], p.L.f); continue; }
      if (car && v > 10 && d < 5.5 && p.act !== 'sit') { this.n.near++; p.sore = 12; p.look = 2.4; if (T === 'sharp') p.gest = 1.8; if (Math.random() < { calm: .25, sharp: .8, shy: .4 }[T]) this.say(p, LINES.near[T], p.L.f); continue; }
      if (crash) { p.look = 2 + hash(p.id) * 2; if (d < 12 && Math.random() < .3) { this.n.crash++; p.sore = 8; this.say(p, LINES.crash[T], p.L.f); } }
    }
    for (const c of x.traffic().cars) {
      if (c.sore > 0) { c.sore -= dt; continue; } if (c.patrol || !(c.wait > 0)) continue; const me = car || P, dx = me.x - c.x, dz = me.z - c.z, ahead = dx * Math.sin(c.yaw) + dz * Math.cos(c.yaw); if (ahead < 1 || ahead > 9 || Math.abs(dx * Math.cos(c.yaw) - dz * Math.sin(c.yaw)) > 1.8) continue; const q = patience(c.n || 1); if (c.wait < q.first) continue;
      c.sore = q.again; this.n.horn++; x.audio.honk?.(Math.hypot(c.x - P.x, c.z - P.z), .94 + hash((c.n || 1) * 7) * .2, q.short ? 2 : 1); if (q.short && Math.random() < .5) this.say(c, LINES.drive);
    }
  }
}
