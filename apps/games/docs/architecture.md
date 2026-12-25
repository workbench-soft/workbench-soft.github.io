# Architecture

## Kinetic spatial stroke compiler

The internal `shared/spatial-stroke/` compiler is independent of Rapier, Three.js and the editor. It validates a versioned local path with 2 to 64 nodes, rounds corners with tangent arcs of radius twice the outer profile width and computes exact straight plus arc length. Material length rounds upward once to 1/16 px. The centreline approximation has a 0.25 px chord tolerance. Profile frames use parallel transport and shortest-angle roll interpolation, with bounded curvature and twist steps. Both paths are capped at 2048 segments before allocation.

The mesh compiler sweeps a rectangular beam or open U-channel. It creates one indexed surface in local physics coordinates and rejects triangles that collapse at Float32 precision. Three.js reflects Y and reverses winding; the static Rapier collider uses the same triangle indices and converts px to metres.

The drawn chute (`drawnChute`) is the first part built from this compiler. A part stores only `path`, up to 16 local points. `machine-drawn-path.ts` compiles it once per path into a centred mesh, and physics, rendering, picking and overlap checks all read that mesh, in the browser and in the Worker. `drawn-overlap.ts` tests balls and boxes against the mesh exactly. `SPACE_PROTOCOL` 2 asks older clients to update before they join a spatial room. Planar designs refuse a path. The roll, material allowance and stroke admission helpers still have no production callers. See the [spatial workshop spec](../../../specs/kinetic-studio/15-spatial-workshop.md).

## Kinetic spatial one-way shelf

A Rapier contact filter compares the surface normal to the shelf’s marked face in world coordinates. Bodies moving out of that face stay clear, and the restored solver reinstalls the same filter. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)

## Kinetic spatial conveyors

Rapier supplies the solved normal load at each contact. Conveyor contact traction uses the catalogue friction and moves around the belt’s local depth axis. A switched belt has a stationary surface while its input is low. The snapshot retains the rigid body state; the contact drive has no extra state to serialize. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)

## Kinetic spatial optical signals

After circuit evaluation, Rapier ray casts update the receivers for the next tick. Recovered snapshots restore the active light signal and receiver indicator. The per-part control byte also preserves a flashlight’s latched switch. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)

## Kinetic spatial powered rotors

The anchored Rapier revolute joint of a signal-controlled gear or pulley uses the configured speed and torque. A low signal sets the motor’s torque limit to zero and leaves the joint free to turn. Recovery rebinds the same joint handle in the restored solver. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)

## Kinetic spatial ballast

A part with `massOffsetX` keeps its mass and centroidal inertia and shifts its centre along the local x axis. Levers, pendulums, loaded blocks and rocker sensors share this collider mass. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)

## Kinetic spatial mechanisms

`spatial-mechanisms.ts` runs latches, cycling slides, air forces and strike marks once a tick, after signals and before the solver step. Their direction and trigger memory live in the running world, not in a snapshot. Recovery replays the run from its start. Winches share `winchSpool` with the planar world. Impacts and bumped motors read the contact impulses of the previous step. Tests turn each planar machine a quarter turn into depth and compare both engines. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)

## Kinetic genre rules in two worlds

`machine-realm.ts` names the few things the W18 rules need from a physics world: position, speed, force, touch, impact and removal. `machine-planar-realm.ts` answers for Planck and `spatial-realm.ts` for Rapier, so both worlds run the same `machine-fire-physics.ts` and `machine-blast.ts`. Touch uses the same 0.02 m skin as Planck. A wall that a blast hits is rebuilt from the blocks that still stand. Like the other mechanisms, fire keeps its heat in the running world, and recovery replays the run. [W18](../../../specs/kinetic-studio/16-genre-parity.md)

## Kinetic spatial launchers

Each launcher gets its projectile when the Rapier world is created, switched off and far above the workshop, so every updater already knows the body. The shot switches it on at the muzzle and adds it to the live parts. [W18](../../../specs/kinetic-studio/16-genre-parity.md)

