# Paint architecture, migration specification and dependency policy

Prefer established, maintained libraries and browser standards to bespoke infrastructure. Introduce a dependency when it materially reduces complexity, improves accessibility or correctness, or has a demonstrated performance benefit. Do not rewrite working raster operations simply to use a framework.

## Current foundations

- Canvas 2D owns pixel editing, alpha compositing and raster layers. React 19, TypeScript, Zustand, Lucide React and Radix UI are adopted for the editor UI. Astro is the site shell; Pointer Events and workers remain independent of React. Native controls and dialogs still exist during the migration.
- The shared `@workbench-soft/drawing-core` package owns geometry used by Paint and Farnear. Extend it rather than maintaining divergent copies.
- Transformers.js handles local object segmentation; ONNX Runtime Web handles neural upscaling. Keep heavy inference in workers and preserve transferable buffers, caching and cancellation.
- Vitest, TypeScript, Oxlint and Oxfmt are the existing quality toolchain. Prefer direct module imports in tests over extracting code from HTML strings.

## Lazy retouch tools

The retouch session is loaded from a same-origin module only when a retouch tool is selected. The editor reports loading or failure and does not begin a stroke or history transaction until the module is ready. Local repair and the seam algorithm remain outside the initial editor bundle; the 90,000-byte gzip gate and existing import exclusions remain unchanged.

Liquify's multi-dab session retains the immutable source separately from the preview sink. It updates the displacement field across dabs, remembers touched tiles, supports reversible Before/After and Cancel, and emits only byte-changed before/after tile pairs for one enclosing history transaction. Its stroke input reuses distance-based retouch sampling, with per-dab displacement and final-segment flushing before comparison or Apply. The engine session is not yet connected to editor events, controls or history.

## Canvas file drop

Both editor shells use the same native viewport adapter for the visible photo import affordance. The editor shows its clickable picker after explicit blank-document creation and hides it on canvas interaction or layer rendering. A static, noninteractive status-bar cue and a dashed viewport outline persist independently of layer rendering, recovery and React status-bar remounts. Both shells load the same source-owned shell stylesheet and associate the cue with the keyboard-focusable stage. Drag feedback never intercepts pointer or drop events; the existing importer retains permission, replacement, layer and history decisions. Paint CSS consumes the vendored canonical web tokens during generation.

The viewport owns file drag-and-drop; the importer retains its image decoding,
size and layer-memory validation. A nonempty local document uses the shared
Radix dialog styles to choose layer import or replacement; a plain white or
transparent single layer bypasses the choice. Shared rooms accept layer imports
only, subject to existing permissions. Cancel and failed decoding leave history
unchanged. Successful replacements use the new Recent identity and preserve the
previous document and its undo history, subject to the existing history budget.
For multiple files the first replacement sets the canvas; the rest are layers.
The import module owns a single in-flight image operation and shows an accessible,
nonmodal indeterminate progress bar while decoding, archiving and applying it.
Local photo import uses a 50 MP limit, up to 16384 pixels per side, and a
bounded 100 MP layer budget. The full-resolution raster is staged before
replacement. Local recovery and export use the same size admission; shared
projects retain their existing limits. The larger
[tiled large-image pipeline](../specs/paint-large-image-import.md) remains a separate requirement.

## Tilt Shift

The sidebar opens a layer-bound editor session. Canvas 2D previews the result
at a bounded resolution. Three separable box passes approximate Gaussian blur
on premultiplied pixels. A gradient keeps a sharp band and a source-atop draw
preserves alpha. Apply prepares the next composite before replacing the layer
canvas and recording the previous pixels in history.

## Liquify

The sidebar button loads the panel and the raster session on first use. The
session edits a copy of the layer, so strokes, comparison and Cancel leave the
document alone. Apply checks that the layer, document and selection are still
the ones it opened, then commits one history entry. The preview owns pointer
and keyboard strokes; the panel only reads session state and sends commands.

