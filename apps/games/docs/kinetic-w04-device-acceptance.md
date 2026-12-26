# Kinetic W04: physical-device acceptance

Feature release: `d9264afe154ac3ac30bfbb2c3c902b21105a8c7b`, including
[PR #773](https://github.com/workbench-soft/workbench-soft.github.io/pull/773).
[Deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47280166453) and
[production browser smoke](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47280388509) passed.
Additional hosted [Firefox and WebKit W04 checks](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47741562828)
and the [follow-up browser rerun](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47742010146)
passed on December 7, 2026. These use local HTTPS and cover real
browser engines, but they do not replace physical Safari, Chrome,
TalkBack, VoiceOver, keyboard, touch or performance acceptance.
Automated tests and browser emulation do not establish performance,
accessibility or usability on physical devices. Manual results below
remain unverified until a person performs and records the checks.

## Devices and input methods

The owner dropped the iPhone and lower-powered Android checks on 2026-12-26.
They were not run. The list below keeps the original plan.

- A normal desktop with keyboard and mouse. Cover Chromium and Firefox;
  Safari/WebKit can be covered on the Apple device below.
- A physical lower-powered Android phone with Chrome and TalkBack.
- A physical mid-range Android phone for the mobile startup/network
  performance check required by E03; record its exact model.
- A physical iPhone or iPad with Safari and VoiceOver.
- Check desktop screen-reader controls with NVDA on Windows or
  VoiceOver on macOS, recording the platform used. The broader A01
  platform matrix remains owned by W13/W15.

These are the reference categories in
[E03/Q01](../../../specs/kinetic-studio/06-engineering.md) and
[A01](../../../specs/kinetic-studio/04-experience.md), applied to W04
electrical and field controls, including the additions below. Browser-engine automation is separate evidence and
must not be presented as a physical-device or screen-reader pass.

## Automated run on a connected Android phone

`node scripts/kinetic-android-acceptance.ts` drives Chrome on an unlocked phone
with USB debugging. Set `ANDROID_SERIAL` to its number from `adb devices`. It
taps, swipes, rotates, opens the keyboard, leaves the browser and presses Back
through Android, then measures the start on a 4G profile, the answer to a dragging finger and the
frame rate and the run timer of 240 parts in 2D and 3D. `KINETIC_STEPS` picks steps by name, such as
`launch|keyboard` or `240 parts`, so a part of the run fits into a minute. It opens one tab of its own. Saved Kinetic projects and settings are copied first
and put back at the end. If a run is cut off, the next run puts them back.

`node scripts/kinetic-android-talkback.ts` takes the same settings. It turns TalkBack
on for about a minute, plays part of the first mission and turns it off again. A timer on
the phone turns it off after 200 seconds if the computer stops. Keep other work off the phone.

## Checks on each applicable device

1. Open [Kinetic Studio](https://games.workbench-soft.com/games/kinetic/).
   Confirm the new parts appear in Free workshop and their inspector
   values remain readable without horizontal page overflow. Check
   keyboard-only operation, visible focus, 200% zoom, high contrast,
   reduced motion and touch target usability where applicable.
2. Complete the earlier W04 missions **Set your delay**, **Magnetic
   permission**, and **Air on demand**. Configure the six-tick timer and
   connect the optical sensor through it to the triggered hamster wheel.
   Then check sensor-controlled steel attraction and a narrow air stream.
   Verify readable settings and electrical states, clear wire endpoints
   and field direction, actual payload movement and mission completion
   in 2D/3D using the applicable keyboard or touch controls.
3. Complete **Air-powered delivery** and **Valve-controlled lift**.
   Confirm hoses are distinguishable from wires and pressure is stated
   numerically. In the controlled mission, confirm extension under
   pressure and spring return after switching OFF. Check 2D and 3D;
   if WebGL is unavailable, confirm the usable 2D fallback.
4. Complete **Steel repulsion**, **Iron repulsion**, and an **on cue**
   mission. Verify outward force, material selection and clear arrows.
   Check **Lighter than air** and **Airborne permission** for readable
   balloon motion and collision behavior.
5. Complete **Press and release** and **Remember a press**. Use keyboard
   activation on desktop and taps on touch devices. Confirm automatic
   release, Run/Pause behavior, and that Reset clears pending pulses.
6. In a private workshop, join a second physical device as a viewer.
   Confirm shared motion/pressure and disabled editing controls. Check
   recovery after backgrounding, returning and reloading both devices:
   the blueprint, connections and paused state survive, and the viewer
   cannot press switches or pulse buttons.
7. Check W04 controls with the applicable real screen reader:
   names, state announcements, focus order and operation without a
   pointer. Observe sustained motion in a representative busy W04 scene
   and record frame-rate samples, visible stalls and console errors.
   E03 targets at least 30 FPS on the reference lower-powered mobile
   device and 60 FPS on the reference desktop. For the mid-range phone,
   record startup to usable 2D under a stated 4G network profile against
   the 2.5-second target. Record scene/part count, viewport and network
   conditions; do not infer these measurements from emulation.

## Reference placements for the earlier missions

Use the precise position controls when reproducing these existing
reference solutions. Six ticks is 0.1 seconds; observe the timer's
behavior and readable settings, without relying on a human stopwatch.

| Mission             | Placement and connections                                                                                                                     |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Set your delay      | Adjustable timer at (270, 90), set to six ticks; Triggered hamster wheel at (480, 300). Wire the existing Optical sensor → timer → wheel.     |
| Magnetic permission | Switched steel magnet at (510, 170). Wire the existing Optical sensor → magnet; observe the bearing moving toward its receiver at (470, 195). |
| Air on demand       | Switched narrow blower at (310, 130), facing right. Wire the existing Optical sensor → blower; observe delivery toward (500, 180).            |

## Result record

| Release                                           | Device / OS                                      | Browser / assistive technology | Checks                                                                                                                                                             | Measurements / issues                                                                                                                                                                                                                                               | Tester        |
| ------------------------------------------------- | ------------------------------------------------ | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| `0447c629`, 2026-12-25                            | Pixel 11 Pro XL, Android 17                      | Chrome 159, no screen reader   | First mission by touch in a live room, upright and sideways: place, move, rotate, undo, controls, app switch, browser bars. Upright parts search with the keyboard | All pass. Menu usable on Chrome's Fast 4G profile, nothing cached: 1.21, 1.19, 1.17 s; warm 0.19, 0.09, 0.15 s                                                                                                                                                      | Automated run |
| `7279796d`, 2026-12-25 (went live during the run) | Same phone                                       | Same                           | Local project, app switch, Back, 240 parts in 2D and 3D, dragging                                                                                                  | All pass. 59 to 60 FPS in 2D and 60 FPS in 3D while running, p95 16.8 ms. Finger to painted frame p95 13 ms in 2D and 11 ms in 3D. Battery 29 to 30 °C                                                                                                              | Automated run |
| `d3fe47c9`, 2026-12-26                            | Pixel 11 Pro XL, Android 17                      | Chrome 159, no screen reader   | Parts search with the keyboard sideways, two fingers in 3D, start of a local workshop, 240 parts                                                                   | All pass. Workshop usable on Fast 4G, nothing cached: 2.01, 2.00, 2.01 s; warm 0.27, 0.26, 0.19 s. Two physics steps with the page update, 240 parts: median 6.6 ms, p95 10.4 ms, p99 61.4 ms, worst 275.6 ms in 2D; 3.4, 5.7, 9.0 and 101.7 ms in 3D. 59 to 60 FPS | Automated run |
| `d3fe47c9`, 2026-12-26                            | Same phone                                       | TalkBack                       | Menu, campaign, first mission: choose, place, turn and run a part. Focus with a resting finger, activate with a double tap                                         | Pass. TalkBack's frame was on the right control in the pictures checked. Its speech was not recorded and the mission was not won                                                                                                                                    | Automated run |
| Live site, 2026-12-25                             | GitHub runners, Windows Server 2025 and macOS 15 | NVDA, VoiceOver                | First mission, wiring, 3D depth by keyboard                                                                                                                        | NVDA: all pass. VoiceOver: names a placed part without "added" in the wiring check, and skips the summary line of the 3D depth                                                                                                                                      | Automated run |
| Dropped by the owner, 2026-12-26                  | iPhone or iPad, lower-powered Android            | —                              | Not run                                                                                                                                                            | No such device was available                                                                                                                                                                                                                                        | —             |

Record the exact device model, OS, browser and assistive-technology
versions. Include the tested release, scene or mission and expected
versus observed behavior for each failure. Attach screenshots or a short
recording where useful. An empty result is not a pass. Keep W04 open
until these W04 checks have actual results; other workstreams retain
their own broader release requirements.
