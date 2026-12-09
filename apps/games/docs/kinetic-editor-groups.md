# Kinetic W07: multi-selection and atomic group movement

## Release notes

This U03 slice adds local multi-selection and one authoritative operation for
moving selected parts together. It covers Shift selection, box selection,
keyboard and touch alternatives, drag cancellation, shared-room conflicts and
durable recovery. [Group duplication and deletion](kinetic-editor-group-actions.md)
and [author-specific Undo/Redo](kinetic-editor-history.md) build on this selection.
[Atomic arrangement and rigid rotation](kinetic-editor-arrange.md) extend these
controls. W07 remains partial for remaining endpoint and simulation tools and
the complete project/device acceptance gates.

## Selecting parts

Use the Select tool to click a part. Shift-click adds or removes an editable part.
Clicking a member of an existing group keeps the group and makes that part the
primary part. Drag empty space to replace the selection with unlocked parts whose
visible projected bounds intersect the box. Shift-drag empty space adds those
parts to the current group. A plain empty click clears selection; a Shift empty
click leaves it unchanged.

The Inspector provides an equivalent native interface:

- **Select multiple parts** opens a checklist with wrapping, labelled checkboxes.
  Space toggles the focused checkbox; tapping a row also toggles it.
- **Select all editable** selects all unlocked parts. Ctrl+A or Cmd+A does the
  same when the canvas has focus and canvas shortcuts are enabled. Text fields
  retain their ordinary select-all behavior.
- **Clear selection** clears the set. The count and primary part are announced
  through the selection summary.
- **Select a placed part** deliberately returns to single selection, including
  locked mission fixtures. A locked fixture is inspected alone and cannot enter
  an editable group. Its checklist row is disabled and labelled as locked.

Checkboxes keep their DOM identity and focus across peer snapshots. The checklist
uses the existing Inspector scroll area, including compact bottom sheets. Selection is local and transient. Use **Group selection** to save
membership with the blueprint.

Long workbench notices remain visible in their reserved band. Tab can focus the
notice, with an inset focus outline, and the native scrolling keys reveal any
overflow without changing the selection or submitting an edit.

## Saving a group

Shift-click or box-select editable parts. Right-click one of them and choose
**Group selection**. From the focused canvas, Shift+F10 opens the same menu.
In **Build & edit**, you can enter a name before grouping. Right-drag still pans
or orbits.

Click a grouped part or choose its group in **Saved groups** to move, rotate or
duplicate the assembly together. Choose **Edit one member** in that panel, use
the part picker, or Alt-click on the canvas to transform a part on its own.
Choose **Ungroup** in the context menu or Inspector to keep the parts and remove
the grouping.

Groups save with shared blueprints and local projects, including backups.
Undo and Redo in a shared room apply to grouping and ungrouping. Parts can
belong to one group at a time. Delete a member and the remaining parts keep
their group as long as two remain. A complete group stays grouped when duplicated
or pasted.

## Moving a group

Drag any selected member to move the whole group. Arrow keys move the group by
10 world pixels; Shift+Arrow moves it by 1. The Inspector's directional controls
move it by 10 pixels. One gesture produces one durable command and one committed
room revision. Original angles, settings, relative positions and every link
record are preserved; unselected parts remain unchanged.

Grid and mechanical snapping calculate one displacement from the dragged primary
part. Other selected parts are excluded as mechanical snap targets. A common
world-bound displacement limit keeps every selected center within -8192 to +8192
without independently clamping members. At a world edge that common limit can
take precedence over the requested grid position. Existing run validation still
checks external mechanical connections after movement.

Group movement requires a connected editable membership, an advertised group
movement capability and the **Edit** phase. Reset a paused, completed or timed-out
simulation before moving a group. Read-only selection remains available through
the Inspector. Disabled movement controls explain the applicable restriction.

Properties, signals and pose outputs describe the primary part. Precise numeric
editing, settings and connection mutations require a single selected part.
The Arrange selection panel provides atomic alignment, distribution and rigid
group rotation; R and Shift+R rotate a group together. Duplicate and Delete
operate on the entire group through the
[group-action controls](kinetic-editor-group-actions.md). Handlers recheck current selection,
so keyboard shortcuts or stale callbacks cannot silently mutate only the primary
member of a group. Choosing the Link tool returns to the primary part; the
existing single-picker workflow for choosing a second connection endpoint remains
available.

## Pointer and camera controls

