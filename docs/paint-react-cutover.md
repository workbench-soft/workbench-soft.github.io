# Paint React cutover verification

Checkpoint: 2026-12-04. Compiled public and local editor migration changes are merged; physical Windows acceptance is **not verified**. The P01/P02/P19 requirements in [the delivery spec](paint-delivery-spec.md) remain normative.

## Merged implementation evidence

| PR                                                                          | Change                                  | Pages                                                                                       | Browser quality                                                                             |
| --------------------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| [#673](https://github.com/workbench-soft/workbench-soft.github.io/pull/673) | Native AI listener release              | [Pass](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47228943213) | [Pass](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47228943016) |
| [#677](https://github.com/workbench-soft/workbench-soft.github.io/pull/677) | Export ownership                        | [Pass](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47229070408) | [Pass](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47229070492) |
| [#680](https://github.com/workbench-soft/workbench-soft.github.io/pull/680) | Recent ownership                        | [Pass](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47229544988) | [Pass](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47229544784) |
| [#681](https://github.com/workbench-soft/workbench-soft.github.io/pull/681) | Recovery ownership                      | [Pass](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47229780869) | [Pass](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47229780236) |
| [#683](https://github.com/workbench-soft/workbench-soft.github.io/pull/683) | No Export bootstrap                     | [Pass](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47230193304) | [Pass](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47230193231) |
| [#686](https://github.com/workbench-soft/workbench-soft.github.io/pull/686) | Recent markup-independent startup       | [Pass](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47230340345) | [Pass](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47230340530) |
| [#688](https://github.com/workbench-soft/workbench-soft.github.io/pull/688) | AI markup-independent startup           | [Pass](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47230778769) | [Pass](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47230778648) |
| [#690](https://github.com/workbench-soft/workbench-soft.github.io/pull/690) | No Recent bootstrap                     | [Pass](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47230836463) | [Pass](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47230836416) |
| [#692](https://github.com/workbench-soft/workbench-soft.github.io/pull/692) | Shared startup and page lifecycle       | [Pass](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47231310409) | [Pass](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47231310191) |
| [#694](https://github.com/workbench-soft/workbench-soft.github.io/pull/694) | Final compiled dialog bootstrap removed | [Pass](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47231251320) | [Pass](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47231251529) |
| [#696](https://github.com/workbench-soft/workbench-soft.github.io/pull/696) | Export React fields only                | [Pass](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47231525142) | [Pass](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47231525091) |

These are PR checks, not a claim that every subsequent main deployment passed. Verify the latest deployed revision separately. Browser quality exercises standalone, compiled public, and compiled local with a denying external-network proxy. It is not physical Windows or live AI inference acceptance.

## Typed React boundary checkpoint (2026-12-08)

The port registry, editor status, editor forms and recovery view now use canonical strict TypeScript with generated JavaScript at the existing standalone paths. React subscriptions, request results, native event ownership and the shared symbol registry retain their behavior. Source/runtime parity and direct cross-bundle tests guard this slice; full hosted and physical-device acceptance remain required. Do not remove the native fallback before P19 passes.

## Typed tool presentation checkpoint (2026-12-08)

Tool guidance, keyboard hints and property-panel snapshots now have canonical strict TypeScript implementations. The React types re-export the engine presentation contract; the generated standalone modules preserve behavior. Isolated strict compilation, exact transpilation parity and 2,000 seeded state transitions passed. The permanent direct-import and runtime parity tests cover this slice. Do not remove native compatibility until P19 is verified.

## Typed controls checkpoint (2026-12-08)

Tool settings and their commands, recent-project rows, and upscale feedback use canonical TypeScript. The React and standalone entrypoints share the same runtime behavior, with declaration bridges and permanent parity coverage. Native fallback remains until P19 is verified.

## Typed AI presentation checkpoint (2026-12-08)

Inpaint form state, upscale settings, model inventory snapshots and bounded result previews now have canonical strict TypeScript implementations and generated standalone modules. The existing DOM element map also exposes a typed lookup contract for native adapters. React and native consumers continue to share state, validation and rendering semantics. Direct behavior and runtime parity regressions cover this slice. The native fallback remains until P19 is verified.

## Typed command publication checkpoint (2026-12-08)

File/history commands and native bindings, layer rows and controls, tool palette and viewport publication now use strict canonical TypeScript and shared React-facing contracts. Generated standalone paths preserve native event ownership, subscription lifecycles, and stable row/thumbnail identities. Direct-import regressions and runtime parity cover the six modules. Native fallback remains until P19 is verified.

## Typed advanced properties checkpoint (2026-12-08)

Advanced field schemas and settings, property buttons and command publication, and native property presentation now use strict canonical TypeScript with shared contracts and generated standalone paths. Existing schema defaults, subscriptions, native-to-React event retirement and modifier hint identity are preserved. Direct regressions and runtime parity cover the five modules. Native fallback remains until P19 is verified.

## Typed AI dialog checkpoint (2026-12-08)

The Inpaint and Upscale dialog ports, floating drag and native Upscale action dispatcher now use strict canonical TypeScript with the existing React contracts. Pending open replay, cancellation, native-to-React ownership and event cleanup are retained, with direct regressions and runtime parity coverage. Native fallback remains until P19 is verified.

## Typed export checkpoint (2026-12-08)

The export controller, native field binding and native export presentation now use canonical TypeScript and shared editor/React export contracts. Native input values are strings, matching HTML input semantics. Typed direct regressions cover size/format fields, pending open replay, cancellation, stale request exclusion and handoff cleanup. Generated runtime parity uses canonical formatting; native fallback remains until P19 is verified.

## Typed native layers checkpoint (2026-12-08)

Layer commands, keyed native rows, thumbnail copying and rename requests now use canonical TypeScript and the existing React-facing layer contracts. Generated standalone paths retain behavior and regression coverage for event ownership, row identity and focus. Native fallback remains until P19 is verified.

## Typed shared raster checkpoint (2026-12-08)

Raster commit publication and copy-on-write raster projection now use canonical strict TypeScript. Sparse region reads, isolated subscriber byte arrays, retained layer metadata, dirty bounds and rejection before publishing remain unchanged. Existing native fallback remains until P19 is verified.

## Typed recent projects checkpoint (2026-12-08)

Recent dialog ownership and positioning, list pagination, native rows and controls, and asynchronous project actions now use canonical TypeScript. The shared React port contract, action cancellation, focus and row identity remain intact. Native fallback remains until P19 is verified.

## Canonical TypeScript source cutover (2026-12-08)

All 238 existing standalone engine modules have canonical TypeScript sources and generation registry entries. Recovery retains the version-one IndexedDB schema and the same locally served idb bytes; typed transaction modes and direct integration tests protect that boundary. A coverage gate prevents new unmanaged runtime modules. Source migration completion is not P19 physical Windows acceptance: native fallback remains until that separate verification passes.

The final [#1311](https://github.com/workbench-soft/workbench-soft.github.io/pull/1311) migration and [#1314](https://github.com/workbench-soft/workbench-soft.github.io/pull/1314) fixture repair are merged. [Main Pages](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47969381367) passed 2,987 tests in 494 files, strict checks, build and actual deployment at `16e6e8d853af44960943ba54def5528a963bc04d`. [Three-mode browser quality](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47969381349), [service](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47969381373) and [endurance](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47969381416) passed. [Production smoke](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47970063364) verified this exact published revision in Chromium 134, Firefox 135 and WebKit 18.4 with matching engine SHA-256 `b91be1c5c523009dcd4b3958d00bc21f637b6cd8c6756ffd4967dc27b6ce5e31`. Physical Windows remains unverified; do not retire the native fallback or close P01/P02/P19 on this evidence alone.

## Cached launcher verification (2026-12-09 UTC)

Explicit `--offline` starts or reuses a server marked `:react:offline` and leaves private Gemini
unavailable even when a runner is configured. Switching modes replaces a server for the same
revisions once it can safely stop. Both modes use the same loopback origin for local project recovery.
[Workspace launcher fix](https://github.com/workbench-soft/workspace/pull/547).

The merged launcher sources at `60335303b628115c8cd49ff7740ad94e761bcc0d` passed 16 focused
launcher, cache and HTTP tests on Linux with Node 24.22.3. With the compiled site from
`ffb9c027580b414ec60b73d6f895f8b6aba78735`, the actual launcher served the cached build from a
disposable workspace with an unavailable Git remote. Its private AI status was unavailable despite
a synthetic runner credential, and the local model-cache status route responded.
[Workspace main Checks](https://github.com/workbench-soft/workspace/actions/runs/48242673273).

Chromium 134.0.6998.35 reached the React editor through the loopback server while a verified browser
proxy denied external requests. The React shell, Recent project identity, recovered Undo/Redo,
project download, floating Inpaint and local repair preview passed. The floating review accessibility
scan reported zero violations. The observed engine SHA-256 was
`bf7ab4b56375cac05e90c3c7f421865a45560b575175643eb8ccbe978aece62b`.

A second Linux check closed Chromium and the launcher, then started both again from the cached
build with Git restricted to local reads and the build command disabled. Recent recovered the exact
brush pixels and the Undo/Redo states in the same persistent browser profile.
Physical Windows shortcut, disconnect and cold restart checks and cached model inference remain open.

The compiled offline browser suite repeats a cold-start recovery with a disposable browser profile.
It closes Chromium and the loopback server, starts both again at the same origin and opens the
saved project from Recent in a fresh tab. A denying proxy is verified on both launches. The test
compares the complete raster before restart, after reopening, and through Undo and Redo.

### Firefox alpha precision

The exact raster assertion passes in Chromium 134.0.6998.35. Firefox 135.0 and 144.0.2 recover
the same project identity and change partially transparent stroke pixels. One test pixel reads
`[33, 35, 43, 128]` before the save and `[35, 37, 45, 128]` after recovery. An independent PNG
decoder reads `[34, 36, 44, 128]` in the stored image. The corresponding composite changes by
one level per RGB channel at that pixel.

The standalone probe reproduces the drift with one canvas pixel and no editor, IndexedDB or
network access. Set `PAINT_BROWSER_TOOLS` to the browser suite's Playwright installation directory.

```powershell
mise x -- node scripts/paint-browser-recovery-alpha.mjs firefox
```

The earlier project writer saved native Canvas PNG bytes and recovered through native image
decoding. Changing the Blob/ArrayBuffer container, readback hint or bitmap premultiplication
option left the drift in place.

Autosave now reuses Paint's sRGB PNG encoder and restores recognized PNGs directly from their
straight RGBA rows. The encoder and decoder process bounded row batches. Existing recovery
records still open through the native decoder when their PNG layout does not match. The
portable project format, IndexedDB schema and retained original import bytes are preserved.

The Firefox and WebKit browser gates close the compiled editor and loopback server completely, restarts
with the same persisted profile through a denying proxy, then compares the full canvas and both
history directions. Run it against the Paint-only build with `PAINT_BROWSER_DIST=1` and
`PAINT_BROWSER_ROOT=dist-paint` using `node scripts/paint-browser-cold-restart.mjs firefox` or the same command with `webkit`.

WebKit 26.5 reproduced a one-level color difference on Undo before restart. The canvas
backend rounded an antialiased stroke differently for cropped and whole-source drawing.
Paint uses whole-source draws inside the same dirty destination clip in WebKit so preview,
Undo/Redo and restored checkpoints use the same compositing path. The complete disconnected
restart suite passed on Linux WebKit 26.5. Physical Safari and Windows parity remain open.

## Dialog ownership

The compiled public and local shells mount Inpaint, Upscale and Recent directly
through their typed React dialog ports. The standalone entry point uses the
native dialog adapters. The browser quality suite checks that compiled pages
have no native dialog markup and runs the same Recent clipboard test in all
three modes. Recent blocks an image paste while open. After Escape closes it,
one paste into the canvas creates one layer.

### Recent operation safety (P01/P04/P10)

The compiled React Recent dialog uses its existing busy state to disable the
local autosave preference and Revert to original while a project action is
pending. A failed action restores the controls without changing the preference
or replacing the current artwork. The browser regression delays a real PNG
header read, rejects it, checks the existing pixels and retries successfully.
This slice changes only the compiled React UI; native fallback and physical
Windows acceptance remain separate. Hosted regression results remain required.

### Model cache accessibility (P01/P21)

The React model manager exposes a distinct accessible name for each Download
or Delete action using the existing model name and cache status. Its model list
also exposes the existing busy state to assistive technology. The compiled
browser dialog regression checks unique role/name matches for all three model
rows without downloading or deleting assets. Hosted browser results and
physical assistive-technology acceptance remain separate.

### Upscale processing disclosure (P01/P21)

The React dialog distinguishes local inference (image remains on the device;
model assets may be downloaded) from private SeedVR2, which sends the image
to the configured ComfyUI instance. The selected-model description is linked
to the model selector and announced when selection changes. The compiled
browser regression simulates private availability, checks both descriptions
and returns to a local model without invoking inference or uploading images.
Actual private inference and physical-device acceptance remain separate.

### Inpaint method disclosure (P01/P21)

The compiled React method selector references its existing processing guide. Changes to the
local or private method are exposed through a status region. The floating brush and modal
private-provider browser regressions check the association, local no-upload guidance and
private crop/context upload guidance before generation. The private provider is simulated;
actual inference and physical assistive-technology acceptance remain separate.

The operation status (`#aiStatus`) and method guide (`#aiModeGuide`) are distinct live
regions. The mask-refinement regression selects the operation status by identity and role,
retaining the preview-discard, exact artwork/history and axe assertions. This repairs the
[main browser failure](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48976805285/job/150640122108)
caused by the previous single-status assumption; hosted rerun evidence remains pending.

### Layer drag feedback (P01/P07/P21)

The React layer list tracks a single highlighted drop target. Cancelling a
reorder, returning to the source, or completing a drop clears the target;
movement between children of the same row retains its feedback. The compiled
browser regression checks these transitions, unchanged order after cancellation,
and successful reordering with Undo. Existing layer buttons remain available
for keyboard operation. Native fallback is unchanged; hosted results and
physical touch/stylus acceptance remain separate.

### Recent keyboard focus after deletion (P01/P21)

In the compiled editor the focused row can unmount after the engine has
published the updated list. Restore focus at that row's React layout cleanup:
prefer the next project's Open action, then the previous one, then Close if
the list is empty. Cancellation keeps the existing focused button; closing
Recent returns focus to its toolbar trigger. The browser regression uses
keyboard confirmation, cancellation and sequential deletion through the final
row in all three editor modes. Native fallback is unchanged; hosted and
physical assistive-technology verification remain separate.

## Physical Windows acceptance

One script does this check on a Windows PC, in the installed Chrome and Edge:

```powershell
git -C "$env:WBS_ROOT\workbench-soft.github.io" pull --ff-only; powershell -NoProfile -ExecutionPolicy Bypass -File "$env:WBS_ROOT\workbench-soft.github.io\scripts\person-steps\paint-windows-offline.ps1"
```

- **Online** it starts the Paint launcher, opens a layered project and saves it.
- **Offline** it disables the network adapters and confirms that no site answers.
  It then starts the launcher with `--offline` twice. The project has to come
  back with the same pixels, layers and history each time.
- **Editor** the functional browser checks run offline against the launcher.
  They compare exact colors, so the graphics card doesn't draw the canvas there.
  In Edge 159 the card rounds a half-transparent layer by 1 level on screen.
  Saved layers stay exact, and the project checks above keep the card on.
- **Safety** the adapters come back after the check, after a failure, and after
  30 minutes at the latest. It uses its own browser profiles.
- **Result** `%LOCALAPPDATA%\paint-windows-check\evidence.json`. A run with
  `PAINT_WINDOWS_KEEP_NETWORK=1` is a dry run and doesn't count as passed.

The steps below do the same by hand and add what the script leaves out:
cached model inference, native file windows and the published build.

Use a disposable test image/project; do not clear the browser profile, IndexedDB or existing model cache. On the actual Windows device, start PowerShell in the workspace root. With internet connected, launch the normal Paint shortcut or run:

```powershell
mise x -- node scripts/paint-local.ts
```

Confirm the editor at `http://127.0.0.1:47825/paint/`. Record both Git revisions, Windows version and browser version. Create and edit a uniquely named test project, save it locally, open another project, and confirm Recent lists the test project. Verify model-cache status and, if configured, private AI availability online. Close the browser tab and the Paint server window before testing restart.

Disconnect external internet (keep loopback functional), then run from the same workspace root:

```powershell
mise x -- node scripts/paint-local.ts --offline
```

- [ ] Cold restart succeeds without a fetch, install or build. The server identifies the cached React revision at `/__paint_local` with the `:react:offline` suffix.
- [ ] Restore the test project from Recent and verify existing recovery projects remain present.
- [ ] Brush, eraser, selection, move, layers, opacity, undo/redo, keyboard and file pickers work.
- [ ] Local repair, floating Inpaint, Upscale dialog and model-cache state work; cached inference is tested if available.
- [ ] Export PNG/JPEG and reopen the exported file; project export/import preserves layers and metadata.
- [ ] Private Gemini stays unavailable in offline mode, including with a configured runner. Local editing and local repair work.
- [ ] Close and repeat offline startup, including project recovery.
- [ ] Reconnect, launch normally and verify the latest production public build with its corresponding revision.

Record pass/fail per item, revisions, environment and any limitations. Do not record untested cached model inference as passing. If a check fails, retain the native fallback and file a reproducible defect. Only after P19 evidence is reviewed should the standalone HTML, source-only launcher path and native adapters be removed in coordinated PRs.
