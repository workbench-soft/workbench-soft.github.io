# Paint P25: gated version-three service transactions

This increment connects the [v3 correction contract](paint-shared-correction-v3.md)
to the existing real room commit, authorization, receipt, asset and restart
pipeline. It is intentionally **disabled for new production reservations**:
the service only reserves v3 when its environment explicitly sets
`PAINT_ENABLE_V3=true` and the request declares document version 3.
Production deployment configuration has not been changed.

V3 HTTP requests explicitly send `X-Paint-Document-Version: 3`.
The socket negotiates `paint.v3` with the existing origin-bound one-use
ticket. A legacy client cannot redeem an invitation to the new format or
receive a v3 socket state. Existing v1/v2 reservations and routes retain
their original behavior. Disabling new reservations does not destroy or
prevent negotiated access to existing v3 rooms.

The durable commit pipeline runs the existing raster/layer transition
checks and the v3 correction transition against the authoritative document.
Correction commands change exactly one target, require the captured
revision, preserve actual raster and layer item identities, and bind the
edit author to the current authenticated writer. A durable per-epoch
edit identity entry is committed atomically with the new room document
and the existing request receipt. New transport IDs cannot reuse an old
correction edit ID, and exact request retries return their original receipt.
The room's existing operation and asset-history budgets also cover
correction edits. Clearing an adjustment retains its history marker.

Feather masks use the existing geometry-bound immutable RGBA domain.
Before publication, the Worker checks every newly referenced correction
mask against its private R2 metadata/checksum and streams the bytes to
verify zero RGB and exact coverage length. Assets remain pinned for the
epoch's history even after an adjustment is cleared. Peers receive
updates only after the same durable storage confirmation as raster edits.

Service integration tests exercise default-off reservation, explicit
version negotiation, access isolation, real private uploads, bad mask
rejection, stale revisions, viewer and author restrictions, mixed edits,
socket publication, durable retries, history asset pinning and restart.
The [negotiated editor](paint-shared-correction-editor.md) now attaches
correction sessions. [Guarded raster appends](paint-shared-raster-v3.md)
restrict ordinary V3 commit admission to one authorized, revision-bound
patch while client outbox and combined history integration remain gated.

Explicit resize and restore remain disabled for v3. The [lossless V3
checkpoint contract](paint-shared-generation-v3.md) and retained-generation
reads are available only behind a separate default-off experimental binding;
client generation handoff and history invalidation remain required. Same-epoch log folding uses the existing
durable commit implementation. Do not enable production reservations
before those generation, client projection, author-local undo/redo,
offline recovery and real multi-device acceptance paths pass.

## Verification checkpoint

[Branch CI 47776644997](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47776644997)
passed the isolated service suite (53 tests), Worker build and Wrangler
dry-run, 26 focused browser-side contract tests, Astro type checking,
changed-file lint and formatting. The temporary workflow was removed
before merging. Production reservation remains disabled.
