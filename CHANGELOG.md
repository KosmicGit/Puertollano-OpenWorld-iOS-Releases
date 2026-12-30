# Changelog

## 0.0.8 alpha

The game leaves the desk: it plays on phones and tablets from the same repository, with controls for the fingers. Four people of the town who gave their permission are now in it, with a skate park, skateboards, scooters, murals that are painted in front of you and a travelling table of odd things. Version 0.0.7 was not published.

**Phones and tablets**

- Android package (APK), signed with a key of its own. Android 7 or later. It installs on top of an older one and keeps the saves.
- iOS project for Xcode, played on the iPhone simulator by the build server. It cannot be installed on an iPhone yet: that needs an Apple developer account. No IPA is offered.
- Touch controls: a stick that appears under the left thumb, the rest of the screen for the camera, and buttons that change on foot, in a car, on a bicycle, on a board and in the water. Size, opacity, sensitivity, place, hiding and left-handed layout. Nothing goes through a menu, and lifting one finger only stops what that finger did.
- Three graphics levels of their own and a custom one, 30 pictures per second by default, and one level less, with a notice, when the phone cannot keep up.
- Buttons that appear only when they have a use: photo camera, cover, siren and giving yourself up. The advice of the game speaks of fingers and not of keys.
- A call, another app or the lock key pause the game, give the sound back and save. The back button closes what is open.
- Saves can be copied from the PC to a phone with a file. It is checked, and it asks before replacing anything.
- Each edition has its own version, build number, tag and release data (`Data/Release/versions.json`, `releases/*.json`). A PC is never offered a phone file, nor the other way round.

**People of the town**

- **Uko** walks the Paseo with a camera, photographs or films, looks at the result, and at night paints free walls. Five photo missions in which the picture has to show its subject, and four night missions in which you choose colours and lettering and paint with him.
- **Dani Scoot**, on his pink scooter, teaches you from scratch in nine steps at the Pozo Norte skate park. You leave with a scooter of your own.
- **Sergio Dotor**, head shaved, rides the skate park on a skateboard, says little and lands most of what he tries.
- **Toni Estark** sets up his table near the Paseo two days out of three, with six of sixteen collectibles, different every day. Looking is free, buying asks first, and he can take it to your home.
- One of each in the whole world, with a timetable, on the map and in Contacts once you have met them. They arrive on foot from where you cannot see them.

**Skateboard and scooter**

- Pushing, coasting, slopes, braking, jumping, kickflip, tailwhip, spins, sliding on ledges, landing and falling, with feet on the deck and hands on the bar. Six colours. Z takes yours out of the bag.
- The skate park of Parque Pozo Norte, on its real place and at its real, modest size: 51 by 11 metres with a few small modules. Their exact shape is an approximation.

**Murals**

- Four free walls invented for the game. A piece grows in four stages behind the can, can be left half done and finished another night, and stays with its colours, letters, day and hour.

**Homes**

- Small pieces stand on tables, shelves and display cabinets and travel with them; posters go up and down; optional grid; undo; buttons for the fingers. Sixteen new collectibles.

**Streets**

- Fifteen routes are driven by a program with the player's physics (`Tests/drives.mjs`). It found and we fixed: a fence across the carriageway of Calle Estación that stopped every car, Calle las Cruces arriving two metres below its bridge, and a 45 cm step where Calle Conde Valmaseda leaves the red cover.

**Under the hood**

- The files of 0.0.8 were built again on 30 December with the name of Sergio Dotor corrected and his head shaved. The shaved cut of the character editor uses the same new shape. The tags did not move.
- Less than half the memory. The lists used to build the houses, signs and buildings of the town stayed in memory after their shapes were on the graphics card: about 1.2 GB of memory of the page is now 0.5 GB, on every platform.
- Arms reach a point exactly, also with the elbow closed: hands on cameras, handlebars and cats.
- Save format 4. Saves of every earlier version open, and the original is kept.
- Workflows for Android and iOS, a suite for the new parts (`phase10`), one for the touch controls (`mobile`) and one that drives (`drives`).

