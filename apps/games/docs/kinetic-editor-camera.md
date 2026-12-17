# Kinetic W07: precision editing and camera controls

## Release notes

This W07 slice adds two-finger pan and zoom, scene and selection fitting,
bounded camera glide, and optional mechanical spacing snap. Interactive controls
use the existing Preact panels and EditorState. Physics, inventory, permissions,
link creation and edit acceptance remain server-authoritative.

### Camera and touch

- **Reset mission** is separate from **Reset view** and simulation reset.
  Confirming a local mission reset restores its authored design and starting
  view. Undo restores only the design.

- **Fit** frames the edited mechanism and mission targets. During and after a
  simulation it uses the authored starting positions, so fallen or displaced
  parts do not pull the camera away. **More view controls** offers **Fit
  selection** (current positions, including locked fixtures and viewers) and
  **Reset view**. Reset view changes only the camera.
- Fit includes rotated part bounds and the 3D rendering envelope. It can go
  below 0.15× to fit wide scenes on small canvases. Zooming in from a fitted
  overview starts at the displayed scale and caps at 3×.
- On a narrow planar mission, the camera fits the mechanism and mission targets
  once on entry, after the objective and playback controls appear. It chooses
  the unobstructed area that fits the design at the largest scale, including
  the space beside the objective in landscape. Later snapshots preserve manual zoom. Planar touch selection
  prefers actual geometry before the nearest part in an expanded finger target.
- On compact 2D boards the part toolbar avoids the start and goal markers.
  If there is no room it docks above the board without changing zoom.
- Two fingers pan and zoom around their midpoint in both 2D and 3D. One finger
  moves a part or pans empty space. In placement mode, tap or drag the preview
  and release on the board. Connections still require a tap. A second finger
  cancels pending placement or movement without adding a part or link.
- A second finger cancels an in-progress part move before moving the camera.
  Additional fingers remain part of that gesture until lifted. A remaining
  finger never turns into an accidental edit.
- Pan can glide after release. Velocity is bounded to 2 screen
  pixels per millisecond, decays, and stops scheduling frames at rest. Reduced
  motion disables inertia, including momentum already in progress.
- The part suggestion rail overlays the bottom of the canvas and lifts the
  run controls and notice above it, so showing or hiding it never resizes the
  board, moves the camera or cancels a move.
- Resizing preserves the scene point under the viewport centre when idle. A
  height-only resize during a captured single-finger move or placement keeps the
  origin stable. View/tool changes, width changes, Escape, pointer cancellation,
  lost capture, focus loss and disconnection cancel an active move. Remote changes cancel conflicting moves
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
contacts, cancellation, refused edit/link enqueue, bounded inertia, reduced
motion, rotated/projected fit, gear/rack spacing and 1,000 rotated rack endpoint
angles. Numeric 3D fitting checks the actual body/detail geometry for all 123
catalogue kinds. The final hosted heap check retained 106,064 bytes across
100 cycles at 240 parts, within its 16 MiB cap.

The full browser suite passed at PR head
`bbbb4f42bce2f069d1a4c9a86ad0de774c67372b`. It uses fresh rooms and native
browser-generated pointer/touch input to verify placement, dragging, camera
controls, peer coordinates and local preferences, alongside the existing
collaboration, simulation, orbit, accessibility and resume scenarios.
The camera controls are reachable without page overflow at 360×640, 390×844,
844×390, 768×1024, 1280×800 and 1920×1080. Desktop/mobile camera views and the
mechanical preview were inspected in the
[browser artifact](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47296827161/artifacts/15821434807).

Native HTML drag coordinates can round a half-pixel canvas centre. The drop
test therefore verifies the physical 80 px mesh radius within the inspector's
three-decimal precision, then requires identical authoritative peer coordinates.
Touch browser acceptance exercises 2D gestures; 3D geometry and existing orbit
checks are separate. Chromium emulation and SwiftShader do not establish
physical-device touch feel, a complete accessibility matrix, or real-GPU speed.

## Release evidence — 4 December 2026 (AEDT)

[PR #787](https://github.com/workbench-soft/workbench-soft.github.io/pull/787)
is merged and deployed at source
`2c936f004dc3986c20dbf05d742c9f2efb30de83`, Cloudflare Worker version
`d4678335-5e3a-44ea-99ba-c8be2bfe239e`.

| Gate                                               | Successful evidence                                                                                                                        |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Games deployment, including the actual deploy step | [47297316646](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47297316646/job/144920595621)                        |
| Live W07 editing and camera acceptance             | [47297604644](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47297604644/job/144920949211)                        |
| Inspected production screenshots                   | [Camera and mechanical preview](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47297604644/artifacts/15822848136) |

The production runner checked out the successful deployment's exact source and
verified the uncached live release marker both before and after its camera,
touch, snapping and two-client agreement flows. The screenshots have 14-day
retention. Same-release V2 and campaign browser regressions also verified the
marker before and after; existing W04 production checks passed from that source.
The [status ledger](../../../specs/kinetic-studio/08-status.md) records all run links.

## Remaining W07 scope

This is one U02/U03 slice. W07 remains open for responsive/resizable panels,
multi-selection and atomic group operations, copy/paste and alignment,
author/revision-safe undo/redo, remaining connection/rotation tools, simulation
step/speed/trace/replay, and the complete keyboard/touch/device acceptance
matrix. This includes the 30-part keyboard/touch construction and 100-part
save/export/restore/group/undo scenarios. Group/history operations need
compatible W02/W09/PRG-S02 contracts; local project UI remains coordinated with
W10/PRG-S08. Browser emulation does not replace W13/W15 device acceptance.

## Shared orientation

Click the compass to toggle 3D. Ctrl-click or choose Reset orientation in the
3D View menu to face the editing plane without changing zoom or pan.
Hold and drag the compass or the middle mouse
button to rotate. You can also hold **Alt** (**Option** on Mac) and drag the
canvas. Alt/Option-click selects a single group member.
Dragging into 3D keeps the new camera angle, and releasing ends rotation
immediately. With the canvas focused, hold **Space** to temporarily swap Pan and
Select. Tap **Space** to run or pause the simulation. The View menu offers
four rotation directions without dragging. Two-finger gestures continue to pan,
zoom, and twist in 3D.
