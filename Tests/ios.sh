#!/bin/bash
# iOS edition on the simulator of a Mac with Xcode.  Usage: bash Tests/ios.sh [output folder]
# 1. builds the game with the test inside, plays it twice and reads the results; 2. builds the clean app for the simulator; 3. builds it for a real device, unsigned.
set -euo pipefail
cd "$(dirname "$0")/.."; OUT="${1:-ios-test}"; mkdir -p "$OUT" out; ID=com.puertollano.openworld; P=Mobile/ios/App/App.xcodeproj; xcodebuild -version
build() { xcodebuild -project "$P" -scheme App -configuration "$1" -sdk "$2" -destination "$3" -derivedDataPath "$4" CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO -quiet build > "$OUT/xcodebuild-$5.log" 2>&1 || { grep -E "error:" "$OUT/xcodebuild-$5.log" | head -20; tail -30 "$OUT/xcodebuild-$5.log"; exit 1; }; }
(cd Mobile && node ../Prototype/build.mjs --platform ios --smoke && npx cap sync ios > /dev/null)
build Debug iphonesimulator 'generic/platform=iOS Simulator' "$PWD/dd" smoke
DEV=$(xcrun simctl list devices available -j | node -e 'const d=JSON.parse(require("fs").readFileSync(0)).devices;const L=Object.entries(d).filter(([k])=>/iOS/.test(k)).sort(([a],[b])=>a.localeCompare(b,"en",{numeric:true})).flatMap(([k,v])=>v.map(q=>({...q,k})));const q=L.filter(q=>/^iPhone/.test(q.name)&&!/SE|mini|Air/.test(q.name)).pop();console.error(q.name,q.k);console.log(q.udid)')
xcrun simctl boot "$DEV" || true; xcrun simctl bootstatus "$DEV" -b > /dev/null; xcrun simctl install "$DEV" dd/Build/Products/Debug-iphonesimulator/App.app
play() { # $1: which run
  xcrun simctl launch "$DEV" $ID; DATA=$(xcrun simctl get_app_container "$DEV" $ID data); F=$(echo "$DATA"/Documents/saves/pt-smoke.json)
  for i in $(seq 1 150); do sleep 5; [ $((i % 12)) = 6 ] && xcrun simctl io "$DEV" screenshot "$OUT/run$1-$i.png" > /dev/null 2>&1 || true; if [ -f "$F" ] && node -e 'const r=JSON.parse(require("fs").readFileSync(process.argv[1]));process.exit(r.run==process.argv[2]&&"finished" in r.checks?0:1)' "$F" "$1" 2> /dev/null; then break; fi; done
  xcrun simctl io "$DEV" screenshot "$OUT/run$1-end.png" > /dev/null 2>&1 || true; cp "$F" "$OUT/run$1.json" || { echo "no results"; find "$DATA/Documents" "$DATA/Library" -maxdepth 3 | head -40; xcrun simctl spawn "$DEV" log show --last 10m --predicate 'process == "App"' | tail -60; exit 1; }
  node -e 'const r=JSON.parse(require("fs").readFileSync(process.argv[1]));let b=0;for(const k in r.checks){if(!r.checks[k])b++;console.log(r.checks[k]?"PASS":"FAIL",k,JSON.stringify(r.info[k]??""))}process.exit(b||!("finished" in r.checks)?1:0)' "$OUT/run$1.json"
}
play 1; xcrun simctl terminate "$DEV" $ID; sleep 2; play 2; xcrun simctl shutdown "$DEV" || true
(cd Mobile && npm run ios > /dev/null); ! grep -q SMOKE Mobile/ios/App/App/public/index.html
build Release iphonesimulator 'generic/platform=iOS Simulator' "$PWD/dd" simulator
V=$(node -p "require('./Data/Release/versions.json').platforms.ios.version"); rm -rf pack && mkdir pack && cp -R dd/Build/Products/Release-iphonesimulator/App.app pack/Puertollano.app && (cd pack && zip -qry "../out/Puertollano-OpenWorld-v$V-iOS-Simulator.zip" Puertollano.app); ls -la out
build Release iphoneos 'generic/platform=iOS' "$PWD/dd" device; ls dd/Build/Products/Release-iphoneos/App.app | head -5; echo "device build: compiles, unsigned"
