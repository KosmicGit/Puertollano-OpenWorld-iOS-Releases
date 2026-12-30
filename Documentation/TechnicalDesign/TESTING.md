# Testing

| Suite | Command, from `Prototype` | Covers |
|---|---|---|
| Rules | `node ../Tests/unit.mjs` | Gait, checkout, stock, opening hours, resale, heat, reputation, career |
| Facades | `node ../Tests/facade_diversity.mjs` | Repetition between neighbouring buildings |
| Playthrough | `node ../Tests/playthrough.mjs` | Mission 1 played with simulated keys, saves, bar, traffic, missions 2 and 3, taxi |
| Systems | `node ../Tests/systems.mjs` | Doors, every interior, shop, clothes, home, dealer, workshop, 22 vehicles, jobs, police, pursuit, combat, heist, bullring, street sweep, oncoming traffic, save migration |
| Phase III | `node ../Tests/world.mjs` | Wall and roof rays, bridges and underpasses, premises, pedestrians, radio levels, inventory, map, starts, decoration, payments, job levels |
| Handling | `node ../Tests/handling.mjs` | Steering, grip under throttle, presets, damage, fuel, collisions between masses; no browser |
| Services | `node ../Tests/services.mjs` | Boarding, vehicles left behind, bailing out, fuel, repair by part, bus lines, fire and ambulance shifts, football, passage, character, key remapping, inspector, pedestrians’ heading |
| Placement | `node ../Tests/placement.mjs` | Whole map: trees, lamps, signs, bays, stops, road surface, railway, bridges, fences, routes between the places named by the owner, street width. Writes `Data/Generated/placement_report.json` |
| Phase V | `node ../Tests/phase5.mjs` | Defects reported more than once, phone, destination, boarding, stairs, falls, terraces, oncoming traffic, signs |
| Places of phase V | `node ../Tests/landmarks.mjs` | Overrides, monuments, steps and ramps walked on foot, gates and hours, court, tobacconists, station, ambulance base, patrols |
| Phase VI | `node ../Tests/phase6.mjs` | Underpass and passage walked both ways, gear, ten missions, retry and cancel, Lika, residents, street events, new jobs, directions on foot |
| Phase VII | `node ../Tests/phase7.mjs` | Gym access and nine exercises, limits of training, effects, saves of 0.0.2, phone app, night merchant around the clock, world events from start to end, seeds, rebuilt fronts, news after an update |
| Version 0.0.5 | `node ../Tests/phase8.mjs` | Gym desk, coffee, tobacco, sitting, talk, both doors, breakable furniture, wheelies, delivery, detention, fires and falls, clock, gamepad (simulated), plates, chapters, character, dogs, shop doors, a save written by 0.0.4 |
| Story | `node ../Tests/story.mjs` | The chapters played from the first errand to the end, with only the main missions |
| Version 0.0.6 | `node ../Tests/phase9.mjs` | Swimming and the walls of the pool, bicycle and cyclists, everybody through the doors, buses with people, hands and sparring, cats, telephone booths, frequency of accidents, sirens, a save written by 0.0.5 |
| Collisions | `node ../Tests/collision.mjs` | Every pair of COLLISION_MATRIX.md, measured |
| Architecture | `node ../Tests/architecture.mjs` | Identifiers and hand-made fronts after the world is rebuilt in another order. Needs no browser |
| Roads | `node ../Tests/roads.mjs` | All 380 km of road: width, steps, slopes, tilt, junctions, one-way ends, false bridges, things on the carriageway. Fails when a count grows; `--write` accepts the new counts |
| Updater | `node ../Tests/updater.mjs` | Signature, tampering, hashes, missing space, cut download, rollback at every point, no browser |
| Updating a packaged game | `node ../Tests/updater-e2e.mjs` | Three packaged versions: one updates itself to the next, the third crashes and is taken back |
| Updating the published game | `UPDATE_SIGNING_KEY=… node ../Tests/updater-published.mjs --old <v0.0.2 tar.gz> --new <v0.0.3 tar.gz>` | The untouched package players downloaded: no offer without the signed list, no connection, damaged download, and the real update with its save |
| Updating from the real GitHub | `node ../Tests/updater-live.mjs` | This version, packaged with an older number, finds, downloads, checks and installs the release that is published, with no local feed. Runs on Windows and Linux in `desktop.yml` |
| What the player sees about updates | `node ../Tests/update_ui.mjs` | The offer over the menu, the one that waits during a game, the line in the menu, a failed search |
| Tour of the municipality | `node ../Tests/tour.mjs [--shots folder]` | Sixteen areas: one real drive with the keyboard and a walk in each; recoveries, walls, ground, page errors (about 18 minutes) |
| Website | `npm run build`, `lint`, `links` and `test` in `website/` | Every page at three widths, links and files, menu, gallery and download page with GitHub out of reach, nothing private in the build |
| Pictures | `node ../Tools/Media/shots.mjs` | Not a test: takes the screenshots of the website and of the documents from the running game |
| Registries | `python ../Tools/Validation/registries.py` | References and shop fronts: fields, classes, dates; writes both pages |
| Benchmark | `node ../Tools/Validation/benchmark.mjs` | Logic time per frame, draw calls and memory on four routes |
| World | `python ../Tools/Validation/validate_world.py` | Geography against its sources |
| Places | `python ../Tools/Validation/geography.py` | Landmark distances, premises, clearances, terrain patches; writes the dashboard |
| Desktop | packaged program with `--smoke-test` | Picture, sound, saves |

