# Paint P25: guarded V3 raster appends

The first synchronized raster contract accepts one nonempty sparse
patch for an ordinary visible, unlocked, nondeleted raster layer.
The client prepares an exact Yjs delta from the admitted canonical
snapshot and binds it to the current epoch, revision, author and
request ID. Existing corrections and original pixels outside the
patch are retained. The preparation does not touch the live editor,
send network requests or publish speculative pixels.

The isolated Worker applies the same value-level admission and
additionally verifies existing Yjs layer, metadata and operation
identities. An ordinary V3 commit must either be a guarded correction
or append exactly one new raster patch without rewriting old
operations or layer structure. Viewers and protected targets cannot
write; repeated exact requests return their durable receipt. V1/V2
remain unchanged.

A third commit is the [layer edit](../specs/paint-shared-v3-layers.md).
It changes the name, opacity, blend, visibility or lock of one layer,
or the layer order. It can also add one layer, delete layers or bring
them back. A merge is one added layer and 2 deleted ones in the same
commit. A deleted layer stays in the document as a tombstone, so Undo
restores the same layer. A new layer can carry its own correction. The
Worker refuses a layer edit when it also touches the
header, an existing raster operation or a correction. A locked layer
keeps its name, opacity and blend until it is unlocked.

A layer edit can also append one result: complete pixels for one
visible, unlocked layer, with its text or object record. Text, an
import, a stroke on text, a move, a rotation, a resize and each edit of
selected pixels use it. Inpaint, a Smart select move and Tilt Shift
use it too. The browser crops a result to the
pixels that change. The operation carries the ID of its request, and
the Worker refuses another author, an old revision or a second result.

A peer change stops an Inpaint run or preview and a pending Smart
select, says so, and keeps the room connected. The person runs the
tool again on the new pixels. Upscale replaces the
[generation](paint-shared-generation-v3.md) instead.

Tests exercise real Yjs patch preparation and correction preservation,
stale and viewer rejection, protected layers, and actual Worker
commit admission, exact retries and rejection of structural changes.
The [durable raster outbox](paint-shared-raster-outbox.md) shares the
existing receipt and checkpoint pipeline. [Combined history](paint-shared-combined-history.md) is now wired
into the session. [Canvas gesture integration](paint-shared-raster-gestures.md)
uses this guarded contract. Generation transitions remain required. The production V3 flags remain disabled.
