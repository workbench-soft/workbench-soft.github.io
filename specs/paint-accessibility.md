# Paint accessibility regression coverage

## Goal

Every rendered Paint test suite has its own asynchronous `is accessible` test
with an awaited, no-argument `toBeAccessible()` assertion. Existing behavior,
document processing, raster and storage tests remain independent.

This slice covers Paint's authored web editor. The organization rollout also
tracks the website's other authored surfaces, Games and native interfaces; a
passing Paint matrix does not complete those separate acceptance items.

## Current rendered suites

The source snapshot at `59d5632697c4cb427a5e0554377c498547a6296f` contains six
confirmed SSR suites:

- Advanced property fields and their labels.
- Property command buttons.
- Initial and live layer controls.
- Export fields for the supported image formats.
- Viewport buttons and wheel mode.
- Shared-project presentation, permissions and failure feedback.

Directory-wide discovery must include new tests under `src/` and the dedicated
browser directory. Unresolved setup is a review failure, not an exemption.
Pure processing and business logic remain outside the rendered-suite requirement.

## Independent fixtures

Render the real React components into the shared isolated SSR harness. Keep
meaningful visible content, authored accessible names and the legitimate state
used by each suite. Empty or hidden output cannot satisfy a dedicated audit.
Clean up every temporary document; do not install a global browser or replace the
existing behavioral assertions.

## Real browser coverage

Audit the standalone editor, the published React build and the local React build
with their actual production styles. Keep the existing browser pixel, recovery,
storage, collaboration and interaction programs. Dedicated accessibility suites
exercise the visible states those interfaces expose, including initial and
populated documents, tool properties, layer controls, dialogs, menus, keyboard
focus, hover, validation and failure feedback, shared-project controls and narrow
layouts. Check both browser color preferences wherever the product supports them.

Keep model, file and collaboration fixtures at their external boundaries. Do not
replace the rendered editor, omit visible controls or change production styling
only for a test. Unexpected external operations and browser errors fail.

Wait for an observable ready state before scanning. The shared matcher then
settles DOM activity, fonts, transitions, animations and visible frames. Use the
product's supported reduced-motion presentation. Timeouts and renderer crashes
remain failures; do not add arbitrary delays, automatic retries or rule exclusions.

Retain contrast checks and fail unresolved contrast as well as violations. Fix
actual interface problems, and verify any scanner geometry correction separately
with positive and negative real-browser regressions in the shared package.

## CI and delivery

Use an immutable released accessibility-checks archive as a development dependency
under `vendor/`, with its checksum, source manifest and binary Git attributes.
A standalone checkout must install with the frozen lockfile.

Run directory coverage in the normal checks and the dedicated browser audits
against each built editor presentation in the existing browser workflow. Include
all new harness, configuration and vendor inputs in workflow and affected-path
discovery. Keep lint, formatting, type checking, existing tests and builds.

Deliver through a reviewed PR with green required checks, then verify main's
browser workflow and deployment. Native accessibility remains a separate platform
acceptance requirement.

## Progress

The continuation integrates main `9a8b0da321aa4ea3da0e5bb44854d6018d501cfc`
without removing its editor, collaboration or Games changes. Ten current rendered
SSR suites now have independent owned-document audits; all original assertions
remain. The first run found the zoom button's visible percentage missing from
its accessible name. Both React and standalone presentations now include it and
update the name when zoom changes.

The complete unit run passes 365 files / 2,445 tests, including all ten new
accessibility tests. Strict types, lint, formatting, workflow validation and the
949-page production build pass locally. The browser fixture runs real editor
tools, layers, export validation, recent projects and model controls in both
color preferences, with narrow-screen cases. It owns every context and rejects
unexpected network operations, resource failures and browser errors.

Hosted standalone scans found visible tool names missing from accessible names
and text symbols in layer controls with unresolved contrast. Names now include
the visible shortcut and selection context. Layer visibility, locking and
reordering use SVG icons in the production editor.

