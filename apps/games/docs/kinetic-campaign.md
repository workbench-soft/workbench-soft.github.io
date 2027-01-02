# Kinetic campaign

Open **Campaign** beside the mission selector. The curated campaign has
156 selected missions in thirteen chapters. Search by title, choose a chapter,
difficulty or concept, and filter completed or unfinished missions. The original
mission selector remains available for every published authored mission,
including catalogue examples and earlier mission versions.

## World type

The main menu offers separate **Free workshop 2D** and **Free workshop 3D** entries. Mission cards and campaign routes show the real physics mode; mixed routes show 2D / 3D. Choose **Into the Depth** for six spatial missions without planar levels. The editor header keeps the mode visible independently of camera rotation. In 3D, select a movable part and drag a labeled X, Y or Z handle to move it along that world axis. An axis facing the camera is omitted; orbit or choose another projection. Body dragging, the height handle, Shift + wheel, Page Up / Page Down and exact XYZ coordinates in the Inspector remain available.

## Chapters

| Chapter           | Missions | Main idea                                                           |
| ----------------- | -------: | ------------------------------------------------------------------- |
| Gravity School    |        3 | Tracks, runout and ordered domino contacts                          |
| Bounce Lab        |        9 | Upward delivery, rebound routes and controlled landing              |
| Balance & Motion  |       10 | Pivots, counterweights, guided movement and damping                 |
| Animal Workshop   |       10 | Wheel deflection, activation, routing and ordered arrivals          |
| Power & Transport |       11 | Belts, fields, material selection and capture                       |
| Ropes & Gears     |       16 | Ratios, opposing torque, hoists, winches and sustained transmission |
| Sensors & Timing  |       22 | Contact, delay, registers, counters and pulse shaping               |
| Logic Factory     |       14 | AND/OR/NOT/XOR, connected low signals and memory                    |
| Hybrid Machines   |       14 | Signal paths controlling mechanical delivery and rotation           |
| Master Inventor   |        6 | Multi-stage causal chains, timing, memory and power distribution    |
| Tunnels & Niches  |       20 | Pipes, slots, gates, doors and walled holes, flat and in depth      |
| Into the Depth    |        6 | Turned and tilted ramps in the 3D world                             |
| Workshop Classics |       15 | Long chains of fire, light, steam, animals and toys                 |

Difficulty and expected time are author estimates. Independent human playtest
acceptance remains open; automated physics verification does not establish
that a puzzle is easy, enjoyable or well explained.

## Map, stars and Skip for now

The map's chapter cards each have an illustration, solved and star counts, the
difficulty range and the expected minutes. Every chapter stays open. The first
chapter with unfinished missions is marked **Recommended next**, and
**Continue** opens the next unsolved mission on that path, or the last
campaign mission you played.

Each mission gives up to three stars, all kept on this device:

1. Solve it.
2. Use at most two hints.
3. Use no more parts than its par, the part count of the reference solution.

After a local win, **Next mission** opens the next puzzle in one tap. The completed design stays in revision history.

**Skip for now** under the goals moves to the next mission and marks this one
as skipped. Skipped missions leave the recommended path and show a Skipped tag;
solving one later clears the tag. The win panel shows the stars earned, the
best parts and time, a personal-best flag, and **Replay**, **Next mission**,
**Back to the campaign map** and **Invite**.

Open **Parts** at the upper left to add to your design. After a run,
**Mission complete** means all goals were met. **Not solved yet** means time
ran out. Check the goal count, then fix your design or retry.

In the first Gravity & Motion mission, both distinct ramps must physically
contact the brass ball and its centre must enter the receiver during the run.
The ramps can be placed at any legal position and angle; there is no hidden
reference-placement radius. Repeating contact with one ramp never satisfies
the two-ramp requirement. During a run the compact goal header reports the
number of distinct ramps contacted and whether the ball is in the receiver.
The failure summary preserves the actual checks after returning to editing.

## Hints, progress and replay

Hints reveal one step at a time: the concept, a direction or placement strategy,
then a concrete sequence. Opening the first hint does not reveal the later
steps. Mission switching resets the visible hint ladder. The final step is fetched for that mission only after another explicit action.
Final solution hints are not included in the initial browser bundle.

