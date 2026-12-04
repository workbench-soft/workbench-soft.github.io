# Kinetic sound

Open **Inspector → Sound** to enable sound and adjust the mixer.
Master controls the full output. Effects controls collisions, device loops,
edit clicks, signals and victory. Music controls an optional quiet phrase
during a run. New browsers start muted with music at 0%.

## Saved settings

The browser stores mute and each level on this device. Other players keep
their own settings. Turning sound off preserves the levels for later.
The original mute and master-volume preferences remain readable.
Denied or full browser storage does not prevent using the mixer.

A remembered ON setting still waits for a pointer or keyboard gesture
before creating an audio context. Audio failures leave the workshop controls
usable. The simulation, goal labels and signal status work with sound off.

## What produces sound

- **Contacts:** fresh collision impulses produce wood, metal, rubber, glass
  or soft impacts. Resting contacts stay quiet. The loudest 3 distinct events
  reach each frame; small events may be omitted.
- **Devices:** motors, fans, hamsters, conveyors and transmission wheels have
  distinct loops. Rotation follows actual motion; signal-controlled devices
  stop sounding when their power goes LOW. At most 4 devices sound together.
- **Feedback:** committed room or local edits click, signal changes pulse, and a new
  victory plays a short rising phrase. Reconnecting to an existing result
  does not replay the victory.
- **Music:** an original generated phrase plays only while running and its
  channel is above 0%. It uses no downloaded recording or external asset.

The sound palette groups catalogue parts by audible material. For a contact
between different materials, the dynamic participant supplies the timbre.
Stable part IDs break ties. This is a stylized palette, not acoustic physics.

Local projects use the same mixer and device sounds, including offline runs
after the workshop has been prepared for offline use. Restoring a checkpoint
waits for a gesture and fresh simulation events. A recovered victory remains
quiet. Local audio does not open a room connection.

## Pause and leave

Pause, reset, victory and timeout fade the device loops and music.
Mute, disconnect and hiding the document silence the output and suspend it.
Returning restores playback only after the initial gesture has unlocked audio;
fresh frames supply device sounds. Old impacts are discarded.
Leaving the page closes its context and disconnects its nodes. Back/forward
cache restoration keeps the session recoverable without replaying old events.

Use Tab to reach each slider and arrow keys to adjust by 5%.
Each slider exposes its name and current percentage. Touch controls have
44-pixel targets. The panels retain the editor's existing mobile behavior.

## Resource limits and compatibility

The engine permits 8 short effects, 4 device voices and 2 music voices.
With every channel at 100%, the configured peak sum is bounded by
`0.16 × (8 × 0.22 + 4 × 0.08 + 2 × 0.06) = 0.352`.
Cooldowns prevent event floods. Faded sources disconnect when they end,
with cleanup even if a context becomes suspended. Idle music has no timer.

Live frames add an optional `audio` field. Its bytes count against the existing
60 KiB/s sender budget. Busy frames discard the weakest impacts, then the
lowest-priority loops, before affecting motion cadence. Older clients ignore
the observations; the current client accepts
older frames through their aggregate collision level. Physics, solver identity,
goals, command validation and saved records are unchanged.

## Verification and remaining acceptance

Unit tests cover actual material contacts, resting-contact suppression,
powered devices, channel persistence, denied storage, polyphony and lifecycle
races. `scripts/kinetic-audio-acceptance.ts` exercises native Web Audio in
desktop and mobile Chromium, with optional screenshots. It checks shared rooms
and local projects, including offline checkpoint reload and resume. The main
Kinetic browser suite includes the same acceptance.

Browser viewport checks do not replace listening on physical hardware.
Speaker/headphone balance, Safari/iOS interruptions, Android app switching
and assistive-technology acceptance remain part of W08/W13/W15 device review.
V01/V02 model, LOD and visual work remain open.

Spec: [V03](../../../specs/kinetic-studio/04-experience.md).
