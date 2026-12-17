# Kinetic collaboration core

## One-pager

- **What** shared Kinetic rooms keep one authoritative design on the room's
  Durable Object. Owners decide who may run, reset or change the mission.
  Players see who edits what. The room keeps named snapshots and an author
  history, and every client recovers after a drop without losing edits.
- **Who** owner, editors and viewers of a room (N01–N05, PRG02–PRG05).
- **How** each mutation passes one gate: role and owner policy. The N06–N08
  mode record (`kinetic-mode-v1`) checks mode, round and turn before it.
- **Limits** policy, snapshots and presence stay inside the daily Durable
  Object write budget: presence never touches storage, a policy change is one
  row, a named snapshot is two rows and at most 8 are kept.

## What it does for the person

- **Owner policy** the owner of a private room picks, for running, resetting
  the design and changing the mission, either "all editors" or "owner only".
  Others see the controls disabled with the reason.
- **Presence** each player sees which parts another player has selected or is
  dragging, with that player's colour and initials. A short lease warns before
  two players edit the same part; it expires on its own and never locks the
  scene.
- **Activity** every member sees the last 32 edits: who, what and when.
- **Named snapshots** the owner, or editors when the reset rule allows,
  saves a named snapshot, sees who saved what and when, restores one after a
  warning to everyone in the room, or opens it as a new private workshop.
- **Roles** the owner can make an editor read-only, restore editing, and hand
  ownership to another member.
- **Offline edits** edits made while the socket is down queue in order and
  replay once, each with its own receipt.

## User flows

1. Owner opens Room access, sets "Run controls: owner only". An editor's Run
   button is disabled and reads "Only the owner can run the machine here".
   A raw WebSocket `play` from that editor is rejected server-side.
2. Two editors select the same part. The second sees "Ana is editing this
   part" and may still edit; the server still settles conflicts by revision.
3. Owner saves snapshot "Before ramp", edits, then restores it. Everyone sees
   a notice, the design returns, history and receipts stay intact.
4. A player loses network, places three parts, reconnects. The three edits
   send in order; acknowledged ones leave the outbox; a conflicting one
   becomes a recoverable draft.

## How it works: modules, files, data

- `src/shared/machine-room-policy.ts`: `RoomPolicy` record (mode, roundId,
  run/reset/mission scope, policy revision) and the `room-policy` command.
- `src/shared/machine-mode-rules.ts`: `authorizeAction(ctx, action)`. It checks room access and the owner policy. The game mode and its rules live in `kinetic-mode-v1` and run before it (MODE1). A policy record with a mode other than `free` came from a newer build, so the room stays read-only.
- `worker/machine-room-policy-store.ts`: loads and saves `room-policy-v1`.
  Legacy rooms have no key and read as free co-op with the default policy.
- `worker/machine-room-gate.ts`: runs before every edit, run and transport
  command in `roomCommand`. A denial answers with the existing reject message
  and reason `invalid`, plus `detail: 'forbidden'`, so older
  clients still settle the command.
- `src/shared/machine-presence.ts`: the `presence` message. A client sends up
  to 16 selected part ids and an optional dragged id; the room relays it with
  a seat number, a two-letter code, a colour index and `expiresAt`.
- `worker/machine-peer-presence.ts`: 150 ms floor per socket, viewers lose the
  drag claim, claims live in memory and reach late joiners until expiry.
- `src/kinetic/presence-*.ts`: send on change and every 4 s, keep remote
  claims per editor state, outline claimed parts with a shaped badge, and name
  the holder in a notice.
- Snapshot `state` carries `policy`. Clients keep it in a WeakMap and gate the
  transport, reset and mission controls.

## Limits

- **Writes** policy change: 1 row. Named snapshot: 2 rows (its slot and the
  index), at most 8 per room. Activity history: 0 extra rows.
  Presence and leases: memory and socket attachments only.
- **Leases** expire after 8 seconds without a refresh.
- **Queue** at most 32 offline commands per room and participant.

