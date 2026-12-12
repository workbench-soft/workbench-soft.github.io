# Kinetic browser acceptance — 2026-12-08

Scope: W07 / W13 inspector and W09 / N05 recovery regression evidence.
This is a historical acceptance record, not a claim that current main or
all parent requirements are verified.

## Local Worker browser regression

Source: `8b4e65e95b344f617e3333334ee98a73a057bc9b` (#1320).
[Full Chromium run](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47977591756/job/147188099770) passed.

- Selection context respects repeat placement: focus the available port
  control during placement; cancel placement before testing the mechanism
  connection button and native Tab navigation (#1308).
- The mobile notice test enlarges text to 200%, checks actual overflow,
  native Tab and End, hit testing, transport/inspector overlap and unchanged
  authoritative design revision (#1318, #1320).
- Group and panel smoke, atomic movement, author-specific history, peer
  conflict, recovery, 2/4/12 sockets, stalled-client isolation, legacy
  protocol and reconnect checks passed.
- All seven evidence uploads succeeded after the workflow extraction
  (#1317): campaign, V2, W04, W07, W03, W08 audio and W11 tutorial.

The notice test is text enlargement, not native browser zoom. This
local Worker run is not production acceptance or full WCAG conformance.

## Independent production transport evidence

[Games deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47982380470/job/147195981309)
passed for source `79d5906af703c7972f5c635da774d544c61a1b36`.
Worker version: `89568225-5045-4ce5-a3f2-3930a07fa468`.

The release smoke confirmed exact HTTP/assets, two sockets, resume, and
recovery with 2, 4 and 12 clients. The N05 recovery smoke confirmed
rejoin during Run and durable Pause. The profile deletion page was
available, but profile availability was disabled on that release.

## Follow-up recovery and arrangement regression

[Games 47991346658](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47991346658)
passed deployment and exact-source production smoke on `b0366bf0358341c073ed08bc52121dfb50b4db1a`.
The N05 smoke confirmed `emptyRoomReopened: true` after closing all 12
sockets, comparing the paused run identity, bodies and run control on rejoin.
The earlier isolated run [47990961427](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47990961427)
timed out waiting for every socket close; it remains a failed historical run.

The [Chromium run 47989652601](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47989652601)
passed on `36821dcfc42095e75bcbe0bf7976b8ebe54388c2`. A later
[run 47991346279](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47991346279)
failed at the arrangement scenario's wide-to-compact transition. The scenario
now waits for the actual compact layout and closed mobile sheet before opening
the inspector, then checks that the original input and draft survived. The
new regression must pass on main before claiming this follow-up verified.

## Remaining acceptance

Do not infer production acceptance for the Chromium source from the
separate transport deployment. Full native zoom, physical-device and
assistive-technology acceptance, and other parent requirements retain
their existing scope in the [specification ledger](../../../specs/kinetic-studio/08-status.md).

## Free Workshop and Continue follow-up

Free Workshop starts from Home and creates a private room. Fixtures for
multiple browser contexts issue an editor invitation for each fresh peer.
Fault fixtures match both public and private workshop sockets. The backup
restore waits for a different room ID, and the local project test resumes
through Continue on Home. The focused desktop peer starts with the
inspector collapsed and measures its own widths after opening it.

Local Chromium on a disposable Worker passed the live switch and
transport fault scenarios, private-room backup restore, mechanical
snapping, local project resume, and the full panel and group scenarios.
[Firefox and WebKit acceptance](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48979527271)
also passed after the workshop fixture migration. These checks do not
establish device acceptance or production rollout of the cumulative changes.