## 0.0.6 alpha

A town with more life in its streets: people who get in and out by the doors, bicycles, swimming, an app for driving passengers, a story that can be finished, and an official website. Seventeen reports made by the owner while playing 0.0.5 were corrected on the spot where they were made.

**Critical fixes**

- The story could stop: a chapter closed only after errands of every day and Lika's jobs. Chapters depend on their main missions alone now; the rest pays extra. Five main missions are new and the twelve can be played from the start to the end of the story.
- Bodies of vehicles have real window openings, glass, roof lining and a closed first-person cabin. The road no longer shows through the floor, and nobody's head goes through a roof.
- People walk round vehicles instead of through them (13,561 samples in five places, none inside).
- Drinking and smoking: the hand reaches the mouth with the cup upright, and smoke leaves the tip.
- The E key belongs to the mission while it offers something: a neighbour standing beside the person you had to meet could take it, again and again. Nobody greets you in the middle of a conversation, and a guide held by a bench finds his way round.
- The police no longer stand waiting for ever beside a stopped car when a step or a low wall keeps them a few metres away.
- Handrails of steps no longer appear on level paving over ground that had been cut away.

**Places**

- Seventeen reported places: approach of the underpass, square of Ramón y Cajal and its school, corner of the station, N-420 beside the cover, holes, dark water patches, benches, and the municipal pools with their fence, gates with opening hours, kiosk, toilets and steps.
- Pasaje del Bosque and Pasaje Tauro have 38 shop rooms behind glass with goods inside, and people who stop to look. No photograph of the inside exists: what is sold there is a proposal.
- Auditorium, Aduana building, Pepe Noja's work and the station fence corrected from the owner's photographs.
- New interiors: florist, jeweller, petrol station and hotel.
- Five telephone booths to find. Where the real ones stood could not be established, so the places are invented.

**People**

- Everybody uses the doors, with the same movement as the player: officers, firefighters, ambulance crews, passengers. A crew no longer appears beside the patient.
- People wait at the bus stops near you, get in when the doors open, take a seat and get off. Drivers and passengers are visible in traffic.
- Cyclists in the streets by day. Now and then one stops, leaves the bicycle and comes back for it.
- Street cats that walk, wash, sleep, watch from low roofs and sometimes let themselves be stroked.
- Fire crews hold a hose that comes out of the engine; water, flames and smoke are new.
- Lika has the voice, the body and the clothes he should have, is heard from farther away, shouts while running, rests near shops and has short scenes that can be skipped or turned off.
- Accidents and fires are rare: at most one a day, several days between two of the same kind, remembered in the save, and never in front of a real shop. Two new invented incidents: somebody who pesters another person, and a bag that is taken. You can step in, or leave it to the patrol.

**What you can do**

- Swimming in the municipal pools and the lagoons, with stamina, ladders and shallow ends that are walked.
- A bicycle that is bought, pedalled, parked and saved. It runs on stamina.
- Puerto Ride, an application of the phone that replaces the taxi key: requests with the fare in sight, four ranges, passengers who get in by a door, reviews, history and one payment for each trip.
- Sparring in the gym: a coach, four opponents, three rounds on points and four skills that improve.
- With empty hands, a guard and a push. They have consequences.
- Jumping out of a moving car is a hop at low speed and a fall at high speed, and is refused when there is no room.
- Character creation in four steps, with grammar that follows the choice. Clothes shops with thumbnails, colours and a free preview.

**Sound**

- Each service has a siren of its own, with place, distance and Doppler, heard before it arrives and muffled inside a car. Never in ordinary driving.
- Knocks sound by material: bodywork, wall, railing, post, wood, plastic, glass.

**Map and phone**

- Marks: name and star for the story, a question mark for side jobs, pink for Lika. The next step of the story is always shown, with what is missing.

