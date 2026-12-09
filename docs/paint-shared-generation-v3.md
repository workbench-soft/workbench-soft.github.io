# Paint P17/P18/P25: V3 generation checkpoint contract

The version-three service can validate a lossless, owner-authorized epoch
checkpoint when the **separate, default-off** experimental binding
`PAINT_ENABLE_V3_GENERATIONS=true` is supplied. Production configuration
and the V3 reservation flag are unchanged.

A checkpoint must advance exactly one epoch from the current revision.
The candidate contains fresh layer bases, no raster operations and no
deleted layers. The service independently reconstructs and compares raw
RGBA pixels (not color-corrected output), effective object metadata,
layer identities and authors. The live composition and layer correction
entries must match exactly: edit identity, author, ordered adjustment
records, recipe values, enabled state and immutable mask references.
Cleared adjustment tombstones may be compacted; they cannot become
new live adjustments during a checkpoint.

A writer may submit a fresh V3 generation with reason `restore` only when
an unexpired retained generation exists. The candidate must match the
retained version's raw RGBA, effective metadata, layer authors and exact
live corrections, rather than the current artwork. The request is still
bound to the current epoch and revision; viewers cannot submit it and
only the owner may discard the superseded current epoch. The same atomic
transaction retains the pre-restore current version by default, rebuilds
the carried correction ledger and records the idempotent receipt.

An explicit [V3 resize](../specs/paint-shared-v3-resize.md) admits a fresh
single-layer raster with different dimensions, under the same experimental
binding and revision guard. The writer must request retention. The original
editable artwork and private masks remain in the previous generation and
can be restored. The new raster carries no correction records because its
source is the rendered composition.

The existing atomic generation transaction stores the new snapshot,
idempotent generation receipt, retained previous epoch and pinned asset
manifest together. The new epoch's operation ledger also records each
carried live correction ID to prevent reuse after the next correction
edit. Both live and retained masks remain private and pinned while
referenced. Authenticated members can read the retained generation;
only the owner can retire it with a current-revision precondition.

A V3 generation event identifies its document version. Existing V2
sessions reject cross-version messages. An old V3 client stops editing
instead of applying newer-epoch updates over the old Yjs document or
clearing its saved history and drafts. The old local checkpoint remains
available for recovery. The [durable client checkpoint](paint-shared-generation-client.md) implements
checkpoint preparation, exact receipt replay and guarded epoch handoff.
With the existing experimental client flag enabled, the same Upscale
dialog confirms the raster replacement and reopens the new epoch after
the durable receipt. Saving still uses the original room, epoch and
revision captured when Upscale started. Previous-version restore brings
back the unflattened artwork and editable adjustments.

The browser test exercises the real editor and local Worker with a
deterministic upscale fixture. Physical multi-device acceptance remains
open. The generation binding stays disabled in production.

Real Worker tests cover author/recipe/mask/pixel changes, stale revision,
viewer/editor and legacy rejection, exact retry, socket publication,
retained read/retirement, mask pinning and restart. Client tests cover
generation-event shutdown and preservation of the previous checkpoint
and author-local history.
