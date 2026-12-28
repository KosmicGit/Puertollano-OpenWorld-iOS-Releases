export const REPO = 'https://github.com/kazah-png/Puertollano-OpenWorld';
/** Invitation to the Discord server "Puertollano OpenWorld", given by its owner. */
export const DISCORD = 'https://discord.gg/ZwwHvuQ5pa';
/** Address of the TikTok account "Puertollano Open World". Left empty until its owner confirms the exact link; the page says nothing about it meanwhile. */
export const TIKTOK = '';
/** Address of the official trailer. Without one, the gallery has no player. */
export const TRAILER: { src: string; poster: string } | null = null;
export const NAV = [['juego', 'El juego'], ['mundo', 'La ciudad'], ['galeria', 'Galería'], ['noticias', 'Novedades'], ['comunidad', 'Comunidad']] as const;
const B = import.meta.env.BASE_URL.replace(/\/$/, '');
/** Address inside the site, whatever folder it is published in. */
export const to = (p = '') => `${B}/${p ? p.replace(/^\/|\/$/g, '') + '/' : ''}`;
export const file = (p: string) => `${B}/${p.replace(/^\//, '')}`;
export const date = (iso: string) => new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' });
export const size = (n: number) => `${Math.round(n / 1e6)} MB`;
