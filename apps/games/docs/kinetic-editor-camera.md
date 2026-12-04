# Kinetic W07: precision editing and camera controls

## Release notes

This W07 slice adds two-finger pan and zoom, scene and selection fitting,
bounded camera glide, and optional mechanical spacing snap. Interactive controls
use the existing Preact panels and EditorState. Physics, inventory, permissions,
link creation and edit acceptance remain server-authoritative.

### Camera and touch

- **Fit** frames the current scene and mission targets. **More view controls**
  offers **Fit selection** and **Reset view**. Selection fitting also works for
  locked fixtures and viewers. Reset view changes only the camera.
- Fit includes rotated part bounds and the 3D rendering envelope. Zoom stays
  between 0.15× and 3×. When a large scene exceeds that range, a notice explains
  that its distant parts require panning.
- Two fingers pan and zoom around their midpoint in both 2D and 3D. One finger
  still moves a part; the Pan tool or right drag orbits in 3D. Touch placement
  and connection taps commit on release, so a second finger cannot accidentally
  add a part or create a link.
- A second finger cancels an in-progress part move before moving the camera.
  Additional fingers remain part of that gesture until lifted. A remaining
  finger never turns into an accidental edit.
- Planar pan and orbit can glide after release. Velocity is bounded to 2 screen
  pixels per millisecond, decays, and stops scheduling frames at rest. Reduced
  motion disables inertia, including momentum already in progress.
- Resizing preserves the scene point under the viewport centre. View/tool
  changes, resizing, Escape, pointer cancellation, lost capture, focus loss and
  disconnection cancel an active move. Remote changes cancel conflicting moves
  with feedback. A move refused by the durable outbox restores its authoritative
  pose instead of leaving an unsaved local position on screen.

### Mechanical spacing

Enable **Gear / rack snap** beside the existing Grid snap setting. It is an
opt-in device preference and is not shared with the room. Grid snapping retains
its existing default and off/12/24/48 settings.

Nearby compatible gears and racks align to their actual meshing distance during
click/touch placement, library drag/drop and part dragging. The same calculation
drives the ghost preview and committed coordinates. A dashed guide identifies
the anchor. The setting supports either moving gear size, rotated racks, and
usable rack endpoints; locked parts may be anchors but cannot be moved.

Mechanical spacing takes precedence over the grid only within 12 screen pixels,
capped at 32 world pixels. Other positions use the selected grid. Numeric pose
entry and keyboard nudges remain exact. Snapping does not create a connection:
connect the aligned parts separately to engage them. It does not claim to align
arbitrary electrical or pneumatic ports.

The model reuses the shared transmission spacing rules, checks finite world
bounds, excludes the moving part, and examines at most the 240-part scene limit.
It adds no library or protocol dependency. A local Node 24.22.3 benchmark with
240 mixed gear/rack anchors measured 0.0323 ms median and 0.0598 ms p95 over
5,000 calls after 2,000 warmup calls. This is a model cost measurement, not a
real-device input latency result.

## Verification and compatibility

The starting revision was `59d5632697c4cb427a5e0554377c498547a6296f`:
250 test files / 1,784 tests passed and the production build succeeded.
The hosted Games checks pass 258 files / 1,821 tests, lint, client/Worker types,
architecture checks and the production build. The local production build
initial Kinetic script grows from 422,174 to 430,685 bytes; gzip grows from
107,746 to 110,650 bytes (+2,904 bytes, 2.70%). Three.js remains lazy-loaded.
No blueprint, mission, participant, progress, receipt or checkpoint schema changes.
Old clients retain the existing single-part edit protocol and pose preconditions.

Unit tests cover gesture consumption, midpoint anchoring, zoom limits, third
contacts, cancellation, refused edit enqueue, bounded inertia, reduced motion,
rotated/projected fit, gear/rack spacing and 1,000 rotated rack endpoint angles.
The browser suite uses fresh rooms and real pointer/touch events to verify
placement, dragging, camera controls, peer coordinates and local preferences.
Production acceptance verifies the exact live release marker before and after
the W07 browser checks. CI and deployment evidence are recorded in the status
ledger after those checks actually complete.

This is one U02/U03 slice. W07 remains open for responsive/resizable panels,
multi-selection and atomic group operations, author/revision-safe undo/redo,
remaining connection/rotation tools, simulation step/speed/trace/replay, and
the complete keyboard/touch/device acceptance matrix. Group/history operations
need compatible W02/W09/PRG-S02 contracts; local project UI remains coordinated
with W10/PRG-S08. Browser emulation does not replace W13/W15 device acceptance.
