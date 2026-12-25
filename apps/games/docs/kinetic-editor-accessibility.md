# Native browser accessibility acceptance

This focused U01/A01 harness checks the existing editor with actual Chromium
browser zoom, native keyboard input, computed accessibility trees and contrast
preferences. It adds no product feature and does not change room permissions.
The first hosted run found that temporarily disabling a focused Undo button lost
keyboard focus. History controls now expose pending unavailability through
`aria-disabled`, retain their focus, and keep the existing action guard.
Native 400% acceptance also exposed clipped Inspector fields and overlapping view
tools. Very short compact layouts now keep 44 px controls, a scrollable notice and
all view actions in the existing More view controls menu. The reduced-motion
panel selector has the specificity needed to override its compact transition.
Forced-colour styles use system text, field, button, selection and disabled
colours explicitly. The user's palette remains active. Only the selected card's
three text labels use `forced-color-adjust: none` with the explicit system
`HighlightText`/`Highlight` pair, preventing Chromium's Canvas-colour backplates
from obscuring the text. Computed styles alone do not establish visible contrast;
both selected light and dark palette screenshots must also be reviewed.
The integrated library exposed tiles taller than their scrollport at native 200%
and 400% zoom. Short compact panels now use horizontal tiles; very short panels
keep the icon, full name, availability and dimensions within the same focused
target. Native checks also cover About, Favorite and the longest catalogue name.
The grouped library's equal tile height uses `min-block-size`, which is
`min-height` in horizontal text. It now keeps a 44 px floor, since the 400% run
measured the very short tile below the target once the floor was dropped.
Each case opens a new private workshop from the main menu, the only free
workshop entry since the mission picker lost its free workshop option. A newer
production deployment cancels an older acceptance run, whose release marker
check would otherwise fail on the newer commit.

## Status and evidence

The harness is implemented. Hosted execution, screenshot review and final-source
production acceptance must pass before this slice is recorded as verified.
Do not infer a pass from the presence of these scripts or from local type checks.

The dedicated **Kinetic editor accessibility** workflow preserves one artifact
directory containing `acceptance.json`, screenshots, computed accessibility trees,
per-view axe results and environment logs. The report records the exact checked-out
source SHA, origin, Chromium version, axe version/rules, passed cases, failures and
the measured browser window and viewport properties. A failed case retains its
screenshot and does not prevent independent cases from providing diagnostics.

## What the checks establish

| Check                           | Evidence and assertion                                                                                                                                                                                                                                                     |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 100%, 200% and 400% native zoom | Chrome's `tabs.getZoom()` returns 1, 2 or 4. Native window dimensions remain fixed at 1280×1024. CSS viewport width changes by the expected ratio, device pixel ratio changes correspondingly, and visual pinch scale stays unchanged.                                     |
| Reflow and usable controls      | No horizontal document overflow. Critical controls fit their viewport and clipping ancestors, receive pointer hit tests and meet the project's 44 CSS px target where checked.                                                                                             |
| Native keyboard operation       | Tab/Shift+Tab, Enter and native form keys navigate the editor. Tests edit decimal coordinates, undo, duplicate, undo, inspect a named-port connection, run, pause, reset, search the library and close panels.                                                             |
| Focus and retained drafts       | Focus has a visible outline and is unobscured. Zoom preserves the same mounted input and decimal draft; a responsive panel closure returns focus to its own toggle. Closing panels through the keyboard restores their toggle focus.                                       |
| Browser fullscreen exit         | Chrome confirms actual fullscreen and restored window states, with a larger viewport and fullscreen display mode. Each transition records whether F11 or the native window API completed it. Close/Run remain reachable, focus/draft survive and no scene command is sent. |
| Forced colours and contrast     | Chromium runs light and dark forced-colours palettes and the increased-contrast media preference; recorded media-query values confirm each condition. Screenshots and keyboard checks remain required.                                                                     |
| Reduced motion                  | The reduced-motion preference is observed and editor panel/button/tile animations and transitions are disabled. Existing camera acceptance separately checks inertia cancellation.                                                                                         |
| Computed accessible UI          | Chromium's accessibility tree exposes the placed-part selector, position fields, connection selector, signal-port state, action names and descriptions. Running mode exposes disabled editing controls with an explanation.                                                |
| Automated WCAG checks           | The existing A/AA axe tags are retained and `wcag22aa` is added. Installed axe 4.13.0 includes the additional `target-size` rule. Reports retain incomplete/manual-review rule IDs as well as violations.                                                                  |

