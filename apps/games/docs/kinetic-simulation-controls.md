# Kinetic simulation controls

## Status and scope

W07/U04 Step and speed implementation is in progress. Local correctness checks
are passing; hosted native browser acceptance and production verification must
finish before this document is recorded as release evidence. Trace and replay
are separate remaining U04 work.

## User behaviour

Step advances exactly one fixed 1/60-second physics tick from Edit or Paused.
The result stays paused unless that tick completes the mission or reaches the
run limit. Paused switches remain available. Reset returns to the editable
blueprint and 1× speed; Run again creates a fresh run.
Blueprint mutations require Edit on both client and server. A peer's first Step
cancels an active part/group gesture without committing it. Inspection, selection
and navigation remain available while paused or running.

The speed menu offers 0.25×, 0.5×, 1× and 2×, defaulting to 1×. Speed changes
how quickly fixed ticks are requested; they never change the physical time step.
The menu shows simulated time, the exact paused tick and remaining active time.
Runs end after 120 active seconds or 7,200 fixed ticks, whichever comes first.
At 2× this means at most 60 active seconds; slow speed does not extend the
120-second active-time limit. Manual Step consumes a tick but no active time.

The buttons, native speed select and timing disclosure work by keyboard and
touch. Pending controls preserve keyboard focus and block repeated mutations.
Each committed Step or speed change produces a brief textual status; live timing
is outside the announcing live region. Timing updates only while its disclosure
is open, without rebuilding the transport controls on each frame.

## Durable online contract

Authenticated run-command v1 has a stable UUID, expected blueprint revision,
expected control revision, run identity and Step/speed operation. The client
stores the complete immutable command in its own small IndexedDB outbox before
sending it. Blueprint and simulation commands cannot overlap on the same client.

The Worker commits the control cursor, replayable checkpoint and actor-scoped
receipt together. Receipt lookup precedes current-state validation, so losing
an acknowledgement and replaying the original UUID cannot Step twice. The
receipt journal retains at most 128 commands. Stale actions are explicitly
rejected; they are not silently rebased onto another run or another tick.

Step does not change the blueprint revision or edit history. A winning Step
commits the existing mission-credit transition atomically and advances the
blueprint revision once. Acknowledgements alone do not settle a Step: the client
also waits for a covering committed pose or a newer authoritative control state.

Run-state messages carry the control cursor; frames carry run identity, tick,
control revision and active time. Stale socket, epoch and sequence data cannot
rewind the live scene. The first reconnect snapshot is authoritative and may
restore an older durable checkpoint. Unsupported capabilities retain pending
commands rather than downgrading them to raw legacy messages.
Connected full snapshots are checked before changing design revision, history,
capabilities or poses. Automatic winning snapshots and small run-state messages
wait for victory storage to settle, including when authentication or a periodic
checkpoint overlaps the winning tick. Rollback publishes the consistent prior run.

## Time and recovery

The shared integer timebase retains fractional ticks and catch-up debt across
speed changes and manual Steps. At most eight physics ticks run per callback.
Fifteen consecutive callbacks with at least sixty owed ticks pause overload
without discarding the debt. The local scheduler also pauses a tab suspended
for over two seconds without charging the hidden interval.

Checkpoint v2 records speed, integer scheduling demand, control cursor and
bounded manual-switch journal. Recovery replays the pinned physics version and
verifies the final winning tick. Legacy v1 checkpoints remain readable; a v1
record cannot overwrite a newer control epoch. Historical collision audio is
drained during reconstruction and committed paused audio is captured before
any later uncommitted mutation.

Local projects use the same timebase and physics. Their record v2 also retains
speed while still in Edit. Competing tabs use compare-and-swap storage writes.
The scheduler pauses briefly during checkpoint storage, preserving fractional
demand and excluding storage wait from active simulation time. A user action or
automatic victory is displayed only after its checkpoint commits. Failed writes
restore the earlier replayable run and preserve the blueprint; reopening the
project or making an editable copy provides recovery.

## Verification required before release

- Shared/Worker/local deterministic speed, partial-demand, exact-Step, tick-cap,
  switch, victory, rollback, downgrade and receipt-replay regressions.
- IndexedDB staging, competing-tab, aborted-write and reload recovery checks.
- Native desktop and touch Step/speed controls, two-peer convergence, held pose,
  lost acknowledgement, stale command, real local recovery and winning credit.
- Stable live control DOM, bounded requests, timing/frame and bundle measurements.
- Full tests, strict app/Worker types, denied-warning lint, repository formatting,
  100-line architecture gate, production build and final-source deployed smoke.
