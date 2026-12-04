# Kinetic Studio: Generator V2

Choose **Generator V2** in the mission selector, or choose that series in
the mission jump control and enter a seed from **1 to 1,000,000,000**.
The recommended list contains 100 distinct causal designs. Changes limited to
timing values or switch settings do not count as additional recommendations.
Seed numbers are exact and can be shared through the existing room link.
Changing, resetting and reopening a room preserves the same mission rules.

Gravity, Remix, Power Lab and authored missions keep their existing IDs,
seed mappings and completion credit. A billion seeds is a large deterministic
address space; it does not mean a billion distinct puzzle ideas.

## What varies

V2 composes connected operations with real signal, contact, field and
transmission behavior. Shared motors, intermediate gears, input state,
physical triggers, timing, receiver ratios, payload material and part/link
budgets change the task. Position changes alone do not count as diversity.

| Objective pattern    | What the player must achieve                                                           |
| -------------------- | -------------------------------------------------------------------------------------- |
| Delayed start        | Maintain the input for the required delay before transmitting torque.                  |
| Registered order     | Sample a clock pulse, then pass it through the specified delay.                        |
| Pulse count          | Count three rising edges before the receiver turns.                                    |
| Two permissions      | Obtain both physical sensor permissions for a shared drive.                            |
| Exclusive permission | Connect both inputs and provide exactly one high input.                                |
| Inhibited permission | Connect both inputs while at least one remains low.                                    |
| Quiet permission     | Keep both connected inputs low.                                                        |
| Remember a pulse     | Keep the output active after the original input pulse ends.                            |
| Automatic stop       | Start a wheel, then stop it after the physical trigger.                                |
| Resisting load       | Deliver sustained directed power against an opposing motor.                            |
| Shared ratios        | Drive two differently sized receivers from one source.                                 |
| Physical delivery    | Use a powered field or contact mechanism to move a payload through its required route. |

The fragment registry describes 34 operations: physical and periodic sources,
logic and memory, delays and filters, powered actuators, gear/belt paths,
shared ratios, resisted work and a constrained landing barrier. They are
reusable operations, not 34 independent physics engines or decorative skins.
Goals bind editable components to causal roles and concrete ports while player
objects keep their own UUIDs. Only repeated equal-kind roles need distinct
placement regions; unique electrical components can be placed freely.

Open the existing hint control only when help is wanted. Hints explain the
causal route and include the final placement/settings guide. Difficulty
labels describe construction complexity; independent player difficulty
calibration has not been completed.

## Stable seeds and compatibility

V2 has generator version `2` and namespace `v2`. Its internal mission IDs
occupy the previously unused interval `-1,000,000,000` through
`-1,999,999,999`. Seed 1 is the first ID; seed 1,000,000,000 is the last.
Both boundaries, unused gaps and all legacy namespace boundaries are tested.

Each result records the seed, generator version, objective, fragment families,
solution graph, semantic fingerprint, candidate-attempt count and fallback
flag. Reference verification also records the mission-rule hash, reference
hash and solver version. Progress, backups, forks and checkpoints use the
existing rule-bound identity contracts, without reinterpreting old credits.

The V2 mapping is immutable once released. An incompatible generator change
must allocate a new versioned namespace. Physics changes still use the
existing solver/checkpoint compatibility rules; this feature does not add
historical solver execution.

## Bounded generation and validation

Generation selects an objective and connected fragments deterministically.
It considers at most four geometry candidates, then uses the nominal
same-graph fallback if necessary. The fallback is explicit in metadata and
retains the objective class. Runtime timing never selects a different puzzle
for the same seed. The public recommendation list is precomputed data;
diversity sampling and physics validation do not run in the editor UI thread.

Before an authoritative room change or private fork accepts a generated
mission, the existing admission gate must verify its exact reference with
the same solver used for play. Invalid, unsolved or truncated results fail
closed. A solver failure cannot silently substitute a different mission.
Admission keeps its existing four-request concurrency and 128-result cache
bounds; an isolate restart revalidates against the deployed solver.

The regression validator runs at most 900 fixed ticks per case and checks:

- A legal reference inserted through normal inventory, connection and port rules.
- An exact deterministic replay, including poses and event evidence.
- Equivalent player UUIDs with reversed part and connection creation order.
- The empty design and each omitted reference component or connection.
- Direct source-to-actuator shortcuts where the connection is legal.
- Four placement alternatives: the editable construction shifted by two pixels
  in either horizontal or vertical direction.
- Separate targeted regressions for semantic graph identity, fallback,
  obstacle routes, player UUIDs, persistence and series boundaries.

The case and shortcut search counts are bounded. Failure reports retain the
seed/version, reference identity, blueprint, tick and bounded event trace.
This validates explicit alternative placements and counterexamples; it does
not promise to solve arbitrary user-authored physics puzzles.

## Reproducing the evidence

From `apps/games`, run:

```bash
pnpm test
pnpm typecheck
pnpm lint
pnpm build
KINETIC_V2_CORPUS=1000 node scripts/kinetic-generator-audit.ts
```

The ordinary test suite includes 100 stratified seeds. The nightly/manual
**Kinetic Generator V2 corpus** workflow verifies 1,000 seeds and uploads
`kinetic-v2-audit.json`, including coverage, duration and failure recipes.
The extended corpus intentionally exercises repeated topology at different
seeds and geometry; its distinct fingerprint count is reported separately.

The browser workflow builds a V2 reference through normal desktop/mobile
controls, verifies shared victory and completion credit, reloads and resets,
then checks arbitrary seed entry and invalid bounds. Mobile emulation does
not establish real-device performance or manual accessibility acceptance.
Deployment and final package acceptance are recorded in
[`08-status.md`](../../../specs/kinetic-studio/08-status.md).
