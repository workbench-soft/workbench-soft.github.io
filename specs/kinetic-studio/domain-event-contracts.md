# W02 — Physical event and goal evidence contracts

Normative scope: M02/C04, issue #380. This is an incremental contract, not
completion of W02 or the full solver.

## Physics event trace v1

`machine-physics-events.ts` records directed source/target IDs, contact or
field type and the 1-based fixed solver tick. Contacts are recorded in both
directions; fields are directed from emitter to recipient. The trace records
episode starts (consecutive observed ticks are coalesced). The solver
also retains inclusive end ticks internally for duration checks. These
represent observed ticks, not continuous contact or force magnitude. Reset creates an independent trace. Replay
reconstructs it using the same solver, not client-supplied events.

The additive `signal-high` variant records a high input observed on a
compatible wire during target evaluation, with `sourcePort: signal-out`
and `targetPort: signal-in`. It records high episode starts, not output
transitions or proof that a particular input caused the output. Low inputs
and the internal memory of stateful gates are not represented by this event.
The additive `signal-low` variant records an observed low input on a
connected compatible wire, with the same exact port identities and
inclusive episode durations. Missing connections are not low evidence.
Low episodes have a separate 4096-event budget: legacy V1/V2 traces and
high-only evidence retain their original capacity and semantics. Rules
using low evidence read the combined stream in ascending start-tick
order and fail closed if either stream is truncated. V3 reference
failure diagnostics include both streams for such rules.

The additive `transmission-load` variant records a live, awake gear-joint
reaction torque magnitude of at least 0.01 N m after a fixed solver step.
Both endpoints use `axle` ports. Endpoints are stored in canonical ID order;
matching is symmetric. This is a loaded constraint observation, not proof
of directional power transfer. Removed or disengaged constraints do not
produce new observations.

The additive `transmission-power` variant records directed rotational
transfer across installed gear or belt constraints between stationary
revolute anchors. Signed reaction torque and both angular velocities
must imply opposite power signs with at least 0.01 W at both endpoints.
The source loses mechanical power and the target receives it.
Both ports are `axle`; reversing endpoint order does not match.
This does not measure rack, rope, or linear actuator power.

Power episodes have an independent 4096-episode budget. V4 diagnostics
combine the legacy, low-input and directed-power streams (up to 12288
episodes); V1–V3 snapshots retain their existing contents. A goal only
includes the additional streams that its evidence patterns require.

The legacy trace is bounded to 4096 episodes. The separate low-input
stream has the same limit. V3 combines up to 8192 episodes. A truncated
stream cannot establish a goal condition requiring that stream. It is not serialized into each
network frame.

## Goal evidence v1

Optional `Goal.evidence` is evaluated by the same objective evaluator used
by live server simulation and replay. It is additional to existing geometry,
motion, speed and legacy kind-based `via` checks.

- `schemaVersion: 1`.
- `sequence`: one or more exact `type/sourceId/targetId` patterns, or
  `alternatives`: a nonempty array of nonempty sequences. Exactly one
  complete route must match (multiple matching routes are also valid).
  A mixture of incomplete routes does not qualify.
- Signal-high and signal-low patterns require both exact port roles; contact and field
  patterns do not accept port fields.
- `forbidden`: optional patterns that must never match through victory.
- `minTick` and `maxTick`: optional inclusive absolute episode-start windows.
- `minDuration`: minimum consecutive observed ticks, inclusive of the start.
- `minDelay` and `maxDelay`: inclusive positive tick differences from the
  previous matched episode start. Only subsequent required patterns may
  specify them; forbidden patterns and the first pattern may not.
- At most 32 patterns across all routes and forbidden rules; IDs follow the existing part ID grammar.
- Required events must match strictly increasing ticks; same-tick callback
  order does not prove causality. Extra unrelated events are allowed.
- Invalid rules, missing traces, and truncated traces fail closed.
- Accumulated goals are invalidated if forbidden evidence appears later.

Only the solver-owned trace is used by runtime evaluation. This contract does
not trust claimed client events. Previously published missions retain their original rules and IDs;
new append-only training missions opt in to exact evidence and roles.
When a published mission adopts evidence, authoring must use stable IDs
for required objects and version the mission/solver as appropriate.
Exact evidence endpoints must be locked `challenge-*` parts or declared
`role-*` evidence roles. Reference-only `solution-*` IDs are not player
identities: the editor assigns fresh UUIDs. A level may declare up to 16
`evidenceRoles` with distinct role IDs. For each kind, inventory must equal
the number of declared roles. A single unzoned role resolves to the sole
editable instance of its kind. Multiple roles of one kind require
non-overlapping circular placement zones (touching boundaries are rejected),
with finite centers and positive radii inside the world bounds. Zones bind
to initial blueprint placements rather than moving bodies. Each zone must
contain exactly one matching editable instance; no instance can bind twice.
Missing or ambiguous bindings fail closed, including forbidden rules.
Role definitions enter the mission revision.
The trace retains actual part IDs. Existing blueprint formats are unchanged.
The same role selectors are accepted in ordered `viaIds` routes, including
powered and contact routes. Exact mechanical routes follow the installed
transmission path, including intermediate rotors and excluding unrelated
branches. Connectivity is not measured directional power. Undeclared roles fail closed.
The two-role authored example and initial-placement overlays landed in #731.

## Verified coverage and remaining boundaries

All 109 registered kinds now appear in authored reference missions (#706).
The full authored corpus passes authoritative solution verification and
empty-scene rejection; connected examples also reject removed wires.
The 240-part/120-wire CI benchmark (#684) measured p95 0.137 ms for the
physics step, 0.010 ms for high-only evidence and 0.028 ms for combined
evidence (240 measured ticks, 1200 episodes). These are runner results,
not real-device performance guarantees.

The first 100 seeds in each legacy generator namespace are strictly
regression-tested (#711). Server level transitions and private fork
admission require a winning, non-truncated reference (#715); the
isolate-local cache holds up to 128 results with at most four concurrent
checks. Existing saved rooms are not rewritten. This is not a gate for
all offline previews, restored projects or future published content.

Run checkpoints now bind the ordered blueprint and level ID to the canonical
gameplay-rule digest (#757). Presentation-only changes do not alter the digest.
Replay engine v29 rejects incompatible earlier checkpoints; the saved blueprint
and earned completion credit are retained, but the paused run must restart.
This is not execution of a historical solver.

Remaining C04: historical solver/progress integration, exact identities for
legacy goals without changing published
behavior, and validation of remaining generated/custom publication paths. Bounded alternative
search remains W06/W12 integration. Do not interpret a recorded contact
as proof of torque or electrical causation.
