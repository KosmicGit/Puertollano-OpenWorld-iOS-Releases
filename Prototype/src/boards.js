// Skateboard and kick scooter. The movement is a small physical model with its own states (idle, push, cruise, turn, brake, jump, trick, grind, land, fall) that
// has no rendering in it, so the player and the skaters of the skate park use the same one and Tests/unit.mjs can check it. Feet and hands go to the board through the
// two-bone solver of people.js: nothing floats over the deck.
import * as THREE from 'three';
import { clamp, lerp, wrapPi } from './data.js';
import { Mesher } from './build3d.js';

export const KIND = {
  skate: { es: 'Monopatín', en: 'Skateboard', item: 'monopatin', max: 6.4, push: 1.55, every: .92, turn: 2.0, jump: 3.7, deck: .112, wb: .21 },
  scooter: { es: 'Patinete', en: 'Kick scooter', item: 'patinete', max: 7.0, push: 1.35, every: .74, turn: 2.2, jump: 3.5, deck: .095, wb: .31 }
};
/** Colours that can be owned: [Spanish, English, coloured parts]. */
export const TINTS = { rosa: ['Rosa', 'Pink', '#ff5fae'], rojo: ['Rojo', 'Red', '#c2372b'], azul: ['Azul', 'Blue', '#2f6fc0'], verde: ['Verde', 'Green', '#3f9a5c'], negro: ['Negro', 'Black', '#26282b'], ambar: ['Ámbar', 'Amber', '#f0a52e'] };
/** Tricks: length in seconds, name, and what moves. */
export const TRICKS = { skate: { trick: { id: 'flip', len: .44, es: 'Kickflip', en: 'Kickflip' }, spin: { id: '180', len: .46, turn: Math.PI, es: 'Giro de 180', en: '180 spin' } }, scooter: { trick: { id: 'whip', len: .46, es: 'Tailwhip', en: 'Tailwhip' }, spin: { id: '360', len: .47, turn: Math.PI * 2, es: 'Giro de 360', en: '360 spin' } } };
export const fresh = (k, x, z, y, yaw) => ({ k, x, z, y, yaw, v: 0, vy: 0, air: 0, st: 'idle', t: 0, pt: 0, push: 0, lean: 0, pitch: 0, slope: 0, up: 0, trick: null, land: 0, stance: 1, grind: null, ev: [], dist: 0, crouch: 0, steer: 0, half: 0 });
const G = 12.5;
/** One step. inp: {push, brake, steer (-1 right, 1 left), jump, trick, spin}. env: {h(x, z, y), drag(x, z), rails}. What happened is left in s.ev. */
export function stepBoard(s, inp, dt, env) {
  const K = KIND[s.k]; s.t += dt; s.steer = lerp(s.steer, inp.steer || 0, Math.min(1, dt * 9)); s.land = Math.max(0, s.land - dt); s.half = Math.max(0, s.half - dt * 2.6); if (s.push > 0) s.push = Math.max(0, s.push - dt); const T = s.trick;
  if (T) { T.t += dt; if (T.turn) s.spin = T.turn * smooth(T.t / T.len) * T.dir; if (T.t >= T.len) { if (T.id === '180') s.stance *= -1; s.spin = 0; s.done = T; s.trick = null; } }
  if (s.grind) {
    const g = s.grind, r = g.r, L = Math.hypot(r.b[0] - r.a[0], r.b[1] - r.a[1]); g.u += g.dir * s.v * dt; s.v = Math.max(1.2, s.v - .7 * dt); const k = clamp(g.u / L, 0, 1); s.x = lerp(r.a[0], r.b[0], k); s.z = lerp(r.a[1], r.b[1], k); s.y = r.y; s.yaw = wrapPi(Math.atan2(r.b[0] - r.a[0], r.b[1] - r.a[1]) + (g.dir < 0 ? Math.PI : 0)); s.dist += s.v * dt; g.t += dt; s.st = 'grind'; s.lean = Math.sin(s.t * 9) * .05; s.pitch = 0;
    if (g.u <= 0 || g.u >= L || inp.jump) { s.vy = inp.jump ? K.jump * .8 : .6; s.air = .01; s.ev.push(['grind', g.t]); s.grind = null; s.off = .35; } return s;
  }
  s.off = Math.max(0, (s.off || 0) - dt); const x0 = s.x, z0 = s.z, y0 = s.y;
  if (!s.air) {
    const rate = s.v < .4 ? 1.5 : clamp(K.turn + .7 - s.v * .22, .95, K.turn); s.yaw = wrapPi(s.yaw + s.steer * rate * dt); s.lean = lerp(s.lean, -s.steer * .3 * clamp(s.v / 3, 0, 1), Math.min(1, dt * 7));
    if (inp.push && !inp.brake && s.pt <= 0 && s.v < K.max && !s.land) { s.push = .56; s.pt = K.every; s.ev.push(['push']); } s.pt = Math.max(0, s.pt - dt); if (s.push > .16 && s.push < .42) s.v += K.push / .26 * dt * clamp((K.max + .6 - s.v) / 2.2, 0, 1);
    const dr = env.drag ? env.drag(s.x, s.z) : 0; if (Math.abs(s.slope) > .012) s.v -= 9.8 * .8 * s.slope / Math.hypot(1, s.slope) * dt; s.v -= Math.min(Math.abs(s.v), (.17 + dr * (1 + Math.abs(s.v) * .9) + .011 * s.v * s.v + Math.abs(s.steer) * .12) * dt) * Math.sign(s.v || 1); if (inp.brake) s.v = Math.max(0, s.v - 5.2 * dt);
    if (s.v < -.05) { s.v = -s.v; s.yaw = wrapPi(s.yaw + Math.PI); s.half = 1; s.slope = -s.slope; s.stance *= -1; } s.v = clamp(s.v, 0, 13); s.crouch = lerp(s.crouch, s.land > 0 ? .8 : inp.brake ? .35 : s.v > 4.6 ? .4 : .12, Math.min(1, dt * 10));
    if (inp.jump) { s.vy = K.jump + clamp(s.up, 0, 2.4) * .7; s.air = .001; s.y += .03; s.push = 0; s.ev.push(['jump']); }
  } else { s.yaw = wrapPi(s.yaw + s.steer * .9 * dt); s.lean = lerp(s.lean, 0, Math.min(1, dt * 5)); s.crouch = lerp(s.crouch, .75, Math.min(1, dt * 9)); if (!s.trick && !s.land && s.vy > -2.2) for (const k of ['trick', 'spin']) if (inp[k]) { const q = TRICKS[s.k][k]; s.trick = { ...q, t: 0, dir: s.steer < -.2 ? -1 : 1 }; s.ev.push(['start', q.id]); break; } }
  s.x += Math.sin(s.yaw) * s.v * dt; s.z += Math.cos(s.yaw) * s.v * dt; const run = s.v * dt, g = env.h(s.x, s.z, s.y); 
  if (!s.air) {
    const d = g - y0; if (d > .02 && d / Math.max(run, 1e-4) > 1.5) { if (d < .2 && s.v > .5) { s.v *= .62; s.y = g; s.ev.push(['kerb', s.v]); s.up = 0; s.slope = 0; } else { s.x = x0; s.z = z0; const v = s.v; s.v = 0; s.ev.push(['hit', v]); } }
    else if (d < -.07 - run * 1.25 || s.up > 1 && d / Math.max(run, 1e-4) < s.slope - .45) { s.air = .001; s.vy = clamp(s.up, -1, 4.8); }
    else { const k = run > 1e-4 ? clamp(d / run, -1.5, 1.5) : s.slope; s.slope = lerp(s.slope, run > .002 ? k : s.slope, Math.min(1, dt * 22)); s.up = s.slope * s.v; s.y = g; }
    if (!s.air) { const f = K.wb, a = env.h(s.x + Math.sin(s.yaw) * f, s.z + Math.cos(s.yaw) * f, s.y), b = env.h(s.x - Math.sin(s.yaw) * f, s.z - Math.cos(s.yaw) * f, s.y), p = Math.abs(a - b) < .8 ? -Math.atan2(a - b, 2 * f) : 0; s.pitch = lerp(s.pitch, p, Math.min(1, dt * 16)); if (s.v < .06 && !inp.push && Math.abs(s.slope) < .03) s.slope = 0; }
  }
  if (s.air) {
    s.air += dt; s.vy -= G * dt; s.y += s.vy * dt; s.pitch = lerp(s.pitch, clamp(-s.vy * .06, -.35, .3), Math.min(1, dt * 7));
    if (!s.off && s.vy < .4 && s.v > 1.4) for (const r of env.rails || []) { const ax = r.b[0] - r.a[0], az = r.b[1] - r.a[1], L = Math.hypot(ax, az), u = ((s.x - r.a[0]) * ax + (s.z - r.a[1]) * az) / L, w = Math.abs((s.x - r.a[0]) * az - (s.z - r.a[1]) * ax) / L, al = (Math.sin(s.yaw) * ax + Math.cos(s.yaw) * az) / L; if (u < 0 || u > L || w > .34 || s.y < r.y - .16 || s.y > r.y + .3 || Math.abs(al) < .7) continue; s.grind = { r, u, dir: Math.sign(al), t: 0 }; s.air = 0; s.vy = 0; if (s.trick) { s.trick = null; s.spin = 0; } s.ev.push(['rail']); return s; }
    if (s.y <= g) { const hit = -s.vy, T2 = s.trick; s.y = g; s.airTime = s.air; s.air = 0; s.vy = 0; s.up = 0; s.slope = 0; s.land = .3; if (T2 && T2.t < T2.len * .84) { s.trick = null; s.spin = 0; s.ev.push(['fall', s.v]); } else { if (T2) { s.done = T2; if (T2.id === '180') s.stance *= -1; s.trick = null; s.spin = 0; } if (hit > 8.5) s.ev.push(['fall', s.v]); else s.ev.push(['land', hit, s.done?.id || null, s.airTime]); } s.done = null; }
  }
  s.dist += run; s.st = s.air ? s.trick ? 'trick' : 'jump' : s.land > .12 ? 'land' : s.push > 0 ? 'push' : inp.brake && s.v > .1 ? 'brake' : s.v < .12 ? 'idle' : Math.abs(s.steer) > .3 ? 'turn' : 'cruise'; return s;
}
const smooth = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };

