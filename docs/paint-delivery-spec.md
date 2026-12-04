# Paint complete delivery specification and acceptance register

Companion to [Paint architecture](paint-architecture.md) and [collaboration issue #331](https://github.com/workbench-soft/workbench-soft.github.io/issues/331). All three apply; this register expands rather than replaces the existing requirements. Continue the existing editor, not a second application. IDs are stable for independent implementation sessions. P0 and P1 are both required for final acceptance; priority is sequencing, not optional scope. Existing functions are to be tested and repaired only where gaps exist.

## Evidence and status rules

Use **open**, **partial**, **merged / unverified**, **verified**, or **blocked** per requirement. Merged code is not evidence of production behavior. Each session must recheck main, open PRs, CI and actual implementations; cite exact PR/commit, test run, measured results and deployed revision. Record residual gaps and owners in this register without claiming completion from a UI, adapter, or mock alone. Do not duplicate parallel work. The baseline below was checked on 2026-12-03.

### Engine splitting checkpoint — 2026-12-04

- Verified deployed revision: [`bbd87ecbcd65b91c9df4a5c7b1f15d7805d286c9`](https://github.com/workbench-soft/workbench-soft.github.io/commit/bbd87ecbcd65b91c9df4a5c7b1f15d7805d286c9), including [#771](https://github.com/workbench-soft/workbench-soft.github.io/pull/771) and [#772](https://github.com/workbench-soft/workbench-soft.github.io/pull/772). #772 passed [Pages](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47277092524) and [Paint browser quality](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47277092386) before merge. Its main [Pages deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47277553210) completed the actual deploy-pages step; the [main browser run](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47277553207) also passed. Local validation covered 1,537 tests, Astro diagnostics, repository lint/format and the production build.
- This next implementation slice extracts pointer sessions, gesture entry/completion, wheel navigation, fill/eyedropper commands, transform entry/keyboard commands, smart-selection requests and worker ownership, model inventory/operations, and project/recovery commands into canonical TypeScript modules. Browser adapters retain DOM targets, coordinates, capture, focus, rendering and platform access. Direct behavioral and generated-runtime parity tests accompany the extracted responsibilities; its own PR checks and deployment must be verified separately from the checkpoint above.
- Review fixes: superseded smart-selection callbacks cannot finish or terminate a replacement request; stale model inventories cannot publish older storage state; requesting persistent model storage preserves an already completed upscale result. Pointer cancellation, queued stroke samples, copy-on-write history and worker buffer transfers retain their existing ordering.
- P03/P04 remain **partial**. Remaining controller policy includes layer/history transaction coordination, tool and temporary-tool transitions, selection delete/invert/lift and resize entry, text-placement commands, viewport state transitions, Inpaint dialog availability and upscale result application/export. Existing handwritten engine modules and source-slicing adapter tests still need incremental migration. Native fallback retirement remains subject to P19 physical-device/offline acceptance.

### Current checkpoint — 2026-12-03

Audited main: [`045435cb52081a148cc8c24f5cd7dcfff200eb5d`](https://github.com/workbench-soft/workbench-soft.github.io/commit/045435cb52081a148cc8c24f5cd7dcfff200eb5d), including merged #492. The following is a factual checkpoint, not final acceptance.

- #492 passed [Pages](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47086876418) and [Paint browser quality](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47086876436). Post-merge Pages 47091351070 (deploy job succeeded) and browser 47091350403 both passed.
- Later React checkpoint: #501, #504, #505, #506, #507, #512, #522, #530, #547 and #552 are merged. Last verified deployment in this audit: #547, revision `bd1a7fc77b278d489d4dda2c9756c5cb1e3e2bf6`, [Pages 47203448596](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47203448596) (deploy job succeeded), browser 47203448385. #552 passed pre-merge Pages 47203762085 and browser 47203762077. No live device smoke test is claimed.
- All main UI surfaces are React-rendered in the compiled shell. Header, tool palette, entire sidebar and viewport controls have direct roots. Export, editor forms/rename, Recent, Inpaint and Upscale have dedicated roots: nine runtime installers in total. Persistent dialog bodies use stable portals; they are not separate roots. Canvas and transient geometry remain engine-owned.
- Remaining migration evidence: `public/paint/editor-engine.js` is 3,525 lines; `public/paint/index.html` is a 782-line standalone fallback. Bootstrapped dialogs, DOM-derived initial metadata, native adapters, status/recovery/dimensions writes and document event handshakes remain. These counts are a baseline, not a target to mechanically split by length.
- Open PRs: [#426](https://github.com/workbench-soft/workbench-soft.github.io/pull/426) unsaved-project guard (P03/P10), [#427](https://github.com/workbench-soft/workbench-soft.github.io/pull/427) shared metadata (P11), [#351](https://github.com/workbench-soft/workbench-soft.github.io/pull/351) viewport rendering and motion accessibility (P20/P21), [#365](https://github.com/workbench-soft/workbench-soft.github.io/pull/365) CI path coverage (P23; draft for review, do not bypass). Reconcile against main before merging or changing overlapping files.
- Workspace #429 and #430 are merged; compiled/offline launch has Windows CI evidence, not actual disconnected Windows acceptance. Do not remove the native fallback before P19 verification.
- Collaboration inspection: `shared-raster.ts` implements ordered raster patches and local-origin Y.UndoManager; `session.ts` implements y-indexeddb, y-websocket, awareness and connection state; `room-link.ts` implements random room IDs and endpoint checks. No verified real engine integration, authenticated durable room backend, permission enforcement or production sharing. Yjs provider sync is not a server durability acknowledgement.

### Workstream status at checkpoint

| ID  | Status  | Delivered / outstanding acceptance                                                                                                    |
| --- | ------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| P01 | partial | React surfaces, controlled dialogs/fields and shared startup merged; real local parity and final interaction verification remain.     |
| P02 | partial | Direct header/sidebar, consolidated dialogs and bootstrap-free compiled dialogs; standalone fallback retirement remains gated on P19. |
| P03 | partial | Typed engine primitives and lifecycles exist; finish command coordination and replace remaining source-slicing tests.                 |
| P04 | partial | Typed UI command/state ports; finish explicit metadata/defaults, status, worker and engine boundaries.                                |
| P05 | partial | Drawing tools exist; audit pixel fidelity, input latency, missing tools and shared parity.                                            |
| P06 | partial | Selection/transforms exist; verify complex masks, off-canvas retention and repeated transforms.                                       |
| P07 | partial | Stable layer UI, commands and blends; verify persistence, compositing and shared schema/order.                                        |
| P08 | partial | Inpaint UI/local repair and private runner boundary; actual authorized Gemini/inference quality unverified.                           |
| P09 | partial | Upscale UI, model cache, workers and results; real inference, SeedVR2 feasibility and memory tests outstanding.                       |
| P10 | partial | Recovery/IndexedDB/recent projects; unsaved guard, crash/quota/migrations and physical offline tests outstanding.                     |
| P11 | partial | Yjs raster foundation; shared metadata #427, schema, replay validation and checkpoint contract outstanding.                           |
| P12 | open    | Authenticated durable rooms, private assets, server validation, backup and operation.                                                 |
| P13 | open    | Server-enforced roles, invites, expiry/revocation, upload consent and security tests.                                                 |
| P14 | open    | Awareness foundation only; share/join UI, participants, permissions and recovery UX.                                                  |
| P15 | open    | Connect actual Canvas commits to shared deterministic patches and render remote dirty regions.                                        |
| P16 | open    | Shared structure, transforms, text, selection, clone and immutable AI/resize results.                                                 |
| P17 | partial | Local-origin raster UndoManager; real shared undo/redo semantics, checkpoints and restart tests.                                      |
| P18 | partial | Client persistence/provider exists; durable server acknowledgement, offline replay and fresh-device restore outstanding.              |
| P19 | partial | Shared compiled build and explicit offline launcher; physical Windows and offline parity outstanding.                                 |
| P20 | partial | Keyed lists/selectors/worker foundations; #351, measured budgets, 8M-pixel and long-session profiles outstanding.                     |
| P21 | partial | Radix/Lucide and browser accessibility checks; manual assistive technology/device and WCAG acceptance outstanding.                    |
| P22 | partial | Unit and browser CI; full device/browser, real AI and authenticated multiplayer matrices outstanding.                                 |
| P23 | partial | Pages and Paint browser workflows; #365 review, backend pipeline and final release verification outstanding.                          |
| P24 | partial | Normative spec and evidence register; independent final acceptance and complete documentation outstanding.                            |

## Workstreams and requirements

### P01 — React UI completion (P0; partial)

- P01.1 (partial): One React 19/TypeScript UI with selector-based Zustand UI state, Radix accessible dialogs/menus, Lucide icons, stable layer/recent row identity and no duplicated state. Canvas surface and status bar merged in #459 (Pages 47067534331, browser 47067534203). Header merged in #462 (Pages 47068623203, browser 47068622871). Tool palette merged in #464 (Pages 47070755482, browser 47070755421). Right sidebar merged in #465 (Pages 47072172797, browser 47072172735). Last legacy HTML import removed in #467 (Pages 47072796223, browser 47072796218; production 47073690668). The complete right sidebar now mounts in one root (#492). Runtime startup adapters, native bootstrap controls and the standalone fallback still remain. Canvas DOM is deliberately not hydrated, since the raster engine owns its pixels and transient geometry.
- P01.2 (partial): Upscale action boundary merged in #432 (Pages 47053797677, browser 47053797960); subscribed model cache view merged in #435 (Pages 47054303289, browser 47054303256). Inpaint typed action boundary merged in #437 (Pages 47054779479, browser 47054779386). Inpaint subscribed form state merged in #438 (Pages 47055627662, browser 47055627596). Model-download progress/status/cancellation merged in #444 (Pages 47060022126, browser 47060022123). Inference dimensions, status and progress merged in #446 (Pages 47061012294, browser 47061012293). Inference options, SeedVR2 availability and Start/Cancel controls merged in #448 (Pages 47062503402, browser 47062503491). Upscale result preview and direct React actions merged in #452 (Pages 47065503334, browser 47065503340). Remaining: remove native bootstrap and form adapters after parity; preserve Export, new canvas, text, rename, all tool/property panels and project actions. Pages deployment is verified through #492; actual Windows/offline startup and AI inference are not yet verified.
- P01.3: Preserve floating/draggable Inpaint, mask editing while open, anchored Recent popup, paging, nested confirmations, busy guards, native file pickers/downloads, focus return, Escape, cancellation and error feedback. Test all flows in real browsers.
- P01.3a (partial): Recent project typed open/remove commands merged in #439 (Pages 47055872816, browser 47055872833). Status and paging merged in #440 (Pages 47056576238, browser 47056576243). Close control merged in #442. Recent list, status and pagination merged in #454 (Pages 47065742681, browser 47065742624). Recovery settings merged in #455 (Pages 47066242719, browser 47066242825). Recent child relocation and separate rows mount handshake removed in #457 (Pages 47067032631, browser 47067032680); Recent list/body and dialog consolidated in #481 (Pages 47080888368, browser 47080888159). Native fallback is retained until P19 parity.

### P02 — Legacy UI removal (P0; partial)

- P02.1 (partial): Astro legacy readFileSync/Fragment body bridge removed in #467. Continue replacing temporary DOM ports, duplicate markup/icons/handlers and native fallback controls with explicit shared React components and command subscriptions. Shared UI mount lifecycle merged in #478 (Pages 47078922498, browser 47078922509). Three redundant dialog roots removed in #479 (Pages 47079814171, browser 47079813905). Recent body root removed in #481 (Pages 47080888368, browser 47080888159). Header root merged in #483 (Pages 47081784463, browser 47081784347). Layer panel root merged in #485 (Pages 47082951739, browser 47082951765). This slice isolates property visibility, tool description, clone feedback, modifier hints and smart recognition progress in a subscribed presentation snapshot; native rendering remains until the unified React property panel claims the port (merged #488; Pages 47085192206, browser 47085192005). Properties direct controls and removal of three detached roots and per-field portals merged in #490 (Pages 47086511066, browser 47086510949). Layers and Properties unified in #492 (Pages 47086876418, browser 47086876436). Remaining: remove native field/bootstrap duplication and document-event bridge where feasible; migrate recovery/status/dimensions output, explicit UI configuration, and startup to one engine-owned contract. Do not consolidate roots solely for a count or disrupt stable Radix portals. Status, dimensions and recovery text merged in #495 (Pages 47095630033, browser 47095630211; main Pages 47097269904, browser 47097269853). All 18 advanced fields now share an explicit configuration and startup state with React and the native fallback, eliminating DOM-derived defaults and field descriptors (merged #498; Pages 47098390803, browser 47098389789). Tool settings likewise initialize from their schema and saved brush feather preference, native input events pass explicit values, and Upscale opens via a named engine command (merged #499; Pages 47098732208, browser 47098732217). All 19 property buttons now share explicit initial metadata and retain pre-publication state changes without DOM reads (merged #501; Pages 47100556851, browser 47100556875). Initial and live viewport controls share React button markup and presentation defaults (merged #504; Pages 47100632444, browser 47100632410). Layer buttons, blend and opacity fields share React markup (merged #505; Pages 47101218490, browser 47101218640). Grouped port startup and disposal for the sidebar and viewport merged in #506 (Pages 47109813448, browser 47109813268). Ten main editor UI ports now register directly without request/ready DOM events (merged #507; Pages 47111257847, browser 47111257646). Direct registration for Inpaint, Upscale, Recent and Export and removal of the old port discovery transport merged in #512. Direct editor form/rename requests merged in #522. Explicit ownership and native listener release for sidebar fields/actions (#530), file toolbar (#547), viewport and tool palette (#552) merged. Remaining: bootstrap/native dialog and layer adapters; retire standalone fallback only after P19.
- P02.2: Remove legacy only after P01/P04/P19 parity; no second editor or lost offline workflow. Verify listener disposal and no duplicate actions.

### P03 — Canvas Engine decomposition (P0; partial)

- P03.1: Split remaining large editor-engine.js by document/layers, rendering/compositing, viewport, pointer/gestures, drawing, selection/transforms/text, history, projects/autosave/recovery, import/export, AI/workers, shortcuts and collaboration integration. Reuse existing modules and drawing-core; module names are responsibilities, not mandates to add redundant controllers.

- P03.1 implementation slice: a generic TypeScript history controller owns undo/redo stacks, divergent edits, resize markers and recovered history. Existing memory budget, copy-on-write snapshots and rendering remain unchanged; direct behavior and generated-runtime parity tests cover the extracted responsibility. CI/merge evidence is recorded separately.

- P03.1/P03.2 implementation slice: frame-coalesced gesture scheduling uses a generic TypeScript queue preserving all pen samples, latest-only shape/transform previews, explicit flush and cancellation. Existing regression tests now import the canonical typed source, with generated standalone parity coverage.

- P03.1/P03.2 implementation slice: clone-stamp sampling and coverage and drawing/selection path primitives now have canonical TypeScript sources. Clone pixel fidelity tests import the typed kernel, and path tests verify coordinate normalization, stationary dabs, closed selections and runtime parity. Gesture queue migration merged in #590 after Pages and Paint browser quality passed.

- P03.1 implementation slice: immutable TypeScript layer-stack primitives now handle metadata patches, visibility/locking, reordering, insertion and protected deletion across ordinary, text and extracted-object layers. Unchanged layers and canvas references are retained. Direct tests cover behavior and standalone runtime parity; remaining document ownership, raster operations and compositing stay in scope. History extraction merged in #525 after Pages and Paint browser quality passed.

- P03.1 implementation slice: TypeScript document model owns edit revisions, project generations, shallow copy-on-write document snapshots, monotonic layer identities, layer defaults and duplicate semantics, and the aggregate layer allocation limit. UI/controller effects and raster copying remain separate; direct behavioral tests and generated standalone runtime parity cover this extraction. Layer stack extraction merged in #533 after Pages and Paint browser quality passed.

- P03.1 implementation slice: typed raster surface allocation and copying now share one Canvas 2D primitive across copy-on-write edits and both upscale snapshot paths, preserving canvas dimensions, pixel readback options and original raster references. Direct tests and standalone runtime parity cover allocation, copying and unavailable contexts. Document model extraction merged in #548 after Pages and Paint browser quality passed.

- P03.1/P03.2 implementation slice: dirty-region geometry, layer rendering and masked stroke compositing now have canonical TypeScript sources, sharing a typed region contract. The existing clipped redraw, immutable undo base and reusable selection scratch surface are preserved. Tests verify region bounds, clipping, hidden layers, scratch reuse and standalone runtime parity. Raster surface extraction merged in #553 after both CI workflows passed.

- P03.1 implementation slice: framework-independent TypeScript viewport geometry owns pan limits, anchor-preserving zoom, fit-to-screen with ruler insets, image coordinate conversion and pinch metrics. The controller retains DOM events and rendering scheduling; existing motion and gesture lifecycle remain in scope. Direct geometry tests and runtime parity cover the extraction. Compositor migration merged in #560 after both CI workflows passed.

- P03.1 implementation slice: viewport motion now has a canonical TypeScript controller with typed scheduling, timing, movement and reduced-motion ports. Preserves wheel coalescing, direction reversal, drag velocity and inertial release. Direct deterministic tests cover motion, cancellation and runtime parity; pointer gesture lifecycle and DOM event adapters remain in scope.

- P03.1/P03.2 implementation slice: deterministic feathered and hard brush coverage now has a canonical TypeScript raster kernel, with generic pixel-patch and context contracts. Existing pixel regressions cover sample-independent coverage, clipping and soft edges; generated standalone parity guards the offline entrypoint. Viewport motion merged in #585 after both CI workflows passed.

- P03.1 implementation slice: canonical TypeScript pointer input owns touch IDs, previous positions, pinch metrics and click-only tool deferral/slop. DOM pointer capture and drawing effects remain in the browser adapter. Direct tests cover replacement, cancellation cleanup, tool policy and generated runtime parity. The existing adapter test exercises actual typed policy. This reconciles #605 against current main, including fill and eyedropper deferral; CI evidence remains pending.

- P03.1/P03.2 implementation slice: pixel alpha bounds and weakly keyed layer bounds caching now have canonical TypeScript sources. Transparent pixels, partial alpha, retained off-canvas geometry and explicit invalidation preserve existing semantics; tests cover cache identity, empty bounds and generated runtime parity. Pointer input merged in #675 after both CI workflows passed.

- P03.1/P03.2 implementation slice: pen pressure normalization and variable-width stroke interpolation now have a canonical TypeScript implementation. Existing pressure behavior and sample continuity tests import the typed kernel directly; standalone parity protects the offline runtime.

- P03.1 implementation slice: hover-axis projection, logical pointer offsets, directional snapping and modifier transitions now have canonical TypeScript sources. Existing Shift-hover regression tests exercise the typed implementation, and generated runtime parity protects the standalone entrypoint. The browser adapter continues to own pointer capture and rendering effects.

- P03.1/P04.3 implementation slice (2026-12-04): keyboard context, history/modifier precedence and navigation/tool routing now use explicit TypeScript state and effect ports. Inpaint region preparation, private generation/seam processing, stale-target validation and bounded commit orchestration are typed. SeedVR2 and local neural upscaling have typed job ownership and phase guards; each job retains its own original image, and cancellation releases its worker or decoded bitmap without affecting a replacement job. Direct behavioral tests cover cancellation, superseded results, failure cleanup, native text/Space handling and generated standalone parity.

- P03.1/P03.2 reconciliation: opacity history transactions, retained raster memory accounting, layer merge/selection fill, transform snapping, text bounds and retained raster transform planning now have canonical TypeScript implementations. This incorporates the distinct work proposed in #756, #754, #753, #752, #747 and #751 while preserving the newer text and transform workflows. The worker/crop proposals #730, #732, #741 and #743 were already incorporated by #733; #771 added private inpaint transport. All ten superseded proposals are closed after reconciliation in #772. Copy-on-write history, bounded raster operations, native fallback and the shared public/local engine remain in place.

- P03.1/P04.3 lifecycle slice (2026-12-04): typed pointer sessions and gesture entry/completion preserve touch/pen arbitration, final sample flushing, mask and resize rollback, pan release and transform transactions. Smart-selection requests own worker callbacks, cached pixels and timeouts. Model operations own inventory publication, downloads/removal/persistence and SeedVR2 status probes. Project/recovery commands preserve loaded baselines, exact history references, discard guards, startup recovery and autosave scheduling. Direct-import tests exercise behavior and generated JavaScript parity; remaining command coordination is listed in the current engine checkpoint above.

- P03.2: Retain Canvas 2D, copy-on-write, dirty rectangles, reusable buffers and gesture batching. Prefer modules at most 100 handwritten lines; eliminate circular dependencies and unnecessary global state.
- P03.3: Reconcile #426; test unsaved revision tracking, beforeunload, autosave-before-discard success/failure. Replace source-slicing VM tests incrementally with direct imports and behavioral tests.

### P04 — Typed engine contracts (P0; partial)

- Engine implementation source must be TypeScript, independent of React. Migrate one responsibility at a time; keep browser/DOM effects in adapters. Until the raw standalone launcher is retired under P19, generated JavaScript runtime modules may remain in `public/paint/modules/`, with a direct-import behavioral test and an automated source/runtime parity assertion. Regenerate the first migrated guard with `node scripts/sync-paint-engine.mjs` and format with `pnpm exec oxfmt public/paint/modules/unsaved-project-guard.js`. Do not maintain separate handwritten implementations.

- P04.1 (partial): Incremental TypeScript migration and typed commands/events/subscriptions for engine/UI/worker boundaries, explicit lifecycle and ownership; preserve runtime compatibility and build paths. Brush/shape/selection values merged in #470 (Pages 47074566514, browser 47074566371). Advanced settings reads and change effects merged in #472 (Pages 47078083196, browser 47078083279); DOM remains for initial state and browser validation/focus. All 19 property action commands merged in #476 (Pages 47079350679, browser 47079350655).
- P04.2: Canvas pixels, pointer-rate data, gestures and worker buffers stay outside React. Zustand owns UI/session state; Yjs owns durable shared state. No second durable source of truth.
- P04.3: Validate boundary inputs, async cancellation, errors and resource cleanup. Maintain shared drawing-core geometry rather than duplicating Farnear logic.

### P05 — Drawing tools and raster quality (P1; partial, audit and repair)

- P05.1: Brush, pencil, eraser, feather, clone stamp (source/offset/soft edge), fill, eyedropper, shapes (outline/fill), color/alpha and editable text; verify pixel accuracy, transparency, edge quality, continuous strokes and undo.
- P05.2: Mouse, touch, stylus/pressure where supported, modifiers and shortcuts; no input lag, dropped strokes or gesture conflicts. Preserve existing behavior and add regression tests for gaps.
- P05 evidence (partial): #520 clone maximum coverage; #526 hard-stroke coverage; #544 editable text bounds; #608 bounded clone/brush reads and 7.68 MP browser fixture; #597 pen pressure for brush/pencil/eraser and simulated finger/pinch cancellation. These PRs passed Pages and Paint browser quality before merge. #615 adds fill and eyedropper with real-browser pixel and history tests; #630 restricts flood traversal to selected pixels and suppresses no-op history entries. #650 verifies filled/outlined shapes, opacity, untouched pixels and undo/redo. #653 verifies styled editable text, transform, project reload, re-edit and exact undo. Both passed Pages and Paint browser quality before merge. #689 measures actual delivered pointer events to Canvas composite completion on a 3200x2400 document in Chromium 134.0.6998.35 (Pages 47231070153, browser 47231070145). Across the three builds, 72/72 moves were composited with continuous stroke pixels, p50 0.3 ms, p95 0.5 ms, worst 4 ms, and maximum dirty region 2432 pixels. This is a separated-event CPU-side baseline, not end-to-end display latency, burst-load FPS or a device SLA. Physical stylus pressure, representative latency budgets and shared tool parity remain open.
- P05.3: Verify each tool's shared-mode integration with P15/P16 or explicitly disable unsupported operations until delivered.

### P06 — Selection and object transforms (P1; partial, audit and repair)

- P06.1: Rectangle/free selection, magic and AI smart selection, add/subtract and feather; recognize complete disconnected illustrations and preserve antialiasing.
- P06.2: Convert selection to layer; move/rotate/resize, align, reselect and re-edit objects. Restore background on moves; avoid ghost contours, preserve off-canvas pixels and original raster quality across repeated transforms.
- P06 evidence (partial): #514 preserves original selection pixels on no-op resize and explicit smart-object provenance; #535 preserves off-canvas resize anchors; #562 keeps user-combined smart masks and deterministic inpaint stroke coverage. Pages and Paint browser quality passed before merge. #637 preserves exact transform geometry when returning to the gesture origin. #640 adds explicit local fast recognition fallback when AI runtime or inference fails; the browser test blocks the AI CDN and checks foreground/background mask output. Pages and Paint browser quality passed before merge. #656 verifies combined rectangular, elliptical and freehand selection masks, subtraction holes, antialiased coverage, masked drawing and Undo/Redo across editor builds. #658 runs actual SlimSAM inference in Chromium (not fast fallback), including a cached second prompt. #660 fixes near-tied part versus whole-object mask ranking and measures two annotated Penn-Fudan photographs: IoU 91.94% and 85.59% (second improved from 28.75%); both exceed the 50% smoke-test floor without fallback. Pages, Paint browser quality and the real AI inference workflow (47225847368) passed before #660 merged. These two photographs are limited evidence, not comprehensive segmentation quality acceptance. #671 adds independent inward selection feather (0–64 px, default zero) in native and React controls for rectangle, ellipse, lasso, wand and smart selection. Browser tests verify partial coverage, hard boundaries, independent addition and Undo/Redo (Pages 47228554928, browser 47228554931). #678 exercises the actual fast recognition worker and Alt-drag on disconnected illustrated strokes, including faint detail, repaired background, untouched header/caption and exact PNG Undo/Redo across all three browser builds (Pages 47229635092, browser 47229635048). #697 verifies feathered subtraction crossing the original mask boundary, transparent deleted interior, fractional alpha, untouched excluded pixels and exact alpha Undo/Redo in three builds (Pages 47231597370, browser 47231597494). Broader illustration/photograph coverage and physical-device acceptance remain open.
- P06.3: Test large images, alpha, bounds, undo/redo and dirty-region performance; validate local segmentation and worker fallback. Shared conflicts and immutable outputs belong to P16.

### P07 — Layer system (P1; partial, audit and repair)

- P07.1 (partial): Create/delete/duplicate/rename/reorder, visibility, opacity, blend modes, merge, image import as layer, stable selection and editable text layer behavior. Layer commands and blend metadata merged in #475 (Pages 47077561221, browser 47077560810).
- P07 evidence (partial): #549 rejects destructive merges with retained off-canvas content; #572 verifies all 16 blend modes, repeated dirty-region composition and transparent PNG parity in Chromium; #589 verifies a combined drawing/selection/layer/transform workflow, six Undo/Redo checkpoints and saved-project roundtrip. Pages and Paint browser quality passed before merge. #616 adds persistent layer keys across editable project and recovery saves, including Undo/Redo for newly keyed history and unique keys for duplicates. Legacy snapshots without keys receive fresh identities; cross-snapshot identity cannot be recovered reliably. #635 retains imported full-resolution raster sources with independent dimensions, validated on project roundtrip and repeated keyboard resize in browser tests. Pages and Paint browser quality passed before merge. #667 accounts for unique retained original rasters in subsequent layer creation limits (Pages 47227069326, browser 47227069224); this is not a complete process-memory budget. #705 exercises 12 sequential brush strokes on a 3200x2400 document in each of the three browser builds, verifies retention of three distinct prior surfaces under the 96 MiB history budget, exact Undo/Redo pixel checkpoints and invalidation of divergent redo. Pages 47232947989 and Paint browser quality 47232948003 passed before merge; main browser run 47233373728 passed afterward. Autosave is disabled for this isolated history fixture; it does not measure process RSS, long-session memory leaks or recovery throughput. Shared concurrency still depends on P11/P15/P16; integrated device acceptance is not yet verified.
- P07.2 (verified in browser CI): Native layer list caches thumbnails by canvas identity; the layer presentation port preserves unchanged row snapshots and targets active refreshes. Persistent keys and project roundtrip are covered by #616 and #589. #643 verifies keyed React row retention and no thumbnail redraw on reorder, plus active-only thumbnail redraw after painting, in the published build and offline React editor (Pages 47220819353 and Paint browser quality 47220819545 passed before merge). Integrated production/device acceptance remains separate.
- P07.3: Coordinate stable shared IDs/order/properties and concurrency with P11/P16; do not implement a conflicting schema.
- P05–P07 release evidence: main commit `aaea93ac7de0eece6ea97592ffec7254653e72a1` passed Paint browser quality 47228960451 and Pages 47228960400, including the actual deploy-pages step. Main commit `38ae2c2535263369cda77b503c2b8070a61ef224` subsequently passed Paint browser quality 47231392303 and Pages 47231392121, including actual deploy-pages. This publishes changes through #689, including #678; it does not replace an independent production smoke test or certify later commits. Main browser runs 47231987884 (#697) and 47233373728 (#705) passed; Pages 47231987972 and 47233400568 skipped the actual deployment step because newer commits existed, and 47233373747 was cancelled. Subsequent non-site pushes may skip the build under the affected-path policy. Verify the latest successful actual deployment, or dispatch Pages on main, before production acceptance; a green workflow alone is not deployment evidence.
- Remaining acceptance gates: P05.3/P07.3 are blocked on authorized durable room integration (P12/P13/P15/P16); #619 is a policy primitive, not a connected shared editor. Do not enable a room using the unauthenticated session foundation. For P05.2/P06/P07.1, record physical mouse/touch/stylus device, browser/version, canvas dimensions, stroke continuity/pressure, sustained drawing responsiveness, repeated transforms and layer history/recovery results. P22/P23 require independent production and device verification; Chromium CI alone does not satisfy these gates.

### P08 — AI Inpainting and Gemini (P1; partial, actual provider unverified)

- P08.1: Local repair and online prompt-driven inpaint; integrate the authorized existing Song Catalog/Aspiration Style Gemini account pool for local/private use. Reuse its account connection/disconnection and permitted rotation/failover, respect provider quotas and terms; no credentials in source or browser bundles, no public exposure of private accounts. Public/local modes must have a safe supported fallback.
- P08.2: Editable mask, floating prompt panel, mask changes while open, preview, apply, feather/blend, undo, progress, cancellation, stale-response protection and clear unavailable/error states.
- P08.3: Verify real inference on representative images and mask boundaries, worker responsiveness and cancellation; prevent late AI results overwriting newer edits. Coordinate shared immutable patches and base revision checks with P16.

### P09 — AI Upscaling and model infrastructure (P1; partial, actual inference unverified)

- P09.1: Evaluate quality and feasibility of available neural models, including SeedVR2 where appropriate; choose supported model/runtime based on quality, latency, memory, license and platform. Do not promise unsupported browser inference or mandate a model without evidence.
- P09.2: Local/public execution paths, acceleration where supported and compatible fallback; persistent versioned model cache, integrity validation, safe download/retry and quota/eviction handling. No repeated download on normal restart; no exposed private model tokens.
- P09.3: Preview, progress, cancellation, actual inference, representative large images, memory/VRAM exhaustion and error recovery. Verify output quality and dimensions; coordinate shared canvas resize/asset changes with P16.

### P10 — Project storage and recovery (P0; partial)

- P10.1: Preserve project format and IndexedDB/idb schema compatibility; version/migrate older projects, save atomically, maintain recent projects and autosave coalescing, protect dirty edits and recover after crash/restart.
- P10.1a (partial, merged in #441 and #455; reload regression passed in browser CI): Recovery preference is an explicit engine value, not a checkbox read during autosave or dirty-state checks. React advanced controls send typed values; native controls retain the same commands. Verify preference persistence on reload and preserve existing project data.
- P10.2: Test quota/failed writes, corrupt/missing assets, cleanup of unused data, explicit export/import and fallback without data loss; preserve layers, text, original object pixels and metadata.
- P10.3: Distinguish local/shared projects and consent; shared durability belongs to P18. Test reopen after offline startup, unsaved discard confirmations, and restoration across launcher versions.

### P11 — CRDT document schema (P0; partial, reconcile #427)

- P11.1: Versioned Yjs dimensions, stable layer IDs, per-property metadata, deterministic order, immutable content-addressed base assets, independent operation records and bounded sparse raster patches. Enforce existing 8,000,000-pixel limit unless changed with evidence.
- P11.2: Deterministic replay and concurrent initialization; validate merged snapshots, operation sizes, schema migration and destructive-operation revision preconditions. Test convergence and malformed input.
- P11.3: Design safe checkpoint/compaction contracts with P17/P18, including retention, offline peers, replay, storage/memory limits and undo semantics.

### P12 — Room backend and private assets (P0; open)

- P12.1: Authenticated Yjs-compatible WebSocket room service; evaluate Cloudflare Durable Objects and existing Farnear infrastructure. No public demo relay. Durable room creation/load/recovery, ordered persistence and bounded updates; private object storage for large immutable assets.
- P12.2: Validate server-side schema, sizes, canvas/resource quotas, rate limits and asset integrity; enforce atomic room initialization and authorized reads/writes with P13. Reject malformed updates without corrupting canonical state.
- P12.3: Room lifecycle, backup/restore, monitoring and operational runbook; coordinate deployment with P23 and durable state with P18.

### P13 — Authorization and invitations (P0; open)

- P13.1: Owner/editor/viewer permissions; opaque random capabilities, distinct edit/view invite links, expiry/revocation and server-enforced authorization for connection, writes, room management and asset reads/uploads.
- P13.2: Explicit consent before uploading an existing local project. Room IDs alone are not authorization; prevent URL/referrer/log token leakage, protect secrets, validate origins and reject unauthorized or expired connections.
- P13.3: Test read-only bypass attempts, unauthorized assets, revocation of active sessions, invalid/expired invites, oversized requests and abuse. Define safe offline behavior when access is revoked; never silently upload rejected edits.

### P14 — Collaboration UI and presence (P1; open)

- P14.1: Share/Create, join, copy invite, role/revoke controls, local/shared project identity, participant list/avatars, accessible connection and error states (connecting/synced/offline/error), leave and recovery actions.
- P14.2: Transient awareness for names/colors, cursors, active tools, selections and live stroke previews; throttle/batch, validate and dispose listeners/providers on leave. Awareness is not saved artwork.
- P14.3: Keyboard/screen-reader/touch, clear viewer limitations, explicit consent, and understandable conflicts or unsynced edits.

### P15 — Shared drawing engine (P0; open)

- P15 evidence (partial): #619 establishes a fail-closed shared-tool policy; #620 validates sparse Canvas commits; #623 publishes completed raster gestures from the real editor; #625 connects the commit-port contract to validated Yjs operations with explicit attach/dispose. All four passed Pages and Paint browser quality before merge. These are not yet attached to a live authorized room; the tool policy is not yet enforced at the editor command boundary. #626 adds bounded Yjs raster region replay, dirty-region subscriptions and atomic Canvas projection batches with browser verification; this projection is not wired to an authorized live room. Integrated remote projection and shared structural operations remain open.
- P15.1: Connect real Canvas Engine commits for brush, pencil, eraser, feather, shapes and fill to deterministic ordered operations/sparse patches. No full canvas snapshot per pointer event.
- P15.2: Render remote dirty regions without recording them in local undo; preserve local preview and gesture batching. Verify overlapping/disjoint strokes and eraser concurrency, latency and convergence across independent browsers.
- P15.3: Feature-gate unsupported shared tools with clear UI, never silently lose edits.

### P16 — Shared layers, objects and AI (P1; open)

- P16.1: Integrate layer creation/deletion/reorder/properties/merge, text, image import, selection, clone, smart selection and move/rotate/resize; synchronize document dimensions and canvas resize.
- P16.2: Immutable masked raster/AI/upscale outputs and authorized assets; explicit revision/precondition checks for destructive transformations and stale AI results; deterministic conflict policy and clear recovery UI.
- P16.3: Test concurrent structural operations, transforms, asset conflicts and AI conflicts; full local/shared tool parity required at final acceptance.

### P17 — Collaborative Undo/Redo (P0; partial)

- P17.1: Local-origin Y.UndoManager foundation; extend to structural and raster operations, grouping gestures and defining compensating operations for committed patches.
- P17.2: Undo/redo only the user's own edits without rolling back remote edits; handle overlap, ordering and conflicts consistently. Define behavior across restart/checkpoints and unsupported operations.
- P17.3: Test interleaved peer edits, overlapping erasure, structural edits, reconnect and checkpoint boundaries; preserve ordinary single-user history.

### P18 — Offline sync and durable shared state (P0; partial)

- P18.1: Integrate y-indexeddb/local persistence and authenticated provider with reconnect, idempotent delivery, pending-operation visibility and deterministic merge. Preserve unsynced edits; distinguish local save from server-confirmed durability.
- P18.2: Persist canonical room state and asset references server-side before acknowledging durability; recover after any client reload, all clients leaving, server restart and fresh device join. Local IndexedDB is not the only durable copy.
- P18.3: Bounded checkpoint/compaction must preserve convergence, offline catch-up and defined undo behavior; safe reset on expiry and explicit recovery/export of rejected local changes.
- P18.4: Test offline divergence, repeated reconnect, duplicate delivery, partial failure, server restart, all clients closed and fresh browser restore; compare canonical metadata and rendered pixels across peers.

### P19 — Local/public parity (P0; partial)

See [React cutover verification and Windows acceptance](paint-react-cutover.md) for the latest merged migration evidence and the remaining physical-device gate.

- P19.1 (partial): Keep one compiled Astro/React UI and engine via paint:build and workspace launcher; workspace #430 merged, adding explicit offline launch of commit-matched compiled output (Windows Checks 47074406986). Actual Windows startup and disconnected device acceptance remain unverified. Preserve local launch workflow and existing formats.
- P19.2 (partial): Test tool, AI mode/fallback, recovery, export/import, keyboard and worker parity; distinguish deliberate environment limitations from regressions. The local compiled browser suite now has an external-network denial mode under review: browser-wide denying proxy, explicit loopback bypass and a probe proving external HTTP requests reach the proxy. This is automated browser evidence only, not physical Windows acceptance or a test of uncached AI model downloads.
- P19.3: Remove native fallback only after verified shared build parity; ensure dependency/model preparation is reliable and documented.

### P20 — Performance and memory (P1; partial, audit and repair; reconcile #351)

- P20.1: Measure startup/bundle, drawing latency/FPS, memory and history on representative images through the 8M-pixel limit; profile repeated transforms, thumbnails, selection, recent/layer lists and long sessions.
- P20.2: Dirty regions, reusable buffers, copy-on-write, coalescing, worker transfer/cancellation and lazy AI loading. No per-pointer React rendering; consider virtualization or Comlink only with demonstrated benefit, avoid unnecessary framework rewrites.
- P20.3: Bound shared traffic, awareness rate, replay, memory, resource quotas and server load; test leaks and record reproducible regression budgets based on measured baselines.

### P21 — UX and accessibility (P1; partial, audit and repair)

- P21.1: Apply relevant WCAG 2.2 AA requirements: names/roles/status announcements, keyboard order/shortcuts, focus return/traps, contrast, zoom/reflow, reduced motion and error recovery.
- P21.2: Desktop/mobile/touch/stylus layout, no horizontal overflow or inaccessible controls, consistent icons/tooltips, smooth viewport movement, clear loading/progress/cancellation, accessible collaboration roles and presence.
- P21.3: Playwright and axe-core plus manual keyboard, screen-reader and physical-device checks. Document gaps rather than claiming conformance from automated scans alone.

### P22 — Automated verification (P0; partial)

- P22.1: Direct unit, integration and real-browser regression tests for P01–P21, including tools, pixel/layer fidelity, projects/recovery, actual inference where supported, UI/dialog and cancellation behavior.
- P22.2: Multi-context tests for overlapping/disjoint edits, eraser, layer/transform/AI conflict, local undo, offline/reconnect, all-client closure, server restart, viewer/auth/revocation/assets and malformed/oversized requests.
- P22.3: Published/local builds, supported Chrome/Edge/Firefox/Safari and Android/iOS matrix; record actual tested versions, unsupported environments, device gaps, performance and accessibility evidence. Mocks are not actual production/inference proof.

### P23 — CI/CD and production (P0; partial)

- P23.1: Reconcile #365 and all open Paint PRs; ensure build/manifest/lockfile/config/worker/vendor/browser-helper changes trigger relevant CI; use pinned mise toolchain, frozen lockfile, lint, format:check, check, test, build, paint:css when needed and paint-browser workflow.
- P23.2: Site and backend deployment pipelines, isolated secrets/bindings, production auth and private storage; use staged rollout/feature gates and rollback/runbook. Do not bypass required checks.
- P23.3: Verify actual published SHA, backend deployment, local launcher and two real independent devices; report exact run links, release blockers and smoke results.

### P24 — Independent acceptance and documentation (P0; partial)

- P24.1: Maintain requirement IDs, status and evidence; architecture, project format/migrations, engine contracts, shared protocol, security, AI models/accounts, launcher, deployment/rollback and user guide.
- P24.2: Independent final review of every ID, code maintainability, supported devices, accessibility, measured performance, data recovery, actual AI and authorized multi-device editing. Return failures to owners.
- P24.3: No open mandatory acceptance gaps. Do not declare full completion based solely on merged PRs, mocks, CI or one browser. Document exact final release and residual limitations.

## Execution and dependencies

Start P03/P04 and P11 contracts independently, coordinating shared files; P01/P02 depend on typed boundaries and P19 parity before deletion. P05–P10 audit existing implementations, not rewrites. P12/P13 establish authenticated durable service before P14/P15 public sharing. P16 follows P11/P15; P17/P18 coordinate operation IDs, persistence and compaction with P11/P12. P19–P22 start baseline measurements/tests early; P23 starts CI hardening early and deploys only verified changes. P24 independently closes the release after all mandatory requirements pass.

### Next delivery sequence (parallel where contracts permit)

1. **Close existing PRs and release evidence** (P23): inspect #492 post-merge deployment, reconcile #426/#427/#351, review draft #365 without bypassing its review requirement. Avoid unrelated merges.
2. **Finish React ownership** (P01/P02/P04): migrate remaining recovery/status/dimensions output and DOM-derived initial field/action metadata into explicit snapshots/configuration; remove duplicate native event bindings, bootstrap markup and transient mount handshakes where possible. Keep pixels and pointer-rate state outside React; preserve keyboard/focus/pickers/dialog identity and browser tests.
3. **Verify actual local cutover** (P19/P22): launch compiled editor on Windows, including an offline restart using the cached build, recover existing projects and test import/export, model cache and private/local API behavior. Record device, versions, revision and results. Only then retire `public/paint/index.html`, its source-only build/test path and native fallback code, keeping one editor.
4. **Decompose the engine** (P03/P04/P10): start with unsaved-project guard and project lifecycle, then history/layers/document commands, viewport/gestures, selection/transforms/text, rendering and AI orchestration. Move one responsibility per tested slice; prefer direct-import tests, small modules and maintained libraries where evidence supports them.
5. **Establish shared document and backend contracts in parallel** (P11/P12/P13/P17/P18): finish versioned metadata, deterministic ordered operations and checkpoint/undo rules; implement authenticated durable room service and private assets. Enforce permissions and commit durable room state before acknowledgement.
6. **Integrate collaboration end to end** (P14/P15/P16/P17/P18): share/join and consent UI, awareness, actual Canvas commits, shared layer/transform/AI operations, local-only undo, offline queues/reconnect and conflict recovery. Verify all clients closed, server restart and fresh-device restoration; no silent unsupported edits.
7. **Audit existing editing and AI capabilities** (P05–P10/P20/P21/P22): close functional gaps, actual model/provider tests, large-image budgets, resource leaks, WCAG/manual and device/browser tests. Begin measurement early; perform final verification against the integrated version.
8. **Production and independent acceptance** (P23/P24): green required workflows, backend/site deployment with correct auth/storage, final two-device and offline acceptance, independent requirement-by-requirement review, release and rollback docs. No P0 or P1 requirement is optional.

Each workstream should use scoped PRs with requirement IDs, tests and current evidence. Maintain a single authoritative specification; update status when merged and separately when production acceptance is verified. No requirement may be silently dropped. New implementation choices must preserve the existing architecture and be justified by measured benefits, security and maintainability.
