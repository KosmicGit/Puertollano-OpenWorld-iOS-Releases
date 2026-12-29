// Start of the phone and tablet edition. It prepares what the game expects from its shell (saves, version, back button, pausing) and then loads the same game as
// everywhere else. The game asks for saves at once, without waiting, so they are read into memory first and written to files behind it.
import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { ScreenOrientation } from '@capacitor/screen-orientation';
const DIR = 'saves', where = { directory: Directory.Data, encoding: Encoding.UTF8 }, mem = new Map(), wait = new Map();
const name = k => `${DIR}/pt${k}.json`;
async function read() { try { const { files } = await Filesystem.readdir({ path: DIR, directory: Directory.Data }); for (const f of files) { const m = /^pt(-.+)\.json$/.exec(f.name ?? f); if (!m) continue; try { mem.set(m[1], JSON.parse((await Filesystem.readFile({ path: name(m[1]), ...where })).data)); } catch { try { mem.set(m[1], JSON.parse((await Filesystem.readFile({ path: name(m[1]) + '.bak', ...where })).data)); } catch { /* nothing usable */ } } } } catch { await Filesystem.mkdir({ path: DIR, directory: Directory.Data, recursive: true }).catch(() => 0); } }
/** One write at a time for each file, always with the newest content, and a copy of the previous one for when the phone dies half way. */
async function write(k) { if (wait.get(k) === 'busy') { wait.set(k, 'again'); return; } wait.set(k, 'busy'); try { const path = name(k), data = JSON.stringify(mem.get(k)); await Filesystem.copy({ from: path, to: path + '.bak', directory: Directory.Data, toDirectory: Directory.Data }).catch(() => 0); await Filesystem.writeFile({ path, data, recursive: true, ...where }); } catch (e) { console.warn('save', e); } const again = wait.get(k) === 'again'; wait.delete(k); if (again) await write(k); }
await read(); if (Capacitor.isNativePlatform()) ScreenOrientation.lock({ orientation: 'landscape' }).catch(() => 0);
window.mobile = {
  platform: Capacitor.getPlatform(), load: k => { const v = mem.get(k); return v === undefined ? null : JSON.parse(JSON.stringify(v)); }, save: (k, v) => { mem.set(k, JSON.parse(JSON.stringify(v))); write(k); return true; }, open: url => Browser.open({ url }).catch(() => window.open(url, '_blank')), pending: () => wait.size, quit: () => App.exitApp?.(),
  /** Saves as one text, to pass a game from one device to another. */
  share: () => JSON.stringify(Object.fromEntries([...mem].filter(([k]) => /^-(auto|\d)$/.test(k))))
};
App.addListener('appStateChange', s => window.dispatchEvent(new CustomEvent('app-state', { detail: s.isActive })));
App.addListener('backButton', () => window.dispatchEvent(new CustomEvent('app-back')));
await import('../../Prototype/src/main.js');