/** What people.js needs to stand somebody on a board: everything in the frame of the board, [to its left, up, forward]. */
export function stand(s, t = s.t, k = 1) {
  const K = KIND[s.k], D = K.deck, e = s.stance, T = s.trick, cr = s.crouch, p = s.push > 0 ? 1 - s.push / .56 : 0, q = T ? Math.sin(Math.PI * clamp(T.t / T.len, 0, 1)) : 0, bal = Math.sin(t * 2.3) * .02, tuck = s.air ? .09 + q * .15 : 0; let turn, L, R, hy = -.02 - cr * .24 + D, lean = .06 + cr * .5, arms = null, hands = null;
  if (s.k === 'skate') {
    turn = -1.28 * e; const front = [.02 * e, D + tuck, .2], back = [.0, D + tuck, -.22]; if (T?.id === 'flip') { front[0] += .16 * q * e; front[1] += .05 * q; } arms = { z: .5 + cr * .5 + (s.air ? .35 : 0) + Math.abs(s.lean), x: -.1 + bal * 3 };
    if (p) { const a = p < .2 ? p / .2 : p > .8 ? (1 - p) / .2 : 1, w = clamp((p - .16) / .56, 0, 1), up = p < .2 || p > .74 ? .12 : 0; turn = lerp(turn, -.3 * e, a); back[0] = lerp(back[0], -.2 * e, a); back[1] = lerp(back[1], up, a); back[2] = lerp(back[2], .3 - w * .78, a); hy -= .07 * a; lean += .2 * a; arms = { z: .28, x: Math.sin(w * Math.PI * 1.2) * .55 }; }
    [L, R] = e > 0 ? [front, back] : [back, front];
  } else {
    turn = -.22 * e; const front = [.035 * e, D + tuck, .1], back = [-.03 * e, D + tuck, -.17]; const st = s.steer * .5; hands = [1, -1].map(h => [Math.cos(st) * .235 * h - Math.sin(st) * .02, .925 + D * .2, .36 + Math.sin(st) * -.235 * h]); lean = .2 + cr * .45; hy -= .03;
    if (p) { const a = p < .2 ? p / .2 : p > .8 ? (1 - p) / .2 : 1, w = clamp((p - .14) / .58, 0, 1), up = p < .18 || p > .74 ? .13 : 0; back[0] = lerp(back[0], -.2 * e, a); back[1] = lerp(back[1], up, a); back[2] = lerp(back[2], .32 - w * .85, a); hy -= .06 * a; lean += .12 * a; }
    if (T?.id === 'whip') { front[1] += .16 * q; back[1] += .16 * q; }
    [L, R] = e > 0 ? [front, back] : [back, front];
  }
  return { board: { c: s, pitch: s.pitch, roll: s.lean + bal * (s.v < .3 ? .6 : .3), spin: (s.spin || 0) + (s.half ? s.half * Math.PI : 0), turn, hy, lean, L, R, arms, hands, k }, t };
}
/** Meshes: grey and black parts keep their colour, the rest takes the tint of each board. */
export class BoardMeshes {
  constructor(scene, cap = 14) {
    const W = [1, 1, 1], G1 = '#9aa0a4', G2 = '#5a5f63', BK = '#1c1d1f', D = .09, D2 = .07, mk = (m, tint) => { const q = new THREE.InstancedMesh(m.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: tint ? .05 : .25 }), cap); q.castShadow = true; q.frustumCulled = false; q.count = 0; if (tint) q.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3); scene.add(q); return q; };
    const deck = new Mesher().box(W, 0, D, 0, .2, .014, .56), dn = new Mesher().box(BK, 0, D + .0085, 0, .196, .004, .56); for (const s of [1, -1]) { deck.box(W, 0, D + .007, s * .3, .196, .014, .09).box(W, 0, D + .021, s * .345, .186, .014, .07).cyl(W, 0, D + .021, s * .37, .09, .09, .014, 18); dn.box(BK, 0, D + .0155, s * .3, .192, .004, .09).box(BK, 0, D + .0295, s * .345, .182, .004, .07).cyl(BK, 0, D + .0345, s * .37, .087, .087, .003, 18).box(G1, 0, .058, s * .21, .1, .03, .05).bar(G1, [-.085, .03, s * .21], [.085, .03, s * .21], .008); for (const e of [1, -1]) deck.cyl(W, e * .088, .028, s * .21, .028, .028, .034, 12, 0, 0, Math.PI / 2); }
    const sd = new Mesher().box(W, 0, D2, -.06, .115, .022, .5).box(W, 0, D2 + .012, .2, .06, .03, .06).cyl(W, 0, .052, -.36, .052, .052, .026, 18, 0, 0, Math.PI / 2), sn = new Mesher().box(BK, 0, D2 + .0125, -.07, .108, .004, .44).cyl(G1, 0, .052, -.36, .02, .02, .032, 10, 0, 0, Math.PI / 2).box(G2, 0, .108, -.36, .034, .01, .09, 0, 0);
    // Front: stem, bar, grips and wheel, in the frame of the steering axis at z = .3.
    const fn = new Mesher().bar(G1, [0, .06, .02], [0, .9, .055], .017).bar(G1, [-.27, .92, .056], [.27, .92, .056], .013).bar(G1, [0, .15, .02], [0, .15, .02], .024).cyl(G2, 0, .14, .022, .025, .025, .07, 12).cyl(G1, 0, .052, .03, .02, .02, .034, 10, 0, 0, Math.PI / 2); for (const e of [1, -1]) fn.box(G1, e * .02, .085, .026, .006, .085, .022); const ft = new Mesher().cyl(W, 0, .052, .03, .052, .052, .026, 18, 0, 0, Math.PI / 2); for (const e of [1, -1]) ft.bar(W, [e * .16, .92, .056], [e * .285, .92, .056], .019);
    this.p = { deck: mk(deck, 1), dn: mk(dn, 0), sd: mk(sd, 1), sn: mk(sn, 0), fn: mk(fn, 0), ft: mk(ft, 1) }; this.cap = cap; this.c = new THREE.Color(); this.m = new THREE.Matrix4(); this.a = new THREE.Matrix4(); this.e = new THREE.Euler(); this.q = new THREE.Quaternion(); this.i = new THREE.Vector3(1, 1, 1); this.v = new THREE.Vector3();
  }
  begin() { for (const k in this.p) this.p[k].count = 0; }
  put(p, m, col) { const q = this.p[p]; if (q.count >= this.cap) return; if (q.instanceColor && col) q.setColorAt(q.count, col); q.setMatrixAt(q.count++, m); }
  /** s: a board from stepBoard, or anything with {k, x, y, z, yaw}. */
  add(s, tint) {
    const col = this.c.set(TINTS[tint]?.[2] || '#ffffff'), T = s.trick, a = T ? smooth(T.t / T.len) : 0, q = T ? Math.sin(Math.PI * clamp(T.t / T.len, 0, 1)) : 0; this.q.setFromEuler(this.e.set(s.pitch || 0, s.yaw + (s.spin || 0) + (s.half ? s.half * Math.PI : 0), s.lie ? 1.35 : (s.lean || 0) * .7, 'YXZ')); const B = this.m.compose(this.v.set(s.x, s.y + (s.air ? .05 + q * .1 : 0) + (s.lie ? .1 : 0), s.z), this.q, this.i).clone(), A = this.a;
    if (s.k === 'skate') { if (T?.id === 'flip') B.multiply(A.makeTranslation(0, .09, 0)).multiply(A.makeRotationZ(a * Math.PI * 2 * (T.dir || 1))).multiply(A.makeTranslation(0, -.09, 0)); this.put('deck', B, col); this.put('dn', B); return; }
    const F = B.clone().multiply(A.makeTranslation(0, 0, .3)).multiply(A.makeRotationY((s.steer || 0) * .5)); this.put('fn', F); this.put('ft', F, col); if (T?.id === 'whip') B.multiply(A.makeTranslation(0, 0, .3)).multiply(A.makeRotationY(a * Math.PI * 2 * (T.dir || 1))).multiply(A.makeTranslation(0, 0, -.3)); this.put('sd', B, col); this.put('sn', B);
  }
  end() { for (const k in this.p) { const q = this.p[k]; q.visible = q.count > 0; q.instanceMatrix.needsUpdate = true; if (q.instanceColor) q.instanceColor.needsUpdate = true; } }
}

