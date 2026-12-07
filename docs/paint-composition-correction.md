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

## Local document integration

The local editor now captures, restores and clears composition metadata with
its regular document snapshots. The portable project writer and recovery
encoder retain version 3 independently for each checkpoint. Opening a
corrected project preloads the optional renderer before adopting the document;
disabled stacks retain their recipes without triggering a pixel correction.

Live redraw uses the same post-blend adjustment function as staged
publication. Dirty regions are recomposited from the original visible layers
before correction in bounded tiles, avoiding accumulation. Applying an
individual layer correction also stages the composition-adjusted result.
Image export reads the live composited canvas. The sharing source rejects
composition metadata rather than dropping it; a shared room can still be
joined and the local snapshot restored on leaving.

The browser regression opens a version-3 fixture, verifies displayed color,
saves original raster data and adjustment metadata, edits a layer, exercises
undo/redo, reopens the saved project, and checks disabled and legacy states.
The separate whole-composition target selector and edit session UI remain
outstanding; this checkpoint supports local projects containing the metadata.

## Interactive whole-composition target

Choose **Whole visible composition** in the Color correction target selector.
The active-layer/selection option remains the default. Composition
adjustments affect the blended visible result, including locked visible
layers, without altering any layer's original pixels, opacity, visibility,
or lock state. The selection mask is not applied to the composition target.

The panel starts with a staged blend of the original layer stack and preceding
enabled composition records, then downsamples to its bounded 512-pixel preview.
The same manual controls, Auto, scopes, before/after, enabled state, ordered
record management and keyboard controls are available. Apply stages the full
composition and remembers one undoable edit; Cancel, stale document revisions
and failed preparation leave the document unchanged. Resetting the last
adjustment removes its composition stack and permits the legacy project format
when there are no independent layer adjustments. The target selector and
composition-specific descriptions are localized in all nine editor languages.

The local browser scenarios verify the two-layer blended preview, locked
layer preservation, apply/cancel, history, project roundtrip, record
duplication/reorder/removal and switching back to layer correction. Shared
composition corrections remain unsupported until authorized collaboration
metadata and rendering are integrated.

## Explicit raster baking

Baking is a deliberate, confirmed local command available for a clean draft
with saved adjustments. It processes the entire committed target stack,
including stored selection masks and disabled records (disabled recipes do
not affect pixels). Layer baking preserves the layer's identity, visibility,
opacity and blend mode; editable text and retained transform sources become
raster pixels. Other layers and any composition stack remain unchanged.

Composition baking flattens all visible layers and composition adjustments
into one raster layer. It is disabled if any layer is hidden or locked,
rather than discarding protected artwork. The new raster is staged by the
same bounded rendering pipeline used for Apply, then published through the
existing document restoration and history path. Undo restores the original
layers, pixels and adjustment metadata; Redo restores the baked raster.
Cancel does not change the document. A stale or failed staging operation
does not publish an edit. All confirmation and restriction messages are
localized in the nine editor languages.

Portable project save/reopen retains baked pixels without the baked
metadata; if no separate adjustments remain, the project is version 1.
History and recovery retain the pre-bake checkpoint within the ordinary
document history budget. Shared-room baking remains unsupported.