| Input in Select mode         | 2D                   | 3D                      |
| ---------------------------- | -------------------- | ----------------------- |
| Left drag a selected part    | Move the selection   | Move the selection      |
| Left drag empty space        | Box selection        | Projected box selection |
| Shift-click a part           | Add/remove selection | Add/remove selection    |
| Shift-drag empty space       | Add to selection     | Add to selection        |
| Right drag                   | Pan                  | Orbit                   |
| Middle drag                  | Pan                  | Pan                     |
| Pan tool / H, then left drag | Pan                  | Orbit                   |

Shift no longer competes with group selection as an orbit modifier. Pan, orbit,
zoom and Reset view retain selection. **Fit selection** includes every selected
part in both views. The same selection outlines appear with the Canvas fallback
and accelerated 3D rendering.

Escape, pointer cancellation, lost capture, blur, resize, view/tool changes,
zooming, two-finger gestures and connection loss cancel an active preview. A peer
change to any selected base or a simulation/mission change cancels the entire
group preview. Unrelated peer edits preserve it. Deleted members are removed
from selection and cannot be resurrected by a late pointer release or additive
box completion. Cancelling does not submit a partial move.

## Authoritative and recovery contract

The additive operation uses the existing version-1 durable envelope:

```json
{
  "t": "edit-command",
  "v": 1,
  "commandId": "aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa",
  "expectedRev": 42,
  "edit": {
    "t": "translate-parts",
    "bases": [
      { "id": "drive", "kind": "gearDrive", "x": 400, "y": 300, "a": 0 },
      { "id": "gear", "kind": "gearSmall", "x": 456, "y": 300, "a": 0 }
    ],
    "dx": 10,
    "dy": -1
  }
}
```

The Worker validates a dense set of 1–240 distinct valid IDs and full canonical bases.
Every member must still exist, be unlocked and match its original pose/settings.
Deltas must be finite and bounded; every resulting position must remain within
the world. Invalid members, stale revisions/bases, disallowed phases and no-op
moves reject the entire command before mutation. Raw legacy group messages and
unauthenticated group envelopes are refused.

The existing serialized room commit writes the full design, one new revision and
the participant-scoped receipt together before publication. Fingerprints include
both deltas and canonical bases sorted by ID; old-operation fingerprints remain
unchanged. Ordinary messages retain their 4096-character ceiling. Only a fully
validated group envelope can use the larger 131072-character ceiling. Larger
payloads consume the existing edit quota before parsing; viewer and over-limit
requests reject early, and valid large groups are charged once.

Snapshots continue to advertise `editProtocol: 1` and add
`editCapabilities` containing `"translate-parts"`. New clients require that capability for
group submission and replay. A pending group command remains saved while the
capability is unavailable. Recovery resends the exact original envelope without
rebasing it; a lost acknowledgement returns the original receipt without moving
the group again. The local outbox clears only after both receipt and corresponding
authoritative state. Conflict drafts remain available for review; users explicitly
reselect and move the current parts instead of silently replaying altered bases.

No room, blueprint, IndexedDB or edit-protocol version migration is required.
The receipt journal remains a recovery mechanism, not undo history. Shared pure
translation rules remain reusable by local-workshop adapters.

## Verification and remaining acceptance

Baseline main is `0b48a64b4da342b5b444d6eb57a8d7a318ae3382`. Local validation passes
**287 files / 1,909 tests**, client and Worker type checks, strict lint, repository
formatting, both architecture checks and the production build. The local Kinetic
entry script grows from 443,015 to 451,711 bytes (+8,696, 1.96%); gzip grows from
114,800 to 117,513 bytes (+2,713, 2.36%). No new dependency is introduced.

Focused automated checks cover canonical validation, maximum target/payload sizes,
legacy fingerprints and caps, whole-group bounds, failed storage, actor receipts,
restart replay, conflicting peers, phase changes, selection reconciliation,
cancellation, common snapping and capability loss. Browser acceptance observes
every authoritative snapshot and requires all-old or all-new poses, one durable
group envelope and one revision, with exact peer agreement.

The group browser suite extends the existing W07 production runner, using public
controls, native mouse/keyboard/touch input, locked fixtures, 2D/3D selection,
Inspector focus, six target viewport sizes and a 390×360 short view. Screenshots
and exact deployed-source evidence are recorded in the W07 status ledger after
the release gates complete.

Chromium touch and short-viewport emulation do not establish physical-device or
screen-reader acceptance. Manual assistive technology, 200% browser zoom, 400%
reflow, real GPU/input latency and the complete 30-part keyboard/touch and
100-part project/group/history scenarios remain open. W07/W02/W09/PRG-S02 and
W10/PRG-S08 retain their broader scope.
