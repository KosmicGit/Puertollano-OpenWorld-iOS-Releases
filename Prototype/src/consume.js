// Things the player eats, drinks or smokes with the object in the hand, and the effects that last: one system for all of them.
// The rules (which effect, how long, what is refused) have no rendering and are covered by Tests/unit.mjs.
import * as THREE from 'three';
import { ITEMS } from './economy.js';
import { itemGeo, handGeo } from './items3d.js';
import { inHand } from './people.js';

/** Lasting effects. t: seconds of play. speed: factor on the running pace. drain: factor on the stamina spent when running. */
export const EFFECT = {
  coffee: { t: 300, speed: 1.12, drain: .95, es: 'Café', en: 'Coffee', say: ['Corres un 12 % más', 'You run 12% faster'] },
  smoke: { t: 300, speed: .88, drain: 1.35, es: 'Tabaco', en: 'Tobacco', say: ['Corres menos y te cansas antes', 'You run slower and tire sooner'] }
};
export const effectOf = id => ITEMS[id]?.caf ? 'coffee' : ITEMS[id]?.smk ? 'smoke' : '';
/** Starts an effect or takes it back to its full time. Two coffees never add up. Returns 'new', 'again' or ''. */
export function begin(fx, k) { if (!EFFECT[k]) return ''; const was = fx[k] > 0; fx[k] = EFFECT[k].t; return was ? 'again' : 'new'; }
/** Runs the clocks down. Returns the effects that have just ended. */
export function tickFx(fx, dt) { const end = []; for (const k in fx) { fx[k] -= dt; if (!(fx[k] > 0)) { delete fx[k]; end.push(k); } } return end; }
export function mods(fx) { let speed = 1, drain = 1; for (const k in fx || {}) if (fx[k] > 0 && EFFECT[k]) { speed += EFFECT[k].speed - 1; drain *= EFFECT[k].drain; } return { speed, drain }; }
/** Effects read from a save: unknown names and impossible times are dropped. */
export function readFx(d) { const o = {}; for (const k in d || {}) if (EFFECT[k] && d[k] > 0) o[k] = Math.min(EFFECT[k].t, +d[k]); return o; }
/** One cigarette out of a pack: the open pack keeps its count, and the item goes away with the last one. */
export function fromPack(inv, open, id) { const n = ITEMS[id]?.smk?.n || 1; if (!inv[id]) return -1; const left = (open[id] || n) - 1; if (left <= 0) { delete open[id]; if (--inv[id] <= 0) delete inv[id]; return 0; } open[id] = left; return left; }
/** What keeps the player from smoking here and now, or nothing. */
export function smokeRefusal(inv, id, inside, car) { if (inside) return ['Aquí dentro no se puede fumar', 'No smoking indoors']; if (car) return ['En el coche no', 'Not in the car']; if (id === 'picadura' && !inv.papel_liar) return ['Te falta papel de liar', 'You need rolling papers']; if (!inv.mechero && !inv.cerillas) return ['Te falta fuego: compra un mechero o cerillas', 'You need a light: buy a lighter or matches']; return null; }

const smooth = k => k * k * (3 - 2 * k), cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const M = new THREE.Matrix4(), V = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1);