/** The player on a board. Same contract as Swim: tick() returns true while it moves the player. */
export class Boards {
  /** h: {P, W, G, cs, L, toast, audio, height(x, z, y), drag(x, z), block(P), resolve(P), knock(vx, vz), rails(), touch(), pad()} */
  constructor(h) { this.h = h; this.s = null; this.drop = null; this.tint = 'rojo'; this.combo = 0; this.log = {}; this.last = null; }
  get on() { return !!this.s; }
  reset(d) { this.s = null; this.drop = null; this.last = null; this.h.G.board = { tint: { skate: 'rojo', scooter: 'azul', ...(d?.tint && typeof d.tint === 'object' ? d.tint : {}) }, best: { ...(d?.best || {}) }, tricks: { ...(d?.tricks || {}) }, km: +d?.km || 0 }; for (const k in this.h.G.board.tint) if (!TINTS[this.h.G.board.tint[k]]) this.h.G.board.tint[k] = 'rojo'; }
  snapshot() { const b = this.h.G.board; return b ? { ...b, km: +(b.km).toFixed(3) } : undefined; }
  /** lent: colour of a board that is not the player's; it goes away when the lesson ends. */
  mount(k, lent) { const { P, G, L, toast, audio } = this.h; if (P.car || G.room || G.lock || P.tumble) return false; this.lent = lent || null; this.tint = lent || G.board.tint[k]; this.s = fresh(k, P.x, P.z, P.y, P.yaw); this.s.v = Math.min(3, P.v || 0); this.w = 0; this.drop = null; P.anim = null; audio.board?.('grab'); toast(L(KIND[k].es, KIND[k].en), this.help()); return true; }
  help() { const { L } = this.h; return this.h.touch() ? L('Impulso, frenar, saltar y, en el aire, los dos botones de truco', 'Push, brake, jump and, in the air, the two trick buttons') : this.h.pad() ? L('Palanca adelante: impulso. Saltar y, en el aire, X o Y para los trucos', 'Stick forward: push. Jump and, in the air, X or Y for the tricks') : L('W impulso, S freno, Espacio salto; en el aire, Q truco y R giro. F para bajarte', 'W push, S brake, Space jump; in the air, Q trick and R spin. F to get off'); }
  stop(fell) { const s = this.s, { P } = this.h; if (!s) return; this.s = null; P.pose = null; P.air = 0; P.vy = 0; P.v = fell ? 0 : Math.min(1.5, s.v); P.y = s.y; P.yaw = s.yaw; P.crouch = 0; this.last = s; if (fell) this.drop = { ...fresh(s.k, s.x + Math.sin(s.yaw) * .9, s.z + Math.cos(s.yaw) * .9, s.y, s.yaw + 1), lie: 1, tint: this.tint, lent: this.lent, r: 0, v: Math.min(2.5, s.v) }; else if (!this.lent) this.h.audio.board?.('grab'); }
  /** A board on the ground after a fall: it rolls to a stop, and it can be picked up again. */
  idle(dt) { const d = this.drop, { P } = this.h; if (!d) return null; if (d.v > .05) { d.x += Math.sin(d.yaw) * d.v * dt; d.z += Math.cos(d.yaw) * d.v * dt; d.v *= Math.exp(-3 * dt); d.y = this.h.height(d.x, d.z, d.y + .4); } const l = Math.hypot(P.x - d.x, P.z - d.z); if (l > 70) this.drop = null; return !P.tumble && !P.car && l < 1.9 ? d : null; }
  tick(dt, key, press, pad, lock) {
    const s = this.s, { P, G, L, toast, audio, cs } = this.h; if (!s) return false; const b = pad.on && !pad.byTouch && pad.device === 'pad', px = pad.on ? pad.x : 0, py = pad.on ? pad.y : 0, inp = { push: !!(key.KeyW || key.ArrowUp || py < -.45), brake: !!(key.KeyS || key.ArrowDown || py > .6), steer: clamp((key.KeyA || key.ArrowLeft ? 1 : 0) - (key.KeyD || key.ArrowRight ? 1 : 0) - px, -1, 1), jump: !!press.Space, trick: !!(press.KeyQ || b && pad.down[2]), spin: !!(press.KeyR || b && pad.down[3]) };
    if (lock) inp.push = inp.jump = false, inp.brake = true; if (press.KeyF && !(b && pad.down[3] && s.air)) { press.KeyF = 0; if (!s.air && !s.grind) { this.stop(); return false; } } press.Space = press.KeyQ = press.KeyR = 0; this.w = Math.min(1, this.w + dt * 4);
    const n = Math.max(1, Math.ceil(dt / .017)), env = this.env ||= { h: (x, z, y) => this.h.height(x, z, y + .3), drag: this.h.drag, get rails() { return this.of(); }, of: this.h.rails };
    for (let i = 0; i < n; i++) { stepBoard(s, inp, dt / n, env); inp.jump = inp.trick = inp.spin = false; const q = { x: s.x, z: s.z }; if (!s.grind) { P.x = s.x; P.z = s.z; this.h.resolve(P, s.y); this.h.block(P, s.y); const dx = P.x - q.x, dz = P.z - q.z, d = Math.hypot(dx, dz); if (d > 1e-4) { s.x = P.x; s.z = P.z; const into = -(dx * Math.sin(s.yaw) + dz * Math.cos(s.yaw)) / d; if (into > .15) { const v = s.v; s.v *= Math.max(0, 1 - into * 1.1); if (v * into > 3.2) s.ev.push(['fall', v]); else if (v * into > 1) s.ev.push(['hit', v * into]); } } } }
    G.board.km += s.v * dt / 1000; Object.assign(P, { x: s.x, z: s.z, y: s.y, v: s.v, yaw: s.yaw, vy: s.vy, air: 0, slope: 0, lean: 0 }); if (cs.idle > 1.1 && s.v > 1.2 && !s.air) cs.yaw = wrapPi(cs.yaw + wrapPi(s.yaw - cs.yaw) * Math.min(1, dt * 2.6));
    for (const [e, a, id, t] of s.ev.splice(0)) {
      if (e === 'push') audio.board?.('push'); else if (e === 'jump') audio.board?.('pop'); else if (e === 'kerb' || e === 'hit') audio.board?.('hit', a); else if (e === 'rail') audio.board?.('rail');
      else if (e === 'land') { audio.board?.('land', a); const q = id && Object.values(TRICKS[s.k]).find(w => w.id === id); if (q) { G.board.tricks[id] = (G.board.tricks[id] || 0) + 1; this.score = { id, at: G.time, air: t }; toast(L(q.es, q.en), L(`Bien caído. Llevas ${G.board.tricks[id]}`, `Clean landing. That makes ${G.board.tricks[id]}`)); } else this.score = { id: 'jump', at: G.time, air: t }; } else if (e === 'grind' && a > .25) { this.score = { id: 'grind', at: G.time, air: a }; G.board.tricks.grind = (G.board.tricks.grind || 0) + 1; toast(L('Bordillo', 'Ledge slide'), `${a.toFixed(1)} s`); }
      
      if (e === 'fall' || e === 'hit' && a > 3.2) { const v = Math.max(1.5, a); audio.board?.('fall'); P.hp = Math.max(8, P.hp - Math.max(0, a - 2) * 1.6); this.falls = (this.falls || 0) + 1; this.stop(true); this.h.knock(Math.sin(s.yaw) * v * .8, Math.cos(s.yaw) * v * .8); return true; }
    }
    audio.boardRoll?.(s.air || s.grind ? 0 : s.v, s.k, s.grind ? 1 : 0); P.pose = stand(s, G.time, this.w); return true;
  }
}
