# Paint P25: whole-composition rendering foundation

This checkpoint implements the post-composition renderer for the mandatory whole
visible composition target. The source for the adjustment is the already blended
visible layer stack, including each layer's own correction stack. It is not a
loop applying one recipe to every layer independently.

The renderer validates an ordered correction stack and document dimensions,
stages an independent result, uses the existing bounded 65,536-pixel region
scheduler, and checks a caller-supplied document revision guard before and
between tiles. Disabled records avoid pixel reads. The source layer canvases,
blend modes, alpha, history and current display are not modified.

This is an engine foundation, not a user-facing composition adjustment release.
It is intentionally not connected to the editor or generated optional renderer
yet: document-level history, project/recovery serialization, preview target
selection, export parity, and authorized shared editing must use the same
document adjustment state before Apply is exposed. Do not emulate a composition
correction by baking a merged raster or changing every individual layer.

The regression tests exercise the render ordering, correction of the resulting
RGBA, disabled records, invalid dimensions and stale-target cancellation. The
test surface is a controlled compositor fixture; browser blend-mode fidelity,
real-device timing and production acceptance remain open.

## Portable and recovery metadata contract

A composition adjustment is independent of layer corrections and original
raster surfaces. Project version 3 is reserved for documents with an explicit
top-level `compositionCorrection` stack. It uses the existing version-3
adjustment record schema (one to eight unique stable IDs, ordered recipes and
enabled flags). The whole-composition target rejects selection masks; feathered
selection adjustments remain layer-owned.

`encodeCompositionProject` accepts the existing version-1 or version-2
portable/recovery payload and preserves all layer and raster references. With
no composition stack it returns that payload unchanged. With a stack it
validates and clones the recipes so later edits cannot rewrite a saved
checkpoint. `prepareCompositionProject` validates the version and stack before
returning the legacy raster payload, independent layer corrections and the
document stack separately. Existing raster admission remains mandatory.
Each current, baseline, undo and redo recovery entry can carry its own
validated stack, including disabled records; no preview images are persisted.

The editor must still capture and restore the stack in every document
snapshot, clear it on a new document, preserve it through dimensions changes,
and render it after layer blending during redraw and export. Do not enable
version-3 saving or opening in the live editor until all those paths honor
the same stack. The current raster-only reader rejects version 3 rather than
silently displaying an unadjusted document.

The codec regression tests cover legacy compatibility, JSON and structured
clone roundtrips, independent layer masks, disabled adjustments, snapshot
isolation, malformed metadata and the legacy reader's version gate. They
do not establish a shipped editor save/reopen or history workflow.

## Document snapshot and history transaction

The typed `DocumentSnapshot` contract now carries optional composition
correction metadata. `createCompositionCorrectionSession` prepares a candidate
snapshot without changing its layers or allocating replacement source rasters.
It shares stack admission with the portable project codec and staged
composition renderer. Selection masks remain layer-owned.

The session accepts the editor's current-target guard and a staged renderer.
Apply clones and validates the proposed recipes, skips identical settings,
rejects concurrent Apply, and rechecks the guard after preparation. Cancel
invalidates a pending render; a preparation failure leaves the original
snapshot and history untouched and may be retried if the target is still current.

Publication is a synchronous atomic port: the editor must install the prepared
display and candidate stack, advance its revision, and remember the previous
snapshot exactly once, or restore the original state/display on failure.
The regression fixture uses the existing document history engine rather than
a second adjustment history. It proves Undo/Redo, removal, raster identity,
draft isolation, no-op, cancellation, stale revision and retry behavior.

The live editor capture/restore/reset adapters and redraw/export paths still
need to use the new snapshot field and transaction port together. No version-3
project is admitted to the live editor, and no composition Apply entry is
exposed by this slice. The runtime bundle remains unchanged.

## Composition target and preview capture

The engine now plans edit, append and duplicate operations against a validated
snapshot of the document correction stack. New adjustments use stable
version-three records, existing record identities survive editing, and a
full stack or invalid index is rejected before preview allocation. The draft
recipe is independent of the captured metadata. Neutral new adjustments
remain a no-op.

The capture helper stages the actual visible composition with enabled
preceding records only, preserving source layers and excluding the selected
record and subsequent records. It then downsamples to a maximum 512-pixel
side for the existing draft preview, Auto and scopes. Revision guards apply
before rendering, between render tiles and before returning the pixels. Both
temporary canvas backing stores are released when capture finishes or fails
after staging. This deliberately reuses the full-resolution compositor for
correct blend order and masked layer corrections; latency and memory at the
8-million-pixel boundary still require measurement.

Direct regressions cover stack prefix, identity, capacity, neutral edits,
preview dimensions, compositing order and stale capture cleanup. This slice
does not yet expose the composition target in the React panel or change live
document capture, project recovery, export or shared editing. It introduces
no startup bundle dependency. These integration and release gates remain open.