These are native browser zoom checks. The harness does not use CSS `zoom`, device
scale-factor overrides, a reduced viewport, injected editor state or a visual
pinch emulation to claim a 200%/400% pass. Earlier 320 px and short-height tests
remain useful independent responsive-layout regressions.

## Browser-only extension boundary

The harness creates a temporary Manifest V3 extension and disposable persistent
Chromium profile. Its manifest has **no permissions, host permissions or content
scripts**. It runs only in the isolated CI browser and is removed with the profile
after the run. Nothing is copied into production assets or application bundles.

The extension reads the sole test tab's identifier, reads/sets its native zoom,
and reads/changes that browser window between normal and fullscreen states. It refuses to operate if more than one
tab exists. Only zoom factors 1, 2 and 4 are accepted. It cannot read the page URL,
editor state, cookies or document contents through the extension API.

All editor setup and actions use public controls in fresh disposable workshops.
WebSocket messages are observed to establish committed scene results. DOM and
accessibility-tree reads provide geometry and semantic evidence. Axe and
Playwright accessibility reads are test instrumentation, not application state
setters. Fullscreen entry/exit attempts `xdotool` native F11 input in its own Xvfb
display. If that environment shortcut does not change the window, the harness uses
Chrome's native window API and records the shortcut failure and actual mechanism.
The same fullscreen state, viewport, focus and restoration assertions remain required.
This does not call a fabricated Kinetic fullscreen action or claim a passing F11 shortcut.
The harness starts a disposable native Chromium process and attaches with
Playwright's documented `noDefaults` option. This avoids creating the synthetic
focus-capture state that suppresses native fullscreen; a second CDP session cannot
release the first session's capture. The sole foreground browser window owns focus.
All axe rules run inside that same tab so its media preferences remain in effect;
the audit does not open an unconfigured result-processing tab.
Screenshots capture the complete visible compositor surface without a CSS-pixel
clip, which would crop native-zoom screenshots. Recorded PNG dimensions are checked
against the measured viewport and device pixel ratio.

## Running the harness

Native-window diagnostics also retain X11 focus/state and a complete screenshot
of the disposable Xvfb desktop. Chrome for Testing's own infobar is suppressed;
the measured native window and content viewport remain part of the evidence.

The workflow installs bundled Chromium plus Xvfb, Openbox, xdotool, X11 utilities
and ImageMagick. For pull
requests it builds and starts the local Worker, then runs:

```sh
KINETIC_A11Y_DIR=/tmp/kinetic-accessibility \
  xvfb-run -a --server-args='-screen 0 1920x1200x24' \
  sh scripts/kinetic-a11y-x11.sh
```

The command runs from `apps/games`; the local Worker must already be listening on
`http://127.0.0.1:8787`. No local Chromium installation is required for source-only
validation. The supported real-browser execution path is hosted CI.

For production, dispatch the same workflow with the successful deployment's
complete `release_sha`. It checks out that exact source, selects the fixed Games
origin, and verifies the live release identity before and after acceptance. An
empty input runs the local Worker. No arbitrary origin or existing user workshop
is accepted by the entrypoint.

## Limits that remain explicit

- The environment is headed Linux Chromium on a virtual X11 display. It does not
  establish physical touch input, mobile browser chrome, real GPU performance or
  device input latency.
- No mobile operating-system virtual keyboard is present. Existing shortened
  viewport checks do not establish iOS/Android keyboard appearance, dismissal,
  selection handles, clipboard prompts or landscape behaviour.
- Forced-colours media emulation is useful browser evidence; actual Windows
  system themes still need platform acceptance.
- Computed accessibility trees and axe do not replace NVDA/Windows,
  VoiceOver/macOS/iOS or TalkBack/Android spoken navigation and live announcements.
- This is focused editor acceptance. It does not implement or certify deferred
  multiplayer specialisations, turn order or competition modes, and it does not
  claim complete WCAG conformance.

## API references