**Website**

- Official site in Spanish in `website/`, built with Astro and published by its own workflow.

## 0.0.5 alpha

A story in chapters, people who sit and talk, a coffee that does something, gamepad support, and every place reported by the owner while playing 0.0.4 corrected and visited again.

**Critical fixes**

- Gym desk: the pay buttons were never drawn, because its rows used a field that the panel does not read. They are drawn now, and one press charges once.
- Petrol stations: the pump prompt hid the one for getting into the car. Both have their own key and line. Refuelling takes time and can be cancelled; only the litres served are charged.
- Underpass: solid roof, clean tunnel, side entrance and exit. The footway after the exit (graph edge 4269) was closed by an invisible floor a metre and a half above it, the levelled ground of a retaining wall.
- Twenty-nine shops had their door and sign inside a body of the building that stands in front of the wall given by the sources. They are on the visible wall now.
- Police work: a car on the run that started almost 400 metres away was removed as distant traffic, and the call was lost at once.
- An officer called away no longer turns somebody who stood still into a fugitive.
- A quick slot used with the phone open was used twice.
- With the mouse captured, P and the menu button of a gamepad did not open the menu.

**Places**

- Square of the miners' monument, municipal pools and courts of Calle Copa, Pasaje del Tauro, Helados Romero, La Habana, dog garden, town hall car park, roundabout by the church, corner of the Cervantes school, missing building by the museum.
- Bank fronts rebuilt: stone piers down to the pavement, glass, a door in the middle, band and cash machine in place. Two brands that no longer exist are gone.
- Chains carry the colour one knows them by, in neutral lettering. Greengrocers, florists, barbers, bookshops and ironmongers show their trade: awnings, crates, plants, pole, press rack, ladder.
- Street name plates on corner buildings, in a generic enamel design.
- Things that stand on a railway cover (stops, lamps, trees) stand on the cover and not on the ground below. Retaining walls reach the present ground.

**People**

- Coffee and tobacco with visible gestures and effects of five minutes: coffee adds 12 % of speed; tobacco takes 12 % away and tires sooner. Effects are saved, shown on screen and do not add up.
- Sitting on benches, chairs and at bus stops, for the player and for passers-by, who sit down, get up, talk facing each other and smoke.
- Dogs with joints and a lead.
- Reactions by temper: a bump, a car too close or a crash gets a complaint from one, a step back from another and nothing from a third. Drivers held up by the player wait, each as long as their patience, and use the horn.
- Character editor: seven tones of skin, five faces, eye colours, brows, four kinds of beard, nine cuts, six builds, glasses, earrings and starting clothes. New head model. Passers-by have different silhouettes and hair too.

**Vehicles**

- Entry by both front doors, with the right hinge and sliding over the seat.
- Riders are fitted to their motorcycle. Wheelies that can be held, and lost.
- Lamps, signs, bins and traffic lights fall when hit hard enough for their mass and come back later.
- Cabins by class with working instruments; engine voices for each class.
- Lika brings the favourite vehicle (J, or the phone). Her voice is made in code; no recording is used.

**Police and emergencies**

- Patrols already on the road answer first. Below level 4, or without a weapon in the player's hand, nobody shoots. A stunner may come out from level 2, about half of the times, always after a warning that can be obeyed.
- New cells. Being arrested costs no money by itself, and a detention survives saving.
- Small fires and falls in the street, with fire engine or ambulance; traffic pulls over for sirens.

**Story**

- Five chapters with the missions that existed, four new ones and everyday goals. Games started before 0.0.5 keep every job open.

**Interface**

- Gamepads: Xbox, PlayStation and generic lettering, own bindings, dead zone, vibration, menus, and changing device at any moment.
- Map: one click inspects, two set or remove the destination.
- Length of the day: 30 minutes (20 light, 10 dark) by default, and three other paces.

**Updates**

- Candidates (`-rc`) are never offered to an ordinary copy.