`npm test` runs every Node suite. `CHROME_PATH` may point to a Chromium binary. Add `--shots dir` to the browser suites for screenshots.

The browser suites render in software and step time by hand. They prove logic, not frame rate, feel or sound. The systems suite moves the player with `PT.teleport`; only mission 1 is driven end to end.

Each browser suite writes its last result next to itself (`Tests/last_run*.json`, not committed).

## Last full run before 0.0.1

22 December 2026, commit 78054d6, on the GitHub build server and locally: unit 25/25, handling 20/20, facades within limits, playthrough 18/18, systems 24/24, world 19/19, services 20/20, placement 12/12, phase5 22/22, landmarks 17/17.

One check of phase5 (the legs of pedestrians stop when the body stops) failed once for a single person in one local run and passed in the others. The cause was not found.

## Release builds of 0.0.1

The first run of the tag (51133996802) published nothing: the packaged game passed on Windows, macOS, Fedora, Arch and the Ubuntu build machine, but ran out of the 7 minutes on Debian 12 and Ubuntu 22.04. Debian 12 had also failed in the earlier manual runs. With SwiftShader forced on the four containers, all of them finish in under 2 minutes (run 51137469089), which built the unchanged tag commit 01338c9 and filled the release.

So on those two systems **without a graphics card driver** the game may take many minutes to load. With a real graphics card they were not measured.

## Release of 0.0.5

27 December 2026, commit d93e7c8. Every suite passed on the GitHub build server, 17 game suites, the world data and the identifiers. The candidate and the release were packaged and started on Windows Server, macOS (Apple Silicon), Ubuntu 22.04, Debian 12, Fedora and Arch. The untouched 0.0.4 package that players downloaded updated itself to the published files, with their signed list, and kept its save and settings (Linux). A packaged copy with an older number found, downloaded and installed the published release from GitHub (Linux and Windows).

`tour.mjs`: sixteen areas, 22 km driven with the keyboard and a walk in each; no page errors, no position inside a wall or below the ground, 14 recoveries of the driver on narrow streets.

Not tested: a physical gamepad, Intel Macs, Linux Mint and CachyOS, frame rate with a graphics card, and the sound by ear.


## Release of 0.0.6

27 December 2026, commit a9903b2. Every suite passed on the GitHub build server and locally: 19 game suites, the world data, the identifiers and the website. The release was packaged and started on Windows Server, macOS (Apple Silicon), Ubuntu 22.04, Debian 12, Fedora and Arch. The untouched 0.0.5 package that players downloaded updated itself to the published 0.0.6 with the published signed list: 8 of 8 checks, 5.3 MB instead of 123.5 MB, with its save and settings.

Five earlier runs on the server failed in one to three checks each. Three of the causes were defects of the game and were corrected: a neighbour could take the key of a mission, a driver who waited could be left waiting for ever by the police, and two people walking together could appear at a corner in sight. The others were checks that measured the wrong moment, and were rewritten.

Not tested: a physical gamepad, Intel Macs, a real browser on a phone for the website, frame rate with a graphics card, and the sound by ear.


## New suites of 0.0.8

| Suite | What it does |
|---|---|
| `phase10.mjs` | The four characters over a whole day (one of each, never appearing in front of the player), both boards with every state, the skate park and its riders, the nine steps of the first lesson played with the keyboard, photographs refused and accepted, a mural interrupted, saved and finished another night, the travelling table, pieces on pieces, and a save of 0.0.6 |
| `drives.mjs` | Fifteen routes driven by a controller through the keys and stick of the player: bumps, knocks, falls and places where the car gets stuck |
| `mobile.mjs` | The phone edition on a touch screen of 844 x 390: three fingers at once, menus, car, scooter, moving the buttons, another app in front, back button, saves from the PC, tablet |
| `android.mjs` | The real package on an emulator, with touches sent by `adb` |
| `ios.sh` | The real app on an iPhone simulator, twice, and a compilation for devices |

## Release of 0.0.8

30 December 2026. Every suite passed on the GitHub build server: 22 game suites, the world data, the identifiers and the website. The untouched 0.0.6 package that players downloaded updated itself to a 0.0.8 package signed with the real key: 8 of 8 checks, 5.4 MB instead of 123.6 MB, with its save and settings.

- **Android.** The package was installed and played on emulators with Android 14 and 15, with touches sent by the system: walking, turning the camera, driving, the map, the back button, leaving and coming back, starting without internet and installing on top without losing the save. On Android 11 the WebView of the emulator is too old, and the game says so instead of failing.
- **iOS.** Played twice on the iPhone 17 simulator: walking with one finger while another turns the camera, driving, pausing in the background, and the saves of the first run in the second. The project also compiles for a real iPhone, unsigned.

The city is different in every run, so a suite that fails on the server is repeated once and the first failure stays as a warning. Four checks of earlier versions failed now and then because a car knocked the player down or somebody stood in the way; they were rewritten.

Not tested: a physical phone or tablet of any kind, a physical gamepad, Intel Macs, frame rate with a graphics card, and the sound by ear.

