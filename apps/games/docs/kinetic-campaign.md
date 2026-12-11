# Kinetic campaign

Open **Campaign** beside the mission selector. The curated campaign has
156 selected missions in thirteen chapters. Search by title, choose a chapter,
difficulty or concept, and filter completed or unfinished missions. The original
mission selector remains available for every published authored mission,
including catalogue examples and earlier mission versions.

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

**Skip for now** under the goals moves to the next mission and marks this one
as skipped. Skipped missions leave the recommended path and show a Skipped tag;
solving one later clears the tag. The win panel shows the stars earned, the
best parts and time, a personal-best flag, and **Replay**, **Next mission**,
**Back to the campaign map** and **Invite**.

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

The Generated tab includes Generator V2, with seeds 1 to 1,000,000,000 in its
own versioned range. The published Gravity training, Remix and Power Lab series
retain their original seed numbers, ranges and mappings. The custom tab opens
saved workshops and existing checkpoint tools;
publishing custom mission definitions remains the separate W12 authoring flow.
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

## Versioned verified credits (profile foundation)

Room credits preserve the first known mission identity for old clients and
additional verified versions without duplicating the completion count.
Compatible browsers merge all earned versions into IndexedDB. Imported guest
data remains unverified. Limits are 2,000 missions, 4,000 total version
identities and 100 versions per mission; older credits are not evicted.
A room victory is not rolled back at credit capacity; profile merges reject
overflow explicitly rather than acknowledging lost credits.

The internal profile storage adapter unions trusted room ledgers atomically,
retains independent completions and handles idempotent retries. It is not a
public credit-writing endpoint. The guest-profile API uses a separate
SQLite Durable Object per profile, a random session secret in an HttpOnly,
Secure, SameSite=Strict cookie scoped to /games/, and hashed credentials.
An existing authorized device can issue one single-use transfer code, valid
for ten minutes. Transfer redemption adds a device atomically; at most eight
active devices are allowed. Creating or redeeming a profile requires an
explicit sign-out of any existing profile. Revoking other devices invalidates
outstanding transfer codes. Sessions expire after one year; signing out of the
last device without another authorized device leaves the guest profile
unrecoverable. Codes belong in request bodies, not links or backups.

A private workshop owner who linked the workshop to a guest profile can recover
owner access on a new device. Sign in to the same profile there, open the
workshop and choose **Recover owner access on this device**, then confirm. The
room checks the profile session and the link to the owner participant. It then
replaces the owner key in one write and closes sockets that used the old key.
Other owner devices recover the same way. Other profiles, unlinked owners and
devices that already have access are refused.

Owners can also open **Show unused invitations** to see each unused link's role
and expiry, and cancel one link. The list never returns invitation tokens.

These are guest-profile identity endpoints, not account-provider sign-in.
The local/default Worker configuration keeps profiles disabled. Production
browser profiles and erasure were activated together on release `36821dcf`
after the isolated acceptance, ingress limits and deployment inventory checks
passed. Custom publication and community remain gated.
Android and iOS builds reach the same profile with a credential kept in the
Android Keystore or iOS Keychain and sent as a bearer token over native HTTP.
Workshop links and owner recovery stay in the browser, where rooms use member
cookies; the app hides those controls.
When profiles are disabled, same-origin availability reads report that state
without accessing profile storage; writes and workshop links stay blocked.
An explicit room-to-profile link requires both same-origin authenticated
sessions. A room participant can link to only one profile; a conflicting
link is refused. The room commits the earned-credit ledger and its delivery
generation together. Durable alarms deliver snapshots in batches of four,
with a ten-second request timeout, a one-minute interruption watchdog and
exponential retry delays capped at 15 minutes. Remote writes merge
idempotently, including delivery for disconnected players. Acknowledging an
older snapshot cannot discard credit earned during the request. The room
does not wait for remote delivery before committing a victory.
The recovery tests include a remote commit followed by a failed local delivery
acknowledgement write: the pre-scheduled watchdog permits a retry without
adding another completion or losing previous profile achievements.
The isolated profile acceptance additionally builds a real campaign mechanism
through authenticated WebSocket clients with explicit loopback upgrade headers,
disconnects its contributor before
victory, checks the same versioned credit on two guest-device credentials and
rejects credit for an idle editor and a viewer. The reconnect/replay case
compares the saved mechanism, revision and all participant/profile ledgers
after everyone leaves and the owner wins the same mission again. Rejoining
is not equivalent to forcing Durable Object eviction or a Worker restart.
A separate CI harness saves a real victory and settled profile credit, kills
its isolated local Worker process group, starts a new process against the
same SQLite storage and checks the exact saved design, revision, victory,
room credit, profile link and both guest credentials. A second case uses a
temporary local-only Worker entrypoint that returns 503 for internal profile
credit deliveries while preserving real room storage and profile reads. It
requires an observed failed earned-credit delivery, a pending link and an
unchanged profile before killing the Worker. With the normal entrypoint
restored, the same storage must deliver the exact earned credit to both
credentials. A third case commits earned credit in the real profile object
but loses its acknowledgement: both devices must already see the credit while
the room still has pending delivery. After a hard restart, the normal Worker
must settle that delivery without adding or changing any completion.
Temporary configuration, credentials and storage are removed.
A fourth case runs separate sandbox rooms with 2, 4 and 12 distinct
private-workshop members connected until an active checkpoint is due, then
kills the Worker before any deliberate client disconnect. All members must
rejoin with their original identities and roles and agree on the restored
paused run, revision, design, checkpoint and completion history. An editor
must resume the same world and all clients must receive advancing frames. An isolated
Worker subclass records the actual live positions, velocities, goals and
signals at the committed checkpoint tick before the crash; recovery with the
normal entrypoint must match that witness within 1e-6. Node replay differences
are reported separately, not treated as proof of cross-runtime equivalence.
The test measures rollback against the last sampled live frame (target
5 seconds / 300 ticks) and requires explicit resume of that same run. These local tests never touch
production accounts and do not substitute for native, signed-in account or
production eviction acceptance. Focused continuation regressions reconstruct
versioned checkpoints at four different ticks in a valid sandbox with a
switched gear train, soft spring, contact and timed circuit, then advance each
reconstructed branch alongside the original uninterrupted world. They compare
physical state, clock budget, constraints, signal and contact episodes and
objective progress. A second fixture uses authored mission -62 (Two seconds
delay) and requires the same validated winning tick after reconstruction.
These tests check same-runtime equivalence, not every mechanism or runtime.

