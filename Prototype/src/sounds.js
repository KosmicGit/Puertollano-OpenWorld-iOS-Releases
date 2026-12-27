// Sirens and collisions. Everything is made with oscillators and noise: no recordings, and no copy of the signal of a real force.
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), C = 343;
/** Signals: how the pitch moves (Hz) with time, wave and weight. Each service is told apart by ear. */
export const SIREN = {
  nat: { hz: t => 640 + 720 * (.5 - .5 * Math.cos(t * 2 * Math.PI / 2.9)), wave: 'sawtooth', q: 1300, g: .9 },
  loc: { hz: t => t % 1.16 < .58 ? 440 : 587, wave: 'square', q: 1100, g: .7 },
  rur: { hz: t => 520 + 560 * Math.abs((t % 4.4) / 2.2 - 1), wave: 'sawtooth', q: 1000, g: .85 },
  amb: { hz: t => { const u = t % 5; return u < 3 ? (u % .5 < .25 ? 740 : 930) : 620 + 420 * (.5 - .5 * Math.cos((u - 3) * Math.PI * 2 / .5)); }, wave: 'square', q: 1500, g: .62 },
  fire: { hz: t => t % 1.9 < .95 ? 311 : 415, wave: 'sawtooth', q: 760, g: 1.1, sub: 1 }
};
export const sirenOf = T => T.id === 'ambulance' ? 'amb' : T.id === 'firetruck' ? 'fire' : T.pol === 2 ? 'loc' : T.pol === 3 ? 'rur' : 'nat';
/** Loudness with distance: full at ten metres, a thread at two hundred and sixty. */
export const carry = d => d > 280 ? 0 : Math.pow(1 / (1 + Math.max(0, d - 8) / 30), 1.35) * cl((280 - d) / 60);
/** Doppler: vr is the speed at which source and listener separate. */
export const doppler = vr => C / (C + cl(vr, -90, 90));
class Voice {
  constructor(A, out) { const g = this.g = A.createGain(), f = this.f = A.createBiquadFilter(), p = this.p = A.createStereoPanner?.() || A.createGain(); g.gain.value = 0; f.type = 'lowpass'; this.o = [0, 1].map(i => { const o = A.createOscillator(), k = A.createGain(); k.gain.value = i ? .3 : .55; o.connect(k).connect(f); o.start(); return { o, k }; }); f.connect(g).connect(p).connect(out); this.A = A; this.t = Math.random() * 3; }
}
export class Sirens {
  constructor(A, out) { this.A = A; this.v = [0, 1, 2].map(() => new Voice(A, out)); this.live = 0; }
  /** list: [{ref, kind, x, z, vx, vz}]. ear: {x, z, vx, vz, yaw, own}. shut: how much of the sound gets in (1 in the street, less in a car or a room). */
  update(dt, list, ear, shut = 1) {
    const T = this.A.currentTime, L = list.map(s => { const dx = s.x - ear.x, dz = s.z - ear.z, d = Math.hypot(dx, dz); return { ...s, d, dx, dz, k: carry(d) }; }).filter(s => s.k > .002).sort((a, b) => a.d - b.d).slice(0, 3), used = new Set(); this.live = L.length;
    for (const v of this.v) v.next = null; for (const s of L) { const v = this.v.find(v => v.ref === s.ref && !used.has(v)); if (v) { v.next = s; used.add(v); s.done = 1; } } for (const s of L) if (!s.done) { const v = this.v.find(v => !used.has(v)); if (v) { v.next = s; used.add(v); } }
    for (const v of this.v) { const s = v.next, to = (p, x, k = .05) => p.setTargetAtTime(x, T, k); if (!s) { to(v.g.gain, 0, .12); v.ref = null; continue; } const S = SIREN[s.kind], near = s.d < 1; v.ref = s.ref; v.t += dt; for (const { o } of v.o) if (o.type !== S.wave) o.type = S.wave; const vr = near ? 0 : ((s.vx - ear.vx) * s.dx + (s.vz - ear.vz) * s.dz) / s.d, h = S.hz(v.t) * doppler(vr); v.hz = h; to(v.o[0].o.frequency, h, .012); to(v.o[1].o.frequency, S.sub ? h / 2 : h * 2.005, .012); to(v.f.frequency, (S.q * 2.2 * Math.exp(-s.d / 150) + 380) * (shut < 1 ? .45 : 1), .08); to(v.g.gain, S.g * .2 * s.k * (near ? .55 : 1) * shut, .06); const c = Math.cos(ear.yaw), n = Math.sin(ear.yaw); if (v.p.pan) to(v.p.pan, near ? 0 : cl((-s.dx * c + s.dz * n) / Math.max(6, s.d), -.95, .95), .06); }
  }
}
/**
 * What each material sounds like when it is hit. thud: low body [Hz, seconds, weight]. ring: partials [Hz, seconds, weight]. noise: [Hz, Q, seconds, weight].
 * glass: extra breaking above that speed (m/s).
 */
