// The bicycle: its shape, its wheels, how a pair of legs moves it and the noise of the freewheel. It is one more type of vehicle, so it can be bought, parked, saved
// and brought like any other, but it has no engine, no tank and no number plate.
import { Mesher } from './build3d.js';
import { clamp } from './data.js';
/** Watts: what somebody gives without effort, standing on the pedals, and with no breath left. */
export const LEGS = { easy: 125, hard: 340, tired: 60 };
export const CRANK = { y: .29, z: -.06, r: .17 };
export function frameGeo(T) {
  const p = new Mesher(), d = new Mesher(), g = new Mesher(), l = new Mesher(), W = [1, 1, 1], r = T.wr, f = T.wb / 2, y = r, B = [0, CRANK.y, CRANK.z], H = [0, .82, f - .2], S = [0, .8, -.2], T1 = [0, .74, f - .17];
  p.bar(W, [0, .78, S[2]], H, .017).bar(W, B, T1, .02).bar(W, B, [0, .84, S[2] - .02], .017).bar(W, T1, [0, .9, f - .235], .021); for (const s of [-1, 1]) { p.bar(W, [s * .045, y, -f], [s * .02, .29, CRANK.z], .01).bar(W, [s * .045, y, -f], [s * .015, .76, S[2]], .009); d.bar('#9aa0a3', [s * .05, y, f], [s * .035, .72, f - .165], .013); }
  d.bar('#3a3e41', S, [0, .93, S[2] - .035], .013).ball('#1b1c1e', 0, .955, S[2] - .06, .075, .34, 1, 1.75).bar('#3a3e41', [0, .88, f - .23], [0, 1.0, f - .235], .013).bar('#2a2d30', [-.27, 1.03, f - .29], [.27, 1.03, f - .29], .012).bar('#2a2d30', [0, 1.0, f - .235], [0, 1.03, f - .29], .014); for (const s of [-1, 1]) d.bar('#111214', [s * .18, 1.03, f - .29], [s * .29, 1.03, f - .33], .017);
  // Mudguards, rear carrier, chain guard, a bell and the two lights.
  for (const [z, a0, a1] of [[f, .5, 2.2], [-f, .7, 2.9]]) for (let i = 0; i < 6; i++) { const a = a0 + (a1 - a0) * i / 6, b = a0 + (a1 - a0) * (i + 1) / 6, R = r + .03; d.bar('#25282b', [0, y + Math.sin(a) * R, z + Math.cos(a) * R], [0, y + Math.sin(b) * R, z + Math.cos(b) * R], .02); }
  d.box('#2a2d30', 0, .74, -f - .02, .13, .015, .34).bar('#2a2d30', [.06, .74, -f - .1], [.05, y, -f], .007).bar('#2a2d30', [-.06, .74, -f - .1], [-.05, y, -f], .007).bar('#1c1e20', [-.035, .33, CRANK.z + .05], [-.035, y + .05, -f], .024).box('#c9ccce', .1, 1.055, f - .29, .035, .03, .035); d.box('#d8dbdc', 0, .8, f - .12, .07, .07, .05).box('#6d1511', 0, .72, -f - .2, .07, .05, .02);
  l.box([1.6, 1.5, 1.25], 0, .8, f - .09, .05, .05, .02).box([1.1, .03, .02], 0, .72, -f - .212, .06, .04, .01); g.box([.02, .025, .03], 0, .8, f - .1, .055, .055, .012);
  // Cranks and pedals turn on their own; they use the slot a car has for its door.
  const c = new Mesher(), R = CRANK.r; c.cyl('#8f9598', 0, -.004, 0, .001, .001, .001); for (const s of [-1, 1]) c.bar('#7d8386', [s * .05, 0, 0], [s * .075, -s * R, 0], .012).box('#17191b', s * .125, -s * R, 0, .09, .022, .075); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, b = (i + 1) / 12 * 6.2832; c.bar('#5f6568', [-.045, Math.sin(a) * .085, Math.cos(a) * .085], [-.045, Math.sin(b) * .085, Math.cos(b) * .085], .008); }
  return { paint: p.build(), dark: d.build(), glass: g.build(), lamps: l.build(), door: c.build(), doorR: null };
}
/** Tyre, rim, spokes and hub, turning round the x axis. */
export function wheel(r) { const m = new Mesher(), n = 22; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, at = (q, k) => [0, Math.sin(q) * k, Math.cos(q) * k]; m.bar('#141516', at(a, r - .015), at(b, r - .015), .017).bar('#b9bec0', at(a, r - .04), at(b, r - .04), .009); } for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832; m.bar('#aeb3b6', [i % 2 ? .03 : -.03, 0, 0], [0, Math.sin(a) * (r - .04), Math.cos(a) * (r - .04)], .0025); } m.bar('#8b9194', [-.05, 0, 0], [.05, 0, 0], .018); return m.build(); }
/** Effort of the rider for this step: sets the power and moves the breath. Returns true while pressing hard. */
export function legs(c, P, inp, want, dt, fx) { const go = inp.throttle > .05, hard = go && want && !P.tired && P.st > 1; inp.power = hard ? LEGS.hard : P.tired ? LEGS.tired : LEGS.easy; if (hard) { P.st = Math.max(0, P.st - dt * 8 * fx.drain); P.rest = .6; if (P.st <= 0) P.tired = 1; } else { P.st = Math.min(100, P.st + dt * (go ? 3 : 9) * fx.gain); if (P.st > 25) P.tired = 0; } if (go) c.crank = (c.crank || 0) + Math.min(9, Math.abs(c.vx) / 1.9 + 1.2) * inp.throttle * dt; return hard; }
/** Feet on the pedals: position of each in the frame of the machine. */
export const pedal = (a, s) => [s * .125, CRANK.y - s * Math.cos(a) * CRANK.r + .055, CRANK.z - s * Math.sin(a) * CRANK.r];
/** A bicycle at walking pace sways a little until it gathers speed. */
export const sway = (v, t) => Math.sin(t * 3.1) * .05 * clamp(1 - v / 3.2, 0, 1) * clamp(v / .4, 0, 1);
