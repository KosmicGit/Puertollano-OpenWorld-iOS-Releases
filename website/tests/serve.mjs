// Serves the production build the way GitHub Pages does: under the folder of the repository, with 404.html for what does not exist.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
export const BASE = process.env.SITE_BASE || '/Puertollano-OpenWorld', DIST = fileURLToPath(new URL('../dist', import.meta.url));
const T = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain' };
export async function serve(port = 0) {
  const s = createServer(async (q, r) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname); let f = p.startsWith(BASE + '/') ? normalize(join(DIST, p.slice(BASE.length))) : null; try { if (!f || !f.startsWith(DIST)) throw 0; if ((await stat(f)).isDirectory()) f = join(f, 'index.html'); const b = await readFile(f); r.writeHead(200, { 'content-type': T[extname(f)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404, { 'content-type': T['.html'] }); r.end(await readFile(join(DIST, '404.html')).catch(() => '404')); } });
  await new Promise(k => s.listen(port, '127.0.0.1', k)); return { url: `http://127.0.0.1:${s.address().port}${BASE}/`, close: () => s.close() };
}
