# Guided practice in Kinetic

This W11/P01 slice introduces a repeatable guide to eleven editor actions.
The guide offers English and Russian instructions and names existing editor
controls in English so learners can find them. It does not claim that the
whole application has been localized.

## Choosing what to do first

The first visit starts with four clear routes: guided practice, campaign,
free building and editable working examples. A campaign gives a goal; the
free workshop has no win condition. Example cards explain their parts and
launch independent private rooms. Each example opens with a one-time Run action and
its part explanation; the blank workshop has a direct Add parts action. The
hint uses actual placement and simulation readiness, explains a temporary
block, and stays visible until the room confirms that the example is running. Ball and ramp, chain reaction and wired
motor examples use the real simulation and can be edited or reset. The
private-room fork commits matching simulation controls with its blueprint.
An untouched legacy fork is recovered without deleting parts; existing run
metadata is not overwritten. The chooser is accessible again through Help. Explicit project and invite links
skip it. Mode labels are available in nine app languages; the longer guided
lesson currently supports English and Russian.

## Starting and returning

Help remains available from the editor. **Help → Reset tutorial** is visible above
all starter choices, without expanding guide options. It clears saved lesson
progress for this tab and browser, stops the active guide and makes guided
practice available from step one. Existing workshops, campaign progress and
preferences remain intact. The welcome is also offered on the next visit to the
bare Kinetic address; explicit room and draft links continue to skip it. If
browser storage prevents resetting, the control reports the failure.

An optional first-visit welcome must
respect explicit room, local-project and invitation addresses. Starting or
restarting guided practice creates a new private sandbox containing an
unconnected Manual switch and Switched motor wheel. The learner's previous
room or local project remains separate; the tutorial stores a validated return
destination. Starting, returning and other navigation wait for pending saves.

The guide provides explicit Next, Skip, Stop and Restart controls. Observing
a successful action enables Next; it does not move focus or automatically
advance. Skipped tasks remain distinguishable from completed tasks. Progress
is stored on the device. If storage fails, the interface must disclose that
progress is available only for the current session.

## Practice sequence

The Parts collection defaults to **Lesson parts** during active practice in
its own workshop. It starts with Platform and Brass ball, then includes Manual
switch and Switched motor wheel for circuit tasks. **Show all parts** clears
the lesson filter in one action; All parts, Favorites and Recent stay available.
Stopping, finishing or leaving the practice room restores the regular catalog.
Collection updates occur only when the relevant parts change, without reading
browser storage or rebuilding the collection on every editor observation.

| Task           | Action and keyboard route                                                                                                     |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 1. Inventory   | Choose Platform in Parts; read its size, purpose and available stock. Tab and Enter activate its card.                        |
| 2. Placement   | Click or tap the workbench, or activate Place selected type at centre.                                                        |
| 3. Ball        | Choose Brass ball and place it above the platform. Keyboard users can place it at centre before moving the platform down.     |
| 4. Movement    | Choose Platform in Select a placed part. Move down eight times, or add 80 to Y (px) and apply the position.                   |
| 5. Rotation    | Use Rotate right or Rotate left for a 15-degree change, or enter an exact angle.                                              |
| 6. Run         | Start Run machine and observe the simulation.                                                                                 |
| 7. Pause       | Activate Pause simulation; Resume continues that run.                                                                         |
| 8. Reset       | Activate Reset simulation and return to the saved design with its parts and links intact.                                     |
| 9. Connection  | Select Manual switch and Connect selected part, then Switched motor wheel and Connect to first part.                          |
| 10. Debugging  | Select Manual switch; set Initial switch state to ON, Apply setting, then Run machine. Wait for the motor's signal.           |
| 11. Invitation | Open Manage invitations and Invitations and access, then Create invitation. Copying or sending the link is a separate choice. |

The suggested 80-pixel movement separates parts placed at the same centre;
other committed movement also provides practice. If earlier tasks are skipped
or learner parts are deleted, missing prerequisites need to be recreated or
the task skipped. Restart provides a fresh workshop without deleting the old
practice design.

## State and privacy boundaries

The guide observes existing editor actions. It does not introduce a new
physics mode, change campaign IDs, award campaign completion or bypass save
and permission guards. Placement, movement, rotation and connections count
from committed design state. Pointer previews and optimistic command messages
do not prove success. Run and pause use authoritative phases; debugging waits
for the starter motor's actual signal. Invitation completion requires a
successful invitation response, not merely a button click.

Observations are scoped to the tutorial room and current task. Unrelated
rooms, stale callbacks and inactive guides must not advance progress. Tutorial
state and return destinations must not appear in invitation links. Invitation
tokens are not saved as tutorial progress. Creating an invitation does not
send a message to another person.

## Accessibility and performance

The guide must support keyboard navigation, visible focus, explicit dismissal,
focus return, small screens, zoom, forced colours and reduced motion. On 320px
phones, two-column actions keep the current task heading in view without hiding
Skip, Stop, Return or their accessible touch targets. A target
highlight supplements the written instruction and must not cover or intercept
the editor control. Language selection changes guide copy; sound and 2D/3D
choices retain the existing editor's activation and fallback behavior.

Progress checks attach to editor state updates and changed signal events.
They do not need a polling timer or a render on every physics frame. Closed
help and inactive practice should perform no recurring work. Progress writes
belong to meaningful task or preference transitions.

## Acceptance status

The implementation includes domain and lifecycle regression tests, a complete
browser walkthrough of eleven real actions, compact-layout and Axe checks,
storage-failure and cancellation checks, and a reproducible observer benchmark
(`node scripts/kinetic-tutorial-profile.ts`). The tutorial walkthrough runs
first in the existing browser-quality workflow and preserves screenshots.
Local unit tests, client/Worker types, strict lint, formatting and the production
build pass. The [local evidence](evidence/kinetic-tutorial-local.json) records
source identity, bundle measurements and a real HTTPS/WebSocket probe.
[PR #831](https://github.com/workbench-soft/workbench-soft.github.io/pull/831)
records hosted browser, native zoom and accessibility acceptance for each source
revision. After a successful Games deployment, the W11 production workflow
repeats the tutorial suite and verifies the exact deployed SHA before and after.

P01 also specifies first-mission completion within two minutes and at least
eight of ten unfamiliar participants finishing the tutorial without researcher
help. Those require an independent human study. This slice does not certify
that study, full landing-page acceptance, physical-device or spoken-screen-reader
acceptance, or W13 application-wide localization and WCAG conformance. The
parent W11 workstream remains open for its other requirements.
