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

The browser audit does not replace screen-reader checks on physical platforms. This change does not claim all authored Vitest suites satisfy the separate shared `wbs-a11y` codemod inventory.

## Changes

### 2026-12-07 Check the normal light colour preference

- **Why** forced-colours light tests don't exercise normal light colour rendering.
- **Changes** add a normal light preference to the existing real browser matrix and document its coverage.
- **Steps** record the acceptance case, extend the matrix, run main CI and verify the existing release gates.
- **Docs** update `apps/games/docs/kinetic-editor-accessibility.md`.