The browser shows saved completion history and a recommended next mission.
Existing completion history is retained. Attempts count distinct server runs
observed on this device, so pause/resume, reconnect and another tab do not
double-count the same run. The best result is the fewest player-added parts in
an observed winning design. These device observations do not issue server
credit or replace the server's personal completion ledger.

Notebook entries include the mission rule revision and solver version. A
changed rule or solver starts a separate notebook record; historical records
remain stored. Hint usage is also saved. A winning blueprint can be replayed,
and a checkpoint uses the existing durable blueprint backup system. Reset
keeps the blueprint for another attempt.

The Generated tab includes Walls and niches, with boards 1 to 324. Each number is
another board, and a test solves every one.

The Generated tab includes Generator V2, with seeds 1 to 1,000,000,000 in its
own versioned range. The published Gravity training, Remix and Power Lab series
retain their original seed numbers, ranges and mappings. The custom tab opens
saved workshops and existing checkpoint tools;
local custom mission drafts use the separate W12 authoring flow.
Changing a shared room's mission continues to warn that it replaces the
blueprint for everyone.

## Shared workshop progress and personal credit

Shared completion counts and personal verified completions are distinct.
In the Campaign map, choose **Progress view → In this workshop** to see
shared chapter progress, completed mission filters and recommendations.
Switch back to **On this device** for personal progress and observed attempts.
The workshop view is read-only history, not a grant of personal credit.
It shows the last synchronized history during a network outage; older servers
without shared history leave this view unavailable.
Authenticated owners and editors earn room credit through accepted contributions
to the current mission, including successful edits using older clients.
Participation is stored with the design change, so disconnecting before victory
does not remove an earned entitlement. Rejected edits and viewers do not
earn credit. Selecting a mission replaces the blueprint and clears the
abandoned round's participation, even when selecting the same mission again.
Reset retains the current design and its existing contributors; it does not
turn the Reset gesture itself into an earned contribution. Previously committed
completions remain unchanged. The server uses the authenticated participant,
not an ID supplied in an edit message.

The progress panel synchronizes the participant's saved room credits to this
device. If the request or local save fails, synchronization retries after
1, 2, 4 and 8 seconds, provided the room connection is available. After those
attempts, use **Refresh personal progress** or reconnect to try again.
A delayed sync does not undo a room victory or erase previously saved progress.
The last confirmed counts remain visible while sync is delayed.

During a shared simulation, the server requests a durable checkpoint after
four active seconds or 240 simulation ticks, whichever comes first. At 2×
speed the tick threshold requests a save sooner. Pausing and resuming also
preserve the saved time budget. A restarted room restores the last compatible
checkpoint in a paused state; movement after that checkpoint may be lost.
The five-second rollback goal is a target, not a guarantee during storage
failure or sustained overload.
If a checkpoint write fails, the simulation pauses and makes one bounded save
retry. A successful retry keeps the paused position; otherwise the room reports
that recent movement is not saved. Resume or pause again to retry. Previously
committed blueprints and completions are retained.
Closing one player's connection leaves other active editors running. The last
active player's departure pauses and saves the simulation, even if viewers
remain. Rejoining does not spend the paused time budget; an owner or editor
can explicitly resume. Duplicate socket close/error events do not save twice.

The release transport smoke exercises real WebSocket fanout and reconnects
at 2, 4 and 12 connections, and compares the paused snapshot across peers.
It also closes every socket after the 12-peer pause, observing each departure
through the final peer's server-reported count. After closing the final socket,
a new connection must observe a single peer and the identical run identity,
bodies, tick, elapsed time and control revision before resetting. This is empty-room reconnect coverage, not a forced
Worker restart or proof of hibernation.
The private browser smoke additionally checks that the last editor leaving
pauses a workshop while a viewer remains, and that the same authenticated
owner returns to the same paused tick and remaining budget. These checks
must run against the relevant release; merged test code alone is not evidence
of production acceptance.

For connection recovery, the editor retries with bounded backoff and resumes
when connectivity returns. Compatible servers support heartbeat checks while
the editor is visible. An unresponsive connection is closed and re-established
through the normal room recovery flow.

