# Kinetic shared rooms

How people build one machine together in a Kinetic room.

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