## Kinetic animals in two worlds

An animal decides on a unit step along the ground. Planck keeps it on the sheet; Rapier lets it point into depth and turns the upright body to face it. Sight in Rapier asks each fixed collider in turn, because the world’s own ray cast knows no bodies before the first step. [W18](../../../specs/kinetic-studio/16-genre-parity.md)

## Kinetic spatial ropes

Rapier reports a rope and a spring as the same generic joint, so `spatial-ropes.ts` keeps the handles of the rope joints of each run. Scissors and popped balloons remove those joints. A winch stops pulling once its rope is cut. [W18](../../../specs/kinetic-studio/16-genre-parity.md)

## Kinetic spatial nails

`spatial-nails.ts` casts a ray along each nail’s own z axis when the world is created and joins the first loose part it meets with a Rapier revolute joint. The joint lives in the solver, so a snapshot carries it. Placement lets a nail stand inside a part, in the editor and on the server. [W18](../../../specs/kinetic-studio/16-genre-parity.md)

## Kinetic spatial rocker sensors

Spatial rocker sensors use a cuboid collider with the catalogue’s shifted centre of mass. The signal phase measures signed hinge rotation relative to the fixed Rapier mount. Snapshot recovery rebinds that hinge and restores the active signal flags before the next tick. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)

## Kinetic spatial transmissions

The editor and simulator share the three-dimensional spacing and axle checks. Rapier filters contact only within directly meshed gear pairs. After each solver tick, each acyclic component projects angular speeds onto the radius ratios and transfers the reaction torque. Signal-controlled clutches join or split the rigid components. Friction clutches couple these components with a capped impulse per belt, using the inertia and ratio of the attached axles. The solver rebuilds the active graph from the saved links and signal flags on snapshot recovery. The canvas projects gear lines and open-belt tangents from the current part poses. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)

The belt generator reads the component of angular velocity along its fixed rotor axle. Its proportional braking impulse is applied once per tick. The signal graph consumes that measurement on the next tick. A saved run uses the existing rotor handle and signal flags.

## Kinetic spatial powered motors

After evaluating wires, the spatial updater sets the angular velocity of each switched kinematic motor along its local axle. An unpowered motor has zero angular velocity. Supported switched fields reuse the same signal and material checks as the existing spatial fan and magnet. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)

## Kinetic spatial signal memory

Planck and Rapier share the clock and stateful signal evaluator. Spatial snapshot v4 preserves the clock phase and the bounded state of each circuit device in ID order, including an active pulse’s remaining ticks. Engine v10 retires earlier spatial checkpoints. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)

## Kinetic spatial tick register

Planck and Rapier share the register sampler. Each register presents its saved value during graph evaluation and samples its next input after evaluation. Snapshot v3 stores the pending bit in the per-part control byte, alongside the visible output and its provenance. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)

## Kinetic spatial timers

The spatial signal updater uses the same topological graph and fixed-step delay semantics as Planck. A per-run countdown map feeds the existing inspector; snapshot envelope v3 encodes each timer's remaining ticks in ID order and rejects contradictions with signal flags before restoring the solver. `SPATIAL_ENGINE` v5 retires older spatial checkpoints without changing the planar replay identity. See [W16](../../../specs/kinetic-studio/14-spatial-3d.md).

The spatial SET/RESET latch reuses the saved active flag and SET provenance in snapshot v3. Named RESET wins over SET and retained output; missing inputs fail low. Spatial engine v6 retires older checkpoints without changing the planar engine or the snapshot envelope.

Spatial pulse buttons reuse the authoritative press journal and shared six-tick countdown. The snapshot v3 per-part switch byte stores 0–6 remaining samples for button parts; validation rejects out-of-range values before world restoration. Engine v7 distinguishes older spatial checkpoints. The saved active flag reflects the previous sample, so a queued press or the final high sample need not match the countdown.

## Kinetic world selection