The model fixture accepts only the declared local status GET requests with the
model-cache header. It returns an empty disk inventory and unavailable SeedVR2,
then scans the actual model controls after both responses render. Other service
operations still fail. The next hosted run must verify these repairs.

Pages calls the existing browser workflow as a required deployment dependency.
That workflow retains the original behavior programs and runs dedicated audits
for standalone, published React and compiled local React presentations.

Complete directory discovery remains a failing acceptance item: official 0.1.6
reports unresolved processing fixtures and spends excessive time resolving an
SSR fixture's imports. These findings are being investigated in the shared
package; the consumer does not suppress them or narrow its discovery roots.
Hosted browser validation, any findings it reveals, review, merge and deployment
remain pending. Local Chromium installation was denied by the environment's
download policy, so no local browser result is claimed.

## Hosted findings and release 0.1.7

Pages run 47436459552 on `8e75c1f` passed all four dedicated Paint browser
audits, including both color schemes and both widths. The subsequent historical
behavior runner failed because its convenience `browser.newPage()` context
prevented axe from creating its analysis page. The bootstrap now owns an explicit
browser context, closed by the runner's existing `finally` cleanup.

The consumer now installs verified official 0.1.7; `vendor/accessibility-checks.md`
records its immutable release proof. All 365 normal files and 2,445 tests pass.
Complete discovery and the remaining standalone/published/local React behavior
runs still require a green final-head result. Process termination now receives an
explicit diagnostic instead of looking like a completed review result.

Run 47441492385 again passed the four dedicated standalone audits. The original
room-controls program then exposed a stale expected home-link name; it now
checks the visible studio brand and its actual home URL. Service run 47441492402
also found that sequential requests could refill the edit quota before testing
its limit. The fixture now sends one finite concurrent burst for a fresh member
and verifies that HTTP and socket edits share the same real quota. All 44 Worker
tests pass locally, including the complete oversized-upload response. Owned
browser contexts block service workers so all fixture traffic stays observable.

Run 47444046981 passes all Worker checks. Browser run 47444046846 again passes
the four dedicated audits and reaches room management in the original behavior
program. Its immediate post-Escape focus assertion ran before focus restoration
settled. The program now uses the existing bounded focus helper to require that
same managing control to become active. A failure saves a screenshot before
closing the owned page, preserving the assertion if evidence capture also fails.

Run 47445993146 reaches the subsequent cached-project recovery scenario. Its
same immediate post-close assertion also ran before the queued focus callback;
the retained screenshot already shows focus on the intended artwork control.
Recovery, join and create checks now consistently wait for their exact intended
focus targets through that bounded helper. This does not accept another target
or remove the focus assertion. Service run 47445993139 passes again.

Complete source discovery still fails: official 0.1.7 reaches its 180-second
bound. The independently reviewed performance candidate completes all 365 files
in 68 seconds and retains 163 explicit source reviews; it is not released.
Neither result accepts the source gate. Full browser programs, discovery, main
checks and deployment remain pending.

Public-site integration run 47447868793 passes the complete shared-room program
with these fixes, then reaches the equivalent generation-dialog focus assertion.
That check and the React layer-rename dialog now wait for their exact restoration
targets. Both use Radix focus-scope cleanup, which queues its close autofocus.
Generation failures also preserve a screenshot before cleanup. Other focus
assertions were checked against their production handlers; synchronous focus
paths retain their existing checks. No focus is assigned by these waits.

Run 47449320088 at head 3fb1592 passes all twelve dedicated accessibility cases
across the development, published React and offline builds. The published
behavioral program also passes. The offline behavioral program then reaches an
upscale cancellation check before the queued close autofocus settles. That check
now waits for the same exact upscale control; it never assigns focus. Failure
evidence is saved before teardown, and fixture release and context closure both
run while preserving the original failure. The complete source gate and overall
rendered program remain unaccepted pending their next successful runs.
