# Kinetic W03 mechanical catalogue acceptance

Use the [deployed workshop](https://games.workbench-soft.com/games/kinetic/).
Read [the release marker](https://games.workbench-soft.com/games/kinetic/release.json)
before and after a run. Record the commit, device and OS, browser,
assistive technology and observed results.

## Reference layouts

Select the lesson from Mission. Use the inspector's exact position
controls if touch placement or grid snap moves a part off its reference.
Run each lesson, confirm its result, then Reset and verify that the
placed parts and connections are still there.

| Mission                                                                        | Reference layout and expected result                                                                                                                                                            |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Slack lifting block workshop (−304) and Slack two-strand block workshop (−305) | Block at (480, 100). Link the iron weight to the left and the brass ball to the right. The weight falls through the slack, the rope tightens and the ball lifts off its ledge.                  |
| Spring catapult workshop (−306) and Long-arm spring catapult workshop (−307)   | Arm at (480, 380), pressure switch at (180, 180). Connect the plate to the arm. The falling weight lands on the switch and the arm sends the ball up.                                           |
| Steel chain bead workshop (−314) and Iron chain bead workshop (−315)           | Four beads along y = 100 at x = 440, 480, 520 and 560. Connect the fixed anchor to the nearest bead and then each adjacent pair. The linked chain swings into the domino.                       |
| Automatic conveyor loader (−316)                                               | Put the delay relay at (600, 190) and switched conveyor at (480, 350). Wire the optical beam through the relay to the conveyor. The same brass ball turns the belt on and reaches the receiver. |
| Size-sorting gate (−317)                                                       | Marble sizing slot at (480, 300) and padded cargo basket at (515, 420). Confirm the glass marble settles in the basket and the bowling ball rests in the jaws.                                  |

The [mechanical connections guide](kinetic-mechanical-joints.md) covers
joint types and compatible endpoints. The [release ledger](../../../specs/kinetic-studio/08-status.md#w03-source-audit-and-release-acceptance-2026-12-15)
records the browser and deployment evidence for these lessons.

## Quota-guarded production smoke

The `Kinetic W03 mechanical production smoke` workflow is
`.github/workflows/kinetic-w03-production.yml`. Run it from `main` and
supply the run ID of a successful Games deployment. The workflow checks that
deployment's exact source SHA, then asks `live-quota-guard.yml` whether a
production room is safe to create. If the daily budget is low, the suite skips.
Keep the guard enabled. The daily production sweep dispatches this suite when
the quota allows. Record the run URL and source SHA in the release ledger.

## Physical-device and screen-reader checks

The owner dropped the iPhone and iPad checks on 2026-12-26. They were not run.

1. On an Android phone with Chrome and an iPhone or iPad with Safari,
   place parts, connect them, switch between 2D and 3D, and run and reset
   the lessons by touch. If the device lacks WebGL, confirm the 2D view
   supports the entire route. Check that screen overlays leave the
   objective and selected part usable at their normal zoom.
2. With TalkBack or VoiceOver, check the part names, coordinates,
   compatible endpoints, connection counts, Run and Reset, and objective
   completion. Record which controls can be found and operated without
   a pointer. On desktop, repeat with a real screen reader and keyboard,
   checking that focus stays visible through placement and connection.
3. Share one workshop between devices. Verify the peer sees the same
   connections and victory. Reload the peer, confirm victory remains,
   then Reset from the desktop and confirm both devices return to Edit.

Record a failure with the lesson, exact release, device, expected and
observed behaviour, and a screenshot or recording where appropriate.
The physical-device and assistive-technology results are pending.