export class Consume {
  /** h: {G, P, L, toast, audio, cam, first(), hand()} */
  constructor(h, scene) {
    this.h = h; this.mesh = new THREE.Mesh(itemGeo('cafe'), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .05 })); this.mesh.matrixAutoUpdate = false; this.mesh.visible = false; this.mesh.castShadow = true; scene.add(this.mesh);
    this.tip = new THREE.Mesh(new THREE.SphereGeometry(.0052, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff7a2a })); this.tip.visible = false; scene.add(this.tip);
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, 'rgba(225,228,230,.55)'); q.addColorStop(.5, 'rgba(215,219,222,.2)'); q.addColorStop(1, 'rgba(210,214,218,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); const m = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: .95, depthWrite: false }); this.haze = new THREE.InstancedMesh(new THREE.PlaneGeometry(3, 3), m, 64); this.haze.frustumCulled = false; this.haze.count = 0; scene.add(this.haze); this.puffs = [];
  }
  get on() { return this.h.P.held || null; }
  /** Takes something in the hand. done: applies its effect, once, at the first sip or puff. */
  start(id, done, first = 0) { const { P, G } = this.h, I = ITEMS[id]; this.finish(); const smk = !!I.smk; P.held = { id: smk ? 'cigarro' : id, src: id, smk, n: smk ? Math.round((I.smk.len || 38) / 4.4) : first ? 4 : 4, i: 0, t: 0, wait: smk ? 1.9 : first ? 1.2 : .55, k: 0, done, light: smk }; G.bagT = 0; if (smk) this.h.audio.item('lighter'); }
  /** Puts it away or throws it. An effect that was still to come is given: nothing paid for is lost. */
  finish() { const { P } = this.h, o = P.held; if (!o) return; P.held = null; o.done?.(); o.done = null; this.mesh.visible = this.tip.visible = false; }
  tick(dt) {
    this.air(dt); const { P, audio } = this.h, o = P.held; if (!o) return; o.t += dt; if (P.car || P.tumble || P.anim) return this.finish(); if (P.v > 4.6 && !(o.k > 0)) return;
    if (o.wait > 0) { o.wait -= dt; if (o.light && o.t > 1.1 && !o.lit) { o.lit = 1; o.done?.(); o.done = null; this.puff(.5); } return; }
    const len = o.smk ? 1.5 : 1.35; if (!o.k) { o.k = 1e-4; if (!o.smk) audio.item('sip'); } o.k += dt / len;
    if (o.k > .62 && !o.hit) { o.hit = 1; if (o.done) { o.done(); o.done = null; } } if (o.k >= 1) { if (o.smk) this.puff(1); o.k = 0; o.hit = 0; o.i++; o.wait = o.smk ? 2.6 + Math.random() * 1.2 : 2.3 + Math.random() * 1.4; if (o.i >= o.n) { audio.item(o.smk ? 'butt' : 'bin'); this.finish(); } }
  }
  /** Values for the figure: how far the hand is on its way to the mouth. */
  pose() { const o = this.on; if (!o) return null; const u = o.k ? smooth(cl(o.k < .5 ? o.k / .32 : (1 - o.k) / .32)) : 0; if (o.light && o.wait > 0) { const a = smooth(cl(o.t / .45)) * (1 - smooth(cl((o.t - 1.45) / .4))); return { smokes: 1, sip: a, lights: a }; } return o.smk ? { smokes: 1, sip: u } : { carry: smooth(cl(o.t / .35)), sip: u }; }
  draw(J, first) {
    const o = this.on, m = this.mesh; if (!o) { m.visible = this.tip.visible = false; return; } const u = this.pose().sip || 0; m.visible = true; m.geometry = handGeo(o.id);
    if (first) { const c = this.h.cam(); m.matrix.copy(c.matrixWorld).multiply(M.makeRotationX(u * .9).setPosition(.2 - u * .15, -.27 + u * .12, -.5 + u * .06)); } else { inHand(m.matrix, J[1], J[7], !!o.smk, u); if (!o.smk) { const b = m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox); m.matrix.multiply(M.makeTranslation(0, .052 - b.max.y, 0)); } } m.matrixWorldNeedsUpdate = true;
    if (o.smk && o.lit) { const L = .078 * (1 - o.i / (o.n + 2)) + .004; V.set(0, L, 0).applyMatrix4(m.matrix); this.tip.position.copy(V); this.tip.visible = true; this.tip.material.color.setRGB(1.4 + u * 2, .42 + u * .5, .12); if (Math.random() < .08) this.add(V.x, V.y, V.z, .008, .16, .2); } else this.tip.visible = false;
  }
  /** Breath of smoke in front of the mouth. */
  puff(k, p = this.h.P) { const y = p.y + 1.56 * (p.L?.k || 1), s = Math.sin(p.yaw), c = Math.cos(p.yaw); for (let i = 0; i < 5 * k; i++) this.add(p.x + s * .13, y, p.z + c * .13, .012 + Math.random() * .014, .1, .42, s * (.45 + Math.random() * .25), c * (.45 + Math.random() * .25)); }
  add(x, y, z, r, up, grow, vx = 0, vz = 0) { if (this.puffs.length > 62) this.puffs.shift(); this.puffs.push({ x, y, z, r, up, grow, vx: vx + (Math.random() - .5) * .05, vz: vz + (Math.random() - .5) * .05, t: 0, life: 1.3 + Math.random() * 1.1 }); }
  air(dt) { const P = this.puffs; for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt; if (p.t > p.life) { P.splice(i, 1); continue; } const d = Math.exp(-dt * 1.9); p.vx *= d; p.vz *= d; p.x += (p.vx + .05) * dt; p.z += p.vz * dt; p.y += p.up * dt; } this.haze.count = P.length; P.forEach((p, i) => { const u = p.t / p.life, r = (p.r + p.grow * .16 * u) * Math.sin(Math.PI * (.12 + u * .88)); this.haze.setMatrixAt(i, M.compose(V.set(p.x, p.y, p.z), this.h.cam().quaternion, S.set(r, r, r))); }); if (P.length) this.haze.instanceMatrix.needsUpdate = true; }
  /** Icons with the time left, for the screen. */
  chips() { const f = this.h.G.fx || {}, L = this.h.L; return Object.keys(f).filter(k => EFFECT[k]).map(k => ({ k, n: L(EFFECT[k].es, EFFECT[k].en), say: L(...EFFECT[k].say), t: f[k], u: f[k] / EFFECT[k].t, bad: EFFECT[k].speed < 1 })); }
}
