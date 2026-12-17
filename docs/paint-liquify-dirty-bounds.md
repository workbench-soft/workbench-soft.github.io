# Paint R02/R08 — Liquify dirty bounds

Extends the [P26 retouch specification](paint-retouch.md). A Liquify dab MUST
return the smallest rectangle enclosing changed displacement entries, not the
entire brush footprint. A no-op MUST return null. The inverse mapping and
selection coverage MUST remain unchanged; reconstruction MUST include cleared
entries in the dirty rectangle. Preview writes and touched commit tiles MUST
use these bounds. Commit still compares original and warped RGBA bytes.

A large brush over a one-pixel selection must update only that preview pixel
and touch only its containing 64-pixel commit tile. The regression also covers
clipped canvas edges, reconstruction and an empty field. This is an internal
kernel/session optimisation; it does not expose Liquify in the palette or
claim portrait, physical-device or production acceptance.

## Raster session adapter

The editor-facing adapter MUST use separate source and preview rasters with
matching dimensions. The caller MUST initialize the preview from the original
and keep the source and selection immutable until Apply or Cancel. Preview
writes MUST use exact dirty bounds and straight RGBA. Selection alpha MUST be
read through a 32-tile cache of clipped 64-pixel tiles, not one canvas read per
pixel or a full-document allocation. A zero-strength dab MUST read no tiles.
Cancel and Before MUST restore original preview pixels; source and mask remain
unchanged. The editor event, history and permission integration remains open.

## Guarded layer transaction

The editor-facing transaction MUST validate the captured layer, selection and
document revision before editing or Apply. A detached preview MUST be published
through one guarded commit callback, with the final guard checked immediately
before publication. Unchanged and canceled sessions MUST NOT publish. While
Apply is pending, editing, duplicate Apply and Cancel MUST be rejected. A
failed commit MAY retry the same prepared preview only if the captured target
is still current; it MUST NOT accept further strokes or publish stale pixels.
Cancel MUST discard the detached preview, including after a failed commit.
This controller does not register the editor port or expose UI yet.

## Local editor binding

The local adapter reuses the captured revision and guarded layer commit from
the correction editor. It settles opacity before capture, rejects shared and
editable text layers, and reads the selection only under the captured selection
revision. The detached canvas is read-only to the consumer. It MUST NOT be
resized after a publication attempt; the document or history might own it.
Unpublished no-op and canceled previews release their backing raster. The
adapter is not registered in the editor startup bundle yet. Actual browser
pixel fidelity, history/recovery and shared permissions remain acceptance gaps.

## R02.4a — Lazy editor port adapter

