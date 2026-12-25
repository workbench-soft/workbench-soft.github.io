# Paint shared editor integration

Implementation notes for delivery sequence **step 6**, covering parts of P14/P15/P17/P18.
The [delivery register](paint-delivery-spec.md) and [architecture](paint-architecture.md) remain normative.
The adapter was merged in #780. The [authorized room integration](paint-authorized-rooms.md), released in [#802](https://github.com/workbench-soft/workbench-soft.github.io/pull/802), adds a durable authenticated transport, private assets, Share/Join/consent, presence and existing-layer metadata commands. Step 6 remains partial until all structural/transform/AI and recovery acceptance gates are met. The historical verification below describes #780; the delivery register separately records #802's verified release.

## Entry point and ownership

`src/paint/collaboration/editor-connection.ts` exports `connectSharedEditor(options)`.
It waits for the existing editor's `collaboration-editor` and `raster-commits` ports, then attaches once.
It does not create a room, open a network connection, upload artwork, or interpret a room link as authorization.

The caller must supply an authorized, initialized `Y.Doc`, the current server-authorized role, and decoded immutable base pixels for every layer.
Asset authorization, integrity checks, persistence and server validation belong to the service integration; this adapter does not provide them.
For example, after those requirements have been met:

```ts
const connection = connectSharedEditor({
  target: document,
  doc: authorizedDocument,
  role: () => currentRole,
  readBase: (layerId, region) => readAuthorizedBasePixels(layerId, region),
  onError: reportSharedFailure,
  status: { projectName, connection: 'offline' },
});
if (!(await connection.ready)) {
  connection.dispose();
  throw new Error('The shared editor could not be attached.');
}
// After the service changes currentRole:
connection.refresh();
// On explicit leave or host teardown:
connection.dispose();
```

`getSnapshot()` and `subscribe(listener)` expose attachment states: `waiting`, `connected`, `blocked`, and `disposed`.
Here `connected` means the Canvas/Yjs binding is attached; it does not mean a transport is connected or a server saved anything.
`ready` resolves to `false` on failed attachment or disposal before startup.
The adapter destroys its own UndoManager and subscriptions on disposal, while leaving the caller-owned document intact.
Keeping that document alive in memory is not durable storage.

## Canvas and history behavior

- Validate the metadata, operation references, raster sizes and base buffers before replacing the displayed artwork. Retain the existing 8,000,000 document-pixel and 32,000,000 layer-pixel limits.
- Copy base bytes for the attachment lifetime. Replay and undo read these immutable copies, never the currently displayed Canvas or a buffer the loader can later reuse.
- Suspend the previous local document and preserve its ordinary undo/redo history. Shared artwork does not overwrite the local project's autosave identity or recovery record.
- Await local recovery startup and save a current checkpoint before attachment. If dirty local work has neither a recovery checkpoint nor a saved project file, joining fails while leaving the local editor intact. Recheck this boundary before replacing the Canvas.
- Publish completed raster gestures as sparse patches. Pointer previews stay in Canvas; there is no full-document snapshot or React update per pointer sample.
- Project remote dirty regions through copy-on-write canvases without recording them in ordinary history. Defer projection during gestures/touch navigation and flush when interaction ends; export dialogs remain usable during remote updates.
- Route toolbar and keyboard undo/redo to the attachment's local-origin Yjs history. Peer edits remain in the document when a local edit is undone.
- Recheck editing permission at both commands and commit delivery. A role downgrade cancels provisional drawing; rejected edits do not enter Yjs.
- Restore the suspended local artwork and history on leave. Detached listeners cannot modify it, and stale leases cannot replace a later attachment.

Shared undo history is scoped to one attachment. Leaving and reattaching does not recover a previous UndoManager's stacks.
Undo across restart or checkpoint boundaries still requires P17/P18 contracts and tests.

## Supported actions and conflict handling

