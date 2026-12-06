# Paint P25: local layer integration

The Color correction sidebar entry lazily opens the existing React panel for the
active visible and unlocked local layer. Auto proposes ordinary editable
settings; numeric values, locks, reset and enabled state remain under manual
control. Before/after compares the current draft with the state before Auto,
including any previous adjustment. The source preview is bounded to 512 pixels
per side. The full-resolution deterministic renderer is a separately generated
same-origin module. Ordinary startup does not request it; Apply and loading
an enabled correction resolve it first. Concurrent loads share a promise and
failed imports are retryable without committing the edit.

Apply validates a recipe, prepares the full composite using bounded 65,536-pixel
tiles, yields between rows and checks the captured document, revision and layer
before committing. A single recipe is attached to the existing layer; its
original raster stays unchanged. Undo and redo preserve the metadata and
original canvas. Project files and local recovery containing corrections use
version 2; version 1 without corrections remains supported. Export reads the
rendered composite. Reset removes neutral adjustments, and disabling retains
non-neutral settings for re-editing.

This slice supports a single non-destructive recipe per local active layer.
Selections and shared rooms are explicitly unsupported until their contracts
are integrated. Sharing or destructive layer merging with retained corrections
is blocked rather than silently losing metadata. Composition adjustment,
multiple ordered records, explicit baking, worker preview rendering, measured
device performance, professional reference-photo review and collaboration
remain required before P25 acceptance. The local scope and eyedropper UI is
described in [scope and white balance](paint-color-correction-scopes.md).

The browser regression exercises Auto, visible deltas, manual refinement,
before/after, accessibility, Apply, Undo/Redo, project save/reopen and Cancel.
The test and implementation are not independent acceptance or deployment
evidence; consult the actual CI runs.
