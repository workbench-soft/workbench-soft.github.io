# Kinetic W07: author-safe undo and redo

## Release scope

This U03 slice adds saved, author-specific undo and redo for design edits. It
includes placement, part position/rotation/settings, deletion, individual link
removal, disconnection, connection creation, atomic group translation and
[group duplication/deletion](kinetic-editor-group-actions.md). One
reversal changes the complete original transaction in one room revision.

History belongs to the room and authenticated participant. A reload with the
same membership retains that participant's history. Other participants see and
use their own history. Edits made before a compatible room version started
recording history are not reconstructed.

## Resuming an attempt

When you reopen a paused local attempt, Kinetic restores the last saved
camera centre and zoom if the view belongs to that attempt. A new mobile
mission still opens with its parts and goals in view.

On mobile, rejoining a paused shared attempt keeps your saved view through
the return to Edit. If you join without a matching view, Kinetic frames
the mission once when you connect. You can then pan and zoom freely.

## Local mission reset

Choose **Reset mission** near the bottom of a local mission and confirm.
On short landscape screens it sits between feedback and simulation controls.
Cancelling leaves the design and its revision unchanged. The previous
design is saved as a revision and Undo restores it exactly. Later edits leave
the earlier design in Local projects' saved revisions. Undo does not restore
the camera. The operation does not clear earned campaign progress.

## Controls

In a shared room, rotating a part by 15° from the compact toolbar creates
one history step. Undo after deletion restores the part and its links.
Redo removes them again. Local projects use saved revisions for history.

Undo and Redo are available in the bottom editor bar and in the Inspector's
history section. The Inspector shows the next action, the retained step counts,
and why either action is unavailable. Both sets of buttons use the same guards.
The Inspector controls remain available in the short layout where an open sheet
hides the bottom bar.

With the canvas focused and canvas shortcuts enabled:

- **Ctrl+Z / Cmd+Z:** undo the current history step.
- **Ctrl+Shift+Z / Cmd+Shift+Z:** redo.
- **Ctrl+Y:** an alternative redo shortcut.

Text fields keep their native undo behavior. Shortcuts do not undo a room edit
while the user is typing. A button targets the step shown when it was rendered;
if that step changes before activation, the action refuses instead of silently
targeting a different edit.

New undo/redo actions require a connected owner or editor membership, compatible room
capability, confirmed local command storage, no pending edit and the **Edit**
phase. Use **Reset** to stop a run or leave a paused, completed or timed-out
simulation before using history. Starting an allowed reversal cancels an unfinished placement or
pointer preview before submitting the durable command.

## What a reversal preserves

Undo restores the affected entities from the original transaction. Redo applies
that transaction again. Part IDs, kinds, positions, angles and settings are
preserved. Restored links keep their IDs, rest lengths, direction and port roles.
Deleting a connected part and undoing that deletion restores its incident links
in the same atomic operation.

Existing entities stay in their current list positions. Restored entities return
at their saved indices; unaffected entities retain their relative order. Group
translation remains one step regardless of the number of selected parts. The
current local selection is reconciled with the resulting design; history does
not restore an old camera, panel layout or another participant's selection.

Every restoration must still satisfy structural, inventory and connection
rules. If the complete result is no longer permitted, the whole action refuses.
It never restores only some parts or silently drops links to make a reversal fit.

## Collaboration and conflicts

Unrelated peer edits remain in the design when you undo your own transaction.
A successful foreign edit that touches an affected part or connection blocks
overlapping retained history. Link changes also touch their endpoints, so undo
cannot remove a part another participant has just connected or erase their connection.
Legacy unreceipted mutations receive the same conservative conflict treatment.

That conflict remains even if the other participant later returns the object to
its earlier visible position. Comparing coordinates alone would overlook that
intervening edit. The server tracks the conflict and refuses the stale reversal.

Each action targets the current head of that participant's Undo or Redo stack.
Blocked steps are not silently skipped. A new effective design edit clears only
that author's Redo branch. No-effect edits do not add a history step. Repeated
undo/redo can therefore traverse an author's sequence while preserving unrelated
changes from other participants.

Simulation **Reset** retains the design history. Choosing a mission or replacing
the workshop's starting design clears it, including replacing the same mission.
Run/pause/reset actions, live switch events, simulation bodies and campaign
progress are outside design history and cannot be undone through these controls.

## Durable command and storage contract

The additive capability is `undo-redo`. Commands use the existing version-1
envelope and identify the original recorded transaction:

```json
{
  "t": "edit-command",
  "v": 1,
  "commandId": "cccccccc-cccc-4ccc-cccc-cccccccccccc",
  "expectedRev": 12,
  "edit": {
    "t": "history-undo",
    "id": "dddddddd-dddd-4ddd-dddd-dddddddddddd"
  }
}
```

Redo uses `history-redo` with the same target-ID contract. The server resolves
the target inside the authenticated actor's history and rechecks head identity,
revision, phase, conflicts and domain limits. Raw legacy history messages are
rejected. History commands retain the ordinary 4096-character message limit;
the larger group-edit allowance does not apply to them.

The room writes the design, next revision, participant receipt and history
journal atomically before acknowledgement or publication. Failed storage does
not expose an uncommitted step. The journal is stored separately as
`room-edit-history-v1`, with schema version 1, room revision/level and canonical
design identity. Missing history starts empty. Stale or invalid saved history
is discarded without changing the saved design, including after an incompatible
legacy writer advances the room.

The retained journal is bounded by **32 entries per author**, **128 per room**
and **512 KiB of serialized history**. Oldest entries are compacted first; large
transactions can reduce the number of retained steps. This is bounded editing
history, not an archival log or a named project snapshot.

Clients persist the original undo/redo envelope before sending it. Reload or
reconnect replays that exact command ID, target ID and expected revision. A lost
acknowledgement returns the original receipt without applying the reversal twice.
Receipt lookup precedes new-action revision and phase checks. The local outbox
settles only after the receipt and a covering authoritative state; its reconnect
watchdog remains active while that state is missing.

If the capability disappears, a pending command stays saved locally without
falling back to legacy transport. When support returns, the original envelope
can be retried. A rejected reversal is retained for review; retry never substitutes
the current history head or silently rebases the command. The user reviews the
current history and explicitly chooses Undo or Redo again.

Personalized snapshots contain only that recipient's history heads, labels,
counts and availability. Full inverse patches are kept on the server. Existing
operation fingerprints and the room, blueprint, IndexedDB and edit-protocol
versions are unchanged. The new journal has its own version and validation.

## Verification boundary and remaining W07 work

Release evidence, measured costs, exact deployed source and acceptance results
are recorded in the [W07 status ledger](../../../specs/kinetic-studio/08-status.md)
after the release gates finish. Worker reconstruction/storage-failure checks and
browser reload checks establish different guarantees and are recorded separately.

W07 remains partial. Clipboard, alignment/distribution,
remaining rotation/endpoint and library tools, simulation step/speed/trace/replay,
full project workflows and manual device/accessibility/zoom acceptance remain.
The wider N02 history activity panel and named snapshots retain their W09/W10
scope. [Local projects](kinetic-local-projects.md) use their own saved revision
recovery; these author-specific room controls do not infer a separate local Undo
stack.