## Changes

### 2026-12-10 Collaboration core completion (W09 #387, PRG-S02 #400, PRG-S04 #402, PRG-S05 #403)

- **Why** the owner asked for the whole Kinetic spec. N01–N05 lacked an owner
  launch policy, presence leases, named snapshots, role changes and a
  multi-command offline queue; N06–N08 need a mode extension point.
- **Changes** the modules above, the snapshot `policy` field, Room access
  policy controls in 9 languages, and tests with the fake room storage.
- **Steps** 1) policy and mode gate; 2) presence leases; 3) named snapshots and
  role changes; 4) multi-command outbox and stale frame filtering; 5) 2/4/12 acceptance and fault tests; 6) status ledger.
- **Docs** `08-status.md`, `11-task-register.md`,
  `apps/games/docs/kinetic-collaboration.md`.
- **Round owner** 2026-12-10: the N06–N08 session owns mode, round, phase and
  turn in `src/shared/machine-mode-types.ts` (`kinetic-mode-v1`) and checks
  them in its dispatcher before `roomCommand`. This gate dropped its round
  check; `RoomPolicy.mode` and `roundId` keep their free defaults and no
  authorization reads them.

### 2026-12-10 Presence and soft edit leases (W09 N04, N05)

- **Why** step 2 of the plan above: players could not see who held a part.
- **Changes** the `presence` protocol, worker relay with rate limit and
  bounds, client sync, overlay and the "Player N is editing this part" notice
  in 9 languages. Claims stay in memory, out of the 2 KB socket attachment.
- **Docs** `apps/games/docs/kinetic-collaboration.md`,
  `apps/games/docs/features.md`.

### 2026-12-10 Activity history, named snapshots and role changes (W09 #387, N02, N04)

- **Why** N02 asks for a history panel with who, what and when, named
  snapshots and a return to a snapshot that warns everyone. N04 asks for
  read-only demotion and an owner change that keeps the project safe.
- **Activity** each edit receipt gains optional `op` (edit type) and `at`
  (server time). Old receipts still decode, and rollback builds ignore the
  fields. The `state` snapshot carries `activity`: the last 32 receipts, each
  with a roster position and role, never a participant id. Each socket sees
  its own entries marked `self`. The receipt already lands in the edit's
  `storage.put`, so the panel costs 0 extra rows.
- **Snapshots** the `room-snapshot` socket command saves, restores or fetches.
  Saving needs the `reset` area of the room rules. It writes one of 8 slots,
  `room-snapshot:<slot>`, and the index `room-snapshots-v1` in one put: 2
  rows. The oldest snapshot's slot is overwritten in that put, so its value
  goes with it. `state` carries the index (name, who, when, revision); the
  list costs 0 rows.
- **Restore** needs the `reset` area, and the `mission` area when the
  snapshot is for another mission. It is refused while the machine runs, on a
  stale revision and during an uncommitted victory. It first saves the
  current design as an automatic "Before restoring" snapshot, then commits the
  snapshot as a new revision through the room commit path with its own
  receipt. Undo entries the restore overlaps become blocked, never rolled back.
  Every socket gets a notice before and after. The client asks to confirm.
- **Fork** any editor or owner fetches a snapshot design (0 rows) and opens it
  as a new private workshop through the existing fork endpoint.
- **Roles** owner HTTP actions `/role` (editor or viewer, never the owner) and
  `/transfer` (a member becomes owner, the old owner becomes editor). Each is
  one write of `room-members-v1`, checked again on the server. Open sockets of
  the changed members keep their connection: the attachment role changes in
  place, so the next command already meets the new role, and the socket gets a
  `member` message to update its controls. We picked this over closing the
  sockets because the server check is immediate either way, and a reconnect
  would replay queued edits under a role the client has not learned yet.
  Reconnect accepts a changed role for the same participant.
- **Tests** fake storage and fake sockets only. No live room.
