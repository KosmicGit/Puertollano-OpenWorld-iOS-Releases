// Number plates and words painted on vehicles. One texture shared by the nearest vehicles; each one keeps its own number for as long as it exists, and the player's
// keep theirs in the save. The numbers look Spanish (four digits, three letters) but always carry a vowel, which the real series after 2000 never does, so none of
// them can belong to anybody. The words are generic: no crest, badge or number of a real force.
import * as THREE from 'three';
import { TYPES } from './vehicles.js';
import { plateSpots, wordSpots } from './carbody.js';
const LET = 'BCDFGHJKLMNPRSTVWXYZ', VOW = 'AEIOU', rnd = n => { const x = Math.sin(n * 91.7 + 3.1) * 24634.6345; return x - Math.floor(x); };
/** Always the same number for the same seed. */
export function plateFor(seed) { const L = [0, 1, 2].map(i => LET[rnd(seed + i * 5.3) * LET.length | 0]); L[rnd(seed + 40) * 3 | 0] = VOW[rnd(seed + 41) * 5 | 0]; return String(rnd(seed + 9) * 10000 | 0).padStart(4, '0') + ' ' + L.join(''); }
/** Fictional, and shaped as it should. Covered by Tests/unit.mjs. */
export const plateOk = p => /^\d{4} [A-Z]{3}$/.test(p) && /[AEIOU]/.test(p.slice(5));
const COLS = 4, ROWS = 16, N = COLS * ROWS, W = 1024, H = 512, CW = W / COLS, CH = H / ROWS, WORDS = { nat: ['POLICÍA', '#f2f4f5', null], loc: ['POLICÍA LOCAL', '#1d3f7a', null], rur: ['GUARDIA RURAL', '#f2f4f5', null], amb: ['AMBULANCIA', '#c2412a', null], fire: ['BOMBEROS', '#f4f1e6', null], bus: ['BUS URBANO', '#f4efe2', null], taxi: ['PUERTO RIDE', '#14171a', '#f3b43f'] };
const WK = Object.keys(WORDS);
export class Plates {
  constructor(scene) {
    const c = this.cv = document.createElement('canvas'); c.width = W; c.height = H; this.g = c.getContext('2d'); this.tx = new THREE.CanvasTexture(c); this.tx.colorSpace = THREE.SRGBColorSpace; this.tx.anisotropy = 4; this.slots = new Map(); this.free = [...Array(N - WK.length).keys()].map(i => i + WK.length); WK.forEach((k, i) => this.word(i, WORDS[k]));
    this.max = 160; const G = this.geo = new THREE.BufferGeometry(); this.P = new Float32Array(this.max * 12); this.U = new Float32Array(this.max * 8); this.Nn = new Float32Array(this.max * 12); const I = []; for (let i = 0; i < this.max; i++) I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); G.setIndex(I); for (const [n, a, s] of [['position', this.P, 3], ['normal', this.Nn, 3], ['uv', this.U, 2]]) { const b = new THREE.BufferAttribute(a, s); b.setUsage(THREE.DynamicDrawUsage); G.setAttribute(n, b); }
    this.m = new THREE.Mesh(G, new THREE.MeshStandardMaterial({ map: this.tx, roughness: .5, transparent: true, alphaTest: .35, side: THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: -2 })); this.m.frustumCulled = false; scene.add(this.m);
  }
  cell(i) { return [i % COLS * CW, (i / COLS | 0) * CH]; }
  word(i, [t, c, bg]) { const g = this.g, [x, y] = this.cell(i); g.clearRect(x, y, CW, CH); if (bg) { g.fillStyle = bg; g.fillRect(x + 1, y + 1, CW - 2, CH - 2); } g.fillStyle = c; g.font = '800 27px Saira, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(t).width, k = Math.min(1.35, (CW - 12) / w); g.save(); g.translate(x + CW / 2, y + CH / 2 + 2); g.scale(k, 1); g.fillText(t, 0, 0); g.restore(); this.tx.needsUpdate = true; }
  plate(i, t) { const g = this.g, [x, y] = this.cell(i); g.fillStyle = '#17181a'; g.fillRect(x, y, CW, CH); g.fillStyle = '#f3f3ee'; g.fillRect(x + 3, y + 2, CW - 6, CH - 4); g.fillStyle = '#1f4aa0'; g.fillRect(x + 3, y + 2, 24, CH - 4); g.fillStyle = '#f3d23c'; g.font = '700 13px Saira, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P', x + 15, y + CH - 10); g.fillStyle = '#17181a'; g.font = '700 28px Saira, Arial, sans-serif'; g.fillText(t, x + CW / 2 + 12, y + CH / 2 + 2); this.tx.needsUpdate = true; }
  slot(t) { let s = this.slots.get(t); if (s) { s.used = this.f; return s.i; } let i = this.free.pop(); if (i === undefined) { let old = null; for (const [k, v] of this.slots) if (v.used < this.f && (!old || v.used < old[1].used)) old = [k, v]; if (!old) return -1; this.slots.delete(old[0]); i = old[1].i; } this.plate(i, t); this.slots.set(t, { i, used: this.f }); return i; }
  quad(M, q, i) { const n = this.n; if (n >= this.max || i < 0) return; this.n++; const [cx, cy, cz, w, h, yaw, pitch = 0] = q, c = Math.cos(yaw), s = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), [x0, y0] = this.cell(i), F = [[-1, -1, 0, 1], [1, -1, 1, 1], [1, 1, 1, 0], [-1, 1, 0, 0]]; V.set(s * cp, -sp, c * cp).transformDirection(M); F.forEach(([a, b, u, v], k) => { const X = a * w / 2, Y = b * h / 2, o = n * 12 + k * 3; T.set(cx + X * c + Y * sp * s, cy + Y * cp, cz - X * s + Y * sp * c).applyMatrix4(M); this.P[o] = T.x; this.P[o + 1] = T.y; this.P[o + 2] = T.z; this.Nn[o] = V.x; this.Nn[o + 1] = V.y; this.Nn[o + 2] = V.z; this.U[n * 8 + k * 2] = (x0 + u * CW) / W; this.U[n * 8 + k * 2 + 1] = 1 - (y0 + v * CH) / H; }); }
  /** list: vehicles in sight. Only the closest get plates; words are seen from farther. */
  draw(list, eye) {
    this.f = (this.f || 0) + 1; this.n = 0; const L = []; for (const c of list) { const d = Math.hypot(c.x - eye.x, c.z - eye.z); if (d < 70) L.push([d, c]); } L.sort((a, b) => a[0] - b[0]); let k = 0;
    for (const [d, c] of L) { const T = TYPES[c.type]; M.makeRotationFromEuler(E.set(c.pitch || 0, c.yaw, c.roll || 0, 'YXZ')).setPosition(c.x, c.y + (c.heave || 0) + (c.lift || 0), c.z); if (d < 34 && k++ < 34) { const i = this.slot(c.plate ||= plateFor((c.n ?? (c.x * 7 + c.z * 3)) + 17)); for (const q of SPOTS[c.type]) this.quad(M, q, i); } const w = c.ride ? 'taxi' : T.word; if (w) for (const q of WSPOTS[c.type]) this.quad(M, q, WK.indexOf(w)); }
    this.geo.setDrawRange(0, this.n * 6); this.m.visible = this.n > 0; for (const a of ['position', 'normal', 'uv']) this.geo.attributes[a].needsUpdate = true;
  }
}
const SPOTS = TYPES.map(plateSpots), WSPOTS = TYPES.map(wordSpots), V = new THREE.Vector3(), T = new THREE.Vector3(), M = new THREE.Matrix4(), E = new THREE.Euler();
