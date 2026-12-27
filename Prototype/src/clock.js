// How fast the city's clock runs. Day and night have their own length, chosen by the player, and the change between them is gradual at dawn and at dusk.
export const DAY = [7.5, 20.5];                                        // hours of daylight used by the lighting
/** Real minutes of day and night for each setting. */
export const PACES = { short: { day: 10, night: 5 }, normal: { day: 20, night: 10 }, long: { day: 40, night: 20 }, real: { day: 780, night: 660 } };
const ramp = (h, a) => { const u = Math.min(1, Math.max(0, (h - a + .5))); return u * u * (3 - 2 * u); };
/** 1 in full day, 0 in full night. */
export const daylight = h => ramp(h, DAY[0]) * (1 - ramp(h, DAY[1]));
/** Game hours that pass in one real second at hour h. */
export function rate(h, pace = 'normal') { const p = PACES[pace] || PACES.normal, d = DAY[1] - DAY[0], a = d / (p.day * 60), b = (24 - d) / (p.night * 60), k = daylight(((h % 24) + 24) % 24); return 1 / (k / a + (1 - k) / b); }