Mission and campaign labels use authored level `space` metadata; classic and generated levels are planar. The active header reads the saved blueprint, independent of camera orientation. The menu creates a separate empty planar or spatial blueprint through the existing private-fork or local-draft path. Portable backups retain version 1, while the fork request uses the design schema version (1 for planar and 2 for spatial). Existing saves and mission IDs are unchanged. Native mission selects group stable option titles by 2D or 3D. Spatial translation handles project the pointer ray onto a single world axis, then pass the candidate through existing snap, collision validation, group translation and undo. The browser and Capacitor wrappers share these controls.

## Kinetic audio

Contact observers collect the strongest 3 fresh material impacts without
changing physics or goals. `machine-sound-loops.ts` reads actual motion and
authoritative power for up to 4 device loops. `FrameSender` includes this
optional `audio` data within the existing payload-rate budget.

`SoundEffects` is the local mixer facade. Separate preference, eligibility,
activation and playback modules keep persistence and lifecycle state explicit.
Trusted page gestures synchronously create and resume one Web Audio context,
then dynamically import its engine. Generation guards discard late loads;
an eight-second deadline exposes a recoverable failure. Room or local-run state
controls eligibility; page lifecycle silences, suspends or closes that context.
`SoundEngine` bounds the transient, device and music pools separately and
routes effects/music through the master gain. Source cleanup also runs if
the context is suspended. An original optional score needs no audio asset.
Equal levels, run state, loop observations and voice tuning return without
rescheduling native automation. Interruption discards active and desired
scene voices; a fresh frame is required before they resume. The facade
publishes changed mixer snapshots rather than rendering on every frame.

`sound-local.ts` observes the local simulation directly without opening a room
connection. It shares material and powered-device selectors, drops reconstructed
impacts, and only plays a victory when a running session reaches that result.
Muted effects skip audio selectors while still draining old contacts. A
music-only run supplies an empty fresh frame to the same engine lifecycle.

No sound preference or synthesized audio enters room storage or the protocol.
The CDN soundtrack uses an independent gain ramp. The accepted mission level
selects one of five authored campaign playlists; other workshops and the menu
keep their original lists. Composition pairs from the existing 48 recordings
are allocated deterministically without overlap between campaigns. Switching
campaigns aborts the previous queue and fades or cancels its active voices.
It shares the device-local music and master levels. During playback the workshop
mutes its synthesized score, which remains available when recordings cannot play.
The additive observations leave old clients, saves and deterministic replay
compatible. [Audio guidance](kinetic-audio.md) records controls, budgets
and the remaining physical-device acceptance.

## Kinetic friction coupling

The shared friction catalogue defines passive belt rotors with per-shaft
torque limits. Instance descriptors validate the optional `clutchTorque`
setting and append it to saved signatures without changing older slots.

`machine-friction-physics.ts` installs a torque-limited angular constraint
inside Planck's velocity solver. The accumulated impulse accounts for both
shaft inertias and the signed pulley ratio. Warm starting lets loaded
chains settle alongside native motors. The constraint has no position
correction, so slipping shafts do not snap to previous angles. LOW or a
missing signal removes the joint and its active transmission path.
Legacy binary clutches continue to use native gear joints.

Planck's native friction joint only synchronizes equal angular speeds.
Adding a geared auxiliary shaft would add inertia even while released.
The isolated custom Joint supports unequal diameters without extra native
bodies. Each engaged belt uses one counted joint. A guarded typed adapter
accesses the solver velocity buffer in pinned Planck 1.5.1; focused tests
cover that boundary. Existing resource reservations cover every joint.

Each live joint owns its accumulated friction impulse. The load
and power readers use the completed step's reaction impulse and shaft
velocities. Opposite signed power establishes the direction of transfer;
a connected graph alone does not generate evidence.
Reset releases the old world and joints. Replay identity v33 includes the
new physics and preserves saved blueprints when old checkpoints restart.

## Shape

