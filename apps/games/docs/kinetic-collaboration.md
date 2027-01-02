# Kinetic shared rooms

How people build one machine together in a Kinetic room.

Private invitations use the Games site in the app and the current site in a browser.
Only the room ID and the invitation fragment travel with the link.

The app handles Kinetic links delivered at startup or while it runs. It keeps
only the room and a valid private invitation. Android registers the exact
Kinetic editor path for links on the Games site.

If Games denies access, open a fresh invitation from the owner. Games reloads
the open room to try the invitation. Back skips the failed attempt. Opening
the same link again while the invitation is pending does nothing.

## Android membership

The Worker accepts native membership requests from the Android app origin
over HTTPS. The app sends the Android marker on a native POST and supplies a
bearer credential on return. New memberships return the credential in a
response header. Keep it in protected device storage and out of URLs and logs.

The socket handshake offers the protocol and the member credential separately.
The Worker selects only the protocol. The room registry checks the same roles,
revocations and connection limits as on the web. Android encrypts each room credential
with a Keystore key and stores it outside backups. The editor requests a fresh
socket handshake on reconnect. Phone acceptance is pending.

## Recovering saved commands

If a storage error blocks editing or running a machine, the next connection
as an editor or owner reopens the affected queue. It reads pending commands
for the same room and participant before sending them. The other queue stays
available if its storage is healthy.

A failed read leaves saved commands on the device. A command that did not
reach storage cannot be recovered from that queue.

## Restarting Android and moving rooms

After a phone restart, opening Games normally returns to the last active Kinetic
workshop. A link takes priority. Only the room or draft ID is saved for launch.
Leaving for the menu clears the return destination. A failed launch consumes
it once so a missing draft or revoked room cannot trap the next launch.

During Worker migration, the client keeps the same room and waits for the
replacement connection. Messages delayed by mission loading belong to the old
socket and cannot change the restored workshop. The Worker restores the last
durable checkpoint paused. Progress after that checkpoint can be lost.
Clients with changed roles or exhausted frame credits reconnect before play.

## Room rules

The owner of a private workshop sets three rules under **Room access**, each
to **All editors** or **Owner only**:

- **Run controls** run, pause, resume, step and speed.
- **Design reset** reset the shared blueprint.
- **Mission change** pick another mission or the sandbox.

Editors and viewers see the same rules read-only. A control the rules forbid
stays disabled and says why. The room checks every command on the server, so a
raw WebSocket message from an editor is refused with the same reason.

Public rooms by link have no owner, so every visitor edits and runs.

## Presence and edit leases

Each player sees which parts others have selected or drag. A claimed part gets
an outline in that player's colour and a badge with a shape and two letters,
so the claim reads without colour. A dragged part has a solid outline, a
selected one a dashed outline.

- **Labels** players show as "Player 1", "Player 2" in join order, in your
  language. The same participant keeps one number across tabs.
- **Soft lease** select a part another player holds and a notice says
  "Player 2 is editing this part". You can still edit it; the room settles
  clashes by revision.
- **Expiry** a claim lasts 8 seconds after its last refresh. Clients refresh
  every 4 seconds while something stays selected, so a closed tab frees its
  parts within 8 seconds.
- **Viewers** show what they select but cannot hold a drag lease.
- **Cost** presence is never written to room storage, and each socket sends
  at most one claim every 150 ms.

## Modes and rounds

Rooms made before modes existed are free co-op. Specialization, turn and
competition modes keep their own mode record with the round and the turn, and
refuse a command for an ended round before the room rules run. The room rules
then check the role and what the owner left to editors.

- **Host** a public room has no owner, so the host role stays with its player
  through a reload or a server restart. After 30 seconds away it passes on.
- **Next round** Rematch repeats a competition. New round opens the campaign,
  and the host may pick another mission until the round starts.
- **Competition** each player builds in their own machine and tests it with
  Submit attempt. The panel draws the plan of a machine that a rival shared,
  and of every machine after the round.
- **Checks** the `catalogue` browser shard plays all four modes to the end.
  `scripts/kinetic-modes-acceptance.ts` repeats the matches with a Worker
  restart, and `scripts/kinetic-modes-load.ts` runs 12 members in each mode.