- **State:** source adapter and regression tests implemented; startup wiring is
  a separate slice. PR [#2404](https://github.com/workbench-soft/workbench-soft.github.io/pull/2404).
- **Contract:** `registerLiquifyPort(target, open)` accepts the typed local
  session opener and registers it in the existing editor port registry as
  `liquify-session`. Registration never invokes the opener. Waiting and late
  consumers receive the same opener; disposal cannot remove a newer opener.
- **Evidence:** two isolated Node test bodies pass against the canonical port
  registry. Scoped Oxfmt 0.80.0 and Oxlint 1.95.0 pass on the TypeScript files.
  Pinned Vitest, full project type checking and main acceptance remain unverified.

## R02.4b — Editor startup registration

- **Contract:** The standalone and React-enhanced editor entry point registers
  `openLocalLiquify` on the document. The first open loads the preview session
  along with its raster and layer transaction modules. Preview ownership stays
  in the lazy module. The checked-in bundle is generated with esbuild 0.28.2
  and retains the 90,000-byte gzip budget.
- **Browser check:** The editor bootstrap exposes the port through the shared
  registry before any Liquify module request. The opener returns a detached
  preview of the active local raster. Applying it without a stroke closes the
  session and releases the preview without committing a change.

## R02.3 / R07 — Local editor history and recovery

The browser regression opens a two-color project through the file input and
applies a Push stroke through the compiled editor port. It compares the
complete preview and document rasters, checks that one Undo reverses Apply,
and verifies exact Redo. After the matching undo history reaches IndexedDB,
the editor reloads the project and repeats the exact pixel checks through
the normal Undo and Redo controls.

The React browser check also rejects the first request for the Apply renderer.
The failure leaves both layers and Undo unchanged, announces the rejection,
and keeps the prepared preview open for retry. The retry uses a fresh module
URL and commits exactly once. A second scenario changes the active layer
through the editor port while Apply waits for the renderer. The stale preview
leaves both layers and Undo unchanged, and Cancel keeps the new active layer.

## R02.5 / R07 — Shared-room admission

The browser regression confirms that a legacy shared room asks the editor to
open a local project. The preview stays closed and its raster module stays
unloaded. After returning from a shared room, the local project still opens
Liquify on its own raster.

## R02.6 / R07 — Shared Liquify writes

Baseline: main `9053079`. The local preview already emits changed RGBA tile
pairs, and the v3 editor already accepts a single guarded raster operation
with author-local history and journal replay.

- [x] **R02.6a — Prepare a sparse patch.** Depends on R02.3. Adapt the
      detached preview transaction in `src/paint/engine/liquify-*` to prepare one
      v3-compatible patch from the changed tiles. Reuse region patch encoding and
      sort runs by their full-layer offsets. Compare exact RGBA bytes, keep
      unchanged gaps out of the operation, and bound the retained run data before
      publication. A no-op, cancellation or oversize patch produces no operation.
      A temporary publication failure keeps the same prepared value for retry.
      Test separated tiles, alpha, byte limits, no-op and retry, and verify the
      generated lazy runtime. The local preview follows its existing canvas path.
      The Chromium regression exercises the generated shared-preview module.
      It verifies that retry reuses one prepared patch, that replay matches the
      preview byte for byte and that the detached canvas is released. Focused
      unit tests cover sorted offsets, alpha, unchanged gaps and the run budget.
- [x] **R02.6b — Use the v3 writer.** Depends on R02.6a. In the editor's
      Liquify opener, capture the active raw raster and the room epoch and
      revision through the existing v3 raster commands. Revalidate the layer,
      selection and command owner before Apply. Send one existing raster commit
      and let the confirmed projection and journal install the result. Keep the
      legacy room unavailability reason. Browser tests cover a visible unlocked
      editor layer, viewer or locked-layer refusal, exact bytes, one Undo and
      Redo, and a peer revision change during the preview. The local path must
      retain existing history and no-op behavior.
      The compiled Chromium editor exercised these cases with a simulated
      v3 transport, including a held reply, exact confirmed pixels, a peer
      change before Apply, and both denial reasons.

The writer uses the existing room payload limits, outbox and v3 release gate.
Two authorized Chromium clients with independent storage verify exact Apply,
author-local Undo and Redo through the local Worker. An interrupted Apply is
replayed using the same request after reopening the saved project. Both
clients converge on the exact preview pixels. Staging, portrait work and
physical devices still need acceptance evidence before closing R02 or R07.

## R02.4 / R06: User-facing inspector plan

Baseline: main `36d1f7d4`. The compiled editor registers the lazy session
opener, but no control opens it. The two slices below make Push, Pucker, Bloat
and Reconstruct usable on local raster layers. Shared rooms keep the existing
"not available" reason until the R07 admission work lands.

- [x] R02.4c: Keyboard brush and outline. Depends on: R02.4b.
      Paths: `src/paint/ui/liquify-*`. Acceptance: with the preview focused,
      arrow keys move the brush (Shift for longer steps), Space or Enter starts
      and ends a stroke, Escape discards the current stroke, and plus, minus and
      zero zoom and fit. A stroke ends when focus leaves the preview. The outline
      follows the mouse, pen, touch or keyboard brush at image scale and stays
      visible over light and dark pixels. A brush that leaves the visible area
      pans it back into view. Tests: focused Vitest cases and the Chromium
      harness. State: implemented. Evidence:
      five keyboard cases and the mounted Chromium session scenario pass locally.
      The scenario also caught focus changes inside the page discarding a stroke;
      only the window's own blur does that now. Merged in
      [#2541](https://github.com/workbench-soft/workbench-soft.github.io/pull/2541).
      Pages, Paint browser quality, Paint service and endurance passed on main
      `a619fd8b`.
- [x] R02.4d: Localized inspector. Depends on: R02.4c.
      Paths: `src/paint/ui/Liquify*`, `src/paint/ui/liquify-copy*`,
      `src/paint/ui/mount-sidebar.tsx`, the Paint guides. Acceptance: a sidebar
      button opens the preview with mode, size, strength and feather, Before,
      zoom, Cancel and Apply, in all nine site languages. Loading, applying,
      failed and unavailable states are announced in text. Apply makes one undo
      entry; Cancel makes none. The panel code loads on first use. Controls are at
      least 44 px with an 8 px gap, and the layout reflows on a narrow portrait
      and a short landscape screen without page-wide scrolling. Tests: catalog
      key check, Chromium editor scenario with an axe audit. State: implemented.
      Evidence: the editor scenario `scripts/paint-browser-liquify-panel.mjs`
      passes locally on the built site. It covers a drag, Cancel, a keyboard
      stroke, Apply, undo and the axe audit at 1280x900, 390x844 and 844x390.
      The catalog key test passes. Merged in
      [#2542](https://github.com/workbench-soft/workbench-soft.github.io/pull/2542).
      Pages, [Paint browser quality](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49954788754),
      Paint service and endurance passed on main `0fcc1ebd`. The live editor
      served that revision, and a drag, Apply and Undo gave the expected pixels.

Decisions: the inspector reuses the Paint dialog used by Color correction and
Tilt Shift, since a warp session blocks document edits until Apply or Cancel.
It has no single-key tool shortcut until the R06 palette work settles the
shortcut map. Physical devices, portrait quality and shared rooms stay open.
