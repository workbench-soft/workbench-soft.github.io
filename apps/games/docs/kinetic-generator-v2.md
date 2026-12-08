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
**Kinetic Generator V2 corpus** workflow also runs after successful Games
push checks on `main`, verifies 1,000 seeds and uploads
`kinetic-v2-audit.json`, including coverage, duration and failure recipes.
The extended corpus intentionally exercises repeated topology at different
seeds and geometry; its distinct fingerprint count is reported separately.

The browser workflow builds a V2 reference through normal desktop/mobile
controls, verifies shared victory and completion credit, reloads and resets,
then checks arbitrary seed entry and invalid bounds. Mobile emulation does
not establish real-device performance or manual accessibility acceptance.
Deployment and final package acceptance are recorded in
[`08-status.md`](../../../specs/kinetic-studio/08-status.md).

## Production verification

The **Kinetic Generator V2 production smoke** workflow runs once a day from
**Kinetic production sweep**, against the latest successful Games push on
`main`, so live rooms stay inside the daily Durable Objects write quota
([room quota](../../../specs/kinetic-room-quota.md)). It confirms that the deployment job succeeded and checks
out that run's exact commit. Its fresh desktop and mobile browser contexts
exercise V2 placement, wiring, shared victory, credit, reload, reset and seed
bounds against the production Worker, then check page and console errors,
same-origin HTTP and request failures, overflow and axe.
The build emits an uncached release marker, and the smoke requires its commit
to match the checked-out source both before and after the browser flow. A
newer deployment cannot silently be attributed to the older tested commit.
The source commit is recorded in the log and the browser image is retained as
an artifact. Runs where Games skips deployment also skip the smoke. Manual
workflow runs require the successful Games deployment run ID.

With dependencies and Playwright Chromium installed, check out the deployed
commit and run from `apps/games`:

```bash
mise x -- node scripts/kinetic-production-v2-smoke.ts
```

This command creates a new isolated room. It does not use an existing room or
browser profile and does not run the separate multiplayer load suite.

## Measured implementation cost

The pre-V2 baseline is commit `8b9132bb0254ac8d5046da3353085ee759f761f2`,
including the W04 pneumatics/fields solver v32.
Both builds used the same lockfiles and installed dependencies. Summing the
five initial JavaScript assets gives the following sizes; gzip measurements
compress each emitted file separately.

| Initial JavaScript | Baseline | V2      | Increase |
| ------------------ | -------- | ------- | -------- |
| Minified bytes     | 214,916  | 236,048 | 21,132   |
| Gzip bytes         | 69,983   | 76,955  | 6,972    |

V2 adds about 20.64 KiB minified / 6.81 KiB gzip to the initial load. The
553,896-byte lazy scene remains separate; the initial asset count stays five.

A warm Node 24.22.3 process on Linux x64 measured the 100-seed stratified
corpus after 20 reference warmups. The following times exclude module import,
network, production Worker overhead and device rendering.

| Operation                            | Measurements | Median    | p95       |
| ------------------------------------ | ------------ | --------- | --------- |
| Generate V2                          | 1,000        | 0.0374 ms | 0.1252 ms |
| Authoritative reference verification | 300          | 1.046 ms  | 3.864 ms  |
| Admission with an empty result cache | 300          | 0.894 ms  | 3.155 ms  |
| Admission cache hit                  | 300          | <0.001 ms | <0.001 ms |

An empty result cache is a fresh admission instance in the warm process,
not a Worker cold start. Verification and admission were separate batches;
their small timing difference does not imply less work in admission.
All measured references passed, taking at most 181 simulation ticks. The
offline recommendation sampler scanned 256 candidates for 100 suggestions
(12.95 ms median across ten runs); the browser loads the pinned result.
