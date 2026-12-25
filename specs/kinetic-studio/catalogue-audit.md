# W03 / M03–M04 — catalogue source audit

Audit date: 2026-12-04 AEDT. Source snapshot:
`32a270691e13004755a03b6b8844fd9676c3addc`, merged
[PR #774](https://github.com/workbench-soft/workbench-soft.github.io/pull/774),
including merged rigid-joint
[PR #755](https://github.com/workbench-soft/workbench-soft.github.io/pull/755).
PR #774's Games, browser and Pages checks passed, and its Games production
deployment succeeded. This is a source inventory, not full feature acceptance.
The [release ledger](08-status.md) records production cloud-browser victories,
reset and saved-joint recovery for the rigid lift and reversible winch. Live
graphics used the compatible orbit fallback because WebGL was unavailable;
a later tab crash recovered with the saved room intact. Accelerated 3D evidence
comes from remote CI. Real-device acceptance and performance remain unverified.
The normative requirements remain [M03–M04](02-mechanisms.md) and
[R04–R05](07-execution.md): at least 200 useful variants, at least 60 genuine
behavior families, and the 212-variant category matrix. W03 remains PARTIAL.

## Count and provenance

The inspected `PARTS` registry contains **112 stable kinds** at that snapshot, including
`rigidMount`, `rigidLift` and `reversibleWinch` from the two merged slices.
This leaves a raw numerical gap of **88 to 200**, or **100 to the
matrix's 212**. A registered kind still needs the specified physical, visual, inspector,
validation, mission and release evidence before it qualifies as accepted.

**There is no verified behavior-family registry or family count yet.** Catalog
modules, the three UI categories, and differently sized or powered instances
are not independent behavior-family counts. No claim of meeting 60 families
can be made from the kind total. Editable parameter values also do not create
additional catalog kinds automatically.

The [catalog barrel](../../apps/games/src/shared/machine-catalog.ts) composes
the following actual imports. The ownership groups in this table describe
source layout; the M03 assignment below describes product behavior.

| Source                                                                       |   Kinds | Composition                                                                      |
| ---------------------------------------------------------------------------- | ------: | -------------------------------------------------------------------------------- |
| [Catalog-local definitions](../../apps/games/src/shared/machine-catalog.ts)  |      43 | Payloads, basic structures, motors, conveyors, fields and central levers         |
| [FIELD_PARTS](../../apps/games/src/shared/machine-field-catalog.ts)          |       6 | Selective magnets, directional fans and two switched variants                    |
| [LEVERS](../../apps/games/src/shared/machine-lever-catalog.ts)               |       3 | Offset and angle-limited hinges                                                  |
| [LINEAR_PARTS](../../apps/games/src/shared/machine-linear-catalog.ts)        |       6 | Four carriages/rack and two rigid brackets                                       |
| [HOIST_PARTS](../../apps/games/src/shared/machine-hoist-catalog.ts)          |       4 | Two legacy winches, the lifting block and the signal-controlled reversible winch |
| [SPRING_PARTS](../../apps/games/src/shared/machine-spring-catalog.ts)        |       3 | Soft, stiff and damped suspension anchors                                        |
| [CIRCUIT_PARTS](../../apps/games/src/shared/machine-circuit-catalog.ts)      |      30 | 14 local definitions, 2 contact switches, 6 timing parts, 8 stateful parts       |
| [TRANSMISSIONS](../../apps/games/src/shared/machine-transmission-catalog.ts) |      17 | 13 local definitions and 4 torque drives                                         |
| **Total**                                                                    | **112** | **112 unique keys; no overlapping imports in this snapshot**                     |

Nested sources are [contact switches](../../apps/games/src/shared/machine-contact-switch-catalog.ts),
[timing parts](../../apps/games/src/shared/machine-timing-catalog.ts),
[stateful parts](../../apps/games/src/shared/machine-stateful-catalog.ts) and
[torque drives](../../apps/games/src/shared/machine-torque-catalog.ts).

## Non-overlapping M03 assignment

Each stable kind is assigned once, according to its primary role for this
audit. Signal-controlled actuators are assigned to combined devices; ordinary
hamsters to animals; the pressure switch and signal counter to electrical;
the spring-capable peg to ropes/springs. These choices prevent double counting.
They do not change the editor's existing categories or remove cross-category
behavior. The matrix's 13 rows are not a proposed set of 13 behavior families.

| M03 category             |  Target | Source kinds | Row shortfall | Remaining behavior or breadth                                                                                                               |
| ------------------------ | ------: | -----------: | ------------: | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Payloads                 |      20 |           10 |            10 | Wooden balls, cylinders, rings, distinct centers of mass, further measured material/size variants                                           |
| Guides                   |      24 |            6 |            18 | Curved chutes, funnels, tunnels, corners and physically one-way passages                                                                    |
| Materials and elasticity |      16 |            7 |             9 | Spring bumpers, soft stops, braking surfaces and meaningful coating/compliance variants                                                     |
| Levers and joints        |      18 |            6 |            12 | Doors, mechanical latches, lever/counterweight assemblies and additional bounded pivot geometries                                           |
| Rotation                 |      24 |           22 |             2 | Flywheel/inertia behavior and ratchets; free rotors already support idler roles                                                             |
| Linear transmissions     |      14 |            7 |             7 | Cam followers, cyclic or reversing lift mechanisms and further useful transport geometries                                                  |
| Ropes and springs        |      14 |            8 |             6 | Articulated chains, multi-sheave/slack pulley systems and releasable spring mechanisms; reversible payout is counted under combined devices |
| Dominoes and triggers    |      12 |            3 |             9 | Impact panels, rocking mechanical triggers, catches and additional physical domino variants                                                 |
| Air and magnets          |      14 |            6 |             8 | Repulsion, controllable valves, balloons and additional measured field/flow behavior; coordinate W04                                        |
| Electrical               |      20 |           25 |             0 | Numerical breadth exceeds this row; M05 behavior, controls and acceptance still need their own evidence                                     |
| Animals and toys         |      12 |            1 |            11 | Bait-triggered actors, toy vehicles, wind-up toys and bounded moving characters; coordinate W04/W08                                         |
| Goals and special        |      12 |            0 |            12 | Physical baskets, bells, flags, scales, finish devices, sorting containers and safe effects                                                 |
| Combined devices         |      12 |           11 |             1 | Controlled doors, automatic loaders/sorting gates and friction-slip coupling                                                                |
| **Total**                | **212** |      **112** |       **105** | **Electrical's five-kind surplus does not implement another row's missing behavior**                                                        |

Row shortfalls use `max(0, target - source kinds)`, so they sum to 105 rather
than the net difference of 100. This does not change the normative targets.
The examples in the last column identify missing breadth; two new kinds do
not automatically satisfy every remaining behavior in a near-full row.

### Exact assigned kinds

| M03 category             | Stable kinds counted                                                                                                                                                                                                                                                                                                                              |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Payloads                 | `ball`, `crate`, `marble`, `steel`, `rubber`, `bowling`, `cork`, `weight`, `brick`, `block`                                                                                                                                                                                                                                                       |
| Guides                   | `beam`, `ramp`, `rail`, `shortBeam`, `longBeam`, `wall`                                                                                                                                                                                                                                                                                           |
| Materials and elasticity | `bumper`, `timber`, `grip`, `ice`, `post`, `trampoline`, `cushion`                                                                                                                                                                                                                                                                                |
| Levers and joints        | `lever`, `seesaw`, `offsetLever`, `reverseOffsetLever`, `limitedHinge`, `rigidMount`                                                                                                                                                                                                                                                              |
| Rotation                 | `wheel`, `paddle`, `reverseWheel`, `fastWheel`, `slowWheel`, `reverseArm`, `longArm`, `spinner`, `gearTorqueLight`, `gearTorqueHeavy`, `pulleyTorqueLight`, `pulleyTorqueHeavy`, `gearDrive`, `gearSmall`, `gearLarge`, `pulleyDrive`, `pulleySmall`, `pulleyLarge`, `gearPinion`, `gearGiant`, `pulleyCompact`, `pulleyGiant`                    |
| Linear transmissions     | `conveyor`, `reverseBelt`, `rackRail`, `slideCarriage`, `linearPusher`, `liftingCarriage`, `rigidLift`                                                                                                                                                                                                                                            |
| Ropes and springs        | `ropeAnchor`, `peg`, `lightWinch`, `heavyWinch`, `liftingBlock`, `softSpring`, `stiffSpring`, `dampedSpring`                                                                                                                                                                                                                                      |
| Dominoes and triggers    | `domino`, `dominoTall`, `dominoHeavy`                                                                                                                                                                                                                                                                                                             |
| Air and magnets          | `magnet`, `fan`, `steelMagnet`, `ironMagnet`, `narrowFan`, `wideFan`                                                                                                                                                                                                                                                                              |
| Electrical               | `pressureSwitch`, `limitSwitch`, `adjustableTimer`, `manualSwitch`, `relay`, `timerFast`, `timerSecond`, `timerLong`, `setResetLatch`, `tickRegister`, `clock`, `edgeDetector`, `pulseGenerator`, `toggleLatch`, `counterThree`, `debounce`, `sensor`, `contactSensor`, `timer`, `andGate`, `orGate`, `xorGate`, `nandGate`, `norGate`, `notGate` |
| Animals and toys         | `hamster`                                                                                                                                                                                                                                                                                                                                         |
| Goals and special        | None. Delivery/spin/stop/topple goal overlays are mission rules, not registered physical parts.                                                                                                                                                                                                                                                   |
| Combined devices         | `switchedSteelMagnet`, `switchedNarrowFan`, `switchedFan`, `switchedMagnet`, `switchedBelt`, `switchedHamster`, `switchedWheel`, `beltClutch`, `switchedGear`, `switchedPulley`, `reversibleWinch`                                                                                                                                                |

The assignment was compared directly with `Object.keys(PARTS)`:
112 entries, 112 unique, zero unknown and zero unassigned kinds. The existing
[catalog example gate](../../apps/games/src/shared/machine-catalog-coverage.test.ts)
also covers 112/112 kinds in this source snapshot. That gate proves an authored
example exists; it does not count behavior families or certify every render,
mission combination, accessibility or device criterion.

## M04: correct the stale backlog before implementation

The earlier W03 backlog listed rack joints and adjustable spring/torque
parameters as unfinished. [08-status.md](08-status.md) now distinguishes the
merged work below from the remaining gaps; do not duplicate it.

| Existing behavior             | Source evidence and limits                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gear-rack conversion          | [`machine-rack-physics.ts`](../../apps/games/src/shared/machine-rack-physics.ts) connects a native Planck `GearJoint` to the rack's prismatic joint; [`machine-rack.test.ts`](../../apps/games/src/shared/machine-rack.test.ts) exercises it. `rackRail` is already on `main` from [PR #600](https://github.com/workbench-soft/workbench-soft.github.io/pull/600).                                                                                                         |
| Adjustable drive speed        | [`machine-mechanical-settings.ts`](../../apps/games/src/shared/machine-mechanical-settings.ts): `gearDrive`, `switchedGear`, `pulleyDrive`, `switchedPulley`, −6 to 6 rad/s. This is not a speed control for every motor kind.                                                                                                                                                                                                                                             |
| Adjustable torque             | Same registry: four `gearTorque*`/`pulleyTorque*` kinds, 1–240 N m. Other rotors retain their own bounds/defaults.                                                                                                                                                                                                                                                                                                                                                         |
| Adjustable suspension         | Same registry: `softSpring`, `stiffSpring`, `dampedSpring`, 0.5–12 Hz and damping ratio 0–1. Legacy spring defaults remain compatible.                                                                                                                                                                                                                                                                                                                                     |
| Adjustable slide travel/drive | [`machine-linear-settings.ts`](../../apps/games/src/shared/machine-linear-settings.ts): travel 10–300 px for the existing free carriage and two powered carriages; powered speed 1–200 px/s, force 1–240 N. `rackRail` is not in this editable registry. The rigid-joint slice extends these controls to `rigidLift`.                                                                                                                                                      |
| Adjustable existing winches   | [`machine-winch-settings.ts`](../../apps/games/src/shared/machine-winch-settings.ts): `lightWinch`/`heavyWinch`, reeling speed 1–200 px/s, force 1–240 N, minimum target 40–480 px. These positive-speed profiles reel in only.                                                                                                                                                                                                                                            |
| Persistence and validation    | [`machine-instance-parameters.ts`](../../apps/games/src/shared/machine-instance-parameters.ts), [`machine-part-settings.ts`](../../apps/games/src/shared/machine-part-settings.ts) and [`machine-commands.ts`](../../apps/games/src/shared/machine-commands.ts) share validation and append-only signatures. Mechanical overrides are editable in the sandbox; authored missions retain fixed rules. W02 ledger records #602/#624/#629/#633 and parameter acceptance #654. |

Still open or limited in this snapshot:

- Fixed native weld joints are implemented by the merged two-kind rigid-joint
  slice; its production evidence belongs in the release ledger.
- [`liftingBlock`](../../apps/games/src/shared/machine-hoist-physics.ts) is a
  two-load, fixed 1:1 native pulley with a taut cable constraint. It is not a
  general multi-sheave, variable-ratio or slack cable solver.
- [`beltClutch`](../../apps/games/src/shared/machine-clutch-physics.ts) creates
  or destroys a rigid gear coupling when the input changes. Friction slip and
  bounded engagement torque remain separate work.
- [`rope-overlay.ts`](../../apps/games/src/kinetic/rope-overlay.ts) explicitly
  draws illustrative sag; the solver constrains endpoints rather than
  collision-enabled rope segments.
- `reversibleWinch` in [PR #774](https://github.com/workbench-soft/workbench-soft.github.io/pull/774)
  is included as the 112th source kind, under combined devices. High reels in,
  connected low pays out, and a disconnected signal holds the spool target.
  Payout adds at most 180 px to the initial cable, capped at 480 px. Motor
  pulling force is capped by `winchForce` and never pushes a slack load. The
  native `RopeJoint` independently enforces the hard maximum; its reaction
  force is not capped by that motor setting. The slice is merged and deployed;
  the live cloud-browser lesson reached both objectives and retained its links
  through recovery/reset. The graphics and device limits above still apply.
- A stable family registry with measurable behavior distinctions, the missing
  M03 breadth above, and full per-variant 2D/3D, inspector, learning/combined
  mission and acceptance evidence remain required. Coordinate the shared
  catalog with W02/W04/W08 and preserve all published kind and mission IDs.

## Friction-clutch update: 4 December 2026

The original matrix above remains a record of the #774 source snapshot.
The current source contains **125 stable kinds** after W04 and this W03
slice. The raw gap is **75 to 200**, or **87 to 212**. This count does not
establish 60 behavior families or complete per-variant acceptance.

| Addition after #774      | Kinds | Source                                                                              |
| ------------------------ | ----: | ----------------------------------------------------------------------------------- |
| Selective repellers      |     4 | `steelRepeller`, `ironRepeller`, `switchedSteelRepeller`, `switchedIronRepeller`    |
| Pneumatics               |     5 | `airCompressor`, `strongCompressor`, `airValve`, `pneumaticPiston`, `pneumaticLift` |
| Buoyancy and pulse input |     2 | `balloon`, `manualButton`                                                           |
| Friction clutches        |     2 | `lightFrictionClutch`, `heavyFrictionClutch`                                        |

The new clutches live in
[`machine-friction-catalog.ts`](../../apps/games/src/shared/machine-friction-catalog.ts)
and join the existing transmission subcatalogue. They add bounded torque,
overload slip, editable per-belt shaft limits and measured power evidence.
The original binary `beltClutch` retains its behavior. The light and heavy
variants each have an appended authored lesson and separate 2D/GPU detail.
Both belong to the combined-devices row; configurable torque values are
not additional registered kinds.

The custom friction constraint runs inside the pinned Planck solver.
Each engaged belt adds one counted joint and no additional body. LOW
destroys the coupling. Release evidence belongs in [08-status.md](08-status.md);
the source count alone is not a deployment claim.

## Repeatable M03 source audit

From the repository root, run `node apps/games/scripts/kinetic-catalogue-audit.ts`.
The report lists stable kinds, proposed behavior families and the deficit for
each of the 13 M03 categories. A surplus in one category cannot cover a gap
in another. The audit test rejects missing, unknown or duplicate assignments.

Sizes, mirrored geometry and parameter presets share a family. Distinct
mechanical couplings, electrical functions or control requirements can define
separate families. Review each new assignment against actual solver behavior.
This audit counts source candidates. The R04–R05 release gate still needs
per-variant physics, presentation, inspector and mission acceptance evidence.

## Payloads, guides and materials

The source inventory has 223 stable kinds and 95 mapped behavior families.
Each of the 13 categories meets its target. The audit reports zero missing
entries in the category matrix.

The 91 added kinds each have an appended authored mission. Their scene
geometry, preview and catalogue tiles share the dimensions of native
fixtures. The one-way shelf filters backside contacts in the solver.
Spring bumpers use a native slider and distance spring; the run budget
accounts for one auxiliary body and two constraints per bumper. W03
remains partial pending the remaining M04 rope behaviors and
end-to-end release acceptance.

The hinge examples add limited swing doors, counterweighted beams and
pendulums. A flywheel of the same diameter as the large pulley has more
angular inertia. The ratchet uses native angular limits and a 15° tooth
pitch to retain position under backdrive.

The impact lessons use different tile footprints and masses. The rocker
outputs depend on axle deflection and clear when ballast returns the panel.
Two new blowers have distinct ranges and cones, and the mixed-metal
repeller affects steel and iron without affecting brass.

The linear row adds a rotating cam and gravity-return follower, reversible
cycling actuators, and a compact conveyor. Active slides reverse inside
the native travel bounds and honour their saved sandbox parameters.

The cable row has new 2:1 and 3:1 native pulley joints, two distinct saved
slack lengths, and springs with opposite preload offsets. The independent
variable-ratio blocks are taut cable systems. Articulated chains, slack
across multiple sheaves and dedicated release mechanisms remain open.

Finish parts add real cargo catchers and sizing slots, two weighing
thresholds, a latching finish beam, a two-pulse counter, a falling flag
and quiet, local impact voices for the bell, gong and squeak pad.

Animal and toy parts add powered carts, finite-charge clockwork drives,
bait-driven mice, loose bait, and spring jumpers triggered by support.
Each wheeled toy reserves two native wheels and their axle constraints.

## W04 family missions (2026-12-10)

The audit on `main` reports 223 kinds and 95 families, so W04 adds no
kinds. M06 also asks for one training and one combined mission per
family. `node apps/games/scripts/kinetic-w04-mission-coverage.ts` lists
them for each electrical, air/magnet, pneumatic and controlled family.
Training means the player places the family with at most one other
mechanism family; combined means the scene joins three or more.
Six appended missions closed the eight gaps, and the coverage test now
fails when a W04 family loses either mission.

## W03 cable row closed (2026-12-10)

The audit on `main` at `c4044ebf` reports **229 kinds** and **98 families**
(targets 200 and 60, matrix 212), with no unassigned kind. The three cable
gaps named above now have parts:

| Family              | Kinds                                 | Behaviour                                                     | PR    |
| ------------------- | ------------------------------------- | ------------------------------------------------------------- | ----- |
| `slack-pulley`      | `slackLiftingBlock`, `slackRatioLift` | 1:1 and 2:1 blocks with loose rope; pull-only pulley joint    | #1533 |
| `spring-catapult`   | `springCatapult`, `longCatapult`      | Latched torsion arm, released by HIGH, rearmed on Reset       | #1538 |
| `articulated-chain` | `chainBead`, `heavyChainLink`         | Colliding beads linked by max-length rope joints, 48 px pitch | #1555 |

Each family has two authored lessons, 2D and 3D render detail, an inspector
summary and names in 9 languages (#1548, #1552, #1555). The six lessons
passed a real two-client Chromium run with the local Worker. See the
[release ledger](08-status.md#w03--m03m04-mechanical-catalogue-2026-12-10-aedt)
for the exact missions and outstanding production and device acceptance.

## W03 combined devices

The automatic loader and size-sorting gate are assembled from the
existing catalogue. Authored missions −316 and −317 hold reference
layouts and ordered signal or contact evidence. The loader must
transport the same cargo that activates the beam. The sorter must hold
the bowling ball and collect the marble in the same run. These examples
preserve the catalogue count and all earlier authored IDs. At `f84103fa`,
all 229 registered kinds appear as a starting or solution part in at
least one authored mission.

## W18 G07 belt runners

G07 adds 7 kinds in `RUNNER_PARTS`, listed in `DEVICE_PARTS` after the
W03 catapults and chains: `runnerWheel`, `bumpRunner`, `drumTreadmill`,
`windmill`, `handCrank`, `beltGenerator` and `beltFan`. They sit in the
rotation families `belt-runner`, `belt-generator` and `wind-rotor`.
Authored missions −321 to −325 use them as starting or solution parts. Names, library text and lessons ship in 9 languages.

## W18 G08 household electrics

G08 adds 7 kinds in `APPLIANCE_PARTS`, listed in `DEVICE_PARTS` after the
G07 runners and the G01 fire parts: `wallSocket`, `powerStrip`,
`deskLamp`, `toaster`, `vacuumCleaner`, `kitchenMixer` and
`electricMotor`. They sit in the families `mains-power` (electrical),
`appliance` and `electric-drive` (combined devices). Authored missions
−341 to −343 use them as starting or solution parts. Names, library text
and lessons ship in 9 languages. The desk lamp later gained a pull cord, a
mirror setting and a G10 beam; mission −383 teaches the cord. It stays in
the `appliance` family, so the family count does not change.
The toaster’s own slice, `toastSlice`, joins `sliding-cargo`. Mission −471
uses it, so the family count does not change.

## W18 G04 pipes, containers and props

G04 adds 20 kinds in `PIPE_PARTS` and `PROP_PARTS`, listed in
`DEVICE_PARTS` after the G08 appliances: 5 pipes, 4 containers, 6 balls,
`scatterBumper`, 3 fragile targets and `trapdoor`. They sit in the
families `pipe-guide`, `air-pipe`, `special-ball`, `scatter-rebound`,
`cargo-container`, `hanging-container`, `pass-ring`, `fragile-target`
and `release-latch`. Authored missions −344 to −347 use each of them as a
starting or solution part.

## W18 G05 nails, planks and loose wheels

G05 adds 3 kinds in `NAIL_PARTS`, listed in `DEVICE_PARTS` after the G02
launchers: `nail`, `plank` and `looseWheel`. They sit in the family
`nail-pivot`. Authored missions −354 to −356 use each of them as a starting
or solution part. `seesaw` and `plank` take a rope at their nearer end.

## W18 G10 light

G10 adds 8 kinds in `LIGHT_PARTS`, listed in `DEVICE_PARTS` after the G08
appliances, the G04 props, the G02 and G03 launchers and the G05 nails: `laser`, `flashlight`, `sunWindow`,
`mirror`, `prism`, `lightSensor`, `solarPanel` and `magnifier`.
Authored missions −363 to −366 use them as starting or solution parts.
Names, library text and lessons ship in 9 languages.

## W18 G11 toys and surprise mechanisms

G11 adds 6 kinds in `SURPRISE_PARTS`, listed in `DEVICE_PARTS` after the G10
lights: `scissors`, `needle`, `jackBox`, `delayBox`, `windupToy` and `kettle`.
The category `toys-and-surprises` holds them in 5 families. Authored missions
−367 to −372 use each of them as a starting or solution part.

## W18 G09 air

G09 adds 2 kinds in `AIR_PARTS`, listed in `DEVICE_PARTS` after the G11
surprises: `bellows` and `hotAirBalloon`. Each has its own family in the
category `air-and-heat`. The G11 `kettle` gains a steam jet and stays in its
G11 family. Authored missions −373 to −375 use them as starting or solution
parts. Names, library text and lessons ship in 9 languages.

## W18 G06 animals

G06 adds 5 kinds in `ANIMAL_PARTS`, listed in `DEVICE_PARTS` after the G09
air parts: `mouse`, `cat`, `pedestrian`, `foodCan` and `canOpener`. The
category `animals` holds 4 families: mouse and cat, walker, cat food and can
opener. Authored missions −376 to −379 use them as starting or solution parts.
Names, library text and lessons ship in 9 languages.

G06 later adds `banana`, `monkeyBike`, `curtain` and `lizard` to the same
category, in 3 more families: monkey bike, curtain and lizard. Authored
missions −380 to −382 use them.

## Current source audit (2026-12-15)

The latest recorded W13 inventory contains **306 stable part kinds**. The current
family registry contains **142 unique behavior families**. The original M03
matrix remains 212; the executable extended matrix includes W18 categories and
totals 246.

| Family source   | Families |
| --------------- | -------: |
| Core mechanisms |       33 |
| Goals           |       10 |
| Linear          |        8 |
| Passive         |       19 |
| Signals         |       37 |
| Toys            |        5 |
| W18 fire        |        8 |
| W18 launchers   |        4 |
| W18 light       |        4 |
| W18 surprises   |        5 |
| W18 air         |        2 |
| W18 animals     |        7 |
| **Total**       |  **142** |

The source counts come from `kinetic-catalogue-families.ts` and its imported
family modules. The current `kinetic-catalogue-audit.test.ts` checks that every
registered kind belongs to exactly one category and family. It rejects
duplicate families, duplicate kinds, unknown kinds and unassigned kinds. It
also requires zero variant, family and category shortfalls, with
`matrixTarget === 246`.

The 306-kind inventory is recorded in the W13 data entry in
[08-status](08-status.md#2026-12-12--w13--a01-u01u04-accessibility-and-9-languages-391).
The current W03 source and release state is in the
[W03 acceptance entry](08-status.md#w03-source-audit-and-release-acceptance-2026-12-15).
