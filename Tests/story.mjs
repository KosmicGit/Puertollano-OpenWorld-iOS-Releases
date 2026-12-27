// The whole main story, from a new game to its end, in the real game: no extras, no Lika, saving and loading in the middle of every mission. What it proves is that
// nothing outside the main missions can stop it. Moving about is done by placing the player at each objective; every action is the ordinary one (keys and buttons).
import { fileURLToPath } from 'node:url'; import { dirname, join } from 'node:path'; import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs';
const here = dirname(fileURLToPath(import.meta.url)), { chromium } = createRequire(join(here, '../Prototype/package.json'))('playwright');
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 640, height: 360 } });
const errors = [], results = []; page.on('pageerror', e => errors.push(e.message)); const check = (n, ok, v) => { results.push({ n, ok: !!ok, v }); console.log(ok ? 'PASS' : 'FAIL', n, ok ? '' : JSON.stringify(v)); };
await page.goto('file://' + join(here, '../Prototype/dist/Puertollano-OpenWorld.html')); await page.waitForFunction(() => window.PT, null, { timeout: 600000 });
await page.evaluate(() => {
  PT.manual(); PT.opt.q = 0; PT.applyOptions(); PT.newGame(); PT.tut()?.stop?.(false); PT.G.mode = 'play'; window.S = () => PT.sys(); window.ST = () => PT.story();
  window.step = (s, dt = 1 / 20) => { for (let t = 0; t < s; t += dt) { if (PT.G.mode === 'pause') PT.G.mode = 'play'; PT.G.hour = Math.min(Math.max(PT.G.hour, 9), 20); PT.P.hp = 100; S().law.clear?.(); PT.frame(dt, false); } };
  window.at = (x, z) => { if (PT.G.room) S().leave(); if (PT.P.car) PT.leaveCar(); PT.teleport(x, z); step(.15); };
  window.wheel = () => { if (PT.P.car) return; const o = PT.own; o.fuel = Math.max(o.fuel ?? 40, 20); PT.teleport(o.x + 1.6, o.z); PT.enterCar(o); step(1.5); };
  /** One mission from the moment it starts. Returns '' or where it got stuck. */
  window.solve = (reload = true) => {
    const G = PT.G, id = G.mission?.m.id; let n = 0, last = '', same = 0;
    while (PT.G.mission && n++ < 900) {
      const M = PT.G.mission, s = ST().step(), k = M.i + ':' + M.cp; if (k === last) same++; else { same = 0; last = k; if (reload && M.i === 2) { reload = false; const j = JSON.parse(JSON.stringify(PT.snapshot())); PT.newGame(j); PT.G.mode = 'play'; step(.3); if (PT.G.mission?.m.id !== id) return `${id}: lost on loading`; continue; } }
      if (same > (s?.type === 'lead' ? 420 : 160)) return `${id}: stuck at step ${M.i} (${s?.type}) ${JSON.stringify({ room: PT.G.room?.kind, car: !!PT.P.car, lock: PT.G.lock, at: [PT.P.x | 0, PT.P.z | 0], to: ST().target(), mode: PT.G.mode, talk: document.querySelector('#sub').textContent.slice(0, 60), jail: !!S().jail, tum: !!PT.P.tumble })}`; if (S().sheet.open_) { const B = [...document.querySelectorAll('#sheet button')].filter(e => /Elegir|Choose/.test(e.textContent)); B[0]?.click(); step(.2); continue; }
      if (S().x.talking()) { PT.press.KeyE = 1; step(.2); continue; } if (!s) { step(.2); continue; } const t = ST().target();
      if (s.type === 'enter_vehicle') wheel(); else if (s.type === 'have') PT.G.inv[s.item] = 1; else if (s.type === 'goto' && t) { if (s.vehicle) wheel(); else if (s.onfoot && PT.P.car) PT.leaveCar(); PT.teleport(t.x, t.z); if (PT.P.car) PT.P.car.vx = 0; } else if (s.type === 'race' && t) { if (s.vehicle) wheel(); PT.teleport(t.x, t.z); } else if (s.type === 'lead' && t) at(t.x + 2, t.z); else if (t) { at(t.x + .7, t.z); PT.key.KeyE = 1; PT.press.KeyE = 1; step(3); PT.key.KeyE = 0; }
      step(.4);
    } return PT.G.mission ? `${id}: did not end` : ST().lost ? `${id}: failed` : '';
  };
});
const out = await page.evaluate(() => {
  const log = [], G = () => PT.G; let guard = 0; while (!G().story.end && guard++ < 30) {
    step(1.5); const open = ST().available(), id = PT.nextMain(G().story, G().done, ST().all, open); if (!id?.open) { log.push({ ch: G().story.ch, stuck: id?.m.id }); break; } const m = id.m; if (m.call) ST().accept(m.id); else { at(m.giver.at[0] + .8, m.giver.at[1]); let i = 0; while (!G().mission && i++ < 40) { PT.press.KeyE = 1; step(.25); } } if (G().mission?.m.id !== m.id) { log.push({ id: m.id, stuck: 'does not start' }); break; } const e = solve(); log.push({ id: m.id, ch: G().story.ch, e }); if (e) break; step(2);
  } return { log, end: G().story.end, ch: G().story.ch, got: Object.keys(G().story.got), lika: G().lika?.met || 0, done: G().done, lines: [...document.querySelectorAll('#chap')].length };
}).catch(e => ({ log: [String(e).slice(0, 400)] }));
console.log(JSON.stringify(out.log)); check('The main story goes from a new game to its end', out.end === 1, out.log?.at(-1)); check('It needs nothing from Lika', out.end === 1 && !out.lika && !out.done.some(i => /^lika/.test(i)), out.lika);
check('Its twelve missions are done once each', new Set(out.done).size === out.done?.length && out.done?.length === 12, out.done?.length);
const after = await page.evaluate(() => { const j = JSON.parse(JSON.stringify(PT.snapshot())); PT.newGame(j); PT.G.mode = 'play'; step(3); return { end: PT.G.story.end, ch: PT.G.story.ch, money: PT.G.money, was: j.money }; }); check('The end is kept after saving and loading, and is not paid again', after.end === 1 && after.money === after.was, after);
check('No page errors', !errors.length, errors.slice(0, 3)); await b.close(); const bad = results.filter(r => !r.ok).length; writeFileSync(join(here, 'last_run_story.json'), JSON.stringify({ results, log: out.log }, null, 1)); console.log(`${results.length - bad}/${results.length}`); process.exit(bad ? 1 : 0);
