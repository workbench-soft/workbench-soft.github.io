# Kinetic W07: atomic arrangement and rigid selection rotation

This U03 slice adds six alignments, evenly spaced centres, and rigid rotation of
an editable selection. The same pure command applies in shared workshops and
local projects. It builds on [multi-selection](kinetic-editor-groups.md),
[author-specific history](kinetic-editor-history.md), and local saved revisions.
W07 remains partial for the remaining endpoint, simulation, project, and manual
device/accessibility acceptance work. This document describes source behavior;
hosted and deployed-source evidence is recorded separately after verification.

## Public controls

Open **Inspector → Arrange selection**. Align requires at least two editable
parts; distribution requires three; rotation accepts one or more. The controls
explain selection, connection, phase, permission, capability, and save restrictions.
New arrangements require **Edit**. Reset a paused or completed simulation first.

| Control                                             | Result                                                         |
| --------------------------------------------------- | -------------------------------------------------------------- |
| Left / right / top / bottom edges                   | Match the selection's corresponding outer edge                 |
| Horizontal / vertical centres                       | Match the midpoint of the selection's full bounds on that axis |
| Horizontal / vertical evenly spaced centres         | Space part centres between the existing extreme centres        |
| Rotate counterclockwise / clockwise                 | Rotate the complete selection by −15° / +15°                   |
| R / Shift+R with canvas shortcuts enabled           | Rotate a group by +15° / −15°                                  |
| Rotate by (degrees), then Enter or Rotate selection | Apply the entered relative rotation                            |
| Round canvas handle in Select mode                  | Preview and commit a rigid rotation in 2D or 3D                |

Positive angles are clockwise in the canvas's downward-positive Y coordinates.
Hold Shift while dragging the handle for 15° increments. Native Inspector controls
provide the keyboard and touch equivalent of the canvas affordance. Text fields
keep ordinary text editing shortcuts.

The angle field accepts finite decimal values using the browser locale's decimal
separator and digits, as well as a decimal point. It rejects grouping separators,
NaN, infinity, and incomplete input. Values clamp to −360°…360° with an explicit
message. A complete turn is a no-op. Changing the selection, actor, connection,
phase, capability, revision, or selected canonical parts cancels an unsubmitted
numeric draft with a visible explanation. Resize preserves the draft and native
input identity. Pending storage/receipt feedback retains native button focus.

## Geometry and bounds

Edge alignment uses the catalogue's circular radius for round parts and rotated
rectangular extents for other parts. It changes only the requested coordinate;
angles and the other coordinate remain unchanged. Centre alignment uses the
midpoint between the overall minimum and maximum visible bounds on that axis.

Distribution explicitly means **evenly spaced centres**, not equal empty gaps
between differently sized shapes. The first and last centres stay exactly fixed.
Intermediate centres divide that span into equal intervals. Ties use canonical
part ID order, so every client and Worker chooses the same result.

Rotation uses the arithmetic mean of the selected part centres as its default
pivot. The sum uses canonical ID order. Every centre rotates by one common angle
around that pivot, and every part orientation receives the same angle. Final
orientations normalize to −π…π. Pairwise distances and the pivot are preserved.
There is no per-member clamping: if any resulting centre leaves the existing
−8192…8192 world range, the entire action is refused. Sub-nanopixel alignment
rounding residue is ignored so repeating an exact alignment creates no history.

Part identities, source order, all physical settings, and every internal and
external connection remain unchanged. That includes connection direction, named
ports, hoist side, and authored rest lengths. Aligning connected mechanisms may
change their runnable geometry; existing run validation still applies. Editing
does not require an unfinished draft to be runnable.

Escape, pointer cancellation, lost capture, blur, resize, view/tool changes,
zoom, and a second touch cancel the complete preview. A peer revision, mission,
phase, capability, actor, or connection change also cancels it. Cancellation
preserves the current authoritative poses and sends no edit. The handle uses the
existing canvas overlay; ordinary pointer movement performs no control DOM work
and introduces no animation or inertia under reduced motion.
The idle handle's complete 44px hit region stays inside a 22px canvas inset.
Clipping adjustment changes only its world-space handle vector; the selection
pivot and rigid rotation remain unchanged. Inspector controls also have 44px
minimum targets.

## Authoritative contract and recovery

Snapshots add `arrange-parts` to `editCapabilities` while retaining `editProtocol: 1`.
An authenticated version-1 `edit-command` contains a fresh command UUID, the exact
expected design revision, and this edit:

```ts
type ArrangeParts = {
  t: 'arrange-parts';
  bases: Part[];
  operation:
    | { t: 'align'; axis: 'x' | 'y'; anchor: 'start' | 'center' | 'end' }
    | { t: 'distribute'; axis: 'x' | 'y' }
    | { t: 'rotate'; angle: number };
};
```

