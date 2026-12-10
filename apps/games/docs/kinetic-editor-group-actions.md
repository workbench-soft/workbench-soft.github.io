# Kinetic W07: duplicate and delete a selection

## Using group actions

Select two or more editable parts, then choose **Duplicate selection** or
**Delete selection** in the Inspector. Shift-click, box selection and the
Inspector's **Select multiple parts** checklist all use the same selection.
The checklist and action buttons work with a keyboard or touch input.

Duplicate creates one copy of every selected part. All copies use the same
offset, normally 24 world pixels right and down, preserving relative positions,
angles and instance settings. Near a world boundary the common offset is reduced
to keep every copied center in bounds. A selection spanning the entire available
range can be copied in place. Original parts and connections remain unchanged.

Connections are copied only when **both endpoints are selected**. Copies retain
the connection's type, direction, rest length and named port, including air hoses
and SET/RESET inputs. They receive fresh part and connection IDs. A connection
from the selection to an unselected part is left attached to the original parts;
the copied mechanism does not acquire a connection to that external endpoint.

Right-click a part or saved group on the board and choose **Delete**. Right-clicking
inside a multi-part selection applies the action to that selection. Deletion takes
effect without a confirmation dialog. It removes every selected part and every connection touching those parts,
including connections to unselected parts. Unselected parts remain in place.
With canvas shortcuts enabled and the canvas focused, **Delete** and
**Backspace** perform the same group action. To duplicate using only a keyboard,
focus **Duplicate selection** and press Space or Enter. Text fields retain their
ordinary editing behavior.

The existing single-part buttons remain available for a single selection.
Group rotation, precise numeric edits, settings and connection changes still
require returning to a single selected part.

## Confirmation, selection and Undo

In a shared room, each accepted group action is one transaction, one revision and
one author-history step. Use Undo or Redo in the editor bar or Inspector to reverse
the complete operation. Undoing deletion restores all removed parts and incident links with
their original IDs, order, settings and rest lengths. Redoing duplication restores
the same copied IDs and connections rather than creating another set.

The copies become selected after the room acknowledges the saved operation and
the matching authoritative design has arrived. Until then the original selection
stays visible. If you intentionally change your selection while waiting, a late
acknowledgement does not replace that newer selection. Deleted IDs disappear from
the local selection when the authoritative design arrives. Another participant's
selection is never changed.

Selection remains local and transient. Reloading a page recovers its saved
pending edit without reviving an old selection intent. History reconciles the
current selection with the resulting design; it does not restore camera or panel
state. See [Undo and Redo](kinetic-editor-history.md) for shared-room author isolation,
conflicts, retained-history limits and shortcuts.

## Local projects

The same group actions work in a local project, using its existing saved-revision
storage and domain validation. One complete group action creates one saved project
revision. Copies become selected only after the local transaction and design
application succeed. A failed or conflicting write does not select unsaved copies;
the project's existing recovery flow retains the attempted edit.

Use **Undo** or **Ctrl+Z** (**Command+Z** on macOS) in an open local project
when deletion is its latest saved edit. Undo restores the parts, connections and
saved groups together. Use **Show saved revisions** and **Restore saved revision**
in Local projects to recover an earlier design or after reopening the project. See [Local projects](kinetic-local-projects.md) for saved
revision limits, conflict recovery and offline preparation.

## Availability and complete failure

In a shared room, group actions require a connected owner or editor membership, supported room
capabilities, available local edit storage, no pending command and the **Edit**
phase. Reset a running, paused, completed or timed-out simulation before editing.
In a local project they require an open saved project, ready local storage and
the Edit phase; no room membership or network connection is needed.
The controls explain the current restriction. Locked mission fixtures can be
inspected and used as connection endpoints, but cannot enter an editable group.

The whole action is refused if any selected part is missing, locked or changed.
Duplication also checks the complete resulting part inventory, 240-part and
240-connection limits, per-type connection budgets, workspace bounds, physics
resource limits and the copied connections' validity. A mission cannot gain
extra inventory through duplication. Custom mechanical settings remain limited
to Free workshop. A partial selection that leaves an invalid mechanism cannot be
copied by silently removing its internal links.

No part of a refused group action is applied. An unrelated invalid draft
connection is not repaired or reinterpreted by copying a valid group. Review the
selection, free the required inventory or connection budget, correct the indicated
connection, or reset the simulation as directed by the control's explanation.

## Collaboration and recovery

The room advertises the additive `group-actions` capability. The version-1 durable
envelope carries `delete-parts` with full original part bases, or `duplicate-parts`
with those bases, a fresh part-ID list paired by index, and one `dx`/`dy` offset.
The server copies internal links from the authoritative design and allocates
their fresh IDs. It never trusts a client-supplied replacement graph.

The server rechecks authentication, permissions, phase, revision, original
settings and every domain limit. Raw legacy bulk messages are refused. Validated
bulk envelopes share the existing 131,072-character ceiling; ordinary messages
retain their 4,096-character ceiling. Existing rate limits remain in effect.

Design, revision, actor receipt and author history are saved together before
publication. A failed save exposes no partial group. A lost acknowledgement is
recovered by resending the exact original command ID, bases, destination IDs,
offset and revision. Its receipt returns without applying the action twice.

If capability support disappears, the pending command remains saved until
support returns. Conflicting or rejected drafts remain available for review.
Retry never silently substitutes a newer selection or revision; select the
current parts and explicitly choose the desired action again. The server's
existing author-history conflict rules protect intervening peer work.

This additive edit uses the existing blueprint, room, IndexedDB, edit protocol
and history schema versions. It does not change physics or the replay engine.
Clients without the capability keep their existing single-part editing behavior.

## Verification and remaining scope

Shared-domain tests cover exact settings and connection preservation, malformed
payloads, stale bases, locked parts, bounds, inventory and connection limits.
Worker tests cover atomic persistence, restart, lost acknowledgements, failed
storage, author history, conflicting peers, phase and message admission.
Browser acceptance uses native keyboard and touch controls, independent peers,
complete Undo/Redo, retained copy IDs, capability loss and six responsive sizes.
Release evidence is recorded in the
[W07 status ledger](../../../specs/kinetic-studio/08-status.md).

W07 remains partial. Clipboard, alignment/distribution, remaining endpoint and
rotation tools, library discovery, simulation step/speed/trace/replay and complete
project scenarios retain their own scope. Physical devices, screen readers and
actual browser zoom/reflow require independent manual acceptance; automated
Chromium touch and viewport checks do not establish those results.
