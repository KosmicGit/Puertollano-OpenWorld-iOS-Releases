// Colours and small street cues of the shops. The colours of chains are the ones anybody knows them by; there are no logotypes, emblems or corporate lettering.
// Chains whose colour is not certain are left out on purpose: they keep the neutral sign of their trade.
const LIVERY = [
  // [name, band, lettering, second colour]
  [/^bbva/i, '#0b2c5f', '#ffffff', '#2a7fc0'], [/caixabank/i, '#15181b', '#ffffff', '#1f8fd0'], [/santander/i, '#c8102e', '#ffffff', '#f2efe9'], [/unicaja/i, '#0c6b47', '#ffffff', '#cfd6d2'], [/eurocaja/i, '#1b6a5a', '#ffffff', '#cfd6d2'],
  [/^action$/i, '#1a4fa0', '#ffffff'], [/^burger king$/i, '#5a2a1a', '#f6e6c8', '#c8402a'], [/^mcdonald/i, '#1f4a32', '#f5c033', '#3a2a20'], [/^telepizza/i, '#c5202b', '#ffffff'], [/^dia\b/i, '#d3222a', '#ffffff'], [/^lidl$/i, '#1c4f9c', '#f6d32d'], [/^carrefour/i, '#1d4f96', '#ffffff', '#c8322c'], [/^mercadona/i, '#1f7a4a', '#ffffff'],
  [/^movistar/i, '#0f9fd8', '#ffffff'], [/^orange$/i, '#17191b', '#f58220', '#f58220'], [/^vodafone/i, '#d6141e', '#ffffff'], [/^yoigo$/i, '#5a2a8c', '#ffffff'], [/^tecnocasa$/i, '#0f7a44', '#ffffff'], [/^midas$/i, '#f0c419', '#17191b'], [/^euromaster$/i, '#0f7a44', '#f5d33a'], [/^intersport$/i, '#1a4fa0', '#ffffff', '#c8202c'], [/ford$/i, '#1c3f7c', '#ffffff'],
  [/^mango$/i, '#111213', '#ffffff'], [/^stradivarius$/i, '#f1efea', '#17191b'], [/^zeeman$/i, '#f2c81e', '#1c4f9c']
];
export const liveryOf = name => { const l = LIVERY.find(l => l[0].test(name || '')); return l && { band: l[1], ink: l[2], line: l[3] }; };
/** What a trade puts on its front, by the words of its name first and by its kind after. */
const TRADE = [
  [/frut|verdura/i, 'crates', '#3f7a3a'], [/carnicer|carnes|embutidos/i, 'awning', '#8c241f'], [/pescad|cocedero|gamba/i, 'awning', '#23628c'], [/ques|l[aá]cte/i, 'awning', '#b98a2f'], [/florist/i, 'plants', '#3f7a4a'], [/barber/i, 'pole', '#26313a'], [/panader|horno|churrer|delicias|pareja|virgen de gracia/i, 'awning', '#a8703a'], [/librer[ií]a|papeler[ií]a|loter/i, 'rack', '#2d4a66'], [/ferreter|suministros|municio|mheva/i, 'tools', '#7a4a1c'], [/kebab/i, 'awning', '#a83224'], [/calzad|zapat/i, 'awning', '#4a3a2c'], [/juguet|poblado/i, 'awning', '#c8502a']
];
export const tradeOf = s => { const t = TRADE.find(t => t[0].test(s.name)); return t && { cue: t[1], col: t[2] }; };

