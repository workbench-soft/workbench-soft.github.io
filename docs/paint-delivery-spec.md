# Paint complete delivery specification and acceptance register

Companion to [Paint architecture](paint-architecture.md) and [collaboration issue #331](https://github.com/workbench-soft/workbench-soft.github.io/issues/331). All three apply; this register expands rather than replaces the existing requirements. Continue the existing editor, not a second application. IDs are stable for independent implementation sessions. P0 and P1 are both required for final acceptance; priority is sequencing, not optional scope. Existing functions are to be tested and repaired only where gaps exist.

## Evidence and status rules

Use **open**, **partial**, **merged / unverified**, **verified**, or **blocked** per requirement. Merged code is not evidence of production behavior. Each session must recheck main, open PRs, CI and actual implementations; cite exact PR/commit, test run, measured results and deployed revision. Record residual gaps and owners in this register without claiming completion from a UI, adapter, or mock alone. Do not duplicate parallel work. The baseline below was checked on 2026-12-03.

- Merged: #410 Export, #412 Upscale dialog, #415 Recent dialog, #417 Inpaint dialog, #421 shared local build, #424 external engine entry (not decomposition). Workspace #429 local launcher integration was recorded merged in the architecture handoff; actual Windows/offline launch remains unverified.
- Open at baseline: #426 unsaved-project guard, #427 shared document metadata, #365 CI path coverage. Reconcile their latest status before changing overlapping files.
- Earlier drawing, layer, selection, history and UI PRs are foundations, not an assertion that every feature below is missing or verified. Production, actual AI inference, authenticated two-device editing and final device parity remain unverified.

## Workstreams and requirements

### P01 — React UI completion (P0; partial)

- P01.1 (partial): One React 19/TypeScript UI with selector-based Zustand UI state, Radix accessible dialogs/menus, Lucide icons, stable layer/recent row identity and no duplicated state. Canvas surface and status bar merged in #459 (Pages 47067534331, browser 47067534203). Header merged in #462 (Pages 47068623203, browser 47068622871). Tool palette merged in #464 (Pages 47070755482, browser 47070755421). Right sidebar merged in #465 (Pages 47072172797, browser 47072172735). Last legacy HTML import removed in #467 (Pages 47072796223, browser 47072796218; production 47073690668). Runtime mount adapters and the standalone native fallback still remain. Canvas DOM is deliberately not hydrated, since the raster engine owns its pixels and transient geometry.
- P01.2 (partial): Upscale action boundary merged in #432 (Pages 47053797677, browser 47053797960); subscribed model cache view merged in #435 (Pages 47054303289, browser 47054303256). Inpaint typed action boundary merged in #437 (Pages 47054779479, browser 47054779386). Inpaint subscribed form state merged in #438 (Pages 47055627662, browser 47055627596). Model-download progress/status/cancellation merged in #444 (Pages 47060022126, browser 47060022123). Inference dimensions, status and progress merged in #446 (Pages 47061012294, browser 47061012293). Inference options, SeedVR2 availability and Start/Cancel controls merged in #448 (Pages 47062503402, browser 47062503491). Upscale result preview and direct React actions merged in #452 (Pages 47065503334, browser 47065503340). Remaining: unified editor shell and retirement of native fallback; preserve Export, new canvas, text, rename, all tool/property panels and project actions. Production and actual Windows/offline startup are not yet verified.
- P01.3: Preserve floating/draggable Inpaint, mask editing while open, anchored Recent popup, paging, nested confirmations, busy guards, native file pickers/downloads, focus return, Escape, cancellation and error feedback. Test all flows in real browsers.
- P01.3a (partial): Recent project typed open/remove commands merged in #439 (Pages 47055872816, browser 47055872833). Status and paging merged in #440 (Pages 47056576238, browser 47056576243). Close control merged in #442. Recent list, status and pagination merged in #454 (Pages 47065742681, browser 47065742624). Recovery settings merged in #455 (Pages 47066242719, browser 47066242825). Recent child relocation and separate rows mount handshake removed in #457 (Pages 47067032631, browser 47067032680); native fallback is retained until unified shell cutover.

### P02 — Legacy UI removal (P0; open)

- P02.1 (partial): Astro legacy readFileSync/Fragment body bridge removed in #467. Continue replacing temporary DOM ports, duplicate markup/icons/handlers and native fallback controls with explicit shared React components and command subscriptions. Shared UI mount lifecycle merged in #478 (Pages 47078922498, browser 47078922509). Three redundant dialog roots removed in #479 (Pages 47079814171, browser 47079813905). Recent body root removed in #481 (Pages 47080888368, browser 47080888159). Header root merged in #483 (Pages 47081784463, browser 47081784347). Layer panel root merged in #485 (Pages 47082951739, browser 47082951765). This slice isolates property visibility, tool description, clone feedback, modifier hints and smart recognition progress in a subscribed presentation snapshot; native rendering remains until the unified React property panel claims the port (merged #488; Pages 47085192206, browser 47085192005). Properties direct controls and removal of three detached roots and per-field portals merged in #490 (Pages 47086511066, browser 47086510949). This follow-up unifies Layers and Properties into one sidebar root with a shared action store and direct children (pending CI/merge).
- P02.2: Remove legacy only after P01/P04/P19 parity; no second editor or lost offline workflow. Verify listener disposal and no duplicate actions.

### P03 — Canvas Engine decomposition (P0; partial)

- P03.1: Split remaining large editor-engine.js by document/layers, rendering/compositing, viewport, pointer/gestures, drawing, selection/transforms/text, history, projects/autosave/recovery, import/export, AI/workers, shortcuts and collaboration integration. Reuse existing modules and drawing-core; module names are responsibilities, not mandates to add redundant controllers.
- P03.2: Retain Canvas 2D, copy-on-write, dirty rectangles, reusable buffers and gesture batching. Prefer modules at most 100 handwritten lines; eliminate circular dependencies and unnecessary global state.
- P03.3: Reconcile #426; test unsaved revision tracking, beforeunload, autosave-before-discard success/failure. Replace source-slicing VM tests incrementally with direct imports and behavioral tests.

### P04 — Typed engine contracts (P0; partial)

- P04.1 (partial): Incremental TypeScript migration and typed commands/events/subscriptions for engine/UI/worker boundaries, explicit lifecycle and ownership; preserve runtime compatibility and build paths. Brush/shape/selection values merged in #470 (Pages 47074566514, browser 47074566371). Advanced settings reads and change effects merged in #472 (Pages 47078083196, browser 47078083279); DOM remains for initial state and browser validation/focus. All 19 property action commands merged in #476 (Pages 47079350679, browser 47079350655).
- P04.2: Canvas pixels, pointer-rate data, gestures and worker buffers stay outside React. Zustand owns UI/session state; Yjs owns durable shared state. No second durable source of truth.
- P04.3: Validate boundary inputs, async cancellation, errors and resource cleanup. Maintain shared drawing-core geometry rather than duplicating Farnear logic.

### P05 — Drawing tools and raster quality (P1; audit and repair)

- P05.1: Brush, pencil, eraser, feather, clone stamp (source/offset/soft edge), fill, eyedropper, shapes (outline/fill), color/alpha and editable text; verify pixel accuracy, transparency, edge quality, continuous strokes and undo.
- P05.2: Mouse, touch, stylus/pressure where supported, modifiers and shortcuts; no input lag, dropped strokes or gesture conflicts. Preserve existing behavior and add regression tests for gaps.
- P05.3: Verify each tool's shared-mode integration with P15/P16 or explicitly disable unsupported operations until delivered.

### P06 — Selection and object transforms (P1; audit and repair)

- P06.1: Rectangle/free selection, magic and AI smart selection, add/subtract and feather; recognize complete disconnected illustrations and preserve antialiasing.
- P06.2: Convert selection to layer; move/rotate/resize, align, reselect and re-edit objects. Restore background on moves; avoid ghost contours, preserve off-canvas pixels and original raster quality across repeated transforms.
- P06.3: Test large images, alpha, bounds, undo/redo and dirty-region performance; validate local segmentation and worker fallback. Shared conflicts and immutable outputs belong to P16.

### P07 — Layer system (P1; audit and repair)

- P07.1 (partial): Create/delete/duplicate/rename/reorder, visibility, opacity, blend modes, merge, image import as layer, stable selection and editable text layer behavior. Layer commands and blend metadata merged in #475 (Pages 47077561221, browser 47077560810).
- P07.2: Cached thumbnails, stable keyed rows and targeted updates; persist full layer structure, IDs and content across save/reload. Test compositing and order changes.
- P07.3: Coordinate stable shared IDs/order/properties and concurrency with P11/P16; do not implement a conflicting schema.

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

- P19.1 (partial): Keep one compiled Astro/React UI and engine via paint:build and workspace launcher; workspace #430 merged, adding explicit offline launch of commit-matched compiled output (Windows Checks 47074406986). Actual Windows startup and disconnected device acceptance remain unverified. Preserve local launch workflow and existing formats.
- P19.2: Test tool, AI mode/fallback, recovery, export/import, keyboard and worker parity; distinguish deliberate environment limitations from regressions.
- P19.3: Remove native fallback only after verified shared build parity; ensure dependency/model preparation is reliable and documented.

### P20 — Performance and memory (P1; audit and repair)

- P20.1: Measure startup/bundle, drawing latency/FPS, memory and history on representative images through the 8M-pixel limit; profile repeated transforms, thumbnails, selection, recent/layer lists and long sessions.
- P20.2: Dirty regions, reusable buffers, copy-on-write, coalescing, worker transfer/cancellation and lazy AI loading. No per-pointer React rendering; consider virtualization or Comlink only with demonstrated benefit, avoid unnecessary framework rewrites.
- P20.3: Bound shared traffic, awareness rate, replay, memory, resource quotas and server load; test leaks and record reproducible regression budgets based on measured baselines.

### P21 — UX and accessibility (P1; audit and repair)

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

### P24 — Independent acceptance and documentation (P0; open)

- P24.1: Maintain requirement IDs, status and evidence; architecture, project format/migrations, engine contracts, shared protocol, security, AI models/accounts, launcher, deployment/rollback and user guide.
- P24.2: Independent final review of every ID, code maintainability, supported devices, accessibility, measured performance, data recovery, actual AI and authorized multi-device editing. Return failures to owners.
- P24.3: No open mandatory acceptance gaps. Do not declare full completion based solely on merged PRs, mocks, CI or one browser. Document exact final release and residual limitations.

## Execution and dependencies

Start P03/P04 and P11 contracts independently, coordinating shared files; P01/P02 depend on typed boundaries and P19 parity before deletion. P05–P10 audit existing implementations, not rewrites. P12/P13 establish authenticated durable service before P14/P15 public sharing. P16 follows P11/P15; P17/P18 coordinate operation IDs, persistence and compaction with P11/P12. P19–P22 start baseline measurements/tests early; P23 starts CI hardening early and deploys only verified changes. P24 independently closes the release after all mandatory requirements pass.

Each workstream should use scoped PRs with requirement IDs, tests and current evidence. Maintain a single authoritative specification; update status when merged and separately when production acceptance is verified. No requirement may be silently dropped. New implementation choices must preserve the existing architecture and be justified by measured benefits, security and maintainability.
