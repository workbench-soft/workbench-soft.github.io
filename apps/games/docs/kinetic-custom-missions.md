# Kinetic local custom missions (W12 / P04, C04, S02)

Publication, share links and community were removed on 2026-12-12 with their
stored data; see
[specs/kinetic-device-only-progress.md](../../../specs/kinetic-device-only-progress.md).
Custom missions now live in local files and saves on the device.

Open **Campaign → Custom**. Create a private delivery mission from an editable,
stopped workshop; its connections become part of the reference. Choose a
delivery payload, locked starting parts, destination, title, description and
optional hint. The remaining parts become the reference solution and determine
the initial part inventory.

**Export private draft** saves a version-1 JSON file containing both the mission
and its reference solution. Keep that file private.

**Reopen private mission draft** accepts a previously exported file, even without
an editable live workshop. The authoring panel restores the title, description,
hint, destination, target and starting-part selection. Review or change them,
validate again, and export the updated draft. The original file and workshop
remain unchanged. Closing returns keyboard focus to the launch control.

The import is local: it does not create a room, send the reference to a server
or grant progress. It rejects files above 256 KiB, malformed JSON, unsupported
versions and altered budgets, goals, IDs or extra properties. The importer
rebuilds the original part order and verifies the entire document against the
existing authoring rules before opening. Failed imports can be retried.

**Validate reference locally** runs a bounded physics check on the starting scene
and reference. A reopened draft is not automatically marked solved. A valid
private draft may still be unsolved. Later sections cover connections and
objectives.

**Export player challenge file** reruns local validation and, only if the reference
solves a nontrivial starting scene, saves a separate versioned player-preview
file. It contains the starting scene, delivery target, inventory, budget, title,
description, engine version and tick limit. The private solution and optional
hint are excluded by default. Review the title and description before sharing.
Cancellation, invalid drafts and unsuccessful validation never export a player
file. This preview format is not a source of campaign progress.

## Play a local challenge

Use **Campaign → Custom → Open player challenge or saved attempt** and select the exported
player JSON (not the private author file). The importer checks the engine and
schema versions, bounds, fixed starting parts, delivery goal and exact inventory.
The player sees the mission and a scene preview, adds available parts by X/Y
coordinates and rotation, edits or removes those parts, then selects **Test
construction**. The same physics solver checks the real delivery goal within
900 ticks; the test is cancellable and leaves the construction editable.
Starting parts cannot be moved or removed and inventory limits are enforced by
the shared rules, not just by disabled buttons. A trivial starting scene is
rejected. The player never needs the author's reference. This is a numeric,
local preview, not the full canvas editor or a shared room.

## Save and resume player attempts

Select **Save attempt checkpoint** to store the challenge and added parts on
this device. Each save creates an independent snapshot (up to 32, with no silent
eviction), so another tab cannot overwrite it. The **Saved attempts on this
device** list in Custom opens a checkpoint even without the original file.
Restore validates the engine, mission schema, locked scene and inventory again.
A damaged or incompatible checkpoint can be removed without affecting others.

Manual checkpoints are independent of automatic recovery. Every accepted
construction edit queues an automatic local save. The status reports when the
write is committed; failed writes can be retried without losing the editable
construction. Open **Automatic recoveries on this device** to recover after
closing or reloading. A resumed attempt starts a new recovery on its first edit,
so independent tabs never overwrite each other. The separate recovery library
holds up to 32 sessions; remove older recoveries when full. Neither library
silently evicts data. Local test outcomes are not persisted as victory receipts:
run the restored construction again. Browser data deletion removes local
checkpoints and recoveries. Device sync is not included.

**Export attempt file** saves the same challenge and construction in a separate
versioned JSON. Open it using the player file picker on this or another device.
Import validates the engine, schema, part budget, locked IDs and available types;
no victory, credit or reference solution is stored. Test the restored construction
again. This file also works when browser checkpoint storage is unavailable.

## Isolated local mission verification (C04)

Local author reference checks, player-file export verification and player
attempt simulation run in a dedicated module Web Worker rather than the UI
thread. Each job uses the existing canonical mission decoders and the same
bounded 900-tick solver. Only a small outcome (solved with integer ticks,
trivial, unsolved, or error) returns to the UI; export still projects the
canonical draft without its private solution or hint. Cancel or close
terminates the job, and a 30-second local deadline also terminates it.
Worker startup or execution errors are shown without falling back to blocking
UI-thread physics.

## Bounded nearby solution search (C04)