In a shared room, editors can place different parts from the same saved
revision. The room admits each placement against the current inventory and
blueprint. When two placements compete for the final slot, the first saved
placement gets it. After a reset or a mission change, retry any rejected
placement from the current scene. Following a reconnect, the room returns
the original receipt for a placement it already saved.

The server now also supports versioned Reset and mission replacement commands
with actor-scoped receipts and design/run-control revision checks. Repeating
an already committed command returns its original receipt rather than resetting
a newer run. Compatible browsers save Reset and mission changes in the same local durable
outbox as Step and Speed before sending them. The controls wait for a matching
receipt and authoritative replacement snapshot. Reconnect or reload to recover
an interrupted request; stale operations are rejected rather than rebased.
Older servers retain legacy transport for new actions, never as a fallback for
an already pending durable operation. Local projects retain their local storage
flow. Compatible shared rooms also save Play, Resume and Pause commands.
A repeated Play receipt never starts a recovered paused run automatically;
Run again after victory commits the new run identity and its first checkpoint
atomically, without awarding duplicate campaign progress.
The browser acceptance suite covers lost acknowledgements, reload while
transport capabilities are withheld, exact command replay after capabilities
return, and conflicting Reset gestures from independent authenticated browsers.
These checks are required on the relevant build before release acceptance.
A reconstructed Worker keeps sockets already observing the exact saved idle
state, but closes stale running or unknown sockets with a restart code. The
browser reconnects using its existing membership and durable outbox, accepts
the restored paused position, and never resumes automatically. A visible
running client also reconnects if accepted physics frames stop for 10 seconds,
even if transport heartbeat replies continue. Hidden and idle clients do not
run this stream watchdog.

The cumulative production release `36821dcf` verified HTTP and compiled assets,
shared WebSocket transport, resumed paused state and room recovery with 2, 4
and 12 peers. This is scoped recovery evidence, not the complete multiplayer
fault-injection or account-backed synchronization acceptance matrix. See the
[Games release run](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47989652625).

## Versioned verified credits

Room credits preserve the first known mission identity for old clients and
additional verified versions without duplicating the completion count.
Compatible browsers merge all earned versions into IndexedDB. Imported data
remains unverified. Limits are 2,000 missions, 4,000 total version
identities and 100 versions per mission; older credits are not evicted.
A room victory is not rolled back at credit capacity.

Owners can open **Show unused invitations** to see each unused link's role
and expiry, and cancel one link. The list never returns invitation tokens.

Focused continuation regressions reconstruct
versioned checkpoints at four different ticks in a valid sandbox with a
switched gear train, soft spring, contact and timed circuit, then advance each
reconstructed branch alongside the original uninterrupted world. They compare
physical state, clock budget, constraints, signal and contact episodes and
objective progress. A second fixture uses authored mission -62 (Two seconds
delay) and requires the same validated winning tick after reconstruction.
These tests check same-runtime equivalence, not every mechanism or runtime.

Shared room campaign storage uses the same bounded versioned credit format
as personal ledgers. The numeric completion count remains a distinct-mission
count; a new validated rules/solver version is appended without discarding
previous identities. Legacy numeric victories remain unversioned until a
new validated victory. Duplicate versions do not rewrite the shared ledger;
capacity limits preserve earlier credit without rejecting a new room result.
If the aggregate version limit is exhausted but a distinct mission still fits,
the room and eligible personal ledgers commit the numeric completion in the
same transaction as victory. Its unavailable version remains unrecorded; no
current-solver identity is inferred, no earlier version is displaced, and
restart does not silently add a completion missing from the original commit.
Older readers still see the numeric completion list and first identities.

Campaign progress stays on the device. Room credits feed the device ledger;
the workshop view shows shared history. Offline data and arbitrary browser
credit writes are not trusted as verified results.

## Content and compatibility contract

The curated selection lists the exact-route revision of a mission where one
exists, and excludes the mission it replaced, repeated catalogue demonstrations
and several old puzzles with a narrower tested placement window. Excluded entries remain
playable under their existing IDs. The first 133 IDs, titles and mission rule
hashes are pinned to the pre-W05 baseline. The new missions are appended.

