# Website

The official site of Puertollano: Open World. Static pages built with [Astro](https://astro.build), in Spanish, published on GitHub Pages by `.github/workflows/website.yml`. It shares nothing with the game at run time.

## Work on it

```sh
cd website
npm install
npm run dev        # http://localhost:4321/Puertollano-OpenWorld/
npm run build      # production build in dist/
npm run lint && npm run links && npm test    # checks of the production build; CHROME_PATH picks another Chromium
```

## What is where

| Path | Content |
| --- | --- |
| `src/pages` | Home, game, town, gallery, download, news, community, 404, sitemap and robots |
| `src/data/features.json`, `places.json`, `shots.json` | Features (`now` and `soon`), places with how far each has got, screenshots with their descriptions |
| `src/content/diario` | Development diary, one Markdown file per entry |
| `src/data/releases.json` | Copy of the published releases. `npm run build` refreshes it from GitHub and keeps the copy if GitHub does not answer |
| `Tools/Release/player-notes.json` | Notes of each version. The game shows the same text, so it is written once |
| `src/assets/shots` | Screenshots of the game. They are taken by `Tools/Media/shots.mjs`, never drawn or retouched |

## Rules

- Only what is in the released build goes under `now`. Plans go under `soon`.
- Only screenshots of the game. No private reference photographs.
- `TIKTOK` and `TRAILER` in `src/data/site.ts` are empty on purpose until there is a confirmed address and a real video. Nothing about them appears on the site meanwhile.
- `SITE_URL` and `SITE_BASE` set another address without touching the pages.