Each app in `apps/` builds and deploys alone, so the apps share no runtime code. The games Worker owns `games.workbench-soft.com`, and its root leads to `/games/`. The studio site stays on GitHub Pages at the apex.

```mermaid
flowchart LR
  B[Browser or app] -- games.workbench-soft.com --> G[Games Worker<br/>apps/games]
  B -- workbench-soft.com --> P[GitHub Pages<br/>repo root]
  G -- static files --> A[(dist/games)]
  G -- /games/ws/CODE --> R[Room Durable Object<br/>one per code]
  R --> S[(SQLite storage<br/>of the room)]
```

## Layers of the games app

```mermaid
flowchart TD
  pages[src/pages, src/components<br/>Astro pages] --> game[src/game<br/>Preact room app]
  game --> drawing[src/drawing<br/>canvas painter, board]
  worker[worker/<br/>Worker, room object] --> server[src/server<br/>room and game rules]
  game --> shared[src/shared<br/>messages, drawing actions, words]
  drawing --> shared
  server --> shared
  server --> words[src/words<br/>word lists]
```

- **`src/shared`** imports nothing from the other folders. The browser and the Worker both run it.
- **`src/server`** has no Cloudflare code, so Vitest runs the rules with a fake clock and a fake socket layer.
- **`worker/`** is the only place that touches Durable Objects, storage and alarms.

## How a room works

```mermaid
sequenceDiagram
  participant P as Player browser
  participant W as Games Worker
  participant R as Room object
  P->>W: GET /games/r/ABC234
  W-->>P: room page from dist/games/room
  P->>W: WebSocket /games/ws/ABC234
  W->>R: idFromName(ABC234)
  P->>R: hello with protocol version, token, name, color
  R-->>P: state, chat log, drawing
  P->>R: draw ops every 80 ms
  R-->>P: draw ops to the other players
  R->>R: alarm at the next deadline
```

- **Identity** the browser keeps a random token. The room hashes it into the player id, so the token stays secret from the other players.
- **Protocol version** `hello` carries `PROTOCOL` from `src/shared/protocol.ts`, and the room keeps it with the socket. The apps ship their own copy of the client, so a change an old client can't read raises the number, and the Worker answers each socket in its own format.
- **Hibernation** the room accepts sockets through the Hibernation API. An idle room leaves memory, and a socket message or an alarm wakes it from storage.
- **Timers** alarms drive every deadline: picking a word, the end of a turn, a telephone step, a clue round, and the cleanup 30 minutes after the room empties.

## Data

| Key in the room's storage | What it holds                                                | When it is written               |
| ------------------------- | ------------------------------------------------------------ | -------------------------------- |
| `meta`                    | Players, scores, host, settings, phase, chat log, game state | After each event that changes it |
| `canvas`                  | The drawing of the current turn                              | At most every 2 seconds          |
| `chain:N`                 | The entries of telephone story N                             | Once per entry                   |

## Kinetic menu startup

`mount-main-menu.ts` mounts the menu after the interface language loads.
Campaigns and Challenges request the shared mission lists and localized mission
text through a menu content gate. Recent rooms use their room codes while
mission titles load. The free workshops, lessons and settings use local menu
data. The same code runs in the web, Android and iOS builds.

## Shared page state

| Resource      | Owner                                          | Guard                                         |
| ------------- | ---------------------------------------------- | --------------------------------------------- |
| Web storage   | `src/game/storage.ts`, keys start with `wg-`   | Other code calls `load` and `save`            |
| `<html lang>` | `src/game/i18n.ts`                             | `setLang` writes it                           |
| URL paths     | `src/site/routes.ts` and `src/shared/paths.ts` | Pages and the Worker read `ROUTES` and `BASE` |

## Decisions

Each choice below names what the games picked, what it costs and what lost. The most expensive to undo comes first.

### Room server: Durable Objects with hibernation