The isolated crash matrix also measures each periodic checkpoint's logical
storage put batches, keys and UTF-8 JSON bytes (not billed SQLite rows), the
observed put latency and time through storage.sync(), the duration to reconnect
all authenticated clients after Worker startup, and received frame payload bytes
over the live sample window. Node client RSS is a harness measurement, not
Worker memory; frame bytes omit WebSocket framing, control and uplink traffic.
An idle active sandbox must write exactly one key in one batch per periodic
checkpoint, regardless of whether it has 2, 4 or 12 members. Measurements use
only disposable local storage; production billing and CPU measurements remain
separate gates.

The same restart harness cuts a validated versioned edit immediately before
commit, and again after real storage synchronization and readback of the
atomic design, receipt and history but before acknowledgement. Four private
members reconnect to the same SQLite storage. The original command must
apply exactly once, replay its receipt, reject a changed payload and stale
cross-actor replay, retain author-local undo/redo and deny viewer edits.
The manual-step variant interrupts the real run-control transaction before or
after the checkpoint and receipt commit. It compares the restored paused
world to the actual committed live witness, then retries the exact command
and rejects stale or modified replays without advancing a second tick or
changing the run's elapsed budget.
The victory variant cuts the Worker before or after the real atomic victory
transaction, while all four authenticated clients remain connected. The test
reads back the checkpoint, campaign, contributor ledgers and pending profile
delivery before killing the process; no client may observe a premature win.
Recovery must preserve the exact validated outcome or resume the prior paused
checkpoint to the same winning tick. Two profile credentials receive exactly
one achievement, idle editors and viewers receive none, and repeating victory
does not change either ledger.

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

The campaign map includes a guest profile panel and a separate verified-profile
progress filter. Create or transfer a guest profile, explicitly link the current
workshop, refresh delivered achievements, revoke other devices, and confirm
sign-out. Codes stay in memory and request bodies, never in local backups.
Profile results are not copied into the device ledger or shared workshop history.
An unavailable profile clears its displayed results until refreshed.

To permanently delete a guest profile, use the explicit confirmation in the
profile panel or the [profile deletion page](https://games.workbench-soft.com/games/kinetic-profile/).
Deletion revokes the devices and unused transfer codes and schedules bounded
cleanup of linked workshops; it does not erase the shared workshop's earned
credit ledger. Isolated acceptance verified two-workshop cleanup, ingress limits
and device/transfer revocation; the production activation smoke independently
verified revocation for a disposable profile. See the
[custom missions and privacy guide](kinetic-custom-missions.md) and
[release evidence](../../../specs/kinetic-studio/08-status.md).
Account-provider integration, native identity and complete cross-device progress
acceptance remain open. Offline data and arbitrary browser credit writes are
never trusted as verified results.

## Content and compatibility contract

The authored registry contains 193 entries. The curated selection excludes
duplicate exact-route copies, repeated catalogue demonstrations and several
old puzzles with a narrower tested placement window. Excluded entries remain
playable under their existing IDs. The first 133 IDs, titles and mission rule
hashes are pinned to the pre-W05 baseline. The new missions are appended.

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

After the successful private publication activation, repeated room upgrade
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
