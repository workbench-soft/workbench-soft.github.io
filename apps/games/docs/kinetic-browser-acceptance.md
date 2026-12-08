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

## Remaining acceptance

Do not infer production acceptance for the Chromium source from the
separate transport deployment. Full native zoom, physical-device and
assistive-technology acceptance, and other parent requirements retain
their existing scope in the [specification ledger](../../../specs/kinetic-studio/08-status.md).
