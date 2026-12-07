# Paint P25: negotiated client projection for correction rooms

The [gated v3 service](paint-shared-correction-service.md) now has an
explicit client adapter. It supplies the v3 request header for every
request (including private asset access and tickets) and negotiates the
`paint.v3` socket subprotocol. Version 1 and 2 callers remain unchanged.
The asset identity domain and verified immutable cache are shared with v2.

A receiver admits a durable state or the next consecutive revision into
a temporary Yjs document, checks room identity, member, generation and
immutable raster metadata, and verifies newly referenced resources. It
prepares the entire canvas projection before publishing anything. An
invalid mask, missing asset, stale/gapped revision or cancelled operation
cannot replace the last accepted document. A full canonical Yjs snapshot
is returned alongside the projection for later recovery persistence.

Correction-only edits reuse the existing source pixel buffers rather than
replaying or baking the raster. Unchanged correction stacks can be reused
as read-only projection metadata. Layer masks are restored with the exact
geometry and feather coverage from immutable resources. The explicit v3
surface preparer validates and clones both the layer and whole-composition
stacks before allocation and keeps original raster pixels authoritative.
Clearing a stack removes its projected metadata without altering pixels.

The preparation helpers are not yet attached to the live editor lease or
the persistent room/session controller. Production v3 reservations remain
disabled. Write-side staging, author-local undo/redo, durable offline
queues, generation equivalence and actual multi-browser rendering
acceptance are still required before enabling v3 rooms in the UI.

Regression tests cover actual Yjs state/delta replay, canonical snapshot
recovery, exact mask and raster preservation, cancellation, corruption,
revision gaps, explicit negotiation and legacy asset transport. The
canvas-surface test uses the existing canvas fixture; it is not a physical
device or a real-browser rendering acceptance run.

## Verification checkpoint

[Branch CI 47778532251](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47778532251)
passed 47 tests across 14 suites, Astro type checking and changed-file
lint and formatting. The source and test modules are at most 93 physical
lines. The temporary verification workflow was removed before merging.
