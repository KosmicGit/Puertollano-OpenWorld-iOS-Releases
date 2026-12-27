// The picture that other pages show when somebody shares the site, and the icon for phones. Made from a screenshot of the game and the icon of the program.
// Usage: node scripts/social.mjs
import { chromium } from 'playwright'; import sharp from 'sharp'; import { readFileSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), b64 = f => readFileSync(join(root, f)).toString('base64');
await sharp(join(root, '../Desktop/build/icon.png')).resize(180, 180).png().toFile(join(root, 'public/icon.png'));
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined }), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(`<style>@font-face{font-family:S;src:url(data:font/woff2;base64,${b64('node_modules/@fontsource-variable/saira/files/saira-latin-wght-normal.woff2')});font-weight:100 900}
*{margin:0}body{width:1200px;height:630px;position:relative;overflow:hidden;background:url(data:image/jpeg;base64,${b64('src/assets/shots/industria.jpg')}) center 30%/cover;font-family:S;color:#fff}
body:before{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(18,14,16,.86),rgba(18,14,16,0) 62%)}div{position:absolute;left:64px;bottom:52px}h1{font-size:104px;font-weight:800;line-height:.95;letter-spacing:-.01em}p{font-size:34px;font-weight:500;margin-top:14px}</style><div><h1>Puertollano<br>Open World</h1><p>Tu ciudad, a pie, en coche o en bici. Gratis, en fase alfa.</p></div>`);
await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: join(root, 'public/social.jpg'), type: 'jpeg', quality: 88 }); await b.close();
