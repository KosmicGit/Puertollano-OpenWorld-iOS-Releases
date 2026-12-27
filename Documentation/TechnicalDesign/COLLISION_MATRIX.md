# Collision matrix

Who meets whom, what should happen, and what was measured by `Tests/collision.mjs` in the running game. There is no physics engine: solids are segments and circles with a height range (`collide.js`), vehicles are oriented boxes with mass (`vehicles.js`), and people are circles (`crowd.js`). What stands in for layers is the list each one asks.

| Pair | Rule | Where | Check |
|---|---|---|---|
| Player, walls and railings | Stops and slides; thin walls hold at 20 frames per second | `collide.js` | Player and walls |
| Player, passers-by | Both step aside; nobody can be stood upon | `crowd.js` | Player and people |
| Player, vehicles | Stops at the side; moving ones knock down | `main.js`, `vehicles.js` | Player and a parked car |
| Player, ground and floors | Highest floor within reach; below it is never entered | `surfaceHeight()` | Ground |
| Passers-by, walls | Paths stay outside; they go round fixed things | `crowd.js` | People and walls |
| Passers-by, passers-by | Keep their distance; couples and groups walk together on purpose | `crowd.js` | People and people |
| Passers-by, vehicles | Jump aside when there is time, are thrown when there is not; the car loses speed | `crowd.js` | Cars and people |
| Vehicle, vehicle | Momentum by mass, damage to both, neither ends inside the other | `vehicles.js` | Cars and cars, Traffic |
| Vehicle, walls | Stops and is damaged by the change of speed; 200 km/h does not go through | `collide.js` | Cars and walls |
| Motorcycle, vehicle | The machine stops and the rider is thrown clear | `vehicles.js` | Motorbikes and cars |
| Vehicle, street furniture | Holds below a speed for its kind and mass, falls above it | `posts.js` | Street furniture, in `phase8.mjs` |
| Fallen furniture, everything | Lies on the ground and blocks nobody; it returns when nobody is near | `posts.js` | Fallen street furniture |
| Bins, lamps, trees, benches | Fixed for people; trees and buildings never move | `collide.js` | `placement.mjs`, `world.mjs` |
| Dogs, people | Walk beside their owner on a lead | `dogs.js` | Dogs |
| Dogs, walls | Follow the owner's path; may brush a corner | `dogs.js` | Dogs |
| Emergency vehicles, traffic | Traffic pulls over; what stays still is overtaken | `vehicles.js` | Emergencies, in `phase8.mjs` |

Known limits: chairs and tables of terraces are fixed. A fallen lamp does not hurt anybody. Feet do not adapt to each step. Dogs do not react to other dogs.
