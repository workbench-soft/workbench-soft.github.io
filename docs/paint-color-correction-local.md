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

The P25 mask contract now also validates a cropped 8-bit-alpha selection,
serializes its exact feather coverage, and renders only within those original
image coordinates in bounded tiles. Masked recipes use layer-correction
metadata version 2, while existing unmasked recipes remain version 1. Portable
projects and recovery still use project version 2. Untrusted masks are checked
for bounds, byte count and valid base64 before decoding. A per-mask weak cache
avoids repeated full-mask decode across viewport tiles. The image source and
alpha remain untouched. The editor now captures a selection on a previously uncorrected local layer,
includes its feather coverage in masked Auto, scopes and previews, and applies
the recipe non-destructively. Reopening a saved masked correction without an
active selection edits the identical retained mask. Changes to the selection
invalidate an open session; a new selection over an already corrected layer is
blocked instead of silently replacing or stacking an existing record.
Independent multi-device and photographic acceptance remain open.

The engine now supports a validated stack of up to eight ordered correction records
per layer (correction metadata version 3). Legacy single-record versions 1 and 2
remain intact, and project version 2 continues to carry metadata without raster
conversion. Enabled records render in order over bounded tiles, with each
record retaining its own feathered mask, source alpha and stable ID. The React panel now allows selecting and editing each retained adjustment,
adding or duplicating an adjustment, enabling/disabling it, moving it up/down
and removing it. Every successful operation is a history transaction and the
exact stack survives local project saving and recovery. The active record's
before/after preview includes all earlier enabled adjustments without
committing another raster; switching is blocked while an unsaved draft exists.
Disabled records remain editable and do not load the full renderer at startup.
The separate browser suite tests each operation, pixel output, undo/redo,
reopen and accessibility. This is not yet independent device acceptance.

This slice supports local active-layer correction.
Shared rooms are explicitly unsupported until their contracts are integrated.
Sharing or destructive layer merging with retained corrections is blocked
rather than silently losing metadata. Composition adjustment, explicit baking, measured device performance,
professional reference-photo review and collaboration remain required before
P25 acceptance. The local scope and eyedropper UI is described in
[scope and white balance](paint-color-correction-scopes.md).

The browser regression exercises Auto, visible deltas, manual refinement,
before/after, accessibility, Apply, Undo/Redo, project save/reopen and Cancel.
The test and implementation are not independent acceptance or deployment
evidence; consult the actual CI runs.

## Lazy advanced correction operations

The source preview's feathered mask rasterizer and ordered-stack mutation
operations live in the existing on-demand, same-origin correction module,
not the startup editor. The editor opens that module only when a masked
preview, preceding adjustment preview or committed correction requires it.
Concurrent loads are coalesced, failed loads may retry, and an active stale
session cannot commit after the load. The startup bundle still must pass its existing strict 90,000-byte gzip
gate, without new module requests for ordinary uncorrected documents.

## Lazy full-resolution composition

The full-resolution tile orchestration and per-row yielding are now part of
the same optional correction renderer. Source canvases remain untouched;
Apply still checks the document revision before every tile, while rendering
and before the single Undo transaction. The 65,536-pixel tile budget and
startup gzip limit remain enforced, with no additional network module.

## Lazy selection capture

Converting a feathered live selection to the persistent alpha-mask record also
runs in the existing same-origin optional color renderer, instead of loading
base64 encoders on normal editor startup. A selection is revalidated after
asynchronous module loading, and its exact antialias coverage is retained.
This adds no network request to an ordinary uncorrected document.

## Lazy correction record selection

Opening an untouched layer remains immediate and does not fetch the optional
renderer. Reopening a layer with existing corrections resolves its ordered
records through that same lazy renderer, while the normal document compositor
uses a small built-in enabled-state check. Document and layer revisions are
validated after the asynchronous import, before any preview is shown.

## Tagged image color and PNG output

Paint draws imported images into the browser's sRGB Canvas 2D working space.
The browser converts supported embedded profiles during decoding and drawing.
The correction renderer processes those sRGB pixels in linear light and
clamps each channel when converting back to 8-bit sRGB. Untagged RGB uses the
sRGB fallback. Layered saves retain the unadjusted working raster and the
editable recipe. Opening or adding an ICC-tagged PNG, still JPEG or still WebP
preserves the original file and its embedded metadata in layered saves and
local recovery. JPEG and WebP originals live in a private ancillary chunk in
the project's sRGB PNG. Standard PNG readers display the pixels and ignore
that chunk. Paint restores authored carriers from checked PNG scanlines to
avoid another browser alpha conversion on project open. The original stays
separate from padded or downscaled layer projections when the layer memory
budget allows it. AVIF and animated formats
keep their decoded working raster. An explicit Bake writes a new raster and
keeps the previous source in Undo.

ICC conversion depends on the browser's input decoder. Chromium 134 and
Firefox 135 with color management enabled converted the tested PNG, JPEG and
WebP profiles to sRGB. WebKitGTK 27.2 converted the PNG and JPEG profiles.
Its WebP decoder returned the same pixels with the ICC tag present and
removed. Paint uses those decoded pixels as sRGB and keeps the tagged WebP
original in the project. This fallback does not cover physical Safari testing.

Transparent PNG exports write straight RGBA values from the prepared sRGB
canvas and label the file sRGB. Flat exports omit retained source files.
Browsers without the streaming PNG encoder use the native PNG encoder and
keep the working raster for JPEG and WebP project sources. Each retained PNG
including its encoded source must fit the existing 64 MiB project raster limit.

The [profile regression](paint-color-correction-reference.md#manual-tagged-profile-roundtrip)
exercises that workflow from image import through exported PNG. It records
exact Chromium and Firefox results for source retention and export.
