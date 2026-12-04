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

The current main source is copied and verified against its Git blobs. Frozen
dependency installation and the existing 205 test files / 1,789 tests pass. The
six rendered suites and existing browser programs are inventoried. Implementation,
remaining setup classification, final browser matrices and delivery are pending.
