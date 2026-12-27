// Voices of the vehicles, made from oscillators and noise. Each kind of vehicle has its own number of cylinders, tone, exhaust and extras (turbo, diesel knock, chain),
// and the sound follows revs, throttle, load, gear changes, damage and speed. No recordings.
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** cyl: firing strokes per two turns. tone: how open the exhaust is, Hz per rev. body: weight of the low part. knock: diesel. turbo, whine: whistles. idle and red in rpm come from the vehicle. */
export const VOICE = {
  small: { cyl: 4, tone: .16, open: 520, body: .75, rough: .1, wave: 'sawtooth', gain: .8 }, sedan: { cyl: 4, tone: .15, open: 430, body: 1, rough: .06, wave: 'sawtooth', gain: .85 }, estate: { cyl: 4, tone: .12, open: 360, body: 1.1, rough: .12, wave: 'sawtooth', knock: .35, turbo: .35, gain: .9 }, suv: { cyl: 6, tone: .11, open: 330, body: 1.25, rough: .1, wave: 'sawtooth', knock: .3, turbo: .4, gain: .95 },
  sport: { cyl: 6, tone: .3, open: 760, body: 1.15, rough: .05, wave: 'sawtooth', gain: 1.15, pop: 1 }, classic: { cyl: 4, tone: .2, open: 420, body: .7, rough: .32, wave: 'square', gain: .8, rattle: .3 }, offroad: { cyl: 4, tone: .13, open: 340, body: 1.35, rough: .2, wave: 'sawtooth', knock: .55, gain: 1 }, van: { cyl: 4, tone: .1, open: 300, body: 1.3, rough: .16, wave: 'sawtooth', knock: .6, turbo: .3, gain: 1 },
  truck: { cyl: 6, tone: .12, open: 210, body: 1.7, rough: .14, wave: 'sawtooth', knock: .75, turbo: .7, gain: 1.15 }, scooter: { cyl: 1, tone: .16, open: 620, body: .45, rough: .28, wave: 'square', gain: .62, buzz: 1 }, moto: { cyl: 4, tone: .24, open: 900, body: .7, rough: .05, wave: 'sawtooth', gain: 1, whine: .3, pop: 1 }, trail: { cyl: 1, tone: .22, open: 700, body: 1.1, rough: .3, wave: 'square', gain: 1, pop: 1 }, police: { cyl: 6, tone: .17, open: 470, body: 1.05, rough: .05, wave: 'sawtooth', gain: .95 }
};
export const voiceOf = T => T.id === 'trail' ? 'trail' : T.cls === 'scooter' ? 'scooter' : T.cls === 'moto' ? 'moto' : T.cls === 'bus' ? 'truck' : T.pol ? 'police' : VOICE[T.cls] ? T.cls : T.cls === 'utility' ? 'offroad' : /micro|hatch/.test(T.cls + T.id) ? 'small' : 'sedan';
/** Rate at which the cylinders fire, in Hz. */
export const firing = (rpm, cyl) => rpm / 60 * cyl / 2;

export class EngineVoice {
  constructor(ctx, out, noise) {
    const A = this.c = ctx, G = v => { const g = A.createGain(); g.gain.value = v; return g; }, B = (t, f, q) => { const b = A.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = q; return b; }, N = () => { const s = A.createBufferSource(); s.buffer = noise; s.loop = true; s.start(0, Math.random()); return s; };
    this.pan = A.createStereoPanner?.() || G(1); this.out = G(0); this.out.connect(this.pan).connect(out); this.am = G(1); this.f = B('lowpass', 500, .9); this.am.connect(this.f).connect(this.out); this.o = [.5, 1, 1.5, 2].map((k, i) => { const o = A.createOscillator(), g = G([.5, 1, .22, .3][i]); o.connect(g).connect(this.am); o.start(); return { o, g, k }; }); this.lfo = A.createOscillator(); this.lg = G(0); this.lfo.connect(this.lg).connect(this.am.gain); this.lfo.start();
    this.kf = B('bandpass', 1500, 1.2); this.kg = G(0); this.ka = G(0); N().connect(this.kf).connect(this.kg).connect(this.ka).connect(this.out); this.kl = A.createOscillator(); this.kl.type = 'square'; this.kl.connect(this.kg.gain); this.kl.start(); this.tw = A.createOscillator(); this.tg = G(0); this.tw.type = 'sine'; this.tw.connect(this.tg).connect(this.out); this.tw.start(); this.xf = B('bandpass', 320, .7); this.xg = G(0); N().connect(this.xf).connect(this.xg).connect(this.out); this.t = 0; this.rpm = 0;
  }
  set(name) { if (this.name === name) return; this.name = name; this.V = VOICE[name] || VOICE.sedan; for (const { o } of this.o) o.type = this.V.wave; this.o[0].o.type = 'triangle'; }
  /** s: {rpm, thr 0..1, v, eng 0..100, gear, near 0..1, pan -1..1, on}. */
  update(dt, s) {
    const V = this.V || VOICE.sedan, t = this.c.currentTime, to = (p, v, k = .04) => p.setTargetAtTime(v, t, k); this.t += dt; if (!s.on) { to(this.out.gain, 0, this.on ? .16 : .02); this.on = 0; return; }
    if (this.on && s.gear !== this.gear && s.gear > 0) this.cut = V.cyl > 1 ? .13 : .1; this.gear = s.gear; this.on = 1; this.cut = Math.max(0, (this.cut || 0) - dt); this.rpm += (s.rpm - this.rpm) * Math.min(1, dt * 14); const F = firing(Math.max(500, this.rpm), V.cyl), thr = this.cut > 0 ? 0 : s.thr, wear = cl(1 - (s.eng ?? 100) / 55), miss = wear > 0 && Math.sin(this.t * 23) + Math.sin(this.t * 41.3) > 1.75 - wear * .9 ? .35 : 1;
    this.o.forEach(({ o, k }) => to(o.frequency, Math.max(16, F * k), .025)); to(this.o[0].g.gain, .62 * V.body); to(this.o[3].g.gain, .16 + .26 * thr); to(this.f.frequency, V.open * (.62 + thr * .75) + this.rpm * V.tone, .05); to(this.lfo.frequency, F / V.cyl * .5 + .01); to(this.lg.gain, V.rough + wear * .35);
    to(this.kl.frequency, F); to(this.ka.gain, (V.knock || V.rattle || V.buzz * .2 || 0) * .2 * (1 - cl(this.rpm / 5200) * .55)); to(this.kf.frequency, V.buzz ? 2600 : 1250 + this.rpm * .12); const w = V.turbo ? cl(thr * (this.rpm - 1300) / 2200) * V.turbo : V.whine ? V.whine * cl(this.rpm / 9000) : 0; to(this.tw.frequency, V.turbo ? 2600 + this.rpm * 1.1 + thr * 900 : this.rpm * .42, .12); to(this.tg.gain, w * .016, .1); to(this.xf.frequency, 190 + this.rpm * .1); to(this.xg.gain, .03 + thr * .11 * V.body);
    to(this.out.gain, V.gain * (.052 + thr * .068 + cl(this.rpm / 9000) * .03) * (s.near ?? 1) * miss, .035); this.pan.pan && to(this.pan.pan, s.pan || 0, .05); if (V.pop && this.was > .6 && s.thr < .1 && this.rpm > 4200 && this.crack) for (let i = 0; i < 3; i++) this.crack(i * 70 + Math.random() * 50); this.was = s.thr;
  }
}