The complete canonical base set contains distinct IDs, with the operation-specific
minimum and an upper bound of 240. Every part must still exist, be unlocked, and
match its original canonical pose and settings. Angles are finite and bounded by
±2π. Stale revision/base, locked members, invalid results, disallowed phase, and
empty effects reject before any design mutation. Raw legacy arrangements and
unauthenticated envelopes are refused. Existing-operation fingerprints are unchanged.

One accepted action produces one design revision, one **Arrange selection** history
entry, and one participant-scoped receipt in the existing atomic storage write.
Undo/Redo restores exact source order, settings, poses, and links, subject to the
existing permanent foreign-touch guards and retained history limits. Ordinary
messages keep the 4096-character limit; fully parsed bulk envelopes share the
131072-character ceiling and existing single-charge rate quota. Viewers and
over-limit messages are rejected before expensive parsing.

The client saves one immutable envelope before transmission. A lost acknowledgement
replays its original UUID, revision, full bases, and operation; the Worker returns
the original receipt without applying the arrangement again. Capability loss holds
the saved command with no legacy fallback. Receipt and authoritative revision
coverage are both required before settlement. A revision conflict retains the
original attempt; a deliberate new action captures fresh bases and a new UUID.

Arrangement shares the simulation transaction guard. Pending Step or speed actions
disable every arrangement intent while retaining native focus, and cancel any active
rotation preview before another pointer event. Paused, running, victory, and timeout
phases require Reset before building. Local and shared projects use the same guard.

Local projects apply the same pure admission/geometry through their serialized
IndexedDB commit. Each complete action creates one saved revision. Reload and
saved-revision recovery retain exact identities and connection records. A failed
save leaves the previous saved design intact and preserves the attempted complete
arrangement for recovery. No room connection is needed for local actions.

## Verification boundaries

Focused tests cover all nine operations, mixed shape extents, tie ordering,
rigidity, repeated no-ops, full canonical bases, world bounds, rich settings, and
14 existing connection families. Worker tests cover atomic write failure, real
session reconstruction, author-safe history, exact receipt replay, phase/actor
guards, 240-part payloads, and quota charging. Client/local tests cover stale
rendered callbacks, locale/clamp input, 2D/orbit geometry, second-touch cancellation,
immutable recovery, IndexedDB failure, and one saved revision per complete action.
Combined-source regressions also cover simulation-pending buttons, numeric and
keyboard callbacks, pointer start/move/release, immediate preview restoration, and
non-Edit phases without sending an edit.

`kinetic-arrange-smoke.ts` is registered in the existing browser and W07 production
runners. It uses public controls, native mouse/keyboard/touch, exported local
projects, passive WebSocket observations, and transport fault injection. It checks
all-old/all-new snapshots on two peers, exact history/reload/replay, six viewports,
short-height focus, reduced motion, and automated WCAG 2.2 AA rules. These scripts
must pass in hosted Chromium before this slice is marked verified. Browser reload
is distinct from the Worker reconstruction exercised by server tests.

Independent geometric invariants allow tight cross-runtime floating-point
tolerance. Authoritative peer snapshots, Undo/Redo, and persisted command replay
still require exact full-blueprint equality. Unsnapped native touch verifies its
quarter-turn endpoint within 0.01 CSS pixel, accounting for browser input rounding.

The native accessibility runner also invokes `kinetic-arrange-accessibility.ts`.
It exercises every arrangement control through Tab/Enter, checks 44px targets and
computed accessible groups/names, and performs atomic alignment, distribution,
button rotation, numeric rotation, and exact keyboard Undo at 100%, 200%, and 400%
browser zoom, forced colours, increased contrast, and reduced motion. It preserves
screenshots and automated WCAG 2.2 AA reports for these actual native browser modes.

`node scripts/kinetic-arrange-bench.ts` measures 40 warmups and 300 samples per
operation on 100 and 240 parts from 100 and 125 catalogue kinds, including varied
angles and physical settings. A local Node v24.22.3 run measured:

| Parts | Operation  | Geometry p95 | Full admission p95 |
| ----- | ---------- | ------------ | ------------------ |
| 100   | Align      | 0.118 ms     | 0.252 ms           |
| 100   | Distribute | 0.023 ms     | 0.230 ms           |
| 100   | Rotate     | 0.027 ms     | 0.293 ms           |
| 240   | Align      | 0.042 ms     | 0.515 ms           |
| 240   | Distribute | 0.077 ms     | 0.441 ms           |
| 240   | Rotate     | 0.028 ms     | 0.473 ms           |

These are development CPU measurements, excluding storage, network, browser painting, and physical
device input latency. They do not establish physical-device, screen-reader,
manual accessibility, browser zoom, or real GPU acceptance.
