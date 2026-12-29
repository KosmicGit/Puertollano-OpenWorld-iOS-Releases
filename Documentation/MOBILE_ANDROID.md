# Android edition

The Android app is the game of `Prototype/` inside a Capacitor shell (`Mobile/android`). There is one source: `Mobile/shared/entry.js` prepares saves, the back button and pausing, and then loads the same `main.js` as every other edition. `Prototype/src/platform.js` says which edition is running.

| | |
|---|---|
| Application id | `com.puertollano.openworld`, `….debug` for test builds |
| Version and build | `Data/Release/versions.json`, read by Gradle |
| Android | 7.0 (API 24) or later, OpenGL ES 3, Android System WebView 100 or later |
| Permissions | Internet, only to ask GitHub whether there is a newer version. The game plays offline |
| Saves | Private data folder of the app, one JSON file per slot and a `.bak`. Removing the app removes them; Android may keep a copy in the owner's account |

## Build

Needs Node 22, JDK 21 and the Android SDK (platform 36).

```bash
cd Prototype && npm ci
cd ../Mobile && npm ci && npm run android      # builds the page and copies it into the project
cd android && ./gradlew assembleDebug
```

| What | Where |
|---|---|
| Test package | `Mobile/android/app/build/outputs/apk/debug/app-debug.apk` |
| Signed package | `Mobile/android/app/build/outputs/apk/release/app-release.apk` |
| Bundle for a store | `Mobile/android/app/build/outputs/bundle/release/app-release.aab` |

`npx cap open android` opens the project in Android Studio.

## Try it on an emulator or a phone

```bash
adb install -r Mobile/android/app/build/outputs/apk/debug/app-debug.apk
adb shell am start -n com.puertollano.openworld.debug/com.puertollano.openworld.MainActivity
adb logcat -s Capacitor chromium AndroidRuntime       # what it says
adb exec-out screencap -p > screen.png                # a picture
adb shell dumpsys meminfo com.puertollano.openworld.debug | grep TOTAL
node Tests/android.mjs Mobile/android/app/build/outputs/apk/debug/app-debug.apk out   # the whole test
```

The test installs the package, plays with touches sent by `adb`, leaves and comes back, installs again on top, starts without internet and reads the save. The `android` workflow runs it for every change. An emulator without a graphics card says nothing about how fast a phone is.

## Signing

The key was made once and is the identity of the app: without it nobody can publish an update that installs on top. It is on the owner's computer and in two secrets of the repository, never in the repository itself.

| Secret | Contents |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | The keystore, in base64 |
| `ANDROID_KEYSTORE_PASSWORD` | Its password |

Fingerprint of the certificate (public): `62:EB:04:89:6F:89:77:D8:EB:42:F5:C0:23:FD:A5:E1:04:51:CD:8A:C7:AB:66:B1:25:BC:42:6F:77:FC:83:02`. Check a package with `apksigner verify --print-certs file.apk`.

To sign on your own computer set `ANDROID_KEYSTORE_FILE` and `ANDROID_KEYSTORE_PASSWORD` and run `./gradlew assembleRelease bundleRelease`. Without them the release package comes out unsigned.

## Release

1. Raise `version`, `build` and `tag` of `android` in `Data/Release/versions.json`.
2. Create the release with the tag `android-vX.Y.Z` as a pre-release. The workflow builds, tests on the emulator, signs, and adds the APK, `SHA256SUMS.txt` and `android.json`.
3. Copy `android.json` to `releases/`.

The app looks for `android-v…` releases with an APK and nothing else (`pickRelease` in `platform.js`), shows a line in the menu and opens the page. Android itself asks before installing.