## Library adoption and candidates

| Area                     | Library                                                                                     | Adoption criterion                                                                                                                                   |
| ------------------------ | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| IndexedDB recovery       | [idb](https://github.com/jakearchibald/idb)                                                 | Preserve existing database schema, transactional writes, local launcher and offline recovery.                                                        |
| Browser regression tests | [Playwright](https://playwright.dev/) and [axe-core](https://github.com/dequelabs/axe-core) | Exercise real pointer, touch, keyboard and narrow-panel workflows; combine automated accessibility checks with manual testing.                       |
| Worker messaging         | [Comlink](https://github.com/GoogleChromeLabs/comlink)                                      | Adopt only where typed RPC simplifies the protocol without compromising request coalescing, cancellation, progress or buffer transfer.               |
| Object transforms        | [Fabric.js](https://fabricjs.com/) or [Konva](https://konvajs.org/)                         | Prototype for editable objects only if benchmarks demonstrate a benefit; do not replace the raster compositor or introduce a second source of truth. |

## Migration handoff (2026-12-03)

This specification is the source of truth for subsequent coding sessions. Continue in the existing Paint editor, not a separate replacement application. The collaboration delivery issue is [#331](https://github.com/workbench-soft/workbench-soft.github.io/issues/331).

The [complete delivery specification and acceptance register (P01–P24)](paint-delivery-spec.md) is normative alongside this architecture document and #331. It expands the scope to all editor functionality, AI, recovery, local/public parity, collaboration, engineering quality and release verification. Use its stable requirement IDs and evidence rules in every implementation session; retain the architectural constraints below.

### Historical verified baseline

The following work was merged by commit `028b290e41fcf1a5ff096cc9dfe7fb0a7c152921`. Verify current main, open PRs and deployment before starting; later sessions may have advanced it.

| PR                                                                                                                                                                                                                                    | Delivered                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| [#332](https://github.com/workbench-soft/workbench-soft.github.io/pull/332)                                                                                                                                                           | Raster and region patch primitives                                                                                       |
| [#358](https://github.com/workbench-soft/workbench-soft.github.io/pull/358)                                                                                                                                                           | Extracted file commands and regression fixes                                                                             |
| [#360](https://github.com/workbench-soft/workbench-soft.github.io/pull/360)                                                                                                                                                           | React/Yjs dependencies and collaboration foundations                                                                     |
| [#361](https://github.com/workbench-soft/workbench-soft.github.io/pull/361), [#362](https://github.com/workbench-soft/workbench-soft.github.io/pull/362)                                                                              | React file/history toolbar and viewport controls                                                                         |
| [#367](https://github.com/workbench-soft/workbench-soft.github.io/pull/367), [#370](https://github.com/workbench-soft/workbench-soft.github.io/pull/370)                                                                              | React layer rows, thumbnails, blend, opacity and layer actions                                                           |
| [#372](https://github.com/workbench-soft/workbench-soft.github.io/pull/372), [#374](https://github.com/workbench-soft/workbench-soft.github.io/pull/374), [#376](https://github.com/workbench-soft/workbench-soft.github.io/pull/376) | Tool palette, brush, color, text and advanced settings                                                                   |
| [#377](https://github.com/workbench-soft/workbench-soft.github.io/pull/377), [#378](https://github.com/workbench-soft/workbench-soft.github.io/pull/378)                                                                              | Radix layer rename, new canvas and edit text forms                                                                       |
| [#394](https://github.com/workbench-soft/workbench-soft.github.io/pull/394), [#395](https://github.com/workbench-soft/workbench-soft.github.io/pull/395), [#396](https://github.com/workbench-soft/workbench-soft.github.io/pull/396) | React recent rows, alignment, selection operations, Smart Selection coordinates, autosave preference and project actions |

PR #396 passed [Pages](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47043994773) and [Paint browser quality](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47043994747) before merge. Production deployment of that merge was not yet verified when this handoff was recorded. For the current main checkpoint (#492), deployment evidence, open PRs and prioritized remaining work, use the [delivery register](paint-delivery-spec.md#current-checkpoint--2026-12-03). Do not treat this historical table as the current backlog.

### Target architecture and ownership

- `src/pages/paint/editor-shell.astro`: route/layout and asset delivery. Renders the shared React shell without importing legacy HTML (#467). Runtime React mount adapters and the standalone native fallback remain transitional.
- `src/paint/ui/`: React/TypeScript components, accessible Radix dialogs/menus, Lucide React icons and selector-based Zustand stores for UI/session state. One authoritative editor UI; eliminate the temporary DOM ports and duplicated controls once both launch modes use the same implementation.
- `src/paint/engine/`: canonical TypeScript engine primitives, commands and lifecycles, independent of React and accessed through typed state/effect ports. `src/paint/editor/` owns typed browser adapters and domain state. `public/paint/editor-engine.js` is generated by `scripts/build-paint-engine.mjs`; `public/paint/modules/` retains generated standalone modules and compatibility helpers. Canvas pixels, pointer-rate samples, transient gestures, worker buffers and history must not live in React component state.
- `src/paint/collaboration/`: Yjs durable document adapter, local persistence, provider/session state and room URL helpers. Zustand is not a second durable shared document. Awareness is transient, not saved artwork.
- Canonical engine modules MUST NOT access ambient `document` or `window`, directly, through `globalThis` aliases, or by destructuring either property; browser adapters MUST pass their owning element's `ownerDocument` and `defaultView`. This keeps embedded editors and tests in the right browser context.
- Keep one raster engine, preserve Canvas 2D and existing drawing-core algorithms. Konva/Fabric are optional only for proven object-editing benefits; do not rewrite the compositor. Keep the same local launcher experience and existing offline project formats.
- Prefer established libraries over bespoke infrastructure; no broad rewrite, no new public CDN startup dependencies, no duplicate application.

### Remaining work in priority order

- [x] **React surface and dialog migration (implementation/CI).** Header, tool palette, Layers and Properties sidebar, viewport controls, Export, Recent, Inpaint, Upscale, new canvas, text and rename are React-rendered. #479/#481 consolidated dialog roots; #483 unified Header; #485/#490/#492 unified the sidebar. Preserve stable form portals, floating Inpaint, focus, paging, progress, cancellation and file operations. Final offline/device parity remains a separate gate.
- [ ] **Complete UI ownership and local cutover.** The compiled route no longer imports legacy HTML. Remove residual native bootstrap/DOM state initialization, duplicate bindings and presentation writes through explicit contracts; maintain Canvas ownership. Workspace #429/#430 provide the shared compiled build and explicit cached offline startup. Verify actual Windows/disconnected launch, existing project recovery and feature parity before deleting the 782-line standalone source fallback and redundant build/test paths. Do not create a second editor. State 2026-12-26: the ownership tasks U01 to U08 of [React ownership](../specs/paint-react-ownership.md) are merged. Left: the Windows run without a network by a person, then the removal of the standalone page and its build and test paths.
- [x] **Decompose the inline engine.** [#812](https://github.com/workbench-soft/workbench-soft.github.io/pull/812) replaced the authored controller with strictly checked, responsibility-scoped TypeScript under `src/paint/editor/` and `src/paint/engine/`. `src/paint/editor/index.ts` initializes the adapters explicitly; `pnpm paint:engine` generates the shared standalone bundle. Canvas 2D, copy-on-write, dirty regions, batching and worker ownership remain intact. [#511](https://github.com/workbench-soft/workbench-soft.github.io/pull/511) reconciled #426, and the viewport fixture now directly imports typed modules rather than evaluating controller source. Further engine contract, device and release acceptance remains tracked in the delivery register.
- [ ] **Final UI and engine audit.** Check desktop and mobile/touch, keyboard, screen readers, focus, high zoom, narrow panels, no horizontal overflow, layer and recent row identity, undo/redo and pixel-perfect regression. Profile large canvases, repeated edits, memory/history limits and bundle/startup cost; avoid per-pointer React renders. Document measured results, not estimated completion percentages. State 2026-12-26: the automated browser, accessibility and size checks and an [Android phone run](paint-phone-check.md#result-2026-12-25) passed. Left: a screen reader, Windows high contrast, an iPhone and a real stylus.
- [x] **Complete real-time collaboration** as detailed below and in #331. Do not call the feature finished merely because Yjs dependencies or a provider adapter exist. State: version 2 rooms are live, see the [release record](paint-collaboration-release.md) of [#812](https://github.com/workbench-soft/workbench-soft.github.io/pull/812). The two-device check is the VERIFY line below. Version 3 rooms are off in production until the owner chooses.

### Collaboration: implementation and acceptance

Existing code: `collaboration-raster.js` and `collaboration-region.js` generate/replay compact RGBA patches. `shared-raster.ts` uses a Y.Array of ordered patch operations and a local-origin Y.UndoManager; peer convergence and local undo are unit tested. `session.ts` wires y-websocket, y-indexeddb, awareness and connection state. `room-link.ts` uses a random 128-bit room ID in a URL fragment and validates secure WebSocket endpoints. Since then the [authorized rooms](paint-authorized-rooms.md) added the production room service, permissions, sharing interface and engine integration. Version 3 rooms pass on the local Worker and are off in production, see [the remaining work](../specs/paint-remaining-work.md#rooms-w09). The items below keep their original wording and were checked against the live version 2 rooms on 2026-12-26. Evidence for each ticked item: the [release record](paint-collaboration-release.md), the service tests in `apps/paint/test/`, and [Paint service 51800887702](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51800887702) with [Paint browser 51800887708](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51800887708) on `ec685db0`. Provider sync is not evidence of server-side durable commit. The room identifier is not itself proof of authorization.

- [x] Establish versioned shared document metadata, stable layer IDs, layer order/properties, dimensions, base asset references, deterministic operation order, patch limits and conflict handling. Bound replay, storage and memory with safe checkpoints/compaction; retain per-user undo semantics. Match the existing 8,000,000 pixel canvas limit unless deliberately changed with tests. Never send whole canvases per pointer event.
- [x] Implement authenticated Yjs-compatible WebSocket backend with durable room storage (evaluate Cloudflare Durable Objects and private object storage). Enforce permissions, revocation, expiry, schema/size/rate limits and authorized asset access on the server. Do not use a public demo relay or treat a random URL as a complete security model. Use separate edit/view capabilities; no secrets in source or logs.
- [x] Add Share/Create room, copy/invite link, join, local versus shared project state, viewer/edit permissions, revoke, connection/sync/offline/error state and participant presence/cursors. Explicit consent before uploading local artwork. Throttle awareness and dispose providers/listeners on room exit.
- [x] Integrate actual Canvas Engine commits: brushes, pencil, eraser, feather, shapes, layer operations and transforms; selection, clone and nondeterministic AI outputs as immutable patches/assets with base revision preconditions where needed. Do not silently permit unsupported shared tools; feature-gate until implemented. Remote changes must converge and not enter local undo history.
- [x] Verify two real independent browser contexts: overlapping/disjoint strokes, eraser, concurrent layer actions/transforms, local-only undo/redo, offline edits and reconnect, reload after all clients leave, read-only users, unauthorized writes/assets, revoke and malformed/oversize requests. The two-device part is the VERIFY line below.
- [ ] VERIFY: actual two-device production sharing after backend and site deployment. Two browser contexts on one computer passed, two physical devices did not run.

### Session workflow and definition of done

1. Read this document, issue #331 and current main; inspect open Paint PRs and CI. Reconcile rather than reimplement completed work. Update the roadmap when milestones are merged, distinguishing verified from pending.
2. Batch related changes into coherent PRs; use explicit engine/UI boundaries and preferably modules of at most 100 lines. Retain tests and user-visible behavior. Avoid unrelated changes and respect concurrent work.
3. Run `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm format:check`, `pnpm check`, `pnpm test` and `pnpm build` using the repo-pinned toolchain (mise). Regenerate CSS with `pnpm paint:css` when applicable. Run `.github/workflows/paint-browser.yml`, which exercises both static/local and built React editor with Playwright and axe-core. Require green code and browser checks before merge; verify Pages and any backend deployment separately.
4. Create and merge PRs once verified, report exact PRs/commits/test results, current deployment and any blockers. Do not mark the UI migration complete until one shared React UI works in both launch modes with no old UI duplication. Do not mark collaboration complete until actual authorized multi-user editing is deployed and tested.

## Dependency acceptance

- Check upstream maintenance, license, security, browser support, bundle size and transitive dependencies.
- Pin versions and commit the package-manager lockfile; use locally served assets for core editing and recovery. No new required third-party CDN calls at application startup.
- Test both the published site and the workspace local launcher. Preserve project formats, offline workflows, undo/redo and existing user-visible behavior.
- Measure interaction latency and memory on representative large images before replacing a hot path. Avoid unnecessary framework migrations.
- Keep application-specific state and domain logic separate from library adapters. Add behavioral regression tests and require the existing checks and build to pass.

The editor bundle resolves registered standalone engine modules to their canonical TypeScript implementations, so static imports cannot duplicate code or module-scoped state. Lazy standalone URLs and generated-module parity checks remain unchanged.

The editor retains synchronous model cache keys but loads model storage only on the first asynchronous model operation. Concurrent requests share the load and a failed import can be retried.

## Module size and organization

- Aim for at most 100 lines per handwritten source module, grouped by one responsibility. Prefer direct imports, pure functions and explicit dependencies.
- New extracted modules in `public/paint/modules/` and React UI modules in `src/paint/ui/` have an enforced 100-line budget. Keep workers as regular ES modules, not generated JavaScript strings.
- Exclude generated assets, lockfiles and third-party code from this guideline. Split larger existing editor controllers and styles incrementally; do not hide complexity behind arbitrary line breaks or cyclic dependencies.

## Local recovery adapter

Use pinned `idb` 8.0.4 (ISC) for promise-based IndexedDB transactions and cursor enumeration. The database schema remains unchanged; the adapter explicitly awaits transaction completion. Vendor the unmodified npm browser module and license for static/local launch, and verify the copies against the locked dependency in CI.

## Style and model infrastructure

- Edit the ordered CSS source modules in `src/paint/styles/`; run `pnpm paint:css` to regenerate the single locally served stylesheet. CI verifies the generated asset against the sources. This preserves cascade order and avoids many startup requests.
- The model catalog and model/runtime cache are independent ES modules under `public/paint/modules/`. The store accepts its browser platform dependencies, so tests exercise the actual cache implementation without extracting HTML or requiring model downloads.

## Raster and history boundaries

- `layer-compositor` renders the visible layer stack and `stroke-compositor` handles full and dirty-region stroke blending using a reusable scratch mask.
- `drawing-paths`, `clone-stamp` and `modifier-hints` isolate tool geometry and input presentation. `history-budget` counts unique copy-on-write canvases in one reverse traversal and retains the most recent undo state.
- The keyed layer list owns row identity; retain it across selection and metadata changes rather than replacing the list DOM.

Editable text placement now enters `src/paint/engine/text-placement.ts` through typed settings and effect ports. `src/paint/editor/text-place.ts` adapts the existing canvas and layer transaction; the command does not mutate the DOM or history directly.