## 0.0.4 alpha

Updates, and one small fix. Needed by everybody who installed 0.0.2 or 0.0.3.

- **The game never found an update on real computers.** Electron's `net.fetch` fails with "Redirect was cancelled" when it is asked to report redirects, and every release download of GitHub starts with one. The tests did not see it because they used another network function. The updater now makes its requests through `Desktop/src/updater/net.cjs`, which returns the redirect so that its destination can be checked.
- The packaged update tests go through the same code as the game and through redirects, and a new one (`Tests/updater-live.mjs`) updates a packaged game from the release really published on GitHub, on Windows and on Linux.
- The offer opens by itself over the main menu, also when a panel of the menu is open. One that arrives during a game waits for the menu. After "Later" a line stays in the menu.
- A search that fails at start is no longer silent: the menu says so, and it is repeated after 20 seconds, 2 and 10 minutes. "No connection" is only said when it is a connection problem.
- New test `Tests/update_ui.mjs`.
- A street kickabout no longer starts where one of its players would stand inside a wall.
- 0.0.2 and 0.0.3 cannot repair themselves: 0.0.4 has to be downloaded by hand once.

## 0.0.3 alpha

Buildings rebuilt one by one, gyms that work, a night merchant and a city with events of its own. Every place reported by the owner while playing 0.0.2 was corrected and visited again in the game.

**Architecture**

- Registry of 15,983 buildings and 27,481 street fronts with permanent identifiers (`PTL-BLD-…`, `ARG-BLD-…`), checked by a test that rebuilds the world with another order and other indices.
- New way to rebuild a single building from a record: floors, openings, balconies, awnings, overhangs and materials, with real geometry. The record finds its building by position, so it survives a new world package.
- 28 buildings rebuilt and compared inside the game: 27 of Paseo de San Gregorio and its corners, and the Cervantes school. This is 0.18 % of the total. Progress by neighbourhood and street: `Documentation/WorldDesign/ARCHITECTURE_PROGRESS.md`.
- Mesón La Venta, Muebles Manau and Movistar moved to the buildings that show their signs.
- Eight outlines that the sources repeat are no longer drawn twice.

**Places reported by the owner**

- Underpass: both entrances, canopy, retaining walls and the road above.
- Cervantes school: front, railings, gate, ball court, square, hedge and garden.
- Las Pocitas: the fence stands behind the footway and the upper gate is back. New zebra crossing on the main road.

**Gyms and physical condition**

- Strength, stamina and endurance, with levels, tiredness, diminishing returns and rest. They change running, recovery, close-range blows and backpack room through the systems that already existed.
- Nine exercises with their own animation, played in time or by holding a pace. Day pass, monthly membership and opening hours.
- Phone app «Mi actividad». Everything is saved; the fitness of a 0.0.2 save is carried over.

**City**

- Event manager with categories, hours, weather, seeds, limits and rests. New: fender benders, breakdowns, arguments, somebody feeling faint, dropped loads and running groups, with local police, ambulance or tow truck when needed.
- The invented dealer has no shop any more. He sells from an old van from 00:00 to 04:00, each night at another invented stop, and says so by phone.
- Cars take turns in streets with room for one, and jams that nobody sees are cleared.

**Game**

- «Novedades»: what changed, in the player's language, shown once after an update and always in the menu.

**Fixed**

- Returning the lost dog or wallet, and helping with a delivery, stopped with an error.
- The shopping bag stayed in the hand for ever.
- A suspect who starts far from the officer no longer counts as escaped at once.

## 0.0.2 alpha

A livelier city, new light, and places rebuilt from the author's photographs. Anyone on 0.0.1 has to download this version once by hand; from here on the game can update itself.

**Light and picture**

