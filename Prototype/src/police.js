// Fictional law enforcement as a state machine. The rules (Response) are pure and covered by Tests/unit.mjs; PoliceMixin moves cars and
// officers according to the state. Everything is paced for play and has no relation to how any real force works.
import { BufferGeometry, BufferAttribute, LineSegments, LineBasicMaterial } from 'three';
import { TYPES, typeIndex } from './vehicles.js';
import { clamp, lerp, wrapPi, groundHeight, surfaceHeight, edgePoint, edgesAround } from './data.js';
import { resolve, clearRay } from './collide.js';

/** Weight of each offence: 1 minor, 2 serious, 3 violent or major. fine in euros, only for offences that carry one. */
export const OFFENCES = {
  hit: { sev: 1, fine: 60, es: 'Atropello', en: 'Hitting a pedestrian' }, crashPolice: { sev: 1, fine: 40, es: 'Golpe a un coche patrulla', en: 'Hitting a patrol car' }, reckless: { sev: 1, fine: 50, es: 'Conducción peligrosa', en: 'Dangerous driving' }, brandish: { sev: 1, fine: 30, es: 'Llevar un arma a la vista', en: 'Carrying a weapon in plain sight' }, brawl: { sev: 1, fine: 35, es: 'Pelea en la calle', en: 'Street fight' },
  theft: { sev: 2, es: 'Robo de un vehículo', en: 'Vehicle theft' }, shot: { sev: 2, es: 'Disparos', en: 'Shots fired' }, evade: { sev: 1, es: 'Huir', en: 'Running away' }, assault: { sev: 2, es: 'Agresión', en: 'Assault' }, hitPolice: { sev: 3, es: 'Agresión a un agente', en: 'Assault on an officer' }, robbery: { sev: 3, es: 'Atraco', en: 'Robbery' }
};
/** Tunable pacing, in seconds and metres. */
export const TUNE = { same: 12, comply: 1.4, near: 2.2, fleeTime: 3.2, fleeDist: 15, grab: .5, grabDist: 1.2, lost: 6, tired: 170, calm: 25, detain: 18, perLevel: 8, detainMax: 50, taser: .5, taserCool: 14, taserNear: 1.8, taserFar: 8.5, armedFrom: 4, armedFar: 24 };
export const STATES = ['patrol', 'observe', 'investigate', 'approach', 'stop', 'pursuit', 'arrest', 'transport', 'detention', 'resolved'];

export class Response {
  constructor(tune = {}) { this.k = { ...TUNE, ...tune }; this.reset(); }
  reset() { this.state = 'patrol'; this.t = 0; this.total = 0; this.list = []; this.resisted = false; this.still = 0; this.away = 0; this.grab = 0; this.warned = false; this.calm = 0; this.lostT = 0; this.log = ['patrol']; }
  to(s) { if (s === this.state) return; if (!STATES.includes(s)) throw new Error('unknown state ' + s); this.state = s; this.t = 0; this.still = this.away = this.grab = this.lostT = 0; this.log.push(s); if (this.log.length > 24) this.log.shift(); }
  get severity() { return this.list.reduce((m, o) => Math.max(m, OFFENCES[o.k].sev), 0); }
  /** Register an offence. The same thing within a few seconds is one incident, so it cannot be punished twice. */
  report(k, now) { const o = OFFENCES[k]; if (!o) return null; const last = [...this.list].reverse().find(q => q.k === k); if (last && now - last.at < this.k.same) { last.at = now; return null; } const r = { k, at: now, fined: false }; this.list.push(r); return r; }
  /** What happens to somebody who cooperates: a word, a fine, or detention. Reputation softens only minor cases. */
  outcome(rep = {}) { if (this.resisted || this.severity >= 2) return 'arrest'; const F = this.list.filter(o => OFFENCES[o.k].fine); if (!F.length) return 'warning'; return (rep.law || 0) > 20 && F.length === 1 && F[0].k !== 'hit' ? 'warning' : 'fine'; }
  /** Fines still to be paid, each once. Detention never adds money of its own. */
  bill() { const F = this.list.filter(o => OFFENCES[o.k].fine && !o.fined); F.forEach(o => { o.fined = true; }); return F.map(o => ({ k: o.k, a: OFFENCES[o.k].fine })); }
  detainFor(level) { return Math.min(this.k.detainMax, this.k.detain + this.k.perLevel * Math.max(0, level - 1)); }
  /** Whoever sees nothing left to do goes back to patrol. A quiet spell follows, so that officers do not start again at once. */
  resolve() { this.to('resolved'); this.calm = this.k.calm; }
  /**
   * c: {level, seen, dist, los, v, car, carV, hands, inside, duty, rep}. dist: nearest officer on foot (or car while nobody is out).
   * Returns what the world has to do: say:*, spawn, outcome:*, cuff, orderOut, giveUp.
   */
  step(dt, c) {
    const K = this.k, A = []; this.t += dt; this.calm = Math.max(0, this.calm - dt); const S = this.state, comply = c.hands || (c.car ? Math.abs(c.carV) < .6 : c.v < .4);
    if (S === 'arrest' || S === 'transport' || S === 'detention') return A;
    if (c.duty || !c.level) { if (S !== 'patrol' && S !== 'resolved') this.resolve(); if (this.state === 'resolved' && this.t > 4) { this.list = []; this.resisted = false; this.warned = false; this.total = 0; this.to('patrol'); } return A; }
    this.total += dt; const serious = this.severity >= 2 || this.resisted;
    if (S === 'patrol' || S === 'resolved' || S === 'observe') { this.to(serious ? c.seen ? 'pursuit' : 'investigate' : c.seen ? c.car ? 'stop' : 'approach' : 'investigate'); return A; }
    if (S === 'investigate') { if (c.seen) this.to(serious ? 'pursuit' : c.car ? 'stop' : 'approach'); return A; }
    if (S === 'approach' || S === 'stop') {
      if (S === 'approach' && c.car) { this.to('stop'); return A; } if (S === 'stop' && !c.car) { this.to('approach'); return A; }
      if (!this.warned && c.seen && c.dist < 26) { this.warned = true; this.warnAt = this.total; this.ran = 0; A.push(c.car ? 'say:stopCar' : 'say:stop'); } if (!c.seen) { this.lostT += dt; if (this.lostT > K.lost) this.to('investigate'); return A; } this.lostT = 0;
      // Running off after having been told to stop is what turns a minor matter into a chase. Being told while already walking away is not.
      const flees = this.warned && this.total - this.warnAt > 1.6 && (c.car ? Math.abs(c.carV) > 6 : c.v > 3.2) && c.dist > (c.car ? 12 : 5); this.away = flees ? this.away + dt : Math.max(0, this.away - dt * 2); if (this.warned) this.ran = (this.ran || 0) + (c.car ? Math.abs(c.carV) : c.v) * dt; const far = this.warned && c.dist > K.fleeDist * (c.car ? 4 : 2.2);
      // The officer may be the one who went away, called to something else: that is nobody's flight.
      if (far && this.ran < K.fleeDist) { this.warned = false; this.to('investigate'); return A; }
      if (this.away > K.fleeTime || far) { this.resisted = true; A.push('resist'); this.to('pursuit'); return A; }
      this.still = comply ? this.still + dt : 0; if (this.still > K.comply && c.dist < K.near && c.los) { const o = this.outcome(c.rep); if (o === 'arrest') { if (c.car) A.push('orderOut'); else { this.to('arrest'); A.push('cuff'); } } else { A.push('outcome:' + o); this.resolve(); } } return A;
    }
    if (S === 'pursuit') {
      if (!c.seen) { this.lostT += dt; if (this.lostT > K.lost) { this.to('investigate'); return A; } } else this.lostT = 0;
      this.still = comply ? this.still + dt : 0; if (c.car) { if (this.still > 1.6 && c.dist < 10 && c.los) { this.warned = false; this.to('stop'); } } else { const touch = c.los && c.dist < K.grabDist; this.grab = touch ? this.grab + dt : Math.max(0, this.grab - dt); if (this.grab > K.grab || c.hands && c.dist < K.near && c.los) { this.to('arrest'); A.push('cuff'); } else if (c.hands && c.dist < 14 && !this.warned) { this.warned = true; A.push('say:stay'); } }
      if (this.total > K.tired && !(this.t % 20 > 20 - dt)) return A; if (this.total > K.tired) A.push('giveUp'); return A;
    } return A;
  }
}

