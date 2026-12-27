// Short scenes seen by a camera of their own while the game goes on. Any key, click or pad button ends them, they never last long, and they do not exist for whoever
// asks for less movement. The game's own camera takes over exactly where it was.
import { Vector3 } from 'three';
import { clearRay } from './collide.js';
const A = new Vector3(), B = new Vector3();
export class Cine {
  /** h: {cam, L, opt, free(): may a scene start now?, onoff(on)} */
  constructor(h) { this.h = h; this.on = null; const e = this.el = document.createElement('div'); e.id = 'cine'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<i></i><i></i><small></small>'; document.body.append(e); }
  get allowed() { const o = this.h.opt; return o.cine !== false && !o.calm; }
  /** shots: [{max: seconds, until(): ends before, view(t): {from: [x, y, z], at: [x, y, z], fov}}] */
  play(shots, end) { if (this.on || !this.allowed || !this.h.free()) return false; this.on = { shots, i: 0, t: 0, all: 0, end }; this.el.lastChild.textContent = this.h.L('Pulsa cualquier tecla para saltar', 'Press any key to skip'); this.el.classList.add('on'); this.h.onoff?.(true); this.snap = 1; return true; }
  stop() { const o = this.on; if (!o) return; this.on = null; this.el.classList.remove('on'); this.h.onoff?.(false); o.end?.(); }
  frame(dt) {
    const o = this.on; if (!o) return; o.t += dt; o.all += dt; let s = o.shots[o.i]; if (o.t > s.max || s.until?.()) { o.i++; o.t = 0; this.snap = 1; s = o.shots[o.i]; } if (!s || o.all > 14 || !this.h.free()) return this.stop(); const v = s.view(o.t); if (!v) return this.stop();
    const c = this.h.cam; A.set(...v.at); B.set(...v.from); const k = clearRay(A.x, A.y, A.z, B.x, B.y, B.z); if (k < 1) B.lerpVectors(A, B, Math.max(.35, k - .06)); if (this.snap) { this.p = B.clone(); this.a = A.clone(); this.snap = 0; } const f = 1 - Math.exp(-dt * 7); this.p.lerp(B, f); this.a.lerp(A, 1 - Math.exp(-dt * 11)); c.position.copy(this.p); c.lookAt(this.a); if (c.fov !== v.fov) { c.fov = v.fov; c.updateProjectionMatrix(); }
  }
}