- Every surface reads the same lamps at night: ground, walls, cars and people. The nearest lamp casts real shadows. Shop windows light the pavement only while the shop is open.
- New picture pipeline: antialiasing, contact shadows, bloom, colour grading. Skin, hair and cloth react differently to light.
- Interiors have light of their own by type of room, and their windows follow the hour.
- Each graphics option can be changed separately, with a frame rate limit and vertical sync.

**Places rebuilt from photographs by the project owner**

- Pedestrian underpass: canopy from red to blue, stairs, tunnel with original pictures, shutter with opening hours. One can walk through it from end to end, under the road and the tracks.
- Pasaje del Bosque: an arcade that really crosses the block between Calle Ancha and the Paseo, with three shops to enter. Its two earlier entrances were in the wrong place and are gone.
- Road under the railway, painted pillars of the viaduct, Plaza de la Constitución with its sails and playground, post office, Nakama, statue at the Pilancón.
- Bank branches show a plain street front with a cash machine and cannot be entered.

**City**

- 240 invented residents with name, trade, temper, friends and a timetable that changes with the hour, the day and the rain. They remember having met you.
- Overheard conversations, talking to anybody in the street, queues at busy shops, seven kinds of small events.
- Traffic follows what each street is for and the hour. Cars no longer appear in view.

**Game**

- Police as a state machine: a word, a fine, or an arrest on foot or from a car, with a cell and visible time. Being arrested costs no money by itself.
- Lika, her five missions and her street appearances. Subtitles that can be read are an option.
- Mission framework: prerequisites, optional objectives, checkpoints, retry, cancelling, endings, saved with the game.
- Three shady jobs and one settling of scores, by phone. New jobs: street maintenance, walking with the elderly, vehicle transfer.
- Fictional defence gear from an invented dealer: a handgun and five close-range objects, with condition and ammunition. Nobody dies.
- Phone: jobs, reputation with its recent changes, messages with accept and decline.
- Map: fourteen filters that are remembered, groups that never overlap, labels that never cover each other, card with opening hours, favourites, keyboard and gamepad.

**Distribution**

- Updates from inside the game, signed, with only the changed files (about 5 MB) and automatic return to the previous version if something fails. See [UPDATES.md](Documentation/TechnicalDesign/UPDATES.md).
- Save format 3. Saves of 0.0.1 open and keep everything; the original stays beside it.

**Known problems**

- Neither frame rate nor updates have been tried on a desktop Windows computer yet: only on GitHub's Windows Server.
- macOS tells about updates but cannot install them. The AppImage has not been tried updating itself.
- This is the first version with the updater, so it has nothing to update from yet. It was tested with packaged test versions on Linux and on Windows Server.
- Two entrances of the Pasaje del Bosque look alike because it is not known which one the photograph shows. La Manresana has a neutral front, and no branch of Globalcaja could be placed.
- The rest is in the [defect register](Documentation/TechnicalDesign/DEFECT_REGISTER.md).

## 0.0.1 alpha (2026-12-22)

First public build. It is an alpha: expect errors, missing details and changes that can make old saves unusable.

**World**

- Puertollano and the road to Argamasilla de Calatrava at 1:1 scale, from open data.
- Levelled streets, smooth roundabouts, continuous railway in its cuttings, the red bridge and the viaduct behind the Paseo as single structures.
- Own models: churches of Gracia, Santa Bárbara and María Auxiliadora, stadium, hospital with its heliport, new hospital, National Police, Concha de la Música, floral clock with working hands, fountains of the obelisk, the lions and the long basin with its jets, Doctor Fleming, refinery and work memorials, cemetery.
- Red PUERTOLLANO letters by the market and at the north entrance.
- Las Pocitas behind its wall, with gates that close at night, a football court and the round fountain.
- Petrochemical skyline with invented compounds behind a generic fence.
- Trees where the aerial photograph shows them, varied fences, signs by junction, 134 bus stops with their names, park lamps.
- 465 shops, bars and services, most with their real public name; interiors are invented. Nineteen tobacconists stand at the addresses of the official list and sell invented brands.
- A station hall in scale with the building, with a platform behind it. Trains do not run yet.