/** Fronts of the module: they are mixed with the ones of facades.js. f.g gives the height of the pavement. */
export const TRADES = {
  /** Lowest pavement along the front, so that nothing hangs in the air on a slope. */
  foot(f, L) { let m = 0; for (let v = -L / 2; v <= L / 2 + .01; v += L / 4) m = Math.min(m, f.g(.15, v)); return m - .12; },
  /** Bank branch as anybody sees it from the street: stone piers, glass between them, a glass door in the middle under its band, a cash machine in the end pier. No emblem is drawn and what is behind the glass does not exist. */
  bank(f, L, r, s) {
    const w = L / 2, q = liveryOf(s.name) || { band: '#33424c', line: '#c9ced0' }, lo = this.foot(f, L), stone = '#c9c5ba', pier = (v, d, t = .16) => f.box(0, stone, t / 2, (2.72 + lo) / 2, v, t, 2.72 - lo, d); f.box(0, q.band, .11, 3.14, 0, .22, .78, L); f.box(0, q.line || '#c9ced0', .225, 2.79, 0, .02, .05, L); f.box(0, '#b7b3a8', .1, 3.56, 0, .26, .06, L + .06);
    const atm = w > 1.75 ? 1.12 : 0, door = Math.min(.82, w - .35), end = w - atm; pier(-w + .11, .22); if (atm) pier(w - atm / 2, atm, .18); else pier(w - .11, .22); for (const v of [-door - .1, door + .1]) if (Math.abs(v) < w - .3) pier(v, .2);
    const pane = (a, b) => { const n = Math.max(1, Math.round((b - a) / 1.5)), d = (b - a) / n; if (b - a < .35) return; f.box(0, '#a9a59a', .07, (.42 + lo) / 2, (a + b) / 2, .14, .42 - lo, b - a); f.box(0, '#24343d', .045, 1.55, (a + b) / 2, .03, 2.26, b - a); f.lamp([.42, .47, .47], .066, 2.45, (a + b) / 2, .008, .1, b - a - .2); for (let i = 0; i <= n; i++) f.box(0, '#9aa1a3', .075, 1.55, a + i * d, .06, 2.26, .045); f.box(0, '#9aa1a3', .075, 2.68, (a + b) / 2, .06, .05, b - a); f.box(0, '#9aa1a3', .085, .44, (a + b) / 2, .1, .04, b - a); };
    pane(-w + .22, -door - .2); pane(door + .2, end - (atm ? 0 : .22));
    // The leaf: two sheets of glass with their bars, up to the band.
    f.box(0, '#2a3a42', .05, 1.36, 0, .03, 2.7, door * 2); for (const v of [-door, 0, door]) f.box(0, '#8d9598', .08, 1.34, v, .06, 2.7, .05); f.box(0, '#8d9598', .08, 2.36, 0, .06, .06, door * 2); for (const v of [-.12, .12]) f.box(0, '#d7dbdc', .13, 1.15, v, .03, .7, .03); f.box(0, '#8f8c84', .3, lo / 2 + .01, 0, .6, .04 - lo, door * 2 + .3);
    if (atm) { const v = w - atm / 2; f.box(0, q.band, .2, 1.42, v, .05, 1.3, .8); f.box(0, '#8d9395', .235, 1.42, v, .03, .84, .6); f.lamp([.5, .8, 1.1], .254, 1.6, v, .01, .26, .38); f.box(0, '#2b3034', .28, 1.16, v, .1, .07, .4); f.lamp([.8, .82, .78], .235, 2.12, v, .02, .05, .7); }
  },
  /** Front of a chain: its band, its piers and nothing else over the windows of the building. */
  chain(f, L, r, s) { const w = L / 2, q = liveryOf(s.name), lo = this.foot(f, L); f.box(0, q.band, .1, 3.14, 0, .2, .8, L); f.box(0, q.line || q.ink, .205, 2.77, 0, .02, .045, L); for (const v of [-w + .1, w - .1]) f.box(0, q.band, .07, (2.74 + lo) / 2, v, .14, 2.74 - lo, .2); f.lamp([1.0, 1.0, .95], .24, 2.72, 0, .05, .03, L - .6); },
  /** What tells a trade from across the street: an awning, crates of fruit, plants, a barber's pole, a press rack, ladders. */
  trade(f, L, r, s) {
    const { cue, col } = tradeOf(s), w = L / 2, side = w - .55, g = (u, v) => f.g(u, v);
    if (cue !== 'pole' && cue !== 'rack' && cue !== 'tools') { const n = Math.max(4, Math.round(L / .42)), d = L / n, a = [.16, 2.62], b = [1.12, 2.22]; for (let i = 0; i < n; i++) { const v = -w + i * d, c = i % 2 ? '#ece8dc' : col; f.quad(0, c, [a[0], a[1], v], [b[0], b[1], v], [b[0], b[1], v + d], [a[0], a[1], v + d]); f.quad(0, c, [b[0], b[1], v], [b[0], b[1] - .17, v], [b[0], b[1] - .17, v + d], [b[0], b[1], v + d]); } for (const v of [-w + .05, w - .05]) f.bar(0, '#8f9496', [.12, 2.3, v], [b[0], b[1], v], .014, 5); }
    if (cue === 'crates' && w > 1.6) for (const k of [-1, 1]) for (let i = 0; i < 2; i++) { const v = k * (side - i * .62), h = g(.5, v), F = ['#d9742a', '#a8322a', '#6f9a35', '#e0b63a'][(i + (k > 0 ? 2 : 0)) % 4]; if (Math.abs(v) < .95) continue; f.box(1, '#9a7a4e', .5, h + .36, v, .5, .1, .56); f.box(1, '#7f6440', .5, h + .16, v, .44, .32, .5); for (let q = 0; q < 12; q++) f.ball(0, F, .32 + (q % 3) * .17, h + .45, v - .2 + Math.floor(q / 3) * .135, .068, 1, 1, 1, 6); }
    if (cue === 'plants' && w > 1.4) for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { const v = k * (side - i * .4), h = g(.45, v); if (Math.abs(v) < .95) continue; f.cyl(0, '#a5583a', .45, h + .14, v, .13, .1, .28, 9); f.ball(0, ['#4d7a3a', '#3f6a34', '#5d8a42'][i], .45, h + .44, v, .2, 1.05, 1, 1, 7); for (let q = 0; q < 5; q++) f.ball(0, ['#d8486a', '#f0d24a', '#e9e4ef'][(i + (k > 0 ? 1 : 0)) % 3], .45 + Math.cos(q * 1.26) * .15, h + .54 + (q % 2) * .06, v + Math.sin(q * 1.26) * .15, .045, 1, 1, 1, 5); }
    if (cue === 'pole') { const v = side + .1; f.box(0, '#2a2f31', .12, 2.05, v, .24, .05, .05); for (let i = 0; i < 9; i++) f.cyl(0, ['#c8322c', '#f1efe8', '#2a57a0'][i % 3], .26, 1.72 + i * .075, v, .07, .07, .076, 12); f.cyl(0, '#c9ced0', .26, 1.65, v, .09, .09, .06, 12); f.cyl(0, '#c9ced0', .26, 2.4, v, .09, .09, .06, 12); }
    if (cue === 'rack' && w > 1.5) { const v = side, h = g(.35, v); f.box(0, '#8f9496', .3, h + .75, v, .1, 1.5, .62); for (let i = 0; i < 8; i++) f.box(0, ['#c8402a', '#e8dfc8', '#2f6f9a', '#e0b63a', '#4d7a4a'][(i * 3 + 1) % 5], .37, h + .35 + (i >> 1) * .33, v + (i % 2 ? .15 : -.15), .02, .27, .22, 0); }
    if (cue === 'tools' && w > 1.5) { const v = side, h = g(.3, v); for (const k of [-.18, .18]) f.bar(0, '#c9ced0', [.55, h, v + k], [.16, h + 2.0, v + k], .02, 5); for (let i = 1; i < 7; i++) f.bar(0, '#c9ced0', [.55 - i * .056, h + i * .285, v - .18], [.55 - i * .056, h + i * .285, v + .18], .013, 5); f.cyl(0, '#5a6468', .4, h + .2, v - .55, .16, .13, .4, 10); f.cyl(0, '#3f6a8c', .75, h + .2, v - .3, .16, .13, .4, 10); }
  }
};