/**
 * What officers on foot may do besides talking and running, decided once for each encounter and never each frame. With two stars or more, somebody who runs away from an
 * officer close by has an even chance of meeting the stunner, after a warning. Weapons appear only from four stars, only against a player who has one in the hand, after an
 * order to drop it, and stop as soon as it is put away or the hands go up. Pure, covered by Tests/unit.mjs.
 */
export class Encounter {
  constructor(tune = {}, rnd = Math.random) { this.k = { ...TUNE, ...tune }; this.rnd = rnd; this.reset(); }
  reset() { this.st = ''; this.t = 0; this.cool = 0; this.shots = 0; this.seen = { tried: 0, taser: 0, order: 0, shot: 0, spared: 0 }; }
  end(cool, spared) { this.st = ''; this.cool = cool; if (spared) this.seen.spared++; return spared ? 'spare' : ''; }
  /** c: {level, state, dist, los, car, inside, hands, v, threat}. Returns 'say:taser', 'taser', 'say:drop', 'shot', 'spare' or ''. */
  step(dt, c) {
    const K = this.k; this.cool = Math.max(0, this.cool - dt); this.t -= dt; const calm = c.hands || c.v < .4, off = c.inside || c.state !== 'pursuit' || !c.level;
    if (this.st === 'aim') { if (off || c.car || !c.los || c.dist > K.taserFar + 2.5) return this.end(5); this.still = calm ? (this.still || 0) + dt : 0; if (c.hands || this.still > .35) return this.end(8, 1); if (this.t <= 0) { this.seen.taser++; this.end(K.taserCool); return 'taser'; } return ''; }
    if (this.st === 'order' || this.st === 'fire') { if (off || c.hands || !c.threat) return this.end(6, 1); if (!c.los || c.dist > K.armedFar + 6) return this.end(4); if (this.t > 0) return ''; if (this.st === 'order') { this.st = 'fire'; this.shots = 2 + Math.max(0, c.level - K.armedFrom); this.t = .15; return ''; } this.seen.shot++; if (--this.shots <= 0) this.end(3.6); else this.t = .7; return 'shot'; }
    if (off || c.car || !c.los || this.cool > 0) return ''; if (c.level >= K.armedFrom && c.threat && !c.hands && c.dist < K.armedFar) { this.st = 'order'; this.t = 2; this.seen.order++; return 'say:drop'; }
    if (c.level >= 2 && !calm && c.v > 1.4 && c.dist > K.taserNear && c.dist < K.taserFar) { this.seen.tried++; if (this.rnd() < K.taser) { this.st = 'aim'; this.t = .95; this.still = 0; return 'say:taser'; } this.cool = K.taserCool; } return '';
  }
}