- **Picked** one Durable Object per room code, through the Hibernation API. Alarms drive the timers, and the room's SQLite storage keeps its state.
- **Why** the owner wants no hosting bill. Workers Free covers the rooms, one object maps to one room, and there is no server to run. With hibernation 20 WebSocket messages count as 1 request.
- **Trade-off** Workers Free gives 100,000 requests a day, about 40 hours of drawing a day. The room code is written for Durable Objects.
- **Rejected**
  - **Supabase Realtime** no source records why it lost beyond the points above. It relays messages, and the game rules and timers would still need a server.
  - **PartyKit** no source records why it lost. It adds a layer over the same Durable Objects.
  - **A VPS** a server to pay for, patch and keep up.
- **Cost to undo** high. `worker/room-object.ts`, the storage keys and the alarms are written for it.

### Domain split: a subdomain per app

- **Picked** the games Worker owns `games.workbench-soft.com` as a custom domain. The studio site keeps the apex on GitHub Pages.
- **Why** the public site and the games build and deploy apart. The apex records stay DNS only, so GitHub keeps issuing the site certificate.
- **Trade-off** the game URLs read `games.workbench-soft.com/games/`, since the pages keep the `/games` base. Each app keeps its own packages, checks and workflow.
- **Rejected**
  - **The edge Worker in `apps/edge` on the apex** it needs the Cloudflare proxy in front of GitHub Pages, which can't renew its certificate there. The code stays in the repo, undeployed.
  - **workbenchsoft.com** its DNS sits on Bluehost, and it serves no site.
  - **One app for the domain** the public site and the games would ship in one build.
- **Cost to undo** low. The route sits in `apps/games/wrangler.jsonc`, and `DEFAULT_SITE` in `src/shared/paths.ts`.

### Pages: Astro static pages with a Preact island

- **Picked** Astro builds the landing, game and info pages into `dist/games/`. Preact runs the room app on `/games/room/`.
- **Why** search engines get full HTML, and the pages ship almost no JS. Only the "Create a room" button runs a script.
- **Trade-off** the room app and the pages are 2 kinds of code: Astro components and Preact components.
- **Rejected**
  - **A Preact single page app** search engines would get an empty page to index.
  - **Next.js** more JS on each page and a server build, for pages that are static.
- **Cost to undo** medium. Each page and the room app's mount point would move.

### Drawing sync: actions on a fixed grid

- **Picked** `src/shared/canvas.ts` keeps a drawing as a list of actions on an 800 by 600 grid. The server and every browser apply the same actions.
- **Why** the messages stay small, undo is one step back in the list, and a late joiner gets the full picture from the list.
- **Trade-off** the server stores the list, at most every 2 seconds, and each painter must give the same result from it.
- **Rejected**
  - **Send pixels** each update would be large, with no undo and no way to rebuild the picture for a late joiner.
- **Cost to undo** medium. The painter, the room storage and the telephone stories use the action list.

### Game rules: plain classes outside the Worker

- **Picked** `src/server` holds the room and the three games with no Cloudflare code. `worker/` is the only folder that touches Durable Objects, storage and alarms.
- **Why** Vitest runs the rules with a fake clock and a fake socket layer.
- **Trade-off** the room object has to pass each event and timer into the rules, and save what they change.
- **Rejected**
  - **Rules inside the Durable Object** each test would need the Workers runtime and real timers.
- **Cost to undo** low. The boundary sits in `room-object.ts`.

### Mobile apps: Capacitor

- **Picked** Capacitor wraps `dist/` for Android and iOS. The apps load the pages from local files and open the sockets on games.workbench-soft.com.
- **Why** the same pages run on Android and iOS, with the AdMob plugin for the banner.
- **Trade-off** an iOS build needs a Mac or a cloud Mac and the paid Apple developer account. The apps ship their own copy of the client, so the socket format carries a `PROTOCOL` version.
- **Rejected**
  - **A Trusted Web Activity** Android only, and it can't place a native AdMob banner.
  - **React Native** the pages would be written again as native screens.
- **Cost to undo** low. `capacitor.config.ts`, `admob.ts` and the native projects hold it.