**Game**

- New driving: three presets, damage by part, fuel and petrol stations, door animation, jumping out of a moving car.
- Phone with eleven apps: backpack, map, people, messages, bank, jobs, homes, vehicles, buses, camera and settings. The destination on the map can be removed.
- Police cars, officers on foot in pairs and roadside incidents, with invented routes; an ambulance base.
- People walk at the pace they move, bodies fall with joints, terrace furniture can be knocked over, stairs are climbed at full speed, and drivers brake or move over when you come at them.
- Character editor, a man by default. Keys can be changed.
- Three bus lines you can ride, fire and ambulance shifts, sports halls, pools and football at the stadium.
- Walking, traffic, pedestrians, map with GPS, day, night and rain, missions, jobs, police career, homes, seven radio stations with original music.
- F4 inspector to report defects.

**Known problems**

- 57 short steps remain on steep tracks and road joints.
- Fire station, police front, petrol canopies, Pilancón, the entrance letters, the wall of Las Pocitas and the industrial monument are our own design until photographs arrive.
- Shop fronts follow the trade, not the real front.
- The position of the Pasaje del Bosque and of the Calle Los Navarros bazaar is not confirmed. Barrio Moderno could not be located.
- Bus routes are approximate and their timetable is invented.
- It has not been timed on a desktop graphics card, and the Windows build has only been tested on Windows Server.

All of them are in the [defect register](https://github.com/kazah-png/Puertollano-OpenWorld/blob/main/Documentation/TechnicalDesign/DEFECT_REGISTER.md).

## Development milestones before the first release

Internal numbers, never published as downloads.

### Milestone 0.3.0 (2026-12-22)

**World**

- Real shops: 447 premises with their public name at a sourced position. The 330 invented ones are gone. 182 entries without a confirmed position are listed and left out.
- 82 more public buildings carry their name. The police station is at the real National Police building, with an invented interior.
- Railway and roads at different levels: 111 crossings with bridges, underpasses, ramps, stairs, retaining walls, overhead line and platforms.
- Terrain at the native 5 m of the source. Lane arrows, stop and give-way lines. Petrol stations with canopies and pumps.
- Closed building shells: no gaps in walls, solid parapets. New family for large stores.
- Registry of 38 landmarks with distances checked against the real ones.

**Game**

- Pedestrians: varied looks, terraces, benches, phones, conversations, shopping, dogs, runners; density follows place, hour and rain; nobody appears in view.
- Seven radio stations with 24 original tracks. Seven volume controls and a sound test.
- Backpack with 3D items, categories, clothes slots, quick slots, drag and drop, and gestures for eating and drinking.
- Map with legend, filters, clusters, search, zoom levels and details.
- Six starting places and a short guide.
- Decoration mode: place, move, turn and store furniture, paint walls and floors.
- Food delivery and guided walks; job levels and unlocks. Jobs and homes available from the town hall and the agenda. Repeated clicks never charge twice.
- Menus work with a gamepad.

**Distribution**

- Desktop program for Windows, Linux and macOS, with saves in the user folder and a log.
- Automatic builds, self-tests and releases.
- A graphics driver reset shows a notice that reloads the last autosave.

### Milestone 0.2.0 (2026-12-22)

- Cadastral buildings in both towns, 15 facade families, reference-based landmarks, repetition check.
- New walking and running animation, materials, first-person cockpit, Ultra preset.
- 484 enterable businesses, 16 homes, landmark interiors, walkable bullring.
- Shopping with receipts, clothes, food, storage and furniture.
- 20 vehicles, dealer, used market, workshop.
- Reputation, wanted system, police career, courier, bus and photography jobs, criminal story.
- Save format 2 with migration.


### Milestone 0.1.0 (2026-12-22)

- World pipeline, validation and Unreal export.
- Playable browser prototype with three missions.
- Unreal Engine project source, not compiled.
