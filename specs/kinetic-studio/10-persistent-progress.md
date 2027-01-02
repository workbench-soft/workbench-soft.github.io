# 10 — Persistent progress, recovery and remaining session scope

Revision: 2026-12-03. Normative supplement to [master spec](../kinetic-studio.md),
[collaboration](05-collaboration.md), [multiplayer](09-multiplayer-modes.md) and
[execution](07-execution.md). Existing requirements remain mandatory.
Persistence/recovery is a P0 release gate for every game mode. W09/W10 own the
implementation; W02 owns compatible contracts, W15 independently verifies.
Track work in #380, #387, #388 and #393. Do not close these issues on a docs PR.

## 1. Historical baseline and current evidence

At the start of this session, main's machine-room.ts loads and stores design,
rev, level and won. The simulation is reconstructed from the blueprint on
Durable Object construction; elapsed time, live state and phase are in memory.
Last socket disconnect stops the in-memory simulation. Victory storage is
fire-and-forget. Client state has no durable command outbox or resume
handshake; the Incoming state type does not carry rev/runId/sequence.
A current-level victory flag is not a durable campaign-completion ledger.
These are code observations, not a completed production recovery test.
Historical #375 addresses conflicting edits, not complete recovery.

Revision 4 update: #375, #409 and #414 are merged; see [08-status](08-status.md)
for CI/deploy evidence and remaining gaps. Versioned room v1 and commit-before-
broadcast are partial foundations, not command receipts or exact resume.
Both #409 and #414 have verified production deploy jobs. #416 resolves
mission navigation synchronization and is deployed; #418 has been rebased
with the fix and its own recovery acceptance remains pending. The current
client completion list is device-local and bounded, not a versioned profile.
Subsequent evidence: #418, #425, #429–#436, #443, #445, #450, #477,
PRs #482, #484, #486 and #487 are merged and deployed; #489 is merged with green
PR checks. Browser design edits now have actor-scoped receipts and a durable
single-flight outbox with exact lost-ack replay and retained rejected drafts.
These do not implement durable simulation checkpoints, profile progression,
transport receipts, multi-command offline editing or all four modes.
All ten implementation issues PRG-S01–S10 (#399–#408) are mapped in
[11-task-register](11-task-register.md). That register supersedes stale task
status in the historical baseline and does not remove any normative requirement.

## 2. PRG01 — Persistence model (P0)

Separate authoritative shared progress, personal progression and local UI.
The room has a stable random ID, versioned snapshot and durable membership.
Cloudflare Durable Object storage is the sole authoritative room state.
A host's device is never the source of truth; play does not depend on its
presence. Retain access through restart with an authenticated stable
participant ID and revocable capability; socket ID is ephemeral.
Store local credentials using a secure same-origin session or platform secure
storage as appropriate; never include secrets in snapshots, logs or exports.
A returning user can open a recent room with one action; no new room on refresh.

Persist atomically:

- schemaVersion, roomId, revision, mode, roundId, levelId/version/seed,
  immutable starting blueprint, current design, inventory, shared campaign
  completion ledger, attempts, validated result and milestone timestamps;
- stable roster, owner/editor/viewer, specializations, permissions, active
  turn and turnId, timer policy/deadline/remaining time, round status;
- runId, simulation phase, tick, remaining active budget, checkpoint version,
  physics state and signal/objective/event state needed for recovery;
- bounded transaction/undo/redo journal and idempotency receipts keyed by
  participantId + commandId, with retention and safe compaction;
- competition: independent worlds, inventories, revisions, attempts, scores,
  checkpoint and results per participant, plus shared round configuration.

Personal campaign progress uses stable level IDs and versions, completed
levels, unlocks, best results and last visited project. Solo offline is stored
in IndexedDB; for signed-in cross-device progress use a durable authenticated
profile service, not a device ID or nickname as proof of identity. Same-device
guest progress must survive restart; cross-device guest recovery requires
an explicit secure recovery/transfer flow. Clearing storage or uninstalling
can remove guest data; communicate this and provide export/recovery.
Profile service and room progress must not overwrite each other. Server-verified
online completions are granted to eligible active participants using stable
completion IDs, idempotently; viewers do not gain completion by watching.
Offline personal results remain personal/unverified for competitive scoring.
Define eligibility explicitly in W09 before release; default: joined editor
who took part in the round, not necessarily connected at the moment of victory.
Record participation durably; do not require each player to be online to
receive already-earned progress. Retry pending profile credits via durable
outbox; room victory is not rolled back if profile service is unavailable.
Merge completed sets by stable completion identity; best result uses mission
scoring/version rules, not last write wins. Never silently unlock or erase
another player's personal progress. A room's shared campaign remains shared;
joining a room does not reset personal progress or change its unlocked levels
except for legitimately earned completion.

## 3. PRG02 — Commit and resynchronization (P0)

Every mutation carries authenticated actor, commandId, expected revision,
roundId and (when relevant) runId/turnId and entity preconditions.
Serialize mutations; validate against authoritative state. Commit new
snapshot/delta, new revision, idempotency receipt and applicable result/outbox
in one durable transaction. Broadcast and acknowledge only after commit.
On failure, do not expose an uncommitted revision as saved; retry or reject.
Duplicate commands return original receipt without applying again; stale
commands receive conflict/resync and never resurrect deleted objects.
Retain receipts for the documented retry horizon; expired ambiguous commands
must resync and require explicit recovery instead of blindly reapplying.
Never treat ephemeral cursors or transient previews as durable edits.

Reconnect hello includes protocol version, identity proof, last acknowledged
revision and pending command IDs. Server sends authorized current snapshot
or contiguous delta chain plus receipts. Client atomically replaces canonical
EditorState and updates UI; discard stale frames by roundId/runId/sequence,
request snapshot on gaps, reconcile durable outbox. Confirmed commands are
removed from outbox only after durable ack/receipt; pending conflicting commands
become explicit recoverable drafts, not silently replayed. Old socket messages
cannot affect a reconnected session. Bound retries, queues, history, snapshots
and payloads. Separate local previews from canonical state.
If two tabs reconnect, use stable identity and per-tab connection identity;
no duplicate membership or turn. Enforce twelve distinct active participants,
at most two concurrent sockets per authenticated participant, and a conservative
twelve-socket room ceiling until W01 capacity evidence supports expansion.
Repeat the policy at membership preflight and WebSocket upgrade. Anonymous/native
sockets count individually until secure platform identity exists. Document
multi-tab edit conflicts.

## 4. PRG03 — Resume physics safely (P0)

Persist at explicit pause, last participant disconnect, accepted transition,
victory and timeout; checkpoint active runs at a bounded interval (target
at most 5 seconds of live simulation rollback; measure storage/CPU costs).
Persist enough deterministic state or replay inputs to restore velocities,
angles, joints/constraints, sleeping state as relevant, mechanism internal
state, contact/goal history, timers, signals, seed/RNG, tick and remaining
active budget. A visual pose alone is insufficient. Use versioned engine
adapter; do not serialize live Planck/DOM objects. Verify replay/restore
equivalence with fixtures and tolerance, including timed circuits and joints.
If exact reconstruction is unavailable or incompatible, restore last
committed blueprint and result, clearly label the interrupted attempt,
offer explicit restart and never pretend it was resumed or grant victory.
Exact compatible resume must be implemented and tested for release; recovery
fallback is only for corrupt/incompatible snapshots or explicitly documented
unrecoverable cases. Checkpoint rollback after abrupt failure is visible.
An acknowledged edit, result, turn or role change may not roll back.
On restart recover an interrupted run into paused state; no automatic physics
or timer advancement while nobody is present. Resume is an authorized action
with a fresh frame epoch; preserve budget and tick. Closing one of several
clients must not pause the others. Last participant leaving pauses and persists.
Round timers and turn expiry use persisted server rules; default pause when
all active players are absent, explicit timed competition policy may use a
persisted wall-clock deadline announced before start. Never use client time.
A corrupt checkpoint cannot erase a prior durable completion.
Owner decision 2026-12-25: after 450 checkpoints in one UTC day (about 30
minutes of running) a room saves every 30 seconds, and that is accepted.

- [x] PRG03-L1. Keep a background pause while local Play or a checkpoint
      write is pending. Coalesce repeated signals and clear the request on a
      project switch. The first Gravity and Depth missions on `74bc076f`
      kept running after an immediate pause and resume. The campaign browser
      test now requires one pause and an unchanged blueprint after reset.
      On `169dde0b` the first mission in each of five campaigns paused once,
      reopened the same record and resumed the same run in mobile Chromium.
      Verify the native lifecycle on a phone next.

## 5. PRG04 — UX, local projects and retention (P0)

Autosave without a manual Save button requirement; display Saving / Saved /
Offline / Recovering / Conflict / Save failed. Saved means durable confirmation.
Recent projects/rooms show level, completion, last played, resume and explicit
new/fork actions; reopening defaults to the last valid state, never reset.
Persist personal camera/2D-3D/audio/settings and optional selection per device;
do not broadcast them. Persist local projects, drafts and pending commands in
IndexedDB (evaluate idb/Dexie); use localStorage only for small preferences.
Provide named snapshots, export/import with validation, quota failure recovery,
backup-before-migration and restore. Never overwrite a newer snapshot with a
stale local cache. No secrets in exports. Define documented retention, room
deletion authorization, profile deletion and recovery behavior; room deletion
must not silently delete independent earned personal completions.
Keep accessible save/recovery announcements, keyboard/touch parity, screen
reader status and no permanent blocking spinner.
A status that lasts one second is announced from a region outside the inspector,
so a closed panel does not silence it. A quick normal save stays silent.

- [x] PRG04-R1. Remove confirmed deleted rooms from Continue, recent projects
      and online campaign routes. Keep local drafts, unrelated rooms and earned
      progress. Two regression cases failed before the fix. Check owner deletion
      and a second participant receiving HTTP 410 in the deployed game next.

- [x] PRG04-R2. Rename a local project without restarting its saved attempt.
      Commit the name and matching checkpoint together. Preserve the original
      run ID, tick, timing and blueprint hash. Never carry a run across design
      edits. On `169dde0b` renaming a paused Gravity project reopened Edit.
      On `8f4be87d`, all five campaign openers retained the paused checkpoint
      and resumed the same attempt after rename and reload.

- [x] PRG04-R4. Isolate unreadable recent rooms. Keep Continue available
      for valid projects and allow new links without replacing unknown records.
      The mixed-schema test failed before the fix. Verified on Games in [#3087](https://github.com/workbench-soft/workbench-soft.github.io/pull/3087) at `2de4b08b`.

- [x] PRG04-R5. Keep the campaign menu usable when one completion is
      unreadable. Count only valid wins, retain unknown records and keep the
      full backup reader strict. Chromium showed five campaigns and one
      valid win at `2de4b08b` after [#3088](https://github.com/workbench-soft/workbench-soft.github.io/pull/3088).

## 6. PRG05 — Acceptance matrix (P0)

- Solo: build and complete multiple missions; reload, close browser, reboot
  device, go offline, reopen; blueprint, level, unlocks and best scores remain.
  Verify crash mid-save, storage quota, corrupt data, migration, import/export.
- Co-op: two clients edit different parts; A reloads, B continues; A sees
  newest revision. Host exits, B edits, host returns. Both exit, reopen
  after Durable Object restart/hibernation/deploy; same design, level,
  completion, history and rights. Repeat 2/4/12 participants.
- Fault injection: before/after commit, dropped ack, duplicate retry, stale
  frame, reconnect during run, pause, victory, and simultaneous level changes.
  No lost acknowledged edits/results, duplicate operations, fake victory,
  inconsistent inventory or stale state rollback.
- Physics: checkpoint then force reconstruction at multiple ticks with
  contacts, circuits, motors, joints and timers; compare continuation to
  uninterrupted reference, including budget and objective outcome.
- Specialization: roles persist; rejoin cannot acquire unauthorized role.
  Turns: active actor, turnId, skip/deadline survive restart; no double turns.
  Competition: independent worlds and scores survive restart; no cross-world
  data disclosure, repeated wins or scoring advantage from reconnect.
- Personal progression: authorized credit to eligible players exactly once,
  including disconnected participant, profile-service outage and retry;
  different personal histories remain intact; signed-in second device sees
  progress when account sync is implemented. Viewer and forged result rejected.
- Measure checkpoint write amplification, durable latency, recovery duration,
  memory and bandwidth at 12 participants; document retention and rollback.
  Run unit/integration/real WebSocket/browser/device tests, record exact SHA,
  production smoke evidence. Test fixtures for legacy rooms and migrations.

## 7. Remaining implementation in this session and delegated work

This is the actionable backlog, not a claim of completed features. Use the
current [status ledger](08-status.md) and [execution plan](07-execution.md);
recheck actual main, current PRs and tests before every slice. All existing
P0/P1 requirements remain in scope across the 15 workstreams.

| Order | Work package / issue | Required remaining outcome                                                                                                                                                         |
| ----- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A1    | W02 #380             | Versioned schemas, validation, migration, protocol and recovery contracts                                                                                                          |
| A2    | W09 #387             | N01–N04 + PRG01–05; build on #375, authority, receipts, conflict safety, permissions, history and reconnect                                                                        |
| A3    | W10 #388             | Local projects, personal profile progress, room persistence adapter, IndexedDB, import/export and recovery                                                                         |
| A4    | W01 #379             | Timing drift, capacity, checkpoints/benchmarks, telemetry, CI and release hardening                                                                                                |
| A5    | W07 #385             | Remaining Preact panels, snapping, multi-select, undo, step/replay, save/resume UX                                                                                                 |
| A6    | W13 #391             | EN/RU, WCAG manual/automated, keyboard, screen reader and device parity                                                                                                            |
| A7    | W14 #392             | Security/capabilities, abuse, fuzz, retention/privacy, operations and rollback                                                                                                     |
| B1    | W03 #381             | Mechanical families, constraints/joints, real behavior and tests                                                                                                                   |
| B2    | W04 #382             | Electrical, pneumatic, magnetic/field families, real behavior and tests                                                                                                            |
| B3    | W05 #383             | At least 100 independently validated authored missions and reference solutions                                                                                                     |
| B4    | W08 #386             | Complete 2D/3D assets, LOD, visual polish and audio mixer/lifecycle                                                                                                                |
| B5    | W11 #389             | Landing, tutorial, campaign map, results, progression, resume and parity                                                                                                           |
| B6    | W09 #387             | N05 free co-op, N06 roles, N07 turns, N08 competition, all with recovery                                                                                                           |
| C1    | W06 #384             | Generator V2, meaningful diversity, stable seeds, bounded validation/corpus                                                                                                        |
| C2    | W12 #390             | Custom level editor, validation, publish/fork/share and moderation                                                                                                                 |
| D     | W15 #393             | Independent acceptance: 200+ useful variants, 60+ behavior families, 100+ authored missions, 4 multiplayer modes, all PRG gates, tests, stress, live production smoke and rollback |

Execution ownership and dependencies are maintained in [11-task-register](11-task-register.md).
Use the merged schema and commit pipeline rather than duplicating them.
Keep the remaining criteria, especially durable identity, receipts, checkpoints,
personal/shared campaign ledger and all four modes, as mandatory release gates.

## Changes

### 2026-12-04 Local projects and portable personal progress (W10 / #388)

Current main `791e036` contains atomic IndexedDB local draft storage but does
not expose it in the editor. PR #550 has an earlier editor integration that
predates the current selection and panel controls. Device progress also drops
the versioned mission identity already supplied by room credits. A signed-in
cross-device profile service is absent. These findings keep W10 open.

1. Adopt the useful local editor work from #550 into the current editor.
   Keep local routes independent of room creation and room credentials.
   Preserve group editing, accessible save status and recoverable failed edits.
2. Complete named local project operations with revision checks: rename,
   duplicate, delete confirmation, validated import preview and export.
   Retain prior committed revisions for crash recovery. Isolate corrupt records
   so a broken project does not hide healthy projects. Test quota and tab races.
3. Preserve mission versions in personal credit storage. Provide validated
   guest progress export, preview and merging with campaign notebook results.
   Imported progress remains personal and unverified. Keep the campaign's
   current open mission selection policy and earned local progress.
4. Support reopening local projects without a network connection after the
   application has prepared its offline files. Keep cached assets tied to a
   build. Local simulation and progress must use the real shared engine.
   Cached pages must not contain private room credentials or API responses.
5. Validate migrations and recovery with representative blueprints, browser
   reloads, independent tabs and failed writes. Update feature, architecture,
   user-flow and retention documentation. Ship a scoped PR after required CI,
   then verify the deployment and record the exact source and evidence.

The existing room commit, receipt and checkpoint adapters remain authoritative
for rooms. Account profile authentication and credit delivery remain mandatory
acceptance requirements; local exports do not claim account synchronization.

### 2026-12-10 Account progress sync, owner recovery, invitation control and app lifecycle (W10 / #388, PRG-S03 #401, PRG-S06 #404, PRG-S08 #406)

Gap analysis on `31a1ecc3`: the guest profile service already authenticates
devices through single-use transfer codes and stores server-verified room
credits. Membership preflight and WebSocket upgrade already enforce twelve
participants, twelve sockets and two sockets per participant; anonymous and
native sockets count individually. Remaining coding gaps:

1. **Personal progress sync (S06).** Personal completions, mission versions and
   best practice results live only in the device's IndexedDB. A signed-in
   second device cannot see them. Add an authenticated profile slot that
   stores one validated personal-progress document per profile. A sync sends
   the device document; the profile merges by stable completion identity and
   mission scoring rules, writes only when the merge changes it, and returns
   the merged document. The device merges it through the existing interrupted-
   import journal. Synced results stay personal and unverified and never enter
   the verified credit ledger. Bounds: 1 MiB request, 1,000 completions and
   1,000 results per profile. Sync runs when the profile opens and after a new
   local completion, at most once per 30 seconds, so the daily Durable Object
   write budget stays safe. Profile erasure removes the slot with every other
   profile key.
2. **Owner recovery (S03).** An owner who lost the room cookie (cleared
   storage, new device) can recover ownership with the guest profile linked to
   that owner participant. The room authorizes the profile session through the
   profile service, checks the profile link of the owner participant, rotates
   the owner token in one write and sets the new member cookie. The old owner
   cookie stops working. Any other profile, a missing link or an existing
   member cookie is refused. The action is explicit and confirmed in the UI.
3. **Invitation control (S03).** Owners can list unused invitations (public
   ID, role, expiry, no token) and cancel one invitation without revoking the
   others. The public ID is a prefix of the stored token hash and cannot open
   the room.
4. **App lifecycle (S08).** One lifecycle module maps `visibilitychange`,
   `pagehide`, `freeze` and the native app pause/resume events to background
   and foreground signals. Background pauses and checkpoints a local run and
   flushes pending room state; foreground refreshes local projects and wakes
   the room connection. Native pause/resume comes from `@capacitor/app`.
5. **Native secure credentials (S03).** Native apps keep the guest profile
   credential in platform secure storage (Android Keystore, iOS Keychain)
   and send it as a bearer credential over native HTTP. Cookies stay the only
   browser path. If secure storage is unavailable, the native profile stays
   disabled.

Every new person-visible string ships in all nine languages through feature
copy modules. Live production room suites stay in the daily CI run. Physical
devices, real native suspend, screen readers and human acceptance remain
unverified unless recorded in [08-status](08-status.md).

### 2026-12-10 Resume receipts and stale frame filtering (PRG-S02 / #400)

1. After `welcome`, a client with commands that lack a durable answer sends
   `resume` with its last revision and up to 32 command IDs. The room answers
   `receipts` from the actor-scoped edit receipts and the run and transport
   receipts in memory, with `horizonRev`, the oldest expected revision the
   member edit journal still covers. The answer writes no storage. A viewer
   or anonymous socket gets no receipts. `snapshot: true` also asks for a
   fresh snapshot on that socket.
2. Frames carry the round ID of the room round record. The client drops
   frames from another round, run or control revision, and frames that are
   not newer. On a frame number gap it applies nothing and asks for a
   snapshot; a full snapshot restarts the frame sequence. A connected client
   drops a snapshot from an older round sequence.
3. A socket's handler drops all messages once a newer socket replaced it.
4. The client outbox (PRG-S04 / #402) uses the receipts next: committed
   commands settle, unknown commands at or after the horizon are sent again,
   and older unknown commands become recoverable drafts.

### 2026-12-11 Multi-command offline outbox (PRG-S04 / #402)

1. The edit outbox stores an ordered queue of up to 32 commands per room and
   participant in IndexedDB, schema 2. A schema 1 single-command record reads
   as a queue of one. A tab appends only onto the queue it last saw.
2. Commands send strictly one at a time. A queued command expects the
   revision after its predecessor; it is rebased to the acknowledged revision
   R only when R is one past the predecessor's expected revision.
3. A rejected command and every command behind it become drafts. Drafts behind
   it are marked `dependent`; drafts the resume horizon can't vouch for are
   marked `ambiguous`, with translated explanations.
4. On reconnect the client sends `resume` and holds replay until `receipts`
   arrives or 3 seconds pass; with no answer it replays the head exactly.
5. Single-part edits queue; group, history, fragment and placement actions keep
   waiting for an empty queue. New edits while the socket is closed are still
   refused.

### 2026-12-11 Native secure profile credentials (W10 / #388, PRG-S03 #401)

Native Android and iOS builds turn the guest profile on with a bearer credential.

1. **Storage.** `@aparajita/capacitor-secure-storage` 8.0.1 (MIT, Capacitor 8)
   keeps `profileId.token` in the Android Keystore or iOS Keychain. A failed
   read or write keeps the profile disabled on that device.
2. **Transport.** Profile calls go over `CapacitorHttp` to the site with
   `X-Kinetic-Credential: bearer` and `Authorization: Bearer <credential>`.
   Native HTTP sends no cookies, so the browser cookie path stays separate.
3. **Worker adapter.** `machine-profile-bearer.ts` runs before ingress. It
   accepts bearer mode only on the eight profile actions, refuses a request
   that also carries a cookie or a browser origin, and rewrites the request to
   the existing cookie form. A profile `Set-Cookie` in the answer becomes a
   `Kinetic-Profile-Credential` header; an empty value clears the credential.
   Browsers cannot add these headers cross-origin without a CORS preflight,
   which the Worker never grants.
4. **Scope.** Room link, unlink and owner recovery stay web-only, because
   native rooms join with anonymous sockets.

Physical-device Keystore/Keychain checks stay unverified until a device run.