export const MATERIAL = {
  car: { thud: [86, .22, 1], ring: [[212, .16, .22], [347, .12, .16], [591, .09, .1]], noise: [[900, .7, .16, .7], [3100, .9, .1, .35]], glass: 8.5 },
  wall: { thud: [62, .26, 1.2], ring: [[180, .08, .12]], noise: [[520, .6, .2, .9], [1800, .7, .26, .3]], glass: 10 },
  rail: { thud: [110, .14, .6], ring: [[428, .5, .24], [713, .42, .18], [1190, .3, .11]], noise: [[1500, .9, .12, .4]] },
  post: { thud: [120, .12, .6], ring: [[540, .55, .22], [905, .4, .15], [1630, .25, .08]], noise: [[1900, 1, .08, .4]] },
  wood: { thud: [98, .16, 1], ring: [[176, .09, .4], [318, .06, .25]], noise: [[700, .8, .12, .7], [2400, .6, .16, .25]] },
  plastic: { thud: [150, .1, .5], ring: [[260, .07, .3], [470, .05, .2]], noise: [[1100, 1.2, .1, .5]] },
  body: { thud: [72, .16, 1], ring: [], noise: [[260, .7, .1, .4]] },
  leaf: { thud: [90, .08, .2], ring: [], noise: [[3600, .5, .3, .5], [5200, .7, .4, .25]] },
  glass: { thud: [140, .06, .2], ring: [], noise: [[4200, .8, .12, .5]], glass: 0 }
};
/** Loudness of an impact at v metres per second: from a knock at walking pace to a heavy crash. */
export const force = v => cl((v - .6) / 14) ** .8;
export function impact(A, out, noise, kind, v, d = 0, pan = 0) {
  const M = MATERIAL[kind] || MATERIAL.car, k = force(v) / (1 + d / 16); if (k < .01) return 0; const t = A.currentTime + .002, g = A.createGain(), p = A.createStereoPanner?.(); g.gain.value = 1; if (p) { p.pan.value = pan; g.connect(p).connect(out); } else g.connect(out); let end = 0; const env = (n, w, s) => { const e = A.createGain(); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(w * k, t + .004); e.gain.exponentialRampToValueAtTime(.0001, t + s); n.connect(e).connect(g); end = Math.max(end, s); return e; }, osc = (f, s, w, to) => { const o = A.createOscillator(); o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + s); env(o, w, s); o.start(t); o.stop(t + s + .02); }, nz = (f, q, s, w, at = 0) => { const o = A.createBufferSource(), b = A.createBiquadFilter(); o.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; o.connect(b); const e = A.createGain(); e.gain.setValueAtTime(0, t + at); e.gain.linearRampToValueAtTime(w * k, t + at + .004); e.gain.exponentialRampToValueAtTime(.0001, t + at + s); b.connect(e).connect(g); o.start(t + at, Math.random()); o.stop(t + at + s + .02); end = Math.max(end, at + s); };
  const j = .94 + Math.random() * .12, [tf, ts, tw] = M.thud; osc(tf * 1.7 * j, ts * (.8 + k * .6), tw * .8, tf * .62 * j); for (const [f, s, w] of M.ring) osc(f * j * (1 + Math.random() * .02), s * (.7 + k * .7), w * .7); for (const [f, q, s, w] of M.noise) nz(f * j, q, s * (.7 + k * .8), w * .9);
  if (M.glass !== undefined && v > M.glass) for (let i = 0; i < 9; i++) nz(3400 + Math.random() * 4200, 7, .05 + Math.random() * .08, .22, .03 + Math.random() * .3); setTimeout(() => g.disconnect(), (end + .3) * 1000); return k;
}
