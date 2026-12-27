import { file } from '../data/site';
export const GET = ({ site }: { site: URL }) => new Response(`User-agent: *\nAllow: /\nSitemap: ${new URL(file('sitemap.xml'), site).href}\n`, { headers: { 'content-type': 'text/plain' } });
