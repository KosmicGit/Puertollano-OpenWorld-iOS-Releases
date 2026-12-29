# iOS edition

`Mobile/ios` is an Xcode project made with Capacitor around the same game as the other editions. It is built and played on the iPhone simulator by the `ios` workflow, and the same project compiles for a real device. **There is no app for iPhones to download**: Apple only allows installing apps signed by a member of its developer programme, and this project has no membership yet.

| | |
|---|---|
| Bundle id | `com.puertollano.openworld` |
| Version and build | `Data/Release/versions.json`, copied into the project by `node Mobile/versions.mjs` |
| iOS | 15 or later, iPhone and iPad, landscape |

## Run it on the simulator

Needs a Mac with Xcode 26 and Node 22.

```bash
cd Prototype && npm ci
cd ../Mobile && npm ci && npm run ios
npx cap open ios             # then choose an iPhone simulator and press Run
bash ../Tests/ios.sh out     # the test of the build server, from the root: bash Tests/ios.sh out
```

The file `…-iOS-Simulator.zip` of an `ios-v…` release contains `Puertollano.app`. Unzip it, open a simulator and drag it onto the screen. It does not install on an iPhone.

## On your own iPhone

With any Apple account, Xcode can install it on your own device for seven days: open the project, choose your team under *Signing & Capabilities*, change the bundle id to one of yours, connect the phone and press Run.

## TestFlight and App Store, when there is an account

1. Join the Apple Developer Program and register the bundle id.
2. In Xcode choose the team, then *Product → Archive*, or:

```bash
xcodebuild -project Mobile/ios/App/App.xcodeproj -scheme App -configuration Release -destination 'generic/platform=iOS' -archivePath build/Puertollano.xcarchive archive
xcodebuild -exportArchive -archivePath build/Puertollano.xcarchive -exportPath build/ipa -exportOptionsPlist ExportOptions.plist
```

3. Upload the IPA with Xcode or Transporter and invite testers in App Store Connect.

`ExportOptions.plist`, certificates and profiles belong to whoever signs and are not in the repository. An archive that is not signed cannot be installed, and a simulator build is never renamed to `.ipa`.

Updates on iOS come from Apple. The game never looks for them on GitHub nor downloads code.
