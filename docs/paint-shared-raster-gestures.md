# Paint P25: shared V3 Canvas gestures

The optional V3 editor capability now enables brush, pencil, eraser,
rectangle, ellipse, line, arrow and fill on ordinary visible unlocked
raster layers for authenticated writers. Local selection and navigation
remain available. Text, retained raster objects, transforms and
structural changes still require separate versioned operation contracts.

At gesture start the editor captures the layer, epoch and revision.
The existing copy-on-write drawing path renders the interactive
preview. At completion, only changed raw pixel runs in the dirty
region are captured, and the original canonical document is restored
before the session publishes any durable change. A failed capture,
stale target or cancelled gesture cannot leave speculative pixels
installed. During an outstanding write the selected brush stays
selected, while another gesture is refused until the journal is clear.

A completed stroke is written to the authenticated member's IndexedDB
journal before any network refresh or POST. An unavailable network
therefore leaves an exact recoverable draft, including sparse inverse
pixels. Reconnection retries it unchanged; only a verified canonical
receipt installs the authoritative result. Mixed raster and correction
Undo/Redo uses the combined history pipeline. V1/V2 and local raster
commit subscriptions are unchanged. The V3 stroke handler is loaded
with the optional editor, outside local startup.

Automated regressions cover a network outage before delivery, stale
revision, viewer and pending command gating, and a real Chromium
pointer gesture with a held server response, a second blocked stroke,
correction preservation and Undo/Redo. The browser uses a controlled
service fixture rather than production credentials.

The conservative same-layer peer conflict rule remains. Real device
verification, [conflict recovery](paint-shared-conflict-recovery.md) acceptance, stroke presence, generation
transitions and the full P25 acceptance matrix remain required.
Production V3 reservations stay disabled.

## Opened projects

Layers of an opened project file accept strokes in v3 rooms. Such a layer keeps
an empty object record, for example `{ text: null }`, and still counts as plain
pixels. A lifted object and its source layer accept strokes too, since their
record only names the pair. A stroke on text or on a layer with a retained
original is saved as a [result](paint-shared-raster-v3.md), which turns the
text or the original into pixels.

## Smudge

Authenticated writers in v3 rooms can Smudge ordinary visible unlocked raster
layers. Smudge uses the same gesture stamp, bounded raster patch and replay
as the drawing tools. A zero-strength drag produces no history or write. The
authenticated local Worker regression checks exact editor convergence,
author-local Undo/Redo, viewer refusal and replay after an interrupted write.
V1 and V2 rooms still require a local project for Smudge. V3 physical staging
remains part of the rollout acceptance.

## Spot Healing

Authenticated writers in v3 rooms can use Spot Healing under the same rules as
Smudge. `scripts/paint-browser-v3-retouch-parity.mjs` checks one bounded write
per stroke, exact peer pixels, author-local Undo and Redo, and one exact replay
after an interrupted write. A viewer, a locked layer and a zero-strength stroke
send no write. V1 and V2 rooms still require a local project.

## Healing Brush

Healing Brush follows the same rules. Choosing a source stays in the browser and
sends no write. A stroke without a source paints no pixels and sends no write.
The source stays on its layer after a stroke, Undo, Redo and a peer edit.

## Smoothing, Dodge and Burn

These tools follow the same rules and pass the same room check, one tool at a
time.

## Clone Stamp

Clone Stamp follows the Healing Brush rules, with its own source. It copies from
the active layer only. V1 and V2 rooms still require a local project.

## Liquify Apply

The existing v3 raster writer receives a single sparse patch from the detached
Liquify preview. The opener captures the editable raw layer and the room epoch
and revision. Apply rechecks the captured target before committing. While the
write is pending the visible document shows the last confirmed projection.
The journal owns recovery and author-local Undo and Redo.

The Chromium fixture covers the held reply, exact replay and history, viewer
and locked-layer refusal, and another author's update before Apply. Legacy
rooms retain the local-project message. Authenticated acceptance uses the
existing staging route and device requirements.
