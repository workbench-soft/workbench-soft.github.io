# Kinetic accessibility test coverage

## One-pager

Kinetic checks its real editor in Chromium with axe, native keyboard focus, browser zoom, contrast modes and reduced motion. Each supported colour scheme needs a normal browser audit in addition to forced-colours checks.

## What it does for the person

The editor remains legible and keyboard accessible when the operating system requests light colours. The test fails if accessibility regressions affect that preference.

## User flows

1. Open a fresh Kinetic workshop in a real browser.
2. Set the browser's light colour preference at normal zoom.
3. Audit the populated editor with the same assertions as the dark default.

## How it works: modules, files, data

- `apps/games/scripts/kinetic-a11y-matrix.ts` declares the extra browser case.
- `apps/games/scripts/kinetic-a11y-smoke.ts` runs the existing real editor fixture and axe audit.
- `.github/workflows/kinetic-accessibility.yml` runs browser acceptance for main or an explicit dispatch.
- The existing native accessibility evidence records the selected case and any failures.

## Limits

The browser audit does not replace screen-reader checks on physical platforms. The shared `wbs-a11y` codemod must compare actual runner discovery against authored frontend suites. Logic-only suites stay unchanged; each rendered suite needs an independent awaited accessibility audit.

## Changes

### 2026-12-07 Check the normal light colour preference

- **Why** forced-colours light tests don't exercise normal light colour rendering.
- **Changes** add a normal light preference to the existing real browser matrix and document its coverage.
- **Steps** record the acceptance case, extend the matrix, run main CI and verify the existing release gates.
- **Docs** update `apps/games/docs/kinetic-editor-accessibility.md`.

### 2026-12-07 Add shared accessibility test generation

- **Why** browser acceptance alone does not enforce dedicated checks for new rendered Vitest suites.
- **Changes** pin the verified shared package, discover real frontend suites, generate accessible rendered cases, and require complete directory coverage.
- **Steps** record the dependency provenance and lockfile, preview codemod changes, apply supported transformations, review uncertain cases, and verify idempotence.
- **CI** run the verified rendered audits while the shared codemod reviews are classified; keep the full coverage command failing until all reviewed suites are resolved.
- **Evidence** the 258-file inventory comparison passed, but the generator still reports unclassified suites. Full generated coverage is pending, not certified.

### 2026-12-07 Adopt the released interaction coverage contract

- **Why** the 0.1.8 codemod reports pure logic suites as uncertain and does not enforce each interaction's own audit.
- **Changes** upgrade to the immutable 0.2.0 package, preserve its source manifest, and migrate rendered interactions with owned real-UI fixtures.
- **Steps** vendor the tagged release, preview and apply the current codemod, compare runner inventories, classify unresolved cases, and verify repeat application is a no-op.
- **CI** retain independent rendered audits while the strict interaction coverage/lint gate is prepared; do not claim the full rollout complete while review cases remain. Browser and native evidence remain independent.
- **Inventory evidence** the first full 0.2.0 preview reported 199 authored test files needing review. Preserve this failing result while verifying each real UI path and the shared classifier.

### 2026-12-07 Enroll rendered Preact components separately from physics tests

- **Why** the original codemod root mixed interaction tests with pure physics,
  storage and state suites, creating false review findings.
- **Changes** enroll `src/components/kinetic` for DOM interaction audits and
  keep pure domain Vitest tests under `src/kinetic`. Real mounted library
  behavior and tutorial entry controls receive their own accessible fixtures.
- **Proof** compare actual Vitest file paths with codemod discovery, run each
  audit and existing behavioral test, and enforce keyboard/browser acceptance.
- **Scope boundary** any actual rendered test remaining outside the enrolled
  component root needs migration; a pass for this directory alone does not
  establish complete WCAG conformance.
- **Delivery** keep tests, spec and changelog together, respect the immutable
  shared 0.2.1 package release, and verify main CI and deployed behavior.

### 2026-12-12 Run the interaction coverage gate in CI (W13, #391)

- **Why** `a11y:coverage` existed but failed on 63 component test files, so
  CI ran only `a11y:focused` and new suites could skip their axe check.
- **Changes** each rendered interaction now sits in its own `describe` with a
  `beforeEach` and one awaited `toBeAccessible()` test (#1855–#1858, #1877,
  #1878 and the three newest suites). Logic-only suites moved to
  `src/kinetic`. `dom-test-support.ts` holds read-only setup queries.
- **Gate** the Kinetic editor accessibility workflow runs `a11y:coverage`
  before `a11y:focused`.
- **Limit** a pass still doesn't establish full WCAG 2.2 AA conformance or
  replace NVDA, VoiceOver and TalkBack checks.

### 2026-12-26 Audit rendered interactions outside the component folder (WBS-40)

- **Why** the gate reads only `src/components/kinetic`, while about 20 suites
  in `src/kinetic` also draw real interface.
- **Changes** the run result, hint, tutorial, soundtrack, startup, placement,
  part tile, page header, save status and Back button suites now hold one
  `describe`, setup and audit per state. Suites that only fire events or
  compute values run without jsdom, with their drawing modules mocked.
- **Gate** covered only the component folder at this step.

### 2026-12-26 Check every authored games suite in CI (WBS-40)

- **Why** a new drawn state outside `src/components/kinetic` could still land
  without an audit, and pushes to `main` did not run the gate.
- **Changes** `a11y:coverage` reads `src`, `worker` and `scripts` with
  `@workbench-soft/accessibility-checks` 0.2.16. It runs from the repo root, since
  the app imports the shared design tokens.
- **Catalogue imports** the sync test and the build name each catalogue folder
  in a template import, so the checker can follow them. A catalogue in a new
  folder fails with a message that names the file.
- **Left out** the checker skips `src/server` by its name. Its 2 suites test room
  rules and word lists and draw no page.
- **CI** the Games workflow has an `accessibility` job on each push to `main`
  that touches the app.
