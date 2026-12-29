// Copies the version of the iOS edition into the Xcode project (Android reads the file by itself).  Usage: node versions.mjs [--check]
import { readFileSync as rd, writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url)), v = JSON.parse(rd(join(here, '../Data/Release/versions.json'), 'utf8')).platforms.ios, f = join(here, 'ios/App/App.xcodeproj/project.pbxproj'), a = rd(f, 'utf8');
const b = a.replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${v.version};`).replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${v.build};`);
if (process.argv.includes('--check')) { if (a !== b) { console.error('The Xcode project does not have the version of Data/Release/versions.json. Run: node Mobile/versions.mjs'); process.exit(1); } } else if (a !== b) writeFileSync(f, b); console.log('ios', v.version, v.build);