- [Playwright: Chrome extensions and persistent Chromium](https://playwright.dev/docs/chrome-extensions)
- [Chrome: native tab zoom APIs](https://developer.chrome.com/docs/extensions/reference/api/tabs)
- [Chrome: browser window state APIs](https://developer.chrome.com/docs/extensions/reference/api/windows)
- [Playwright: contrast, forced-colours and reduced-motion media](https://playwright.dev/docs/api/class-page#page-emulate-media)
- [Playwright: accessibility snapshots](https://playwright.dev/docs/aria-snapshots)
- [Playwright: focus emulation and native fullscreen](https://github.com/microsoft/playwright/issues/34687)
- [Playwright: CDP connection without default overrides](https://playwright.dev/docs/api/class-browsertype#browser-type-connect-over-cdp)
- [Chrome DevTools: visible screenshot capture](https://chromedevtools.github.io/devtools-protocol/tot/Page/#method-captureScreenshot)

## Normal light colour preference

The native browser acceptance matrix also opens a populated editor at 100% zoom
with the operating system's normal light colour preference. It runs the same
keyboard, focus and axe assertions as the dark default. Forced-colours light
remains a separate test and does not substitute for this case.

## Shared rendered accessibility tests

The game now registers the verified shared Vitest matcher and tests real Preact
library details, library filters, part tiles and placement validation with axe.
Use `mise x -- pnpm a11y:focused` to run the current rendered DOM audits.

The pinned interaction checker reads every authored suite of the app: `src`,
`worker` and `scripts`. It skips `src/server`, which draws no page. Run it with `mise run a11y-coverage`. The Games workflow
runs it on each push to `main` that touches the app, and the Kinetic editor
accessibility workflow runs it before `a11y:focused`. A new rendered interaction
fails CI until it sits in its own `describe` with a `beforeEach` and one awaited
`toBeAccessible()` test. Logic-only suites need no audit while no page is in
reach. Read-only DOM queries for setup sit in `dom-test-support.ts`.
Focused audits do not certify all WCAG 2.2 AA criteria or replace native
screen-reader verification.

## Languages

Each rendered string ships in en, ru, de, fr, es, zh, ja, ko and nb.
`catalog-sync.test.ts` and the literal ratchet in `src/kinetic/i18n` fail on a
missing language, and the Language setting marks each option with its own
`lang`. See [the localization spec](../../../specs/kinetic-localization.md).

## Rendered component interaction inventory

Real Preact component interaction tests now live under `src/components/kinetic`.
The shared `wbs-a11y check dom src/components/kinetic` gate checks that
frontend directory. Pure physics, storage and controller tests remain in
`src/kinetic` and continue to run in the normal Vitest suite. The UI root
includes independent DOM axe checks for the library, filter states, part
selection, invalid placement and first tutorial step. Native browser, keyboard,
forced-colour and reduced-motion checks remain independent. Review any mounted
UI tests still outside this frontend inventory before asserting complete
coverage or WCAG conformance.

## Rejected edit disclosure target (KUX10)

The native disclosure for rejected edits uses the canonical minimum control size,
with the larger coarse-pointer target and a visible keyboard focus outline.
The collaboration browser audit retains its WCAG 2.2 AA axe assertions and
checks the rendered disclosure dimensions when visible. A prior failure is
recorded in [collaboration job 151494043412](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49243056301/job/151494043412).
This change requires fresh browser evidence; physical Android/iOS and screen
reader acceptance remain open under [KUX10](../../../specs/kinetic-studio/mobile-ux-follow-up.md).

The campaign's saved-blueprint action now aligns the disclosure heading, not
the potentially tall expanded contents, and focuses that heading without a
second native scroll. Rejected edits and saved blueprints have separate
canonical section spacing and native disclosure target sizing. The campaign
test retains checkpoint content checks and requires the focused heading to
be unobscured. The full axe gate is unchanged; target-size failures preserve
the actual scroll ancestors, hit stacks and a failure screenshot.

## Context toolbar clearance (KUX10)

The part suggestion rail is a measured blocker for the anchored context
toolbar. Resizing the suggestion rail invalidates placement without resizing
the canvas. When the toolbar cannot fit above the rail, the existing compact
dock is used; the canonical target sizes, spacing and two-row limit stay.
The mobile browser regression checks the whole toolbar against the visible
suggestion rail before capturing evidence, not only button centre hit tests.
