# Paint React ownership and typed boundaries

Work record for W01 and requirements P01, P02 and P04 of the
[Paint delivery specification](../docs/paint-delivery-spec.md). Issue
[#1472](https://github.com/workbench-soft/workbench-soft.github.io/issues/1472).

## One-pager

- **Problem** the compiled editor still finds some UI state and controls by
  looking them up in the page. The named ports between the engine and React
  accept any type, so a wrong port compiles.
- **Outcome** React and the engine exchange state through typed ports and
  refs. Two Paint workers get checked TypeScript sources.
- **Current state** all 8 tasks, U01 to U08, are merged. The audit below was done against
  `08947914`.
- **Next** the W02 list, after physical Windows acceptance.
- **Waits for W02** the native controls, the standalone page and its build stay
  until physical Windows acceptance passes.

## Scope and non-goals

- **In scope** the `src/paint/ui` shell, its mounts, the port registry, the
  native handoff inside the port modules and the worker entry points.
- **Unchanged** pixels, pointer samples and gestures stay outside React.
  Keyboard, focus, file pickers and dialog identity keep their behavior.
- **Out of scope** retouch options (P26 R04/R05), shared rooms, raster and layer
  commands, recovery storage. Other sessions own those files.

## Audit at `08947914`

### Gaps to close

- **Port names** `awaitPaintPort<T>(target, name)` trusts the caller's `T`.
  Publishers accept any object. No check ties `file-port` to `FileCommandPort`.
- **Ownership read from an attribute** three setting and action ports, and the
  Recent trigger, read `data-paint-react` to learn who renders a control. The
  same ports already hold a `reactOwned` flag.
- **Lookups by ID inside React** the Inpaint preview and title, and the Recent
  row and rename focus fallbacks, search the page for nodes React rendered.
- **File pickers** the engine finds `#file`, `#layerFile` and `#projectFile` and
  clicks them, though React renders all 3 inputs in the compiled editor.
- **Modal state** `editorDialogIsOpen()` runs
  `querySelector('[data-paint-modal]')` to decide whether shortcuts, paste and
  drop are blocked.
- **Source text tests** `gesture-performance.test.ts` and
  `module-boundaries.test.ts` match strings of adapter source.
- **Untyped workers** `inpaint-worker.js` and `smart-selection-worker.js` are
  handwritten JavaScript that trusts each message.
- **Loose action IDs** property actions use `Record<string, ...>`, so a missing
  command fails at the click.
- **Dead code** no module imports `upscale-form-binding.ts`, which copies native
  handlers between forms.

### Kept on purpose

- **Hidden form hosts** Inpaint, Upscale and Recent park one form host outside
  the open dialog. P02 asks for stable form portals, and the browser suite
  checks that the host survives close and reopen.
- **Focus capture** each dialog reads `document.activeElement` once as it opens,
  to return focus there.
- **Coordinate validity** Smart Selection calls `reportValidity()` on its 2
  number inputs. P04.1 leaves browser validation in the DOM.

### Waits for W02

- **Duplicate native bindings** the engine binds the file toolbar, tool palette,
  settings, property actions, layer controls, viewport buttons and Recent
  trigger. Each port releases them when React claims it. The standalone page
  needs them, and they also serve clicks made before React has loaded.
- **Bootstrap markup** `InitialPropertyAction`, `InitialAdvancedSetting`,
  `InitialLayerActions` and the static palette render controls for those
  bindings. Removing them first would break early clicks.
- **Mount handoff** the `claimReact` and `register` calls, and focus restored by
  ID after a root replaces the static markup, go with the native bindings.
- **Native views** `native-*.ts`, `inpaint-actions.ts` bindings, prompt
  fallbacks and `public/paint/index.html`.

## Acceptance

- Types, lint, format, unit tests and the 100-line gate pass for each slice.
- The generated engine matches its sources, and its gzip size stays under the
  existing 90,100 byte gate.
- The browser suite passes in standalone and published modes for each slice
  that changes behavior or the engine.

## Implementation checklist

- [x] U01: typed port names for the ports in `src/paint/ui`. Depends on: none.
      Paths: `paint-port-registry.ts`, a new port map, the mounts and entries.
      Acceptance: a wrong port type or a misspelled UI port name in a mount fails
      the type check. Generated JavaScript is the same
      program. State: merged, [#2641](https://github.com/workbench-soft/workbench-soft.github.io/pull/2641).
- [x] U02: ownership comes from the port, not an attribute. Depends on: none.
      Paths: `advanced-settings-port.ts`, `property-actions-port.ts`,
      `tool-settings-port.ts`, `recent-dialog.ts`, `mount-sidebar.tsx`.
      Acceptance: the ports make no `hasAttribute` call. React claims before it
      renders, and native inputs stay live until then. State: merged, [#2649](https://github.com/workbench-soft/workbench-soft.github.io/pull/2649).
- [x] U03: React dialogs focus their own nodes through refs, and the dead form
      binding goes. Depends on: none. Paths: `InpaintDialog.tsx`,
      `InpaintPreviewImages.tsx`, `InpaintForm.tsx`, `upscale-form-binding.ts`.
      Acceptance: focus moves to Apply when a review opens, and only from the form
      or an unfocused page. State: merged, [#2653](https://github.com/workbench-soft/workbench-soft.github.io/pull/2653).
- [x] U04: React opens its own file pickers. Depends on: U01. Paths:
      `PaintHeader.tsx`, `FileToolbar.tsx`, `PaintLayers.tsx`, `SidebarLayers.tsx`.
      Acceptance: Open, Import layer and Open project open one native picker each,
      and the same file can be chosen twice. State: merged, [#2655](https://github.com/workbench-soft/workbench-soft.github.io/pull/2655).
- [x] U05: open modals are counted by a typed port. Depends on: U01. Paths:
      `keyboard-target.ts`, a presence port, the React dialogs.
      Acceptance: shortcuts, paste and drop stay blocked while each React modal is
      open and work again after it closes. State: merged, [#2662](https://github.com/workbench-soft/workbench-soft.github.io/pull/2662).
- [x] U06: tests assert behavior in place of source text. Depends on: none.
      Paths: `gesture-performance.test.ts`, `module-boundaries.test.ts`.
      Acceptance: the shortcut attribute is checked on rendered buttons and the
      worker URL on a constructed worker. State: merged, [#2668](https://github.com/workbench-soft/workbench-soft.github.io/pull/2668).
- [x] U07: typed worker entries with checked requests. Depends on: none. Paths:
      worker sources under `src/paint/engine`, `public/paint/*-worker.js`.
      Acceptance: generated workers match their sources, valid results are the same
      and a malformed request gets an error reply. State: merged, [#2665](https://github.com/workbench-soft/workbench-soft.github.io/pull/2665).
- [x] U08: property action IDs are a closed type. Depends on: U01. Paths:
      `property-actions-types.ts`, `PropertyAction.tsx`, `property-panel-types.ts`.
      Acceptance: an unknown or missing action fails the type check.
      State: merged, [#2658](https://github.com/workbench-soft/workbench-soft.github.io/pull/2658).

## Continuation

- Updated: 2026-12-23. Baseline: `workbench-soft.github.io` at `08947914`.
- Active ownership: none.
- Next: the W02 list.
- Blockers: the W02 list waits for physical Windows acceptance.

## Changes

### 2026-12-23 W01 audit

- Recorded the audit and the task IDs before code. No Jira key was handed over.

### 2026-12-23 U01

- `paint-port-types.ts` maps 17 ports and 3 views to their types. Publishers,
  mounts and view requests are checked against it.
- `paint-port-types.test.ts` holds the lines that have to fail the type check.
- The engine bundle differs only in minified names: 260,575 bytes before and
  after.

### 2026-12-23 U02

- The setting and action ports use their own `reactOwned` flag. They no longer
  read `data-paint-react` from the page.
- The sidebar claims the 3 ports before it renders its root. Native inputs work
  until that moment.
- The Recent trigger keeps its attribute check. The toolbar and the Recent dialog
  mount apart, and the port has no signal for the toolbar.
- Evidence: standalone and published browser suites pass together with U03, U04.

### 2026-12-23 U03

- The Inpaint title and Apply button are reached through refs. Focus still moves to
  Apply only from the form or an unfocused page.
- Removed `upscale-form-binding.ts`, which no module imported.
- The Recent row, layer rename and drop dialogs keep a lookup by ID as the last
  focus fallback. Those targets sit in another React root or in the engine.

### 2026-12-23 U04

- Open, Import layer and Open project click a React ref. `openPicker` left the file
  port, so the engine no longer looks up `#file` for the toolbar.
- The engine keeps the lookups for the native buttons and the photo drop zone.
- `paint-browser-file-pickers.mjs` checks each picker by mouse and by keyboard, and
  the same project chosen twice. It passes in standalone and published modes.

### 2026-12-23 U08

- `PropertyActionId` comes from the button schema. Commands, state and the panel
  accept only those 19 IDs, and a missing command fails the type check.

### 2026-12-23 U05

- The `modal-presence` port counts open modals. `PaintModalContent` enters while its
  content is on screen, and the native drop dialog does the same.
- `editorDialogIsOpen()` no longer queries `[data-paint-modal]`. The attribute stays
  for styles and browser checks.
- `paint-browser-modal-shortcuts.mjs` opens 8 modals, sends a tool key to the canvas
  and checks that it is ignored until the modal closes.

### 2026-12-23 U07

- `inpaint-worker.js` and `smart-selection-worker.js` are generated from typed
  entries in `src/paint/engine` by `scripts/sync-paint-workers.mjs`.
- `worker-requests.ts` checks each request. A malformed one gets an error reply.
- The mask ranking moved to `modules/smart-mask-ranking.js`.
- The colour workers keep their shared message types. The page and those workers
  come from one build, and their replies are already checked.
- Evidence: `paint-browser-ai-real.mjs` ran the actual SlimSAM model twice through
  the generated worker. The annotated photo check did not run.

### 2026-12-23 U06

- `createModuleWorker` starts the 3 workers from a closed list of names. Its test
  checks the URL, the module type and that each file ships.
- The palette test reads the rendered buttons. The browser suite reads the attribute
  in standalone mode too, where the native palette sets it.
- All U tasks are done. The "Waits for W02" list stays open.

### 2026-12-23 Verification on main

- On `7837d738` the picker, modal shortcut, drop and recognition checks pass. The
  modal shortcut check runs in the compiled editor only.
- The full browser suite on main stops earlier, at "stroke previews remain bounded"
  in `paint-browser-input-latency.mjs`. It fails since [#2654](https://github.com/workbench-soft/workbench-soft.github.io/pull/2654) (W03), which draws
  whole layers inside a clip. The probe still counts the unclipped area.
- Closed on 2026-12-25: the full browser suite passes on main at `9a3e99e3`.
