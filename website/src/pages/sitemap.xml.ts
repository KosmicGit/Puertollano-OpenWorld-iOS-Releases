import { getCollection } from 'astro:content';
import { entries } from '../data/notes';
import { NAV, to } from '../data/site';
export async function GET({ site }: { site: URL }) {
  const P = ['', ...NAV.map(n => n[0]), 'descargar', ...entries.map(e => `noticias/${e.version}`), ...(await getCollection('diario')).map(d => `noticias/diario/${d.id}`)];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${P.map(p => `<url><loc>${new URL(to(p), site).href}</loc></url>`).join('\n')}\n</urlset>\n`, { headers: { 'content-type': 'application/xml' } });
}
