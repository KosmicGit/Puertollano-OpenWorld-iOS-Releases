<p align="center"><img src="Documentation/Logo/logo.png" alt="Puertollano: Open World" width="860"></p>

# PUERTOLLANO: OPEN WORLD

An open-world game set in Puertollano (Ciudad Real, Spain) and the road to Argamasilla de Calatrava, at 1:1 scale. Streets, buildings, terrain, railway and shop names come from open data. Characters, interiors, prices and events are invented.

![Terraces in a pedestrian street of the centre](Documentation/Screenshots/terrace.jpg)

**Status: alpha, version 0.0.6. It is playable and unfinished.** [WORLD_STATUS.md](WORLD_STATUS.md) says what is tested, partial or planned.

## Discord

The Puertollano OpenWorld server is the place to talk about the game, ask for help and follow what comes next.

[![Join the Discord server](https://img.shields.io/badge/Discord-Join%20the%20server-5865F2?logo=discord&logoColor=white)](https://discord.gg/ZwwHvuQ5pa)

## Download

Alpha builds are on the [Releases](https://github.com/kazah-png/Puertollano-OpenWorld/releases) page.

| System | File | Checked on |
|---|---|---|
| Windows x64 | `…-Windows-x64.zip`, open `PuertollanoOpenWorld.exe` | Starts, renders, sounds and saves on the GitHub build server (Windows Server). See [compatibility](Documentation/TechnicalDesign/DESKTOP.md) for desktop Windows |
| Linux x64 | `…-Linux-x64.tar.gz` or `.AppImage` | Same test on Ubuntu, Debian, Fedora and Arch, in containers |
| macOS | `…-macOS-arm64.zip`, `…-macOS-x64.zip` | Same test on Apple Silicon. Intel build not run |
| Android 7+ | `…-Android.apk`, in its own release (`android-v…`) | Installed, played with touches, paused, updated and started offline on an emulator. No physical phone yet. [Guide](Documentation/MOBILE_ANDROID.md) |
| iOS 15+ | No download for iPhones yet: it needs an Apple developer account | Played on the iPhone simulator. [How to build it](Documentation/MOBILE_IOS.md) |

The programs carry no commercial signature, so Windows SmartScreen and macOS warn the first time. Check the download with `SHA256SUMS.txt`. A graphics card is needed for a smooth picture: the reference machine has an RTX 4060.

## Screens

All pictures are captures of the running game.

| | |
|---|---|
| ![Uko painting a wall](Documentation/Screenshots/mural.jpg) Uko paints a free wall at night | ![Dani Scoot](Documentation/Screenshots/dani.jpg) Dani Scoot at the Pozo Norte skate park |
| ![Phone edition](Documentation/Screenshots/tactil.jpg) The phone edition and its controls | ![Toni Estark](Documentation/Screenshots/toni.jpg) Toni Estark's table |
| ![Coloured canopy of the underpass](Documentation/Screenshots/canopy.jpg) Coloured canopy of the pedestrian underpass | ![Lika](Documentation/Screenshots/lika.jpg) Lika and his slippers |
| ![Paseo at night](Documentation/Screenshots/night_paseo.jpg) Paseo de San Gregorio at night | ![Pasaje del Bosque](Documentation/Screenshots/pasaje_inside.jpg) Pasaje del Bosque |
| ![Plaza de la Constitución](Documentation/Screenshots/constitucion.jpg) Plaza de la Constitución | ![A message from Lika](Documentation/Screenshots/lika_message.jpg) A job by phone |
| ![Paseo de San Gregorio](Documentation/Screenshots/paseo.jpg) Fountain of the Paseo de San Gregorio in the morning | ![Railway bridge over the N-420](Documentation/Screenshots/underpass.jpg) Railway bridges over the N-420, radio on |
| ![Station platform](Documentation/Screenshots/station.jpg) Station platform | ![Map](Documentation/Screenshots/map.jpg) Map with legend and filters |
| ![Red bridge over the railway](Documentation/Screenshots/red_bridge.jpg) Red bridge over the railway | ![Church of Santa Bárbara](Documentation/Screenshots/santa_barbara.jpg) Church of Santa Bárbara |
| ![Concha de la Música](Documentation/Screenshots/concha.jpg) Concha de la Música | ![Lion fountain](Documentation/Screenshots/leones.jpg) Fuente de los Leones |
| ![Las Pocitas](Documentation/Screenshots/pocitas.jpg) Las Pocitas | ![Phone](Documentation/Screenshots/phone.jpg) Phone |
| ![Square of the miners' monument](Documentation/Screenshots/miners_square.jpg) Square of the miners' monument | ![Municipal pools](Documentation/Screenshots/pools.jpg) Municipal pools of Calle Copa |
| ![Red letters](Documentation/Screenshots/letters.jpg) Red letters at the north entrance | ![Inventory](Documentation/Screenshots/inventory.jpg) Backpack |
| ![Swimming in the municipal pool](Documentation/Screenshots/piscina.jpg) Swimming in the municipal pool | ![Puerto Ride on the phone](Documentation/Screenshots/movil.jpg) Puerto Ride, the ride app of the game |
| ![Sparring in the gym](Documentation/Screenshots/sparring.jpg) Sparring in the gym | ![A bicycle](Documentation/Screenshots/bici.jpg) The bicycle |
| ![Getting on a bus](Documentation/Screenshots/bus.jpg) Getting on a bus | ![Trying clothes on](Documentation/Screenshots/tienda.jpg) Clothes shop with a preview |

## What is in it

- 15,983 buildings with real outline, storeys, year and use; 7,876 street and path segments; 111 bridges and underpasses at different levels.
- 464 shops, bars and services at a sourced position, nearly all under their real public name, and all of which can be entered. 82 more public buildings are named; the hospital, the fire station, sports halls and pools have invented interiors. [How each one was checked](Documentation/BUSINESS_VALIDATION.md).
- Own models of three churches, the stadium, both hospitals, the Concha de la Música, the fountains of the Paseo, Las Pocitas, the red PUERTOLLANO letters and several monuments. [What each one is based on, and what is still wrong](Documentation/WorldDesign/REFERENCE_REGISTRY.md).
- A story in five chapters with everyday goals, people who sit, talk and walk their dogs, coffee and tobacco with effects, two-door cars, gamepad support and a character editor.
- Puerto Ride, a driver's application with requests, fares in sight, passengers who use the doors, reviews and history. Swimming, a bicycle, sparring in the gym, city buses with people who get on and off, cats and telephone booths to find.
- A phone with sixteen apps, police that warn, fine or arrest, patrols and roadside incidents, an ambulance base and a station hall in scale with the building.
- 28 buildings rebuilt one by one from photographs so far, among them the central stretch of the Paseo de San Gregorio, with a [public count](Documentation/WorldDesign/ARCHITECTURE_PROGRESS.md) of what is left.
- Six gyms with nine exercises that are played, and a physical condition that changes how you run, recover, fight and carry.
- Events that start on their own: fender benders, breakdowns, arguments, somebody who feels faint. The local police, an ambulance or a tow truck come, and you can help.
- 240 invented residents with a trade and a timetable among the passers-by. They talk to each other and to you, queue at the baker’s and are at work in the morning. Musicians, lost dogs, deliveries and other small events.
- Uko, Dani Scoot, Sergio Doctor and Toni Estark, four people of the town who appear with their permission: a photographer who paints murals at night, two skaters and a travelling collector.
- Skateboard and scooter with tricks, the Pozo Norte skate park, and free walls that are painted in stages.
- Lika, who runs in enormous bird slippers, talks too fast and sends jobs by phone.
- The coloured underpass and the Pasaje del Bosque can be walked from end to end. They and other places were rebuilt from [photographs taken for the project](Data/References/owner_photo_registry.json).
- 26 vehicles with damage by part, fuel and three driving presets; dealer, workshop, petrol stations; seven radio stations with original music.
- Three bus lines to ride, with 134 real stops.
- 16 homes to rent or buy, with free furniture placement, collectibles on tables and shelves, wall and floor colours.
- Jobs with levels: courier, food delivery, bus, photography, guided walk, street maintenance, walking with the elderly, vehicle transfer, driving passengers, police, fire service, ambulance. A story of twelve main missions that can be finished, side jobs, optional objectives and checkpoints.
- The desktop game [updates itself](Documentation/TechnicalDesign/UPDATES.md) when you say yes, and goes back if something fails.
- A character editor, six starting places, a two-minute guide, Spanish and English, keyboard and mouse, gamepad or touch screen.

## Controls

| Key | Action |
|---|---|
| WASD, mouse | Move or drive, look |
| Shift, Space, Ctrl | Sprint, jump or handbrake, crouch |
| E, F | Interact, enter or leave a vehicle |
| Tab | Phone |
| B, 1 to 4 | Backpack, quick slots |
| I | Work, homes, vehicles, reputation |
| M | Map |
| R, comma, full stop | Radio on or off, previous and next station |
| V, H, L, G | Camera, horn, lights, siren |
| Z | Take out or put away your scooter or skateboard. On it: W push, S brake, Space jump, Q trick, R spin, F get off |
| J | On foot, Lika brings your vehicle. In a car, Puerto Ride |
| Right click, click | With empty hands, guard and push. In the ring, cover and hit |
| Q, R | Draw or put away defence gear, reload |
| F8 | Look for Lika |
| U | Give yourself up |
| F4, F6, F7 | Inspector, note a defect, export the notes |
| F11 | Full screen (desktop) |

Most keys can be changed in Controls.

## Build it yourself

```bash
pip install -r Tools/requirements.txt
python Tools/GIS/build_world.py              # sources -> world package
python Tools/Validation/validate_world.py    # world against its sources
python Tools/Validation/geography.py         # landmarks, premises, bridges, dashboard
python Tools/Validation/registries.py        # references and shop fronts
cd Prototype && npm install && npm run build # Prototype/dist/Puertollano-OpenWorld.html
npx playwright install chromium && npm test
cd ../Desktop && npm install && npm run dist # package for the current system
```

| Path | Contents |
|---|---|
| `Data` | Source extracts, generated world, registries |
| `Tools` | World generation, validation, Unreal export, release notes |
| `Prototype` | The game (three.js) |
| `Desktop` | Desktop program (Electron) |
| `Mobile` | Android and iOS shells (Capacitor) of the same game |
| `Game` | Unreal Engine 5 foundation, not compiled |
| `Tests` | Automated checks |
| `Documentation` | Design, fidelity, licensing, performance |

How faithful is it? The [fidelity dashboard](Documentation/WorldDesign/FIDELITY_DASHBOARD.md) counts each part against a stated total.

## Licences

Code: MIT. Data: Dirección General del Catastro (INSPIRE); © OpenStreetMap contributors (ODbL 1.0); MDT05, MDT25, PNOA and CartoCiudad CC BY 4.0 scne.es (Instituto Geográfico Nacional); Overture Maps places (CDLA-Permissive 2.0). Details in [DATA_SOURCES.md](DATA_SOURCES.md) and [LICENSING.md](Documentation/Licensing/LICENSING.md).

Independent project. Trade names identify real places and belong to their owners; no company, public body or police force has taken part in it.
