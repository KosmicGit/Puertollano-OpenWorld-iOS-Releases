# Asset registry

No third-party models, textures or recordings are included.

| Asset | Source | Licence | Use |
|---|---|---|---|
| 20 vehicles, cockpit | Original, `Prototype/src/vehicles.js` | MIT | Player, traffic, parked, police |
| People, clothes, gait | Original, `people.js`, `gait.js` | MIT | Player and fictional passers-by |
| Facade families and landmark facades | Original shaders and geometry, `arch.js`, `city.js` | MIT | Buildings |
| 27 interiors, furniture, goods | Original, `rooms.js`, `interior.js` | MIT | Shops, homes, landmarks |
| Bullring | Original, `arena.js` | MIT | Landmark |
| Trees, street furniture, headframes, locomotive | Original, `props.js` | MIT | World dressing |
| Fuente Agria | Original model from its heritage listing and photographs | MIT | Landmark |
| Santa Ana hilltop figure | Original homage; does not reproduce the existing sculpture | MIT | Landmark marker |
| Asphalt, paving, grass | Procedural shaders | MIT | Surfaces |
| Engine, ambience, bell, voices | Synthesised at runtime, `audio.js` | MIT | Audio |
| 24 radio tracks, seven stations | Original scores in code, `radio.js`. Station, artist and track names are invented | MIT | Radio |
| 70 item models | Original, `items3d.js` | MIT | Inventory, hand |
| Bicycle, cats, fire hose, telephone booths, swimming ladders | Original, `bicycle.js`, `cats.js`, `hose.js`, `booths.js`, `swim.js` | MIT | Player, streets, pools |
| Sirens, knocks by material, purr, telephone bell | Synthesised at runtime, `sounds.js`, `audio.js` | MIT | Audio |
| Pictures of the website and of these documents | Screenshots of the running game, `Tools/Media/shots.mjs` | MIT | Website, README |
| Saira | Omnibus-Type, through Fontsource | SIL OFL 1.1 | Letters of the game and of the website |
| Bridges, walls, track, overhead line, platforms, canopies | Original, `structures.js` | MIT | Infrastructure |
| Fairground tent, mobile bank office | Original, `fictional.js` | MIT | Invented places |
| Shop and public-building lettering | Real names in plain type; no logotypes. Trade names belong to their owners | | Signs |
| Program icon | Original | MIT | Desktop |
| PNOA orthophoto tiles | IGN, CC BY 4.0 scne.es | CC BY 4.0 | Build input: roof colour and tile detection. Not shipped in the game |
| Saira, Saira Condensed | Omnibus-Type, through Fontsource | SIL OFL 1.1 | Interface, signs |
| three.js 0.188.0 | mrdoob and contributors | MIT | Prototype renderer |

## Landmark registry

Coordinates are EPSG:25830. Interior fidelity is listed in `Documentation/WorldDesign/LANDMARK_INTERIORS.md`.

| Landmark | E, N | Exterior | Class |
|---|---|---|---|
| Fuente Agria | 403713, 4282700 | Modelled | REFERENCE_BASED |
| Paseo de San Gregorio | 403640, 4283000 | Layout, palms, lamps, paths | GEOMETRICALLY_ACCURATE layout |
| Auditorio Pedro Almodóvar | 403651, 4283183 | Stone panels, blue glazing, fluted columns | REFERENCE_BASED |
| Ayuntamiento | 403381, 4282590 | Stacked white volumes, ribbon windows | REFERENCE_BASED |
| Museo Cristina García Rodero | 403413, 4282601 | Crimson front, white mouldings | REFERENCE_BASED |
| Casa de Cultura | 403658, 4283231 | Pinkish stone, ribbon windows | REFERENCE_BASED |
| Railway station | 403333, 4283112 | Orange brick, black glazing | REFERENCE_BASED |
| Casa de Baños | 403755, 4282664 | Ochre front, arched openings | REFERENCE_BASED |
| Plaza de Toros | 403784, 4284082 | Walkable | ARCHITECTURALLY_APPROXIMATED |
| Castillete de Santa María | 403809, 4283842 | Dark steel headframe | Position accurate, shape approximated |
| Castillete Pozo Norte, museum | 404199, 4281448 | Generic headframe | Position accurate, shape approximated |
| Monumento al Minero | 403898, 4283420 | Position marker | FICTIONALIZED shape |
| Former cooling towers | 402105, 4282114 | Generic hyperboloids | Position accurate, shape approximated |

