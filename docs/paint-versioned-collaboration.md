# Paint versioned editing and recovery

This continues delivery-sequence step 6 (P14–P18) after the authenticated-room foundation in [#802](https://github.com/workbench-soft/workbench-soft.github.io/pull/802). The [delivery register](paint-delivery-spec.md) governs acceptance. The service's exact wire contract and limits are in [Paint document version 2](../apps/paint/V2.md); the authorization, invitation and persistent-outbox lifecycle remains documented in [authorized rooms](paint-authorized-rooms.md).

## Scope and compatibility

New rooms created by the compiled editor use document version 2. Existing version 1 rooms retain their original schema, immutable asset identity and supported tools. Neither opening an old room nor reconnecting its queue migrates it. Version 2 uses separate Yjs roots and an explicit positive generation number (`epoch`).

The Share preview counts every layer, editable text object and unique retained original raster. Its size estimate includes retained originals, even when their pixels extend outside the current canvas. Consent covers those contents. The capture remains bound to the previewed revision; opening a dialog never uploads artwork. The source bitmap is authoritative on other browsers, so a different installed font cannot change received text pixels. Text metadata, including bold and italic, remains editable.

## Editor integration

| Action                                                                           | Shared representation and behavior                                                                                                                                      |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Brush, pencil, eraser, shapes, fill and clone on ordinary raster layers          | One bounded sparse operation per completed gesture or fill. Pointer previews remain local; a canceled gesture creates no operation.                                     |
| Layer name, opacity, blend, visibility, lock and ordering                        | Stable layer maps with guarded field history. Ordinary remote property changes retain Canvas objects and keyed sidebar rows.                                            |
| Add, duplicate, text placement and image import                                  | New stable layer IDs, private immutable bases and optional editable object/original-source metadata. Independent additions can merge.                                   |
| Delete                                                                           | A guarded tombstone, retaining the original layer's pixels and metadata for defined undo behavior.                                                                      |
| Merge                                                                            | A new immutable merged layer and tombstones for both source layers in one transaction. Flattened opacity and object metadata belong to that new layer.                  |
| Text editing, layer movement/rotation/resizing and selection extraction/deletion | Immutable completed raster results plus effective object metadata. Destructive results require the exact confirmed generation and revision captured before the action.  |
| Painting on editable text or a raster with a retained transform source           | One immutable result that also records the metadata change. It does not publish a second sparse operation or leave stale editable metadata attached.                    |
| Inpaint/local repair                                                             | A cropped immutable RGBA result and an exact binary replacement mask after local feathering/blending. Peers receive the completed pixels; they do not rerun generation. |
| Applying an upscale or another canvas replacement                                | A guarded new generation with fresh immutable bases and dimensions. The input composite and its shared revision are captured before asynchronous inference.             |

Selection masks, clone sampling points, guides and unfinished document previews stay local. Participants see transient selection bounds, cursors, active tools and live stroke previews through awareness. Completed selections and keyboard selection commands publish bounds independently of pointer movement; clearing a selection removes older pending bounds. A selection operation that changes actual artwork follows the same guarded result path as other destructive tools. Ordinary New/Open/local recovery actions continue to require leaving the shared project, with an explicit explanation rather than an unsynchronized mutation.

The typed engine helpers separate source capture, result comparison, transaction ownership and prepared surfaces. Shared attachment first waits for automatic local-project recovery, then checks active gestures/imports and protects the local checkpoint before switching documents. A document edit reserves its base before the gesture or asynchronous operation. Completion transfers the result to local asset staging; another edit cannot interleave with that staging. Full projection prepares all layers and retained sources before changing the live editor. Original sources shared by multiple layers allocate one restored source Canvas.

## Conflicts and durable staging

New immutable assets are first copied, checked and stored locally. The session persists the exact outbox entry and preconditions before any authenticated asset upload or commit transmission. Reconnect obtains fresh authorization and canonical state before replay. A matching durability acknowledgement is the only event that removes a pending operation.

An immutable result carries the generation and exact revision from its start. If peers change that base, authorization is lost, or a newer generation replaces it, the result is not recomputed against the new document and is not silently uploaded under another ID. A completed rejected candidate remains available as an explicit read-only recovery/export copy. Its original base is retained even if a peer deleted its target layer. A storage failure is shown as a storage failure; an unpersisted asset cannot make the status appear locally saved.

Remote locks, hides and structural changes cancel affected unfinished gestures before projection. Remote projections wait for active input and completed result staging. Sparse projection remains available for ordinary appended patches; changed structure, immutable results and history transitions use one coherent prepared document.

## Own-edit history

Raster patches, layer properties and immutable structural results share a chronological local history. Peer edits never enter that user's history. Metadata inverses compare exact Yjs item identities, including equal-value peer writes. Undoing a new layer is refused if it would hide a later peer pixel or metadata contribution.

Own sparse patch and guarded property inverses can queue offline. Destructive structure/result history requires a clean confirmed revision. Reload and a new generation start a fresh shared undo history. Same-generation reconnect keeps the live attachment's history. The ordinary local document and its history are suspended during sharing and restored separately on leave.

## Generations and recovery

Owners can save an explicit checkpoint after every edit has been confirmed. The service independently verifies the current pixels, dimensions, stable active layer IDs, properties, order and effective object metadata. It accepts only an equivalent fresh document with empty operations and no tombstones. This bounds accumulated logical history; a storage-log fold alone is not treated as compaction.

A resize/upscale replacement or retained-version restore also creates a new generation under exact epoch/revision checks. The UI explicitly explains that shared undo resets and other participants must reopen. The previous server generation is retained for up to seven days, until the next replacement or explicit owner retirement. Export is the independent long-term backup path.

The coordinator freezes engine commands, captures and stages the candidate, drains the old connection/session while retaining its exclusive Web Lock, and persists the exact replacement envelope before uploads or the generation POST. The envelope includes its stable request ID and expected epoch/revision. A lost acknowledgement retries those same bytes and ID. It cannot create a second generation accidentally.

An unresolved replacement draft blocks ordinary session resume. Saved shared projects offer explicit retry when safe, read-only candidate export, opening the current server version under a new local record, or discarding the local candidate after confirmation. Opening current state preserves the old record and rejected queue. Old-epoch coordinates are never replayed into a resized canvas.

If startup has already reopened a read-only recovery copy, open the **Shared** status control and export a project copy before choosing **Leave shared project** and confirming **Leave anyway**. In the local editor, open **Saved shared projects**, choose **Open current shared project** for the old version, and confirm **Open current version**. The original saved copy and its pending edits remain separate and exportable.

Retained generations and pending replacement candidates remain private. Viewers can export an authorized retained copy; they cannot restore, resize, checkpoint, retire or modify artwork. A generation recovery attachment has no session, no write capability and no cache writes on leave.

## Interface and accessibility

Sharing, invitations, members, retained versions and recovery use the existing editor dialogs. Consent previews include hidden layers and retained original pixels. Busy actions remain visible, completed actions update the shared status, and failures appear once inside the active dialog. Empty saved-project and retained-version lists explain the next available action. Destructive confirmations restore focus to their trigger on cancellation and to a surviving logical control after removal.

The room controls reflow at a 320-pixel viewport, keep interactive targets at least 24 pixels, retain visible keyboard focus, and respect reduced motion. Input boundaries and muted controls were checked for contrast. Browser checks exercise keyboard entry, Escape, nested confirmation focus, long errors, narrow layouts and axe rules for WCAG 2.2 AA. Automated checks supplement the explicit keyboard and layout assertions; physical assistive-technology acceptance remains tracked separately in the delivery register.

## Engine and performance contract

The editor now starts from strictly checked TypeScript adapters under `src/paint/editor`. Document, raster, input, viewport, persistence, model and shared-session state remain owned by separate modules. Gesture objects and mutable layer references preserve their identity across adapters. One explicit synchronous initialization sequence installs the same editor ports used by the React shell and standalone launcher.

`pnpm paint:engine` generates the standalone JavaScript bundle, synchronized worker helpers and minified stylesheet. The ordinary site and offline builds both run this command. A parity test compares the shipped engine with a fresh canonical build, rejects runtime imports and Yjs in the engine, and caps its gzip size. Strict editor and model-cache checks run through the normal CI task. The permanent physical-line gate covers every changed feature code file, including source, service, tests, browser fixtures and generated runtime; each is at most 100 lines.

The [startup measurement](paint-editor-performance.md) records all 30 cold browser-context samples. In the controlled static-shell comparison, the complete JavaScript import graph shrank from 215 requests to one, gzip bytes fell from 166,199 to 83,141, and median editor readiness fell from 275.3 to 72.0 milliseconds. Each sample also verified a real brush stroke. These measurements describe local HTTP/1.1 desktop Chromium startup, not production CDN, mobile, or model-inference latency.

## Verification and release evidence

The version 2 service tests run against real workerd, Durable Object SQLite and private R2 bindings. They cover author and asset validation, independent additions, tombstones, immutable masked transparency, stale transformations, guarded metadata, old-epoch rejection, checkpoint pixel equivalence, repeated generations, restart and large assets. Version 1 tests remain required.

Client tests cover asset geometry/type identity, bounded verification, source metadata, persistent initialization and generation receipts, offline reconstruction, draft preservation, actual controller attachment, projection, undo and disposal. Browser integration uses two isolated real Paint engines and the authenticated service. Deterministic inference fixtures replace only model catalogue pins and Worker results, using the canonical editor build; they establish the sharing/result boundary only and do not claim model output quality or physical-device acceptance. Convergence waits await asynchronous pixel reads and require the exact layer/object/source state plus a confirmed revision and generation. Recovery waits identify the exact old cached record; an unrelated active hint cannot satisfy them.

Local verification of the combined release passed with verified frozen dependencies: 2,194 client tests across 331 files, 44 actual-service tests, repository/service lint and types, formatting, zero-error/warning Astro diagnostics, both production builds and the Worker deployment dry-run. The retained legacy `beforeunload.returnValue` compatibility assignment produces one deprecation hint. The complete static, published and disconnected compiled browser suites passed, as did the combined authenticated durability and versioned editing browser journeys. Peer convergence assertions check the confirmed revision and generation as well as exact layers, editable metadata and pixel hashes. The delivery register records their scope and pinned versions.

Released in [#812](https://github.com/workbench-soft/workbench-soft.github.io/pull/812) and verified for delivery step 6. The [release evidence](paint-collaboration-release.md) records the exact PR/main checks, actual site/service deployments and complete shipped-client journey, including native recovery export/Leave, current-version reopening, retained restore, viewer restrictions and fresh-viewer restoration after all clients closed. P19–P24 physical Windows/device, comprehensive model/provider quality, long-session performance and final whole-application acceptance remain separate requirements.
