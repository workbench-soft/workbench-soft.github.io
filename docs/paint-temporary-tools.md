# Temporary tool input lifecycle

## Scope and ownership

This P04.3/P05.2 slice repairs temporary Alt/Option tool ownership in the existing
editor. Current main and open Paint pull requests were checked before work began
at `4d14b7e3b2ffe35b7d723935c1f47510c90267f3`. No open proposal claimed this
input lifecycle; project recovery, text placement, viewport rendering, independent
accessibility auditing and Upscale work remain separate.

## Behavior

- Alt/Option temporarily selects Move. From explicit Move, it temporarily selects
  the last ordinary tool. Inpaint keeps its existing mask workflow.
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
All files added for this slice have a permanent 100-physical-line guard.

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
below when available. P04/P05 and the complete Paint specification remain partial.

### Validation record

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
  unrelated to the editor. Full browser CI remains required below.
- Engine: 240,816 raw / 83,410 gzip bytes, versus 240,271 / 83,210 on the
  audited main: +545 raw / +200 gzip. Existing single-request startup and the
  90,000-byte gzip regression budget remain intact.
- `node scripts/paint-temporary-tools-benchmark.mjs` reproduces the pure
  controller profile. [All samples](evidence/paint-temporary-tool-performance.json)
  retain the benchmark limits; 1,500,000 idle synchronizations made zero tool
  changes. These CPU-only measurements do not establish device input latency.
- Hosted browser checks, merge and exact release verification are pending.
