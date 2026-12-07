# Games accessibility

## Scope and baseline

Apply the organization frontend accessibility specification to `apps/games`.
The inspected main revision is `358937134470aeb667bc91a7afd46db4c0daf2da`.
The frozen baseline installs and passes all 459 files and 2,792 tests. Existing
game-rule, collaboration, canvas, tutorial, audio and native-window behavior
checks must remain intact.

The authored interfaces are the public English/Russian game pages, the nine
localized party-game screens, the Kinetic editor/tutorial and the Android/iOS
Capacitor presentation. Backend room rules and processing code do not receive
invented interfaces. A browser result does not establish native acceptance.

## Tooling and discovery

Use the verified released accessibility-checks archive, source manifest and
checksum in this application's own vendor directory and frozen lockfile.
Preview and apply the installed codemod to complete authored test roots. Preserve
all behavioral assertions. Every actual rendered suite needs its own async
`is accessible` test with an awaited no-argument `toBeAccessible()` assertion.

Keep complete `src` and `scripts` discovery, including pure tests within those
roots, and the complete new browser-test directory. Existing controller tests
with stubbed documents or render functions must not count as actual UI audits.
Unresolved classification, execution errors and bounded discovery timeouts
remain failing gates; no historical allowlist or directory narrowing is allowed.
Repeat the codemod and verify byte-for-byte idempotence after supported changes.

## Real renderer and service contracts

Serve the production Astro build, including its actual CSS, fonts, images,
canvas/WebGL renderer and client modules. Exercise both supported color
preferences at desktop and narrow widths. The browser fixture owns its context,
server, socket sessions and cleanup. It blocks service workers and fails
undeclared HTTP/WebSocket traffic, missing assets, runtime errors and crashes.

Party-game data may be supplied through the real WebSocket protocol boundary.
Use the production Room engine to generate states from validated hello, settings
and game events. The fixture may control the service clock and random generator,
but may not replace a component, mutate client stores or inject passing markup.
Malformed or unexpected client operations must fail the fixture. Room errors,
reconnection and pending states must retain their actual UI presentation.

Kinetic uses the actual locally owned Worker and production room implementation.
Existing protocol, persistence, native-window and audio checks remain in place.
The new independent full-page audits supplement those behavior programs.

## Required browser states

| Interface         | States                                                                                                                              |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Public site       | Both static locales; home, all game descriptions, about, privacy and 404; room creation/join controls and navigation.               |
| Join and lobby    | All game locales; optional name and animal selection, host/guest, settings, game mode, teams, profile editing, chat and invitation. |
| Guess the drawing | Word choices, drawing tools, guesser view, kids picture choices, wrong/correct guesses, end of turn and results.                    |
| Drawing telephone | Text prompt, drawing, description, waiting, album steps and completed album.                                                        |
| Clue duel         | Both teams, clue entry and invalid clue feedback, guessing, locking, reveal and results.                                            |
| Kinetic           | First-visit tutorial, editor controls, library and inspector, selection, history, simulation, campaign, save/load and audio panels. |

Every independent test makes an unconditional initial audit before iterating
additional states. Readiness waits use observable production state. Keep the
shared settling, contrast and unresolved-contrast failures. No scanner-rule
exclusions, retries, arbitrary sleeps or test-only production styles are allowed.

Fix actual names, focus, geometry and colors in production components. Any
scanner defect needs a separate shared-package regression proof before adoption.
Retain machine-readable findings and screenshots for failed states.

## Native and delivery acceptance

Android and iOS acceptance must use actual rendered native applications and
platform accessibility tooling. Chromium under Xvfb, emulated mobile viewports
and mocked Capacitor APIs are useful browser evidence, not native acceptance.
Native canvas/gesture functionality needs a usable semantic alternative or
accessible controls, verified with the platform tree and actual interaction.

Add complete discovery and the independent browser audits to required CI.
Games deployment must require the browser job and existing lint/type/unit/build
jobs. Preserve the original Kinetic programs and their evidence. Include shared
archive, scripts, harness and workflow inputs in affected-path detection.

Before acceptance, require reviewed exact-head checks, the main workflow, and
the actual Worker deployment. Record unfinished native or source-proof work
explicitly; implementation, green PR checks and verified delivery are distinct.

## Implementation evidence

The candidate registers 52 independent browser cases in 11 test files across
four theme/width projects. Complete browser discovery passes. Its actual
15-page production build and owned Worker serve the public home, Kinetic and
room pages successfully, and the server closes after verification. Both
TypeScript programs, JavaScript lint, formatting and workflow validation pass.
TypeScript 7 uses its supported single-threaded mode for bounded local memory;
the complete programs remain included.

The unchanged ordinary test scope still contains all 459 baseline files. The
baseline executed 2,792 tests successfully; registration lists contain 1,325
declarations before parameterized expansion. Protocol checks reject malformed
operations and reach all three games' final states through the production Room
engine. Independent review verifies expanded host and guest settings and owned
startup failure cleanup.

The complete installed 0.1.7 codemod preview for `src` and `scripts` reaches its
180-second bound. No successful apply, idempotence result or source acceptance
is claimed. Both complete roots remain required in CI, without per-file
exceptions. Actual browser execution and Android/iOS acceptance remain pending.

## Integration checkpoint

Reconciled with main `dd2346a280c95a09fe838c57b93dd1c301d0a8d0`. Keep the verified 0.2.1
archive, dependency versions, lockfile, current Preact setup, new campaign map,
trace/audio controls and release inputs. The older archive is superseded.
The 52-case matrix and complete source discovery remain required; branch
validation is temporarily enabled specifically for this trusted draft.
No current-head or native acceptance is asserted until the checks pass.