This table describes version 2 rooms, the ones in production. Version 3 rooms
also share layers, text, imports, transforms and retouch strokes. They are off
in production, and [the remaining work](../specs/paint-remaining-work.md#rooms-w09)
lists their evidence.

| Action                                                                                          | Attached owner/editor               | Viewer                         |
| ----------------------------------------------------------------------------------------------- | ----------------------------------- | ------------------------------ |
| Brush, pencil, eraser, rectangle, ellipse, line, arrow and fill                                 | Completed raster patches are shared | Blocked                        |
| Pan, zoom, eyedropper, layer selection and export                                               | Available locally                   | Available locally              |
| Shared raster undo/redo                                                                         | Own attachment's changes only       | Blocked                        |
| Existing-layer name, opacity, blend, visibility, lock and order                                 | Shared metadata with guarded undo   | Blocked                        |
| Layer membership/merge, text, imports, selection edits, clone, transforms, AI and canvas resize | Gated pending immutable operations  | Blocked                        |
| New/open local project and local recovery changes                                               | Leave the shared project first      | Leave the shared project first |

Unsupported tools are checked at the engine command boundary, including direct port calls and keyboard paths.
Unexpected layer membership/base/dimension changes or malformed remote raster operations pause editing and preserve the last coherent displayed artwork for export. Supported metadata changes project in place; new locks and visibility restrictions cancel conflicting provisional gestures before projection.
Rejected local commit pixels are reconstructed from the valid shared document; the error is shown rather than treated as a successful edit.
After resolving the document/service problem, the caller must leave and attach a coherent snapshot again.

## Shared status and recovery UI

The existing React header displays shared status only after an attachment publishes it; ordinary local editing is unchanged.
The stable `collaboration-status` port exposes bounded project/role/connection metadata, pending counts and fixed recovery messages.
Its implementation is `editor-status.ts`; the existing header renders `SharedProjectStatus` and `SharedProjectPanel` without another React root.

Defaults are offline, no confirmed local storage, and no confirmed server durability.
Accepted local commits and shared undo/redo increment the count of changes awaiting server confirmation.
Without a `statusSource`, these counts are attachment-local visibility. The authorized room coordinator supplies a persistent outbox status source whose exact queue and matching durable receipts control the counters.
`providerSynced` never sets `durable`; new pending changes and errors invalidate a supplied durability flag.
The low-level adapter does not produce transport acknowledgements. The separate room session owns authenticated receipt validation and persistence.

The panel identifies viewer limitations and supported tools, provides a layered project export, and requires explicit confirmation before leaving unconfirmed shared work.
A bare in-memory attachment offers no promise of surviving tab closure. The authorized room coordinator adds confirmed-state/offline reconstruction and explicit cached export recovery as documented above.
Connection/save feedback uses live regions; Escape closes the panel and restores focus to its summary.

## Historical #780 verification and evidence

- Audited baseline: [`bbd87ecbcd65b91c9df4a5c7b1f15d7805d286c9`](https://github.com/workbench-soft/workbench-soft.github.io/commit/bbd87ecbcd65b91c9df4a5c7b1f15d7805d286c9). [Pages 47277553210](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47277553210) included a successful actual deployment; [Paint browser 47277553207](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47277553207) passed. These runs precede this implementation.
- Merged [#780](https://github.com/workbench-soft/workbench-soft.github.io/pull/780) as [`8b9132bb0254ac8d5046da3353085ee759f761f2`](https://github.com/workbench-soft/workbench-soft.github.io/commit/8b9132bb0254ac8d5046da3353085ee759f761f2), retaining the pointer/project lifecycle extraction in #775. Local Node 24.22.3 / pnpm 12.16.1 validation: frozen install, lint and formatting passed; 205 test files / 1,789 tests passed; Astro reported zero errors, warnings or hints; the full site and Paint-only builds succeeded. The complete static, published React and compiled offline browser suites passed, including the immediate-attachment recovery regression.
- Pre-merge [Pages 47280067707](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47280067707) and [Paint browser quality 47280067700](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47280067700) passed. These checks do not establish authenticated production sharing or server durability.
- Main [Pages 47280557785](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47280557785) passed for `8b9132bb0254ac8d5046da3353085ee759f761f2`, with the actual deploy-pages step completed in [job 144865477623](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47280557785/job/144865477623).
- Post-merge [Paint browser quality 47280557780](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47280557780) passed the static, published React and compiled offline suites at the same revision.
- Public production smoke at [workbench-soft.com/paint/](https://workbench-soft.com/paint/) passed in Chromium 134.0.6998.35. SHA-256 comparisons matched the live engine, `shared-editor-binding.js` and `shared-editor-surface.js` to the merged source. The three integration/status ports were present, a real brush stroke changed Canvas pixels, Undo restored them, and ordinary local UI remained intact. There were no page/console/request errors, WebSocket connections or upload requests. The isolated browser used the existing outbound proxy and pinned its configured CA's SPKI; no general certificate bypass was used. This is an automated local-editing smoke, not authenticated multiplayer or physical-device acceptance.
- Direct tests cover attachment/disposal, immutable bases, convergent Yjs edits, local-only undo, malformed operations, viewer bypass attempts, role changes, unsupported structure changes and truthful status behavior.
- `scripts/paint-browser-collaboration.mjs`, called by the existing browser suite, exercises two independent real Canvas engines, pixel convergence, overlap/erasure, local undo, interrupted/duplicate update delivery, queued projection, permission gates, local restoration and serialized restoration in a fresh isolated context.
- A same-context reload immediately after joining verifies that the suspended local artwork and its undo/redo history were actually checkpointed before the switch.

The browser fixture injects a test-only Yjs relay. It is not imported by the published editor and opens no production room service.
The runner explicitly retains serialized bytes after closing the original clients. Restoring those bytes proves client replay; it does not prove server persistence, server restart recovery, authenticated reconnect or fresh-device production restoration.

## Authorized v1 release evidence

The [delivery register](paint-delivery-spec.md) records #802's exact public revision and passing CI/deployment runs. Its additional production QA used the shipped editor and service with synthetic artwork in independent Chromium contexts. Share/Join, private-asset denial, durable editing, author-local history, offline replay, viewer restrictions, active revocation and fresh-viewer restoration after all earlier clients closed passed. Test artwork was removed afterward. Forced complete service restart is verified in local workerd tests; physical devices and a forced production restart remain unclaimed.

## Remaining delivery gates

- **P12/P13/P14:** preserve the verified v1 authorization, private assets, roles/invites/consent, Share/Join and presence boundaries as structural and generation support is added; validate that broader scope before release.
- **P16/P17:** shared layer membership/object/selection/transform/AI operations, destructive-operation revision checks, structural concurrency and checkpoint/restart undo semantics. Existing-layer properties/order and mixed raster/metadata history are verified in #802's supported scope.
- **P18:** logical compaction, old-generation offline recovery and retained structural history. The new transport supplies persisted pending queues, authorized reconnect and explicit durable receipts for the current generation.
- **P18/P22/P23:** extend all-client closure, restart, fresh-browser recovery and security verification to the new generation contract; complete independent physical-device, browser/accessibility and performance acceptance.

Step 6 and P14–P18 remain incomplete until these requirements are implemented and verified with the actual service.
