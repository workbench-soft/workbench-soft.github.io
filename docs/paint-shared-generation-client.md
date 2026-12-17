# Paint P17/P18/P25: durable V3 client generations

The experimental V3 session checkpoint command requires an explicit
`enableCheckpoints: true` option. The separately gated coordinator enables
it only for version-management opt-in. The Worker generation binding
remains default-off.

The producer uses the receiver's verified **raw** projection and effective
layer metadata. It stages only bases with raster operations (unchanged
bases and existing mask/original assets are reused). It constructs a
fresh epoch with exact live layer and composition adjustment entries,
without rendering/baking corrections or mutating the old Yjs document.
Both the client and Worker admit the candidate against the exact basis;
the Worker independently compares the reconstructed raw pixels.

The member-scoped IndexedDB journal upgrades additively to version 5.
Ordinary correction/raster commands and generation requests use mutually
exclusive transactions. The generation entry contains the original basis,
fresh document and immutable request ID. Before transmitting, the client
checks authenticated membership/revision and uploads only missing staged
assets. Lost responses retry the exact request ID and bytes; if the server
has advanced, receipt lookup does not upload old assets again.

The receipt is persisted separately from publication. Adopting a verified
newer canonical checkpoint atomically clears both author-local histories
and the acknowledged generation entry. Unacknowledged regular edits or
generation requests block the handoff instead of being silently removed.
A newer-epoch membership is only persisted after the canonical projection
is saved and attached; recovery can read the already saved newer checkpoint
if a crash occurs between those transactions. Explicit reconnect/resume
refreshes membership, negotiates the new epoch and opens a fresh receiver.

Tests cover ownership, cross-tab exclusion, exact receipt matching, old
epoch rejection, raw-pixel and correction parity, lost-response replay,
crash-window recovery and continued editing/Undo in the new epoch.

The separately gated `enableRestores: true` session capability lists the
retained generation for authenticated members. A restore is explicit:
the selection binds the retained epoch and revision and the current epoch
and revision. Before staging, the client rechecks that exact listing,
admits the authenticated historical snapshot, and verifies its dimensions,
layer count and asset bytes (including correction masks). Only writers can
restore. The retained projection supplies the raw pixels and editable
corrections; the current canonical state is the request precondition and
recovery basis. The journal stores both bases and the exact request with
`retainPrevious: true`; recovery re-admits both snapshots and retries the
same request ID and bytes. The Worker independently verifies the retained
artwork and retains the superseded current state. Viewer listing is
read-only.

The existing Project versions dialog supports V3 when the coordinator is
explicitly configured with `enableGenerations: true`. The browser build
requires both `PUBLIC_PAINT_ENABLE_V3=true` and
`PUBLIC_PAINT_ENABLE_V3_GENERATIONS=true`; the Worker separately requires
its own V3 reservation and generation gates. No production flag value is
changed. Viewers can list the retained metadata; owners can checkpoint
and delete the previous copy; owners and editors can restore it. All
replacement commands require a ready session, no pending draft or active
editor gesture, and explicit confirmation. Restore and retirement forward
the exact current and retained revisions displayed by the dialog; a
changed selection requires refresh and confirmation again. Retirement
does not replace the current document. After a durable replacement
receipt, the initiating coordinator reopens the new epoch via the same
verified journal handoff. Failure to reopen preserves the membership
and journal for explicit recovery. Other participants must reopen.

The retained-copy export is available to any authenticated ready member
with no pending local changes. It verifies the exact selected revision,
private assets, and retained listing before detaching the live editor.
The previous version is attached read-only without a provider, using the
existing project export command. It cannot edit, restore, retire, or
write a canonical checkpoint. The original membership, current recovery
checkpoint and histories remain unchanged. Leaving the historical view
returns to the local project; explicitly resume the saved membership to
open the current version. A failed historical attachment leaves that
membership recoverable. Historical assets may be cached in the existing
member-scoped verified cache; the historical view is not persisted as a
separate project.

Saved shared projects exposes a pending generation as a separate
replacement draft. The original-copy action reconstructs the exact
journal basis, and the candidate-copy action independently reconstructs
the exact proposed update from verified local assets, even if the
service is unreachable. Both are read-only and never contact the
service or overwrite the canonical checkpoint. The candidate view
explicitly distinguishes local artwork from a confirmed server version.
The retry action resumes the saved membership using the existing exact
ID/bytes and receipt reconciliation; no replacement is rebuilt or
rebased. The dedicated discard action is intentionally unavailable for
an uncertain outcome. An already acknowledged request is handed off
through the existing canonical checkpoint transaction.

The V3 outcome lookup runs under the same serialized room queue as
commits. It verifies the exact request fingerprint, returns its durable
receipt if present, and proves non-acceptance only for irrevocably stale
preconditions within the complete receipt-retention window. Missing or
evicted receipts, access failures and unclassified conflicts remain
uncertain; a bare HTTP 409 is never a rejection proof. The local journal
binds the proof to the exact saved request. Discard requires explicit
confirmation of that request ID and deletes only the rejected entry;
its cached server checkpoint and histories remain unchanged. Reconnect
then admits the latest canonical state through the existing handoff.
Export both copies before discarding if their historical contents matter.

Resize admission and the existing Upscale integration are implemented
behind the experimental flags; see the [resize contract](../specs/paint-shared-v3-resize.md).
Physical multi-device acceptance and production enablement remain gated.
Focused browser tests exercise the actual dialogs with a presentation
fixture (including mobile, keyboard, focus and axe). Coordinator tests
use controlled service fixtures.

The authenticated browser suite also exercises V3 against the actual
Worker with a persistent SQLite Durable Object and private R2 emulation.
Independent browser contexts share and join through the editor, converge
exact rendered pixels after a raster stroke and a layer correction, and
verify the stored correction identity, author and recipe. The browser
fixture deliberately drops the first correction response after the Worker
commits it. Reopening the author’s saved membership retries the exact
request bytes, receives the original acknowledgement at the same server
revision, and restores Undo and Redo with exact rendered pixels in both
contexts. The owner then compacts the raster into a checkpoint, the editor reconnects and restores
the retained version after a new correction. After all clients close and
the Worker restarts, a fresh viewer in an independent 390 × 844 touch
context sees the restored pixels and recipe. Tapping color correction
shows the explicit view-only message. The suite also exercises the real Upscale action using deterministic model
output, retains and restores the editable original, and recovers a rejected
resize after the original writer's request is interrupted and another peer
commits a change. The test requires byte-identical request replay, a real
service rejection proof, independent original/candidate project downloads,
explicit candidate-only discard, unchanged peer pixels and fresh viewer
recovery after restart. This is collaboration evidence, not AI inference or
physical-device quality evidence. Both V3 gates are enabled only in the
test fixture. Physical multi-device testing and production rollout remain open.
