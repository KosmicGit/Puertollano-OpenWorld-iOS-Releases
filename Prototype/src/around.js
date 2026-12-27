// Vehicles as solid things for people on foot. Every car, parked, stopped or moving, is a box on the ground; somebody who would step into one is put back on its
// edge and slides along it towards the corner that is on the way, so nobody walks through bodywork and nobody gets stuck against it. Pure (Tests/unit.mjs).
export const boxOf = (c, T) => ({ x: c.x, z: c.z, y: c.y ?? 0, s: Math.sin(c.yaw), c: Math.cos(c.yaw), hl: T.L / 2 + (T.bike ? -.1 : .04), hw: T.W / 2 + (T.bike ? -.12 : .06), ref: c });
/** Is the point within r of the box? Returns [side, forward] in the frame of the vehicle, or null. */
export function within(b, x, z, r = 0) { const dx = x - b.x, dz = z - b.z; if (dx * dx + dz * dz > (b.hl + r + .5) ** 2) return null; const l = dx * b.c - dz * b.s, f = dx * b.s + dz * b.c; return Math.abs(l) < b.hw + r && Math.abs(f) < b.hl + r ? [l, f] : null; }
/**
 * Moves q = {x, z} out of every box. (tx, tz): where it was going. step: how far it may slide this frame. slide: the way chosen for each vehicle, kept by the caller
 * so that it does not change its mind halfway. Returns the box touched, or null.
 */
export function aroundCars(q, boxes, r, y, tx, tz, step, slide = {}) {
  let hit = null; for (let n = 0; n < 2; n++) for (const b of boxes) {
    if (Math.abs(b.y - y) > 2.2) continue; const p = within(b, q.x, q.z, r); if (!p) continue; let [l, f] = p; const W = b.hw + r, L = b.hl + r, ox = W - Math.abs(l), oz = L - Math.abs(f), dx = tx - b.x, dz = tz - b.z, gl = dx * b.c - dz * b.s, gf = dx * b.s + dz * b.c; hit = b;
    if (slide.b !== b.ref) { slide.b = b.ref; slide.d = 0; }
    const side = ox < oz ? 1 : 2; if (slide.k !== side) { slide.k = side; slide.d = 0; }
    if (ox < oz) { const s = Math.sign(l) || 1; l = s * W; if (Math.sign(gl) !== s || Math.abs(gl) < W) { slide.d ||= Math.abs(gf) > L ? Math.sign(gf) : Math.sign(f + gf * .5) || 1; if (!n) f += slide.d * step; } } else { const s = Math.sign(f) || 1; f = s * L; if (Math.sign(gf) !== s || Math.abs(gf) < L) { slide.d ||= Math.abs(gl) > W ? Math.sign(gl) : Math.sign(l + gl * .5) || 1; if (!n) l += slide.d * step; } }
    q.x = b.x + l * b.c + f * b.s; q.z = b.z - l * b.s + f * b.c;
  } if (!hit) slide.b = null; return hit;
}