For small delivery scenes (at most 12 starting parts) with one placed
platform, ramp or supported track, the player can explicitly choose
**Search nearby support positions**. The module worker tests at most eight
positions on a 24-unit neighborhood, at the same angle and with the same
part, skipping out-of-world or mechanically invalid candidates. It checks
the starting scene once and uses the same authoritative 900-tick solver
for each candidate; no reference solution, private hint or additional stock
is read. The first solved alternative is reported as coordinates and ticks.
The original construction and checkpoints are not changed. Use Edit to
try the suggested position. No match is not proof of unsolvability. The
existing cancellation and 30-second job deadline also apply. This is a
limited geometric search, not a general planner.

## Configurable simulation duration (P04/C04)

Custom mission authors can select a duration from one to fifteen whole
simulation seconds. All reference, player and nearby-search checks enforce
the chosen fixed-tick deadline; mission descriptions show the same duration.
Worker replies outside the selected deadline are rejected. This is simulation
time, not wall-clock or editing time. Existing drafts omit the optional
maxTicks field for the default 900 ticks, preserving their canonical
representation. Shorter durations survive private import, export and
checkpoints. The existing resource ceiling remains 900 ticks.

## Optional construction area (P04/C04)

Authors can restrict added part centres to an inclusive rectangular region
in workshop coordinates. Enable the restriction in the draft, then edit the
four bounds. The initial suggestion encloses the captured workshop with a
small margin. Locked starting parts and motion during simulation are not
restricted; the rule concerns placement, not a physical wall. Reference
validation, player edits, imported attempts and nearby search share the same
boundary check. The player preview shows the region and its coordinates;
player fields use the matching limits. The unrestricted default is omitted
from both draft and player files, so older files keep their canonical shape.
Restricted areas are preserved through private import and recovery.

## Independent part stock and placement budget (P04/C04)

The private draft editor can now offer alternative part types and set a
total number of added parts independently of the available inventory.
By default the stock and budget still match the captured reference.
Each available type has a positive whole count, no greater than the
total placement budget; aggregate stock can exceed the budget but cannot
exceed the 240-part resource ceiling. Locked parts do not consume the
placement budget, and locked parts plus that budget cannot exceed the
workshop limit. Both limits apply to the author reference, player edits
and file imports. The add control is unavailable once the overall budget
is exhausted, even if other types remain. Imported drafts preserve the
selected rules; unchanged default rules retain their original canonical
shape.

## Additional objectives (P04/C04)

Open **Additional objectives** in the private draft editor to add up to
three more goals beside the primary delivery. Each one is either **Deliver a
payload** to a destination or **Knock over a part** that starts upright. Each
objective uses a different loose starting part, which becomes locked. All
objectives must hold at the same simulation tick, so the reference, player
tests and nearby search use one shared win rule. Previews list and draw every
objective. Drafts without extra objectives keep their original canonical
shape. Forged player files with reordered, moved, duplicated or unsupported
objectives are rejected. Labels ship in all nine app languages.

## Author-shared hint and solution (P04/C04)

**Player help** in the draft sets what players may reveal: nothing (default),
the hint, or the hint and the full reference solution. The choice is part of
the private draft and of the player challenge file, so drafts without it keep
their canonical shape. Players see **Show the author’s hint** and **Load the
author’s solution** only when shared, and open them when they choose. The
shared solution carries player part IDs and loads like a construction.
Decoding rejects forged help: empty hints, foreign part IDs or more parts
than the budget.

## Versions of your own revisions (P04/S02)

A draft can name an earlier revision of the same mission as
`previousRevisionId`, a 64-character hex ID. Reopening and exporting the draft
keep it, and the player challenge file carries it too. The draft panel shows
the earlier ID. Drafts without a version link keep their canonical shape.

## Connection budgets (P04/C04)

A captured workshop may now hold connections: wires, gears and belts, ropes
and hoists, springs, rigid joints and air hoses. Each captured connection
becomes part of the reference solution, stored in capture order as
`solutionWires` endpoint pairs on the generated part IDs. The draft sets a
budget per connection kind (`wires`, `transmissions`, `ropes`, `springs`,
`welds`, `hoses` on the level, as campaign levels do). By default each budget
equals what the reference uses. The author may raise any of them up to the
240 ceiling. A kind without a budget allows no connections.

A file never states a connection's type. One shared builder,
`machine-custom-connections.ts`, rebuilds each link from its endpoints with
the campaign connection rules, then checks the per-kind budgets. Rope,
spring and joint lengths follow the part positions. A draft
whose rebuilt type differs from the captured one is rejected. Reference
validation, player tests and imported attempts all use that builder. Nearby
search stays limited to attempts without connections.

Players see the remaining budget per kind. **Connect parts** picks two parts,
starting or added, and adds the connection the rules allow. Each connection
can be removed, and removing a part removes its connections. Attempts,
checkpoints, recovery and the author-shared solution carry connections as
`wires` endpoint pairs.

Drafts, player files and attempts without connections omit every new field,
so their canonical shape is unchanged. New messages ship in all nine app
languages.