## Phase VI assets

All made for this project, MIT. Nothing was imported. The owner's photographs are private references: none of them, and no texture taken from them, is in the repository or the game.

| Asset | Where | Note |
|---|---|---|
| Lika and her bird slippers | `Prototype/src/lika.js` | Own design. She stands for nobody |
| Defence objects | `Prototype/src/items3d.js` | Generic shapes for a game, no make or model |
| Tunnel pictures | `Prototype/src/landmarks6.js` | New landscapes; the real murals were not copied |
| Canopy, arcade, playground, donkey group, post office front | `Prototype/src/landmarks6.js`, `facades.js` | New geometry. The sculpture is a new group on the same subject |
| Street props: ball, dog, cone, wallet, box, guitar | `Prototype/src/bits.js` | |
| Bank fronts | `Prototype/src/facades.js` | Colour and plain name; no logo, exterior only |

## Phase V assets

All made for this project, MIT. Nothing was imported.

| Asset | Where | Note |
|---|---|---|
| Monuments, bandstand, fountains, letters, court, cemetery, station front, churches | `Prototype/src/landmarks5.js` | Sculptures are new works. The real bronzes and memorials belong to their authors and were not copied |
| Shop fronts | `Prototype/src/facades.js` | Plain letters, no logos |
| Police and ambulance liveries | `Prototype/src/carbody.js` | Invented; no crest or lettering of a real force |
| Station, tobacconist, ambulance depot | `Prototype/src/rooms2.js` | Invented interiors |
| Tobacconist goods | `Prototype/src/economy.js`, `items3d.js` | Invented brands, for adults, with a health warning and no benefit in the game |
| Train at the platform | `Prototype/src/rooms2.js` | Generic unit without livery |

## People of the town and references of 0.0.8

The owner supplied twenty pictures, one more photograph and a chat on 29 December 2026, and confirmed the same day that the four people agree to appear under these names and with this look. The pictures are private: they are not in this repository, in the game or on the website. This table only says what each was used for.

| Reference | Assigned to | Used for |
|---|---|---|
| REF8-01 | Uko | His sign, redrawn as vector shapes in `graffiti.js` |
| REF8-02 to 07, 10, 11 | Uko | How his pieces are built: letters, line, shine, drips, halo, splashes. The designs in the game are generated and none reproduces a photograph |
| REF8-08, 09, 13 | Uko | His mask motif. Not used yet |
| REF8-15 | Uko | Build, black cap and T-shirt with his sign, short beard |
| REF8-16, 17 and the chat | Dani Scoot | White T-shirt and cap, black shorts, grey handlebar, pink grips, deck and wheels |
| REF8-18 to 20 | not assigned | Nobody is named in them. Looked at for riding poses only |
| REF8-12, 14 | not assigned | Not used |
| Loose photograph | Toni Estark | Assigned by the owner. Black tracksuit with white stripes, shoulder bag, short dark hair |
| none | Sergio Dotor | There is no picture of him. Shaved head, as the owner described; the rest of his look is an original design until he sends one |

| Asset | Origin |
|---|---|
| Free walls, table and goods of Toni Estark, camera, spray can, boards, posters | Original, made for the game |
| Skate park of Parque Pozo Norte | Place and outline: OpenStreetMap `w1015252750`. Position of the modules: PNOA orthophoto. Shape and height of each module: approximation, no ground photograph was available |
| Sounds of wheels, tricks, shutter and spray | Synthesised in `audio.js` |

Missing: a photograph of the skate park from the ground, one of Sergio Dotor and his board, and one of Uko's camera.