## Reconnect and stale messages

A reconnect never lets the old connection change the room on screen. Each
socket's handler drops every message once a newer socket replaced it
(`src/kinetic/socket-messages.ts`).

- **Resume** after `welcome`, a client MAY send
  `{t:'resume', v:1, lastRev, pending, snapshot?}` with up to 32 command IDs.
  The room answers `{t:'receipts', v:1, rev, receipts, horizonRev}` from the
  edit, run and transport receipts it already holds. Each receipt is
  `committed` with its revision, or `unknown`. The answer writes no storage,
  and a viewer gets no receipts (`worker/machine-room-resume.ts`).
- **Horizon** `horizonRev` is the oldest expected revision the member edit
  journal still covers. An unknown command built at or after it never
  committed. One built before it is ambiguous and needs explicit recovery.
- **Snapshot** `snapshot: true` asks for a fresh room snapshot on that socket.
- **Frames** frames carry the run, control revision, frame number and the
  round ID of the room's round record. The client drops a frame from another
  round, run or control revision, and a frame that isn't newer. After a gap in
  frame numbers it applies nothing, asks for a snapshot and resumes from it;
  if no snapshot comes, the stream watchdog reconnects
  (`src/kinetic/run-frame-filter.ts`).
- **Rounds** once connected, a snapshot from an older round sequence than the
  one on screen is dropped.

## Offline outbox

Each participant keeps up to 32 design edits per room in an ordered IndexedDB
queue (`src/kinetic/outbox-queue.ts`). The client sends one at a time and
keeps each until the room's durable answer and the matching snapshot arrive.

- **What queues** moving, rotating, deleting, placing by drop, connecting and
  disconnecting single parts MAY queue behind an edit in flight. Group, history,
  fragment and placement actions still wait for the queue to empty.
- **Concurrent placement** independent placements can share a source revision,
  but a second placement that would overlap an already accepted solid is
  refused as a conflict; it consumes no inventory, revision or receipt.
- **Rebase** a queued edit expects the revision right after its predecessor.
  When the predecessor lands at exactly that revision, the next edit keeps it;
  otherwise the room answers a conflict.
- **Conflicts** a refused edit and every edit behind it become drafts under
  **Saved rejected edits**, marked as queued behind a refused edit. They are
  not sent again by themselves.
- **Reconnect** the client sends `resume` with every waiting command ID. A
  committed command settles, an unknown one built at or after `horizonRev` is
  sent again, and an older unknown one becomes a draft with an explanation.
  Without an answer in 3 seconds (an older Worker) the client replays the head
  command exactly, as before.
- **Status** the save status shows how many edits wait to send.
- **Upgrade** a single pending command saved by an earlier build reads as a
  queue of one.
- **Not yet** new edits are refused while the socket is closed; edits queued
  before a disconnect or a reload stay and send after reconnect.

## Room activity

**Room activity** under **Your edit history** lists the last 32 edits: who,
what and when. People show by their place in the room list and their role,
such as "Member 2 · Editor", and your own edits read "You". Nobody sees
another person's internal id. The list rides on the edit the room already
saves, so it costs no extra storage writes.

## Named snapshots

Type a name of up to 40 characters and press **Save snapshot**. The room keeps
the 8 newest and shows who saved each one and when. Saving and restoring follow
the **Design reset** rule, so the owner may keep them to themselves.

- **Restore** asks you to confirm, then tells everyone in the room before and
  after. The room first saves the current design as "Before restoring …", so
  later work stays recoverable. Restoring is refused while the machine runs.
  A snapshot of another mission also needs the **Mission change** rule.
- **Open as new workshop** copies the snapshot into a new private workshop you
  own, and leaves the shared room as it is.
- **Undo** entries that a restore overlaps turn blocked rather than rolling
  anyone's edit back.

## Roles

The owner manages each person under **Participants**:

- **Make read-only** turns an editor into a viewer. **Allow editing** turns
  them back. The change applies to their next command without a reconnect,
  and their controls update with a notice.
- **Make owner** hands the room to another member after a confirm. You stay in
  the room as an editor.
- **Revoke** removes a person and disconnects them.

The owner's own role never changes from the list, so the room always keeps one
owner. The room checks every change again on the server.
