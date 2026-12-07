# Temporary tool input lifecycle

## Scope and ownership

This P04.3/P05.2 slice repairs temporary Alt/Option tool ownership in the existing
editor. Current main and open Paint pull requests were checked before work began
at `4d14b7e3b2ffe35b7d723935c1f47510c90267f3`. No open proposal claimed this
input lifecycle; project recovery, text placement, viewport rendering, independent
accessibility auditing and Upscale work remain separate.

## Behavior

- Alt/Option temporarily selects Move. From explicit Move, it temporarily selects
  the last ordinary tool. Inpaint keeps its existing mask workflow. Explicit
  Clone Stamp reserves Alt/Option + click for setting the source anchor; its
  Set anchor button enables the same one-shot action by mouse, pen or touch.
- A temporary switch records its return tool only after the editor accepts it.
  Rejected activation cannot lock the palette or open an unrelated tool dialog.
- Releasing Alt/Option during a gesture defers restoration until that gesture
  completes or is canceled. Mouse, finger, Escape and lost pointer capture use
  the same reconciliation path. Canceled gestures preserve their original pixels.
- If shared editing temporarily reserves the document, restoration retains its
  destination. Commit completion, cancellation, permission refresh and shared
  hold release retry it without another pointer or keyboard event.
- An explicit tool choice after Alt/Option is released supersedes a pending
  restoration. A denied explicit choice preserves the pending destination.
- Automatic restoration preserves existing shared-operation success or error
  feedback; it does not replace that feedback with ordinary tool instructions.
- Blur and hidden-document transitions clear held modifiers before canceling
  navigation. A missed key release cannot leave the temporary tool active.
- Sharing captures the underlying local tool. Entering and leaving a shared
  document clear temporary modifier ownership before selecting the document tool.
- Temporary Smart Selection/Move changes retain pending recognition. An accepted
  explicit switch to another tool keeps the existing recognition cancellation.

## Implementation

`src/paint/engine/temporary-tool.ts` owns a pure transition plan and a small
accepted-transition synchronizer. The editor's existing input state remains the
only state store. `choose()` reports acceptance explicitly; browser adapters own
permissions, gesture/shared reservations, focus, presentation and notifications.

Retries follow existing completion notifications. There are no polling timers,
animation loops, new dependencies, new network requests or pointer-rate React
updates. The canonical helper is included in the existing single engine bundle.
All new code files for this slice have a permanent 100-physical-line guard.

## Verification

Direct-import controller and adapter tests cover rejected activation, pending
restoration, synchronous shared reservation reentry, successful and failed async
commits, manual override, access recovery/revocation, recognition and idle work.
Browser regressions exercise native keyboard, mouse and CDP touch input, actual
pointer capture loss, exact artwork/Undo preservation, and refused v1 shared
activation through the existing isolated collaboration fixture.

The targeted shared fixture verifies editor input guards, not production service
durability. Automated touch does not claim physical stylus/mobile acceptance.
Final full-suite, build, browser, measured bundle and release evidence is recorded
below. P04/P05 and the complete Paint specification remain partial.

### Initial release validation

- Node 24.22.3 and frozen-lockfile installation with pinned pnpm 12.16.1.
- Full local suite: 339 files / 2,230 tests passed, including 36 new controller
  and adapter regressions. Strict editor/model types, repository lint/format,
  the 100-line gate and generated engine parity passed.
- Astro diagnostics: zero errors and warnings; one existing legacy
  `beforeunload.returnValue` compatibility hint. Full-site build: 949 pages;
  Paint-only compiled build passed.
- Native browser preview verified keyboard Pencil selection, temporary Move
  while holding Alt, return on release, drawing and keyboard Undo. No
  application errors were observed; browser-extension metadata errors were
  unrelated to the editor. The complete browser matrix subsequently passed on
  the PR and merged revision.
- Engine: 240,816 raw / 83,410 gzip bytes, versus 240,271 / 83,210 on the
  audited main: +545 raw / +200 gzip. Existing single-request startup and the
  90,000-byte gzip regression budget remain intact.
- `node scripts/paint-temporary-tools-benchmark.mjs` reproduces the pure
  controller profile. [All samples](evidence/paint-temporary-tool-performance.json)
  retain the benchmark limits; 1,500,000 idle synchronizations made zero tool
  changes. These CPU-only measurements do not establish device input latency.
- [PR #829](https://github.com/workbench-soft/workbench-soft.github.io/pull/829)
  passed [Pages](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47399902014),
  [three-build browser quality](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47399901828)
  and [service/authenticated browser checks](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47399901771).
- Released revision `c70a17f96b9b3489a2b39a77bd448d73cf5dadce` passed
  [Pages](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47401011651),
  including the actual [deploy-pages job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47401011651/job/145280150984),
  [all three browser modes](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47401011644)
  and [service checks/deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47401011662).
- Production at [Paint](https://workbench-soft.com/paint/) served the exact
  checked engine bytes. Native browser input verified Pencil, held Alt to Move,
  release back to Pencil, unchanged Undo/Redo and no application errors.
  [Release evidence](evidence/paint-temporary-tool-release-c70a17f9.json) retains
  source/deployment identifiers, the public asset hash and verification limits.
  This selected input lifecycle slice is verified; broader P04/P05 acceptance
  and physical-device checks remain separate.

## Completion audit

Two final ordering cases are now covered by the same lifecycle:

- Keyboard Alt/Option starts from the canvas or tool palette, or during an
  active gesture/touch session. Property buttons and text fields retain native
  focus and behavior. Mixed Alt/Shift sequences cannot activate a previously
  ignored temporary switch; releasing an accepted switch still works after
  focus moves. Pointer-originated modifiers retain their existing behavior.
- Permission loss during a shared commit or hold is reconciled when that
  reservation ends. If the active tool is no longer permitted, Hand is selected
  silently before temporary ownership is cleared. Busy touch navigation retains
  ownership until pointer completion or cancellation can finish recovery.
  Success/error feedback survives recovery, including a failed commit with no
  projection callback. A synchronous subscriber cannot trigger duplicate recovery.

The audit adds 20 direct regressions and a native browser focus scenario to the
three-build matrix. It checks Clone's Set source and Move's Center layer controls,
three modifier press/release sequences, palette transitions, canvas labels,
visible keyboard focus, and exact artwork/history preservation.

Local validation passed: 342 test files / 2,250 tests; strict editor/model checks,
lint, formatting, generated engine parity and permanent module budgets; 949-page
full-site and Paint-only builds. Astro reported no errors or warnings and the one
existing legacy compatibility hint. Native compiled preview input retained the
focused property controls and the same palette button through temporary switching,
with a visible two-pixel focus outline and no application errors.

The completed engine is 241,129 bytes / 83,543 gzip: +858 raw / +333 gzip from the
original audited baseline, or +313 raw / +133 gzip after the initial release.
There are still no new dependencies, startup requests, polling or pointer-rate
React updates. [Completion performance samples](evidence/paint-temporary-tool-completion-performance.json)
retain the pure-controller benchmark and its limits. The compiled engine hash is
`4f38fe1773782c93d0b8255162d883da84c5509bfa769035def734a7928aa324`.
Hosted acceptance and final production evidence are recorded on the completion
pull request alongside this source revision.
