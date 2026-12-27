import raw from '../../../Tools/Release/player-notes.json';
import releases from './releases.json';
export type Block = { h: string; items: string[] };
export type Entry = { version: string; lead: string; blocks: Block[]; date: string | null; url: string | null };
const notes = raw as unknown as Record<string, { es?: string }>;
/** The same notes the game shows after an update, so there is one text to keep. Only versions that have really been published get a page. */
export const entries: Entry[] = releases.filter(r => notes[r.version]?.es).map(r => {
  const [lead = '', ...rest] = notes[r.version]!.es!.split('\n'), blocks: Block[] = [];
  for (const l of rest) { if (l.startsWith('## ')) blocks.push({ h: l.slice(3), items: [] }); else if (l.startsWith('- ')) (blocks[blocks.length - 1] ?? (blocks.push({ h: 'Cambios', items: [] }), blocks[0]!)).items.push(l.slice(2)); }
  return { version: r.version, lead, blocks, date: r.date, url: r.url };
});
export const latest = releases[0]!;
export { releases };
