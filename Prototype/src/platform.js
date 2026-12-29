// Which edition is running and what it can use: the desktop program, a phone or tablet, or a plain browser. The game asks here and nowhere else, so that the rest of
// the code is the same for every edition. Releases of one edition are never offered to another (`pickRelease`, covered by Tests/unit.mjs).
export const PLATFORM = typeof __PLATFORM__ === 'undefined' ? 'pc' : __PLATFORM__;
export const MOBILE = PLATFORM === 'android' || PLATFORM === 'ios';
const REPO = 'kazah-png/Puertollano-OpenWorld';
/** Tag of each edition. The desktop game keeps the plain `v0.0.8` that every installed copy already looks for. */
export const PREFIX = { pc: 'v', android: 'android-v', ios: 'ios-v' };
const num = t => /^(\d+)\.(\d+)\.(\d+)$/.exec(t)?.slice(1).map(Number);
export const versionOf = (tag, platform) => { const p = PREFIX[platform]; return typeof tag === 'string' && tag.startsWith(p) && num(tag.slice(p.length)) ? tag.slice(p.length) : null; };
export const newer = (a, b) => { const x = num(a), y = num(b); if (!x || !y) return false; for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
/** The newest release of this edition, and only of this edition, that is above the installed one and carries its file. */
export function pickRelease(list, platform, current, channel = 'alpha') { const ext = { android: /\.apk$/i, pc: /update-manifest\.json$/, ios: /ios\.json$/ }[platform]; let b = null; for (const r of Array.isArray(list) ? list : []) { const v = r && !r.draft && (channel === 'alpha' || !r.prerelease) && versionOf(r.tag_name, platform); if (!v || !newer(v, current) || !r.assets?.some(a => ext.test(a.name))) continue; if (!b || newer(v, b.version)) b = { version: v, url: r.html_url, file: r.assets.find(a => ext.test(a.name)), notes: r.body || '' }; } return b; }
/** Looks for a new version of the phone edition. On Android it opens the page of the release; on iOS the system updates the game, so nothing is asked. */
export class MobileUpdate {
  constructor(h) { this.h = h; this.found = null; if (PLATFORM === 'android') this.look(); }
  async look() { try { const r = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=30`, { headers: { accept: 'application/vnd.github+json' } }); if (!r.ok) return; this.found = pickRelease(await r.json(), PLATFORM, __VERSION__); if (this.found) this.h.changed?.(); } catch { /* playing offline is fine */ } }
  row() { const f = this.found, L = this.h.L; return f ? [L(`Versión ${f.version} disponible`, `Version ${f.version} available`), L('Se abre la descarga. Instálala encima: la partida se conserva.', 'Opens the download. Install it on top: your game is kept.'), () => window.mobile?.open?.(f.url), 1] : null; }
}
