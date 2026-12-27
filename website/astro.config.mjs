import { defineConfig } from 'astro/config';
// The site lives under the name of the repository on GitHub Pages. Both values can be changed for another address without touching the pages.
export default defineConfig({
  site: process.env.SITE_URL || 'https://kazah-png.github.io',
  base: process.env.SITE_BASE || '/Puertollano-OpenWorld',
  trailingSlash: 'always',
  build: { format: 'directory' },
  image: { layout: 'constrained' }
});