A campaign entry with `replaces` took over an earlier mission whose goal named
a part kind. The rules are the same except that the goal now names each part by
ID. Stored data keeps the earlier ID; `campaignId` in `machine-curated-campaign.ts`
maps it when the campaign reads completions, records, skips, hints and saved
workshops. Rooms, links and replays of the earlier mission run it unchanged.

Public level data contains starting parts, objectives, inventories and limits.
Reference parts and connections remain in authoring and validation modules.
Builds reject stale public data and scan emitted JavaScript for reference IDs;
an import-graph test also prevents reference modules from entering browser
entry points. Legacy generated seeds use the same level builders without
bringing private authored recipes into the browser.

Every selected mission has a chapter, version, concepts, an explicit twist,
estimate, hint ladder, alternatives and forbidden shortcuts. The concept hash
uses actual mechanisms, settings, resources and objective/evidence rules.
Renaming, translation, mirroring and hint text cannot create a new fingerprint.
A distinct fingerprint is an audit aid; human interest still requires review.

All selected references are checked through the authoritative editor, run
validation and fixed-step solver. Each user part is moved independently by
±4 pixels on each axis and rotated by ±0.03 radians. Player-generated part IDs
must also work. Empty designs and missing required links are checked across
the complete authored corpus; the new missions additionally check omitted
parts and targeted causal shortcuts.

## Authoring and verification

Keep `machine-authored.ts` append-only. Add separate content modules and curated
metadata, then run from `apps/games`:

```sh
pnpm generate:kinetic-missions
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm test:kinetic-browser
```

`pnpm test:kinetic-browser` runs every browser shard in turn. CI runs each
shard of `scripts/kinetic-smoke-shards.ts` as its own job; set
`KINETIC_SMOKE_SHARD=editor` (or `collaboration`, `authoring`,
`catalogue`) to run one.

Commit both generated JSON manifests with their source changes. The build
checks them before packaging. Do not hand-edit generated mission data or
renumber missions to change the chapter order.

The [playtest protocol](kinetic-campaign-playtest.md) describes the remaining
independent human acceptance and its machine-readable evidence report.

## Release notes — W05

- Added 60 authored physical, electrical, hybrid and master puzzles.
- Introduced a 115-mission curated selection and searchable chapter browser.
- Added progressive hints, recommendations, durable observed attempts, best
  part counts, replay and checkpoint shortcuts.
- Removed reference recipe dependencies from public runtime code and added
  production-build privacy and data-freshness gates.
- Preserved the previously published mission rules, IDs and procedural seed
  mappings, with regression tests for the compatibility boundary.
- Added explicit incomplete human-playtest reporting; no playtest results or
  confirmed difficulty claims are supplied by automated tests.

### Live room admission failure boundary

After a successful production release, repeated room upgrade
and anonymous membership probes returned Cloudflare 1101 while the room
runtime source remained unchanged. The independent diagnostic on
[48026029739](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48026029739)
reproduced HTTP 500; its scoped Observability query returned no matching
error evidence. This did not establish a root cause. Public Kinetic room
forwarding now catches exceptions from the Durable Object binding and returns
an explicit non-cacheable 503 with a fixed failure category. The live smoke
records only that category; unknown exceptions remain failures. Successful
responses (including WebSocket upgrades), normal denials and returned error
responses are preserved, and no operation is retried at this boundary.
The category is diagnostic, not proof of service recovery. Production smoke
must still verify the actual room transport before the incident is closed.

### Competitive room edit recovery

A competitor's versioned edit commits only against their own current world
revision. The same atomic write records its fingerprint and acknowledged
revision beside the world and mode state. The last 32 command IDs retain
receipts across restart; exact retries return the original acknowledgement,
modified IDs or stale revisions are rejected and the current world is sent
back. Legacy ID-only journals cannot prove an exact retry and trigger resync.
Neither a rejection nor a replay writes a second world revision.
When competition results commit, the shared room revision must outrank
all current competitors' world revisions. If returning to the shared room
fails after the result is saved, the next command repairs that revision
before a rematch can discard the finished round. The repair publishes the
shared snapshot and is idempotent; no extra repair write follows recovery.
