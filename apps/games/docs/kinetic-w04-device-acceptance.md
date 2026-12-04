# Kinetic W04: physical-device acceptance

Automated tests, browser emulation and deployment checks do not establish
performance or usability on physical devices. Record the device model,
OS, browser/version and tested release for each result below. Keep W04
open until the remaining manual results are recorded.

## Devices

- A normal desktop with keyboard and mouse; check Chromium, Firefox
  and Safari/WebKit where available.
- A physical lower-powered Android phone with Chrome.
- A physical iPhone or iPad with Safari.

## Checks on each device

1. Open [Kinetic Studio](https://games.workbench-soft.com/games/kinetic/).
   Confirm the new parts appear in Free workshop and their inspector
   values are readable without horizontal page overflow.
2. Complete **Air-powered delivery** and **Valve-controlled lift**.
   Confirm hoses are distinguishable from wires, pressure is stated
   numerically, the piston extends under pressure and returns after
   switching OFF. Check 2D and 3D, including the fallback if WebGL fails.
3. Complete **Steel repulsion**, **Iron repulsion**, and an **on cue**
   mission. Verify outward force, material selection and clear arrows.
   Check **Lighter than air** and **Airborne permission** for readable
   balloon motion and collision behavior.
4. Complete **Press and release** and **Remember a press**. Use keyboard
   activation on desktop and taps on touch devices. Confirm automatic
   release, Run/Pause behavior, and that Reset clears pending pulses.
5. In a private workshop, join a second device as a viewer. Confirm
   shared motion/pressure, disabled editing controls and recovery after
   backgrounding, returning, and reloading both devices. Check that the
   blueprint and connections survive and a viewer cannot press controls.
6. Check the new controls with a screen reader and keyboard focus, and
   observe sustained motion on a representative busy scene. Record
   measured FPS, visible stalls, touch target problems and any console
   errors. Target at least 30 FPS on the reference low-end mobile device;
   do not infer this from desktop emulation.

## Result record

| Release               | Device / OS | Browser | Checks 1–6 | FPS / issues | Tester |
| --------------------- | ----------- | ------- | ---------- | ------------ | ------ |
| Pending manual result | —           | —       | Unverified | —            | —      |

Failures need a reproducible scene or mission, the observed behavior and
the expected behavior. A manual pass must come from an actual run; an
empty result is not a pass.