const SAY = {
  taser: [['¡Quieto o uso el aturdidor!', 'Stop or I will use the stunner!'], ['¡Último aviso, quieto!', 'Last warning, stop!']], drop: [['¡Suelte el arma! ¡Suéltela!', 'Drop the weapon! Drop it!']], spare: [['Eso es. Quieto ahí.', 'That is it. Stay there.']],
  stop: [['Buenas. Quieto un momento, por favor.', 'Hello. Stay there a moment, please.'], ['¡Oiga! Espere, que tenemos que hablar.', 'Excuse me! Wait, we need to talk.']], stopCar: [['Pare el coche a un lado y no se baje todavía.', 'Pull over and stay in the car for now.']], stay: [['Tranquilo. Las manos donde las vea y no se mueva.', 'Easy. Hands where I can see them and do not move.']],
  out: [['Apague el motor y baje despacio, por favor.', 'Switch the engine off and step out slowly, please.']], cuff: [['Queda detenid{o|a}. Venga conmigo y sin tonterías.', 'You are under arrest. Come with me, nice and easy.']], warn: [['Por esta vez se queda en un aviso. Tenga cuidado.', 'Just a warning this time. Be careful.'], ['Que no se repita. Hala, buen día.', 'Do not let it happen again. Have a good day.']], fine: [['Le tengo que poner la denuncia. Le llega al móvil.', 'I have to write you a fine. It will reach your phone.']]
};
export const policeMixin = {
  setupPolice() { this.resp = new Response(); this.enc = new Encounter(); this.cuff = null; this.jail = null; },
  resetPolice() { this.resp.reset(); this.enc.reset(); this.wantJail = null; if (this.cuff) this.freeHands(); this.jail = null; this.busted = 0; },
  freeHands() { const P = this.x.P; this.cuff = null; P.hold = null; this.x.G.lock = 0; },
  offence(k, seen) {
    const G = this.x.G; if (k === 'shot') this.shotAt = G.time; if (G.duty) return this.onDuty(k); if (this.cuff || this.jail) return; const now = this.x.G.time, rec = this.resp.report(k, now), saw = seen ?? this.witnessed(); if (!rec && k !== 'robbery') return; rec.seen = saw; const up = this.law.event(k, { seen: saw }); if (!saw) { rec.fined = true; }
    // Somebody took down what happened: the fine arrives on its own, whether or not there is an arrest later.
    if (saw && k === 'hit') this.fineFor(this.resp.bill().filter(b => b.k === 'hit')); if (up > 0) { this.grace = 26; this.last = { x: this.x.P.x, z: this.x.P.z }; this.x.audio.ui('bad'); }
  },
  /** Charge fines with their reason. What the balance does not cover stays pending in the bank application. */
  fineFor(B) {
    const x = this.x, G = x.G; for (const b of B) { const o = OFFENCES[b.k]; if (G.money >= b.a) { this.money(-b.a, `Multa: ${o.es}`, `Fine: ${o.en}`); this.msg('Tráfico y Convivencia', `Multa de ${x.eur(b.a)} por: ${o.es.toLowerCase()}. Pagada desde tu saldo. No hay más cargos por este incidente.`, `Fine of ${x.eur(b.a)} for: ${o.en.toLowerCase()}. Paid from your balance. No further charge for this incident.`); x.toast(this.L('Multa', 'Fine'), `−${x.eur(b.a)} · ${this.L(o.es, o.en)}`, true); } else { (G.fines ||= []).push({ k: b.k, a: b.a, d: G.day }); this.msg('Tráfico y Convivencia', `Multa de ${x.eur(b.a)} por: ${o.es.toLowerCase()}. No te llega el saldo: queda pendiente en la aplicación del Banco, sin recargo.`, `Fine of ${x.eur(b.a)} for: ${o.en.toLowerCase()}. Your balance does not cover it: it is pending in the Bank app, with no surcharge.`); x.toast(this.L('Multa pendiente', 'Fine pending'), `${x.eur(b.a)} · ${this.L(o.es, o.en)}`, true); } }
  },
  payFine(i) { const G = this.x.G, f = G.fines?.[i]; if (!f || !this.afford(f.a)) return false; G.fines.splice(i, 1); this.money(-f.a, `Multa: ${OFFENCES[f.k].es}`, `Fine: ${OFFENCES[f.k].en}`); return true; },
  line(k) { const L = SAY[k], q = L[(this.sayN = (this.sayN || 0) + 1) % L.length]; this.x.say([{ who: this.L('Agente', 'Officer'), es: q[0], en: q[1] }]); },
  /** Driving far above the limit in front of an officer. */
  speedCheck(dt) { const { P, G } = this.x, c = P.car; if (!c || G.duty || G.room || c.siren) { this.fast = 0; return; } this.fast = Math.abs(c.vx) > 25 && this.patrol.sees() ? (this.fast || 0) + dt : 0; if (this.fast > 1.2) { this.fast = 0; this.offence('reckless', true); } },
  /** Give up: hands in the air on foot, or a promise to stay put in a stopped car. */
  surrender() { const { P, G } = this.x; if (this.cuff || G.room || !this.law.level) return false; G.hands = G.hands ? 0 : 1; if (P.car && Math.abs(P.car.vx) > 2) G.hands = 0; return true; },
  hudPolice() {
    const L = (a, b) => this.L(a, b), S = this.resp.state, f = t => `${Math.floor(t / 60)}:${String(Math.ceil(t % 60) % 60).padStart(2, '0')}`; if (this.jail) return { h: L('En el calabozo', 'In the cell'), t: this.jail.t > 0 ? `${this.whyText(this.jail.why)}. ${L(`Sales a las ${this.x.clock(this.jail.out)}. No cuesta dinero; sentado se pasa antes.`, `Out at ${this.x.clock(this.jail.out)}. It costs nothing; sitting makes it go faster.`)}` : L('Puedes salir por la puerta', 'You may leave by the door'), m: this.jail.t > 0 ? f(this.jail.t) : '' }; if (!this.law.level || this.x.G.duty) return null; const key = this.x.keyFor?.('KeyU') || 'U';
    if (S === 'approach' || S === 'stop') return { h: this.x.P.car ? L('Control policial', 'Traffic stop') : L('Un agente quiere hablar contigo', 'An officer wants a word'), t: this.x.P.car ? L('Para a un lado y espera', 'Pull over and wait') : L('Quédate quieto y se resolverá', 'Stay still and it will be settled') }; if (S === 'pursuit') return { h: L('Te persiguen', 'You are being chased'), t: L(`Despístalos, o entrégate con ${key}`, `Lose them, or give up with ${key}`) }; if (S === 'investigate') return { h: L('Te están buscando', 'They are looking for you'), t: L('Mantente fuera de la vista', 'Stay out of sight') }; return null;
  },
  /** Patrol cars that take part, driven towards what they know. Officers get out, walk up and only then can touch anybody. */
  pursuit(dt) {
    const x = this.x, P = x.P, G = x.G, R = this.resp; if (this.wantJail && !G.room && this.doors.station) { const j = this.wantJail; this.wantJail = null; return this.enterCell(j); } this.shockTick(dt); if (this.jail) return this.jailTick(dt); if (this.cuff) return this.cuffTick(dt); const lv = this.law.level;
    if (!lv || G.duty) { G.hands = 0; this.enc.st = ''; R.step(dt, { level: 0, duty: G.duty }); if (this.units.length) { for (const u of this.units) { u.siren = 0; u.out = (u.out || 0) + dt; } for (const a of this.actors) if (a.cop && a.cop.foot) { this.standDown(a); } else if (a.cop) { const u = a.cop, q = Math.hypot(u.x - a.x, u.z - a.z); if (q < 2.3) { a.gone = 1; u.crew = 0; } else this.move(a, Math.atan2(u.x - a.x, u.z - a.z), 1.6, dt); a.halt = 0; } this.actors = this.actors.filter(a => !a.gone); this.units = this.units.filter(u => u.out < 25 && Math.hypot(u.x - P.x, u.z - P.z) < 200); this.actors = this.actors.filter(a => !a.cop || a.cop.foot || this.units.includes(a.cop)); this.units = this.units.filter(u => this.actors.some(a => a.cop === u) || !this.toTraffic(u)); for (const u of this.units) if (!this.actors.some(a => a.cop === u)) { u.v = Math.min(9, u.v + dt * 2.5); this.cruise(u, dt); } } return; }
    const inside = !!G.room, minor = R.severity < 2 && !R.resisted, want = minor ? 1 : [0, 1, 2, 2, 3, 4][lv]; if (this.units.length < want && (this.ut = (this.ut || 0) - dt) < 0) { this.ut = 3.5; if (!this.enlist(want)) this.spawnUnit(); } this.enlistFoot(dt); let seen = false; for (const u of this.units) if (!inside && this.canSee(u)) seen = true; const cops = this.actors.filter(a => a.cop); for (const a of cops) if (!inside && this.canSee(a)) seen = true; if (!inside && this.patrol.sees()) seen = true; if (seen) this.last = { x: P.x, z: P.z }; this.seen = seen; this.grace = Math.max(0, (this.grace || 0) - dt); if (this.units.some(u => Math.hypot(u.x - P.x, u.z - P.z) < 60)) this.grace = 0; const T = this.last ||= { x: P.x, z: P.z };
    const close = this.units.some(u => Math.hypot(u.x - P.x, u.z - P.z) < 32); if (this.law.tick(dt * (close ? .35 : this.units.length && R.total < 75 && Math.hypot(P.x - T.x, P.z - T.z) < 60 ? .3 : 1), seen || this.grace > 0)) { x.toast(this.L('Has despistado a la policía', 'You lost the police')); this.law.event('escaped'); R.resolve(); return; }
    // The nearest officer on foot decides; a car that nobody has left yet counts only for being seen.
    let best = null, bd = 1e9; for (const a of cops) if (!(a.down > 0) && !(a.exit > 0)) { const q = P.car ? this.doorOfCar(P.car) : P, d = Math.hypot(q.x - a.x, q.z - a.z) + Math.abs(P.y - a.y) * 1.5; if (d < bd) { bd = d; best = a; } } const ud = this.units.reduce((m, u) => Math.min(m, Math.hypot(u.x - P.x, u.z - P.z)), 1e9), los = best ? clearRay(best.x, best.y + 1.1, best.z, P.x, P.y + 1.1, P.z) > .97 && (bd > 3 || clearRay(best.x, best.y + .45, best.z, P.x, P.y + .45, P.z) > .97) && Math.abs(P.y - best.y) < 2.2 : ud < 14;
    if (G.hands && (P.v > 1 || P.car && Math.abs(P.car.vx) > 2)) G.hands = 0; P.hold = G.hands && !P.car ? { hands: 1 } : null;
    const acts = R.step(dt, { level: lv, seen, dist: best ? bd : ud < 1e8 ? Math.max(ud - 2, 4) : 1e9, los, v: P.v, car: !!P.car || !!x.seat?.().on, carV: P.car ? P.car.vx : 0, hands: !!G.hands, inside, duty: G.duty, rep: this.law.rep }), W = R.state;
    for (const a of acts) { if (a.startsWith('say:')) this.line(a.slice(4)); else if (a === 'resist') this.law.event('evade'); else if (a === 'giveUp') { this.law.heat = Math.max(0, this.law.heat - 22); if (!this.law.level) { x.toast(this.L('Han dejado de buscarte', 'They stopped looking for you')); R.resolve(); this.law.clear(); return; } } else if (a === 'orderOut') { if (!this.ordered) { this.ordered = 1; this.line('out'); this.orderT = 1.6; } else if ((this.orderT -= dt) < 0) { this.ordered = 0; x.alight(); } } else if (a === 'cuff') return this.startCuff(best); else if (a.startsWith('outcome:')) { this.line(a.endsWith('fine') ? 'fine' : 'warn'); if (a.endsWith('fine')) this.fineFor(R.bill()); else { R.bill(); x.toast(this.L('Todo queda en un aviso', 'Just a warning')); } this.law.clear(); G.hands = 0; P.hold = null; return; } } if (!P.car) this.ordered = 0;
    { const threat = !!this.out && this.isArmed?.() || G.time - (this.shotAt ?? -99) < 6, e = this.enc.step(dt, { level: lv, state: W, dist: bd, los, car: !!P.car || !!x.seat?.().on, inside, hands: !!G.hands, v: P.tumble ? 0 : P.v, threat }); if (e) this.meet(e, best); }
    const calm = W === 'approach' || W === 'stop'; for (const u of this.units) {
      const d = Math.hypot(P.x - u.x, P.z - u.z); if (d > 330) { u.gone = 1; continue; } let tx = T.x, tz = T.z, near = seen && d < 52 && clearRay(u.x, u.y + 1, u.z, P.x, u.y + 1, P.z) > .97; if (near) { tx = P.x; tz = P.z; u.route = null; } else { if ((u.rt -= dt) < 0) { u.rt = 2.4 + Math.random(); u.route = x.nav.route(u.x, u.z, T.x, T.z); u.ri = 0; } const Q = u.route; if (Q?.pts?.length) { while (u.ri < Q.pts.length - 1 && Math.hypot(Q.pts[u.ri].x - u.x, Q.pts[u.ri].z - u.z) < 7 + u.v * .3) u.ri++; tx = Q.pts[u.ri].x; tz = Q.pts[u.ri].z; } }
      const slow = P.car ? Math.abs(P.car.vx) < 1.2 : true, there = W === 'investigate' && !inside && Math.hypot(T.x - u.x, T.z - u.z) < 14 && d < 40, hold = u.crew || there || slow && !inside && d < (P.car ? 11 : 20) && near, a = wrapPi(Math.atan2(tx - u.x, tz - u.z) - u.yaw), w = hold ? 0 : near ? P.car ? clamp(Math.abs(P.car.vx) + (d - 9) * .5, 0, 27) : 9 : lerp(calm ? 19 : 24, 6, clamp(Math.abs(a) / 1.1, 0, 1)); this.steer(u, a, slow && near && !inside ? Math.min(w, Math.sqrt(11 * Math.max(0, d - 8))) : w, dt); const y = u.stuck > 2.5; if (y) { if (d > 60) u.gone = 1; else { u.yaw += Math.PI * .6; u.stuck = 0; } }
      if (!inside && hold && u.v < .5 && !u.crew && d < (there ? 40 : 24)) { u.crew = 1; const s = this.doorOfCar(u), o = this.actor(u.x + Math.cos(u.yaw) * .4, u.z - Math.sin(u.yaw) * .4, u.yaw, this.copLook(this.units.indexOf(u)), { cop: u, exit: .95, from: [u.x + Math.cos(u.yaw) * .4, u.z - Math.sin(u.yaw) * .4], to: [s.x, s.z] }); o.y = u.y; }
    } this.units = this.units.filter(u => !u.gone);
    for (const a of cops) {
      if (a.exit > 0) { a.exit -= dt; const k = clamp(1 - a.exit / .95, 0, 1), e = k * k * (3 - 2 * k); a.x = lerp(a.from[0], a.to[0], e); a.z = lerp(a.from[1], a.to[1], e); a.sit = 1 - clamp((k - .3) / .6, 0, 1); a.cop.door = Math.sin(Math.min(1, k * 1.15) * Math.PI); a.v = 0; if (a.exit <= 0) { a.sit = 0; a.cop.door = 0; } continue; } const q = P.car ? this.doorOfCar(P.car) : P, d = Math.hypot(q.x - a.x, q.z - a.z), D = Math.hypot(P.x - a.x, P.z - a.z); if (a.down > 0) { a.down -= dt; a.fall = lerp(a.fall || 0, a.down > .6 ? 1 : 0, Math.min(1, dt * 6)); continue; } a.fall = 0;
      if (this.enc.st && a === best) { a.aim = 1; a.halt = 0; if (this.enc.st !== 'aim' || d < 7) { this.move(a, Math.atan2(P.x - a.x, P.z - a.z), 0, dt); continue; } } else a.aim = 0; const armed = this.enc.st === 'order' || this.enc.st === 'fire'; if (armed && D < 11) { this.move(a, Math.atan2(P.x - a.x, P.z - a.z), 0, dt); a.aim = 1; continue; } const back = !a.cop.foot && (P.car && Math.abs(P.car.vx) > 4 || inside || D > 60); a.halt = calm && D < 12 && D > 2.4 && R.t < 6 ? 1 : 0; if (back) { const u = a.cop, r = Math.hypot(u.x - a.x, u.z - a.z); if (r < 2.4 || D > 90) { a.gone = 1; u.crew = 0; } else this.move(a, Math.atan2(u.x - a.x, u.z - a.z), 4.6, dt); }
      else if (W === 'investigate') this.seek(a, T.x, T.z, Math.hypot(T.x - a.x, T.z - a.z) > 2 ? 2.2 : 0, dt); else { const stopAt = calm ? 1.5 : .95, still = P.car ? true : P.v < 1; this.seek(a, q.x, q.z, d > stopAt ? calm ? still ? 1.75 : 2.9 : G.hands || still ? 3 : 5.35 : 0, dt); if (d <= stopAt + .2) a.yaw += wrapPi(Math.atan2(P.x - a.x, P.z - a.z) - a.yaw) * Math.min(1, dt * 6); }
    } this.actors = this.actors.filter(a => !a.gone);
  },
  doorOfCar(c) { const w = TYPES[c.type].W / 2 + .75; return { x: c.x + Math.cos(c.yaw) * w, z: c.z - Math.sin(c.yaw) * w }; },
  steer(u, a, want, dt) {
    const x = this.x; u.v += clamp(want - u.v, -9 * dt, 4.6 * dt); u.steer = clamp(a, -.55, .55); u.yaw = wrapPi(u.yaw + clamp(a, -1, 1) * Math.min(1, dt * (1 + u.v * .22)) * Math.min(1, u.v / 2)); const ox = u.x, oz = u.z; u.x += Math.sin(u.yaw) * u.v * dt; u.z += Math.cos(u.yaw) * u.v * dt; if (resolve(u, 1.05, u.y + .3, 1)) u.v *= 1 - dt * 2.5; for (const o of [...x.traffic().cars, ...this.units]) if (o !== u) { const dx = u.x - o.x, dz = u.z - o.z, q = Math.hypot(dx, dz); if (q < 2.7 && q > .1) { u.x += dx / q * (2.7 - q) * .6; u.z += dz / q * (2.7 - q) * .6; u.v *= 1 - dt * 2; } } u.spin += u.v * dt / .34; u.stuck = Math.hypot(u.x - ox, u.z - oz) < u.v * dt * .3 && want > 3 ? u.stuck + dt : Math.max(0, u.stuck - dt);
    const y1 = surfaceHeight(x.W, u.x + Math.sin(u.yaw) * 1.2, u.z + Math.cos(u.yaw) * 1.2, u.y + .5), y0 = surfaceHeight(x.W, u.x - Math.sin(u.yaw) * 1.2, u.z - Math.cos(u.yaw) * 1.2, u.y + .5); u.y = lerp(u.y, (y0 + y1) / 2, Math.min(1, dt * 14)); u.pitch = -Math.atan((y1 - y0) / 2.4);
  },
  /** Leave without a hurry once there is nothing left to do. */
  cruise(u, dt) { if (!u.route || (u.rt -= dt) < 0) { u.rt = 30; const L = edgesAround(u.x, u.z, 260, e => e.c < 7 && !(e.f & 5) && e.len > 20), e = L[Math.random() * L.length | 0]; if (!e) return; const q = edgePoint(e, e.len / 2, 1, 1, {}); u.route = this.x.nav.route(u.x, u.z, q.x, q.z); u.ri = 0; } const Q = u.route?.pts; if (!Q?.length) return; while (u.ri < Q.length - 1 && Math.hypot(Q[u.ri].x - u.x, Q[u.ri].z - u.z) < 7) u.ri++; const p = Q[u.ri], a = wrapPi(Math.atan2(p.x - u.x, p.z - u.z) - u.yaw); this.steer(u, a, lerp(9, 4, clamp(Math.abs(a), 0, 1)), dt); },
  spawnUnit() { const { P } = this.x, L = edgesAround(P.x, P.z, 230, e => e.c < 7 && !(e.f & 5)); for (let i = 0; i < 12; i++) { const e = L[Math.random() * L.length | 0]; if (!e) return; const q = edgePoint(e, Math.random() * e.len, 1, 1, {}), d = Math.hypot(q.x - P.x, q.z - P.z); if (d < 105 || d > 215 || this.x.crowd().visible(q.x, groundHeight(q.x, q.z) + 1.2, q.z)) continue; const R = this.x.nav.route(q.x, q.z, P.x, P.z); if (i < 11 && (!R || R.len > 420)) continue; this.units.push({ x: q.x, z: q.z, y: groundHeight(q.x, q.z), yaw: Math.atan2(q.dx, q.dz), v: 6, type: typeIndex('police'), color: this.K('#eef0f0'), siren: 1, spin: 0, rt: 0, stuck: 0, len: 4.6, n: -5, pitch: 0, roll: 0 }); return; } },
  // ---- arrest: walk behind, hands down and back, a few steps, then the cell ---------------------------------------------------------------
  startCuff(a) { const { P, G } = this.x; if (!a || P.car) return; if (P.tumble) { P.tumble = null; this.x.P.pose = null; } this.enc.st = ''; for (const o of this.actors) o.aim = 0; G.lock = 1; G.hands = 0; P.v = 0; this.cuff = { a, t: 0 }; this.line('cuff'); for (const o of this.actors) o.halt = 0; },
  cuffTick(dt) {
    const C = this.cuff, { P } = this.x, a = C.a; if (!this.actors.includes(a)) return this.freeHands(); C.t += dt; P.v = 0; const bx = P.x - Math.sin(P.yaw) * .62, bz = P.z - Math.cos(P.yaw) * .62, d = Math.hypot(bx - a.x, bz - a.z);
    if (C.t < 3.4 && d > .12 && !C.on) { P.hold = { hands: 1 }; const k = Math.min(d, 1.9 * dt); a.v = 1.4; a.x += (bx - a.x) / d * k; a.z += (bz - a.z) / d * k; a.y = surfaceHeight(this.x.W, a.x, a.z, a.y + .5); a.yaw += wrapPi(Math.atan2(P.x - a.x, P.z - a.z) - a.yaw) * Math.min(1, dt * 8); return; }
    C.on ??= C.t; const k = C.t - C.on; a.v = 0; a.yaw += wrapPi(P.yaw - a.yaw) * Math.min(1, dt * 10); a.grip = 1; P.hold = k < .7 ? { hands: 1 - k / .7 } : { cuffed: 1, headPitch: .22 }; if (k > .75 && !C.snd) { C.snd = 1; this.x.audio.burst(2600, .05, .4); } if (k > 2) { a.grip = 0; this.resp.to('transport'); this.toCell(); }
  },
  toCell() {
    const x = this.x, G = x.G, lv = Math.max(1, this.law.level), kept = []; this.cuff = null; const T = this.resp.detainFor(lv), why = [...new Set(this.resp.list.map(o => o.k))];
    x.fade(() => {
      if (G.mission) x.fail(this.L('Te han detenido.', 'You were arrested.')); this.endJob(true); const bills = this.resp.bill(); this.units = []; this.foes = []; this.actors = []; this.law.clear(); this.law.event('arrested'); G.loot = 0; for (const k of ['pistola', 'machete', 'navaja', 'cuchillo', 'puno', 'palo']) if (G.inv[k] && this.drawn?.(k)) { kept.push(k); delete G.inv[k]; } if (G.equip && !G.inv[G.equip]) G.equip = null;
      this.enterCell({ t: T, all: T, lv, kept, why }); if (bills.length) this.fineFor(bills);
      x.toast(this.L('Detenido', 'Arrested'), `${this.whyText(why)}. ${this.L(`Sales en ${Math.round(T)} segundos. La detención no cuesta dinero.`, `Out in ${Math.round(T)} seconds. Being detained costs nothing.`)}`); if (kept.length) this.msg('Comisaría', 'El arma que llevabas en la mano queda retenida. El resto de tus cosas sigue contigo.', 'The weapon you were holding has been kept. Everything else is still with you.');
    });
  },
  whyText(why) { return (why || []).filter(k => OFFENCES[k]).map(k => this.L(OFFENCES[k].es, OFFENCES[k].en)).slice(0, 3).join(', ') || this.L('Alteración del orden', 'Disturbance'); },
  /** Into the cell with the time that is left, after an arrest or when a game saved there is loaded. */
  enterCell(j) {
    const x = this.x, G = x.G, R = this.rooms.get('cell', 0); x.P.hold = null; R.door = this.doors.station; R.locked = 1; this.go(R, null, true); G.lock = 0; if (R.gate) { R.gate.k = 0; for (const c of R.gate.posts) c.off = false; R.gate.m.position.x = 0; } const J = this.jail = { t: j.t, all: j.all, lv: j.lv, kept: j.kept || [], why: j.why || [], snd: 3 }; J.out = (G.hour + J.t * (1.5 + J.lv * .5) / J.all) % 24; this.resp.to('detention');
  },
  jailTick(dt) {
    const J = this.jail, G = this.x.G, R = G.room, A = this.x.audio; if (!J || !R) return; J.sit = this.x.sitting?.()?.on?.m === 'sit' ? 1 : 0; if ((J.snd -= dt) < 0) { J.snd = 4 + Math.random() * 7; const r = Math.random(); if (r < .3) { A.burst(190, .5, .14, 1.4); A.burst(1250, .16, .07, 4); } else if (r < .55) for (let i = 0; i < 4; i++) setTimeout(() => A.burst(4200 + i * 260, .05, .05, 6), i * 130); else if (r < .8) for (let i = 0; i < 5; i++) setTimeout(() => A.burst(330, .07, .07, 1), i * 520); else A.burst(5200, .25, .025, 8); }
    if (J.t > 0) { J.t = Math.max(0, J.t - dt * (J.sit ? 2.5 : 1)); G.hour = (G.hour + dt * (J.sit ? 2.5 : 1) * (1.5 + J.lv * .5) / J.all) % 24; if (J.t <= 0) { R.locked = 0; A.burst(150, .5, .3, 1); A.burst(1500, .2, .12, 5); this.x.say?.([{ who: this.L('Agente', 'Officer'), es: 'Ya puede irse. La puerta está abierta y sus cosas las lleva encima.', en: 'You may go now. The door is open and you have your things.' }]); this.x.toast(this.L('Puedes irte', 'You are free to go'), this.L('Sal por la puerta del pasillo', 'Leave by the door at the end of the corridor')); } }
    const g = R.gate; if (g && J.t <= 0 && g.k < 1) { g.k = Math.min(1, g.k + dt / 1.3); const e = g.k * g.k * (3 - 2 * g.k); g.m.position.x = g.w * e; if (g.k > .7) for (const c of g.posts) c.off = true; }
  },
  // ---- officers who were already there -----------------------------------------------------------------------------------------------------
  /** Patrol cars in the ordinary traffic answer first. They leave their round where they are and drive here; nothing appears out of thin air. */
  enlist(want) {
    const x = this.x, P = x.P, T = x.traffic(), L = T.cars.filter(c => c.patrol && c.patrol !== 'ambulance' && Math.hypot(c.x - P.x, c.z - P.z) < 290).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)); let n = 0; for (const c of L) { if (this.units.length >= want) break; T.cars.splice(T.cars.indexOf(c), 1); T.knocked?.delete(c); this.units.push({ x: c.x, z: c.z, y: c.y, yaw: c.yaw, v: c.v, type: c.type, color: c.color, siren: 1, spin: c.spin || 0, rt: 0, stuck: 0, len: 4.6, n: -5, pitch: c.pitch || 0, roll: 0, round: c.patrol }); n++; } this.called = (this.called || 0) + n; return n;
  },
  /** A pair on foot close by joins in. */
  enlistFoot(dt) { if ((this.ft = (this.ft || 0) - dt) > 0) return; this.ft = 1.2; const x = this.x, P = x.P, C = x.crowd(); if (this.x.G.room) return; for (const p of [...C.list]) if (p.cop5 && !(p.down > 0) && Math.hypot(p.x - P.x, p.z - P.z) < 45 && this.actors.filter(a => a.cop?.foot).length < 2) { C.list.splice(C.list.indexOf(p), 1); if (p.pal) { p.pal.buddy = null; } if (p.buddy) p.buddy.pal = null; if (p.seat) p.seat.by = null; const a = this.actor(p.x, p.z, p.yaw, p.L, { cop: { foot: 1, x: p.x, z: p.z, f: p.cop5 }, ph: p.ph }); a.y = p.y; } },
  /** Back to walking the beat. */
  standDown(a) { a.aim = a.halt = 0; if ((a.rest = (a.rest || 0) + 1) < 40) { a.v = 0; return; } const C = this.x.crowd(), E = edgesAround(a.x, a.z, 40, C.ok); a.gone = 1; if (!E.length) return; let b = null, bd = 1e9; for (const e of E) for (let s = 1; s < e.len; s += 4) { const q = edgePoint(e, s, 1, 0, {}), d = Math.hypot(q.x - a.x, q.z - a.z); if (d < bd) { bd = d; b = { e, s }; } } if (!b) return; const p = C.add(a.x, a.z, { e: b.e, s: b.s, k: 1, y: a.y }, 'adult'); p.L = a.L; p.yaw = a.yaw; p.cop5 = a.cop.f; p.vt = 1.15; p.dog = null; },
  /** A patrol car with its crew back on board returns to the traffic it came from. */
  toTraffic(u) {
    if (!u.round || (u.out || 0) < 2.5) return false; const T = this.x.traffic(); let b = null, bd = 5; for (const e of edgesAround(u.x, u.z, 30, e => e.c < 8 && !(e.f & 7) && e.len > 16)) for (let s = 6; s < e.len - 6; s += 3) { const q = edgePoint(e, s, 1, 0, {}), d = Math.hypot(q.x - u.x, q.z - u.z); if (d < bd) { const dir = q.dx * Math.sin(u.yaw) + q.dz * Math.cos(u.yaw) >= 0 ? 1 : -1; if (e.one && dir < 0) continue; if (Math.abs(q.dx * Math.sin(u.yaw) + q.dz * Math.cos(u.yaw)) < .8) continue; bd = d; b = { e, s, dir }; } } if (!b) return false;
    T.cars.push({ e: b.e, s: b.dir > 0 ? b.s : b.e.len - b.s, dir: b.dir, lane: 0, x: u.x, z: u.z, y: u.y, yaw: u.yaw, v: u.v, type: u.type, color: u.color, n: T.seed++, wait: 0, k: .92, spin: u.spin, next: null, patrol: u.round, siren: 0 }); return true;
  },
  // ---- encounters ----------------------------------------------------------------------------------------------------------------------------
  meet(e, a) {
    const x = this.x, P = x.P; if (e.startsWith('say:')) return this.line(e.slice(4)); if (e === 'spare') { if (Math.random() < .7) this.line('spare'); return; } if (!a) return;
    if (e === 'taser') { x.audio.burst(3400, .5, .35, 3, 'vehicle'); for (let i = 0; i < 9; i++) setTimeout(() => x.audio.burst(5200, .03, .22, 5, 'vehicle'), 40 + i * 62); this.wire = { a, t: 1.1, k: 'taser' }; P.st = 0; P.tired = 1; P.hp = Math.max(12, P.hp - 4); x.knock?.(Math.sin(P.yaw) * P.v * .35, Math.cos(P.yaw) * P.v * .35); return; }
    if (e === 'shot') { const d = Math.hypot(a.x - P.x, a.z - P.z), hit = Math.random() < clamp(1.02 - d / 30 - P.v * .05, .15, .75); x.audio.burst(260, .28, .6, .7, 'vehicle'); x.audio.burst(1700, .08, .5, 1, 'vehicle'); this.wire = { a, t: .07, k: 'shot', miss: hit ? 0 : 1 }; if (hit) { P.hp -= 9 + Math.max(0, this.law.level - 4) * 4; x.shake?.(.35); if (P.hp <= 0) this.downed(a); } }
  },
  /** Out of the fight: officers do not go on against somebody who is down. */
  downed(a) { const { P } = this.x; if (this.cuff || this.jail || !this.law.level) return false; const b = a || this.actors.find(o => o.cop && Math.hypot(o.x - P.x, o.z - P.z) < 26); if (!b || P.car) return false; P.hp = 35; this.enc.st = ''; for (const o of this.actors) o.aim = 0; if (this.holster && this.out) this.holster(); this.resp.to('transport'); this.toCell(); return true; },
  shockTick(dt) {
    const w = this.wire; if (!this.wm) { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(48), 3)); this.wm = new LineSegments(g, new LineBasicMaterial({ color: 0xd9ecff })); this.wm.frustumCulled = false; this.wm.visible = false; this.x.scene.add(this.wm); } if (!w) return; if ((w.t -= dt) < 0) { this.wire = null; this.wm.visible = false; return; } const { P } = this.x, a = w.a, q = this.wm.geometry.attributes.position, hx = a.x + Math.sin(a.yaw) * .55 - Math.cos(a.yaw) * .14, hz = a.z + Math.cos(a.yaw) * .55 + Math.sin(a.yaw) * .14, hy = a.y + 1.42, tx = P.x + (w.miss ? 1.3 : 0), tz = P.z + (w.miss ? .8 : 0), ty = P.y + (P.tumble ? .5 : 1.1); this.wm.material.color.setHex(w.k === 'taser' ? 0xbfe3ff : 0xffe2a0); this.wm.visible = true; let n = 0; for (const o of w.k === 'taser' ? [-.03, .03] : [0]) for (let i = 0; i < 4; i++) for (const u of [i / 4, (i + 1) / 4]) { const s = w.k === 'taser' ? Math.sin(u * Math.PI) * -.12 + (Math.random() - .5) * .02 : 0; q.setXYZ(n++, hx + (tx - hx) * u + o, hy + (ty - hy) * u + s, hz + (tz - hz) * u + o); } this.wm.geometry.setDrawRange(0, n); q.needsUpdate = true;
  },
  /** Out on the pavement in front of the station, with controls, belongings and the player's own car close by. */
  release() { const x = this.x, o = x.own(); if (this.jail?.t > 0) return false; this.jail = null; this.resp.resolve(); this.resp.list = []; this.resp.resisted = false; this.leave(); const d = this.doors.station; if (o && !o.job && o.vid >= 0 && d) { const q = x.roadside(d.dx, d.dz); Object.assign(o, { x: q.x, z: q.z, yaw: q.yaw, y: groundHeight(q.x, q.z), vx: 0, vy: 0, r: 0 }); x.toast(this.L('En la calle otra vez', 'Back on the street'), this.L('Tu coche está aparcado en la puerta', 'Your car is parked outside')); } x.save('auto', true); return true; }
};
