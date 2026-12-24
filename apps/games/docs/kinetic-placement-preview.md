# W07 U02 placement preview

Choosing a library part arms one local placement draft. Click, touch release,
native library drag and drop, the Inspector button and canvas Enter all use
the same kind, angle, snapping rules and admission checks. The draft is not
a shared edit. Only a permitted placement creates a part ID and sends one
ordinary durable `put` command.

## Controls and defaults

The Inspector shows the part name, default width × height in scene pixels,
and preview angle. The native decimal field accepts a dot or comma, signed
values and full turns. Angles wrap to the equivalent direction. A part starts
at its existing catalogue orientation; for example, Ramp retains its exact
0.3-radian default even though the field displays 17.189 degrees.

The two native 44px buttons rotate by 15 degrees. With canvas shortcuts
enabled, R turns the armed preview clockwise and Shift+R reverses it. Without
an armed preview, those keys retain selected-part rotation. Text fields keep
their native editing behavior; Enter in the angle field never places a part.
Repeated Enter events do not enqueue additional placements.

An incomplete or invalid angle remains visible and blocks placement. Its
error is both visible and associated with the input. The preview retains the
last valid pose while showing an invalid outline, so typing does not make a
shape jump. Changing kind starts that kind's default draft and reports any
discarded unfinished angle. Reselecting or dragging the same kind retains
the chosen angle. Escape on the canvas or Cancel placement disarms the draft.
The Cancel button returns keyboard focus to the canvas without scrolling.
Starting the simulation also cancels placement; choose a part again after Reset.
The compact inspector hides inactive placement controls, including after Run,
Pause and Reset. The browser acceptance asserts the cancelled draft, hidden
controls, blocked placement and unchanged command count, then captures the
actual paused workbench rather than scrolling to a hidden element.

## Position, geometry and availability

The outlined ghost uses the actual catalogue dimensions and the draft angle
in 2D and 3D. A word/symbol label distinguishes Ready from Cannot place, so
color alone does not communicate availability. Its 12px caption is drawn in
CSS pixels and stays readable at minimum zoom. The caption stays within the
clear scene region; when it cannot fit, the Inspector retains the status.
Pending touch gestures,
panning, orbiting and running simulation do not draw a competing ghost.

The native button and canvas Enter place at the centre of the largest clear
scene region, accounting for open panels, the toolbar, mission objective and
transport/notice reserve. Pointer and touch placement use their actual scene
position. Existing grid and mechanical snapping apply to the chosen pose.

The preview uses existing part-schema, inventory and world-position rules.
It checks raw coordinates before snapping; an out-of-bounds point is not
silently clamped into the workshop. Occupied positions reject new planar
placement and show an unfilled refusal outline. Existing single and rigid-group
drag, rotation and stretch previews retain the last accepted pose rather than
rendering a penetrating body. Contact, non-solid sensors, nail pivots (which
become sensor fixtures in the physics engine), and designed gear/rack engagement
remain legal. Nearly parallel static ramp ends may also form a shallow seam:
longitudinal overlap is limited to the smaller thickness or one quarter of
either length, and facing ends must align within half the smaller thickness
transversely. Side crossings, coincident ramps and other solid penetrations
remain blocked. Pre-run overlap diagnostics use the same exception.
Spatial drag previews use the existing spatial solid
admission rules. Keyboard steps, precise coordinate edits and numerical shape
settings use the same solid-body admission check before sending an edit.
Single-part and group Duplicate and clipboard Paste keep a clear requested position. If
occupied, a bounded search tries a compact translation before larger offsets of the entire copy;
this avoids unnecessary growth of repeated duplicate chains toward the world boundary;
relative positions, turns, depth and links are unchanged. An internally
intersecting fragment, or a copy without a clear candidate, is refused before
sending a command. The room also checks `put` commands with
`allowConcurrentPlacement` against its current geometry, whether the source
revision matches or is stale. An occupied position creates no revision or
write; an already accepted command still returns its original receipt.
The shared `translate-parts` rule also refuses penetrating planar group
translations before mutating the design, just as spatial translation already
does. This covers room and local-project commands before terrain socket seating.
Align, Distribute and group Rotate refuse a new overlap in rooms and local
projects. Undo and Redo restore the earlier state without this check, and run
validation does not check overlaps.

Mutation requires Edit phase, an editing participant or local project,
connection, supported room editing and idle durable storage. Saving, pending,
offline, viewer, storage-error, running and paused states show a reason.
The same scene-edit guard also blocks placement while a Step or speed command
is loading, saving, pending, offline or awaiting recovery. A speed change in
Edit preserves the current angle draft; placement becomes available again
after its durable receipt and covering run state have settled.
Local-saved and local-conflict-saved projects use the existing local edit
controller; local saving and recovery errors block a new placement.

## Confirmation and stale intent

The part ID is generated once after admission and retained by the durable
edit envelope. The client selects the new part only after the existing
settlement observer reports an accepted, saved command and the authoritative
design contains its exact pose. Local projects wait for the saved draft to
be applied. Stage refusal and rejected edits never create a speculative
selection.

Rendered handlers capture the current draft and workshop context. A changed
kind, angle, membership, socket, room, level, selection or room revision
invalidates an old handler or deferred touch/drop gesture. A newer selection
or draft also prevents an earlier placement confirmation from taking focus
or replacing the current selection. Confirmation still reports whether the
part was added; it does not silently rewrite the current preview.

## Performance and acceptance

Preact owns the native controls in the existing placement island. Rendering
is keyed by semantic model/context, not the pointer coordinate. A focused
integration test moves a valid preview 100 times without another controls
render; crossing a validity boundary renders the changed reason once.
The canvas continues to use the existing invalidation-driven renderer.

Focused tests cover decimal parsing, default precision, geometry, readiness,
single-ID staging, durable/local confirmation, actor/selection/draft changes,
native shortcut isolation, touch cancellation, drop context and readable
transformed overlays. All source, test and acceptance modules stay at most
100 lines.

`kinetic-placement-preview-smoke.ts` runs in both hosted browser quality and
exact-source deployed W07 acceptance. It uses native public controls and
observes real command/receipt/state traffic in a fresh disposable room. Its
2D/3D test checks that an occupied pointer target refuses placement without
sending a command, removes the probe through a durable delete, and compares
keyboard and pointer placement at the same now-clear DOM region. Mouse,
native drag and touch probes are removed before reusing their placement area. It also exercises native drag/touch, held-request
confirmation, a newer angle during saving, an actual held speed command with
placement refusal and recovery, peer-revision touch cancellation,
running/paused guards, eight viewport sizes, minimum panel width, axe and
forced colors. Screenshots use `w07-placement-preview-*.png` and require
actual visual review after the hosted run.

`kinetic-placement-preview-a11y.ts` also runs in the headed native browser
matrix at 100%, 200% and 400% zoom, both forced-color palettes, increased
contrast and reduced motion. Native Tab, typing and Enter exercise the angle,
both rotation buttons and cancellation. The matrix checks full 44px target
visibility, centre-button access, focus return, axe and an unchanged design
and edit-command count. Its angle and centre screenshots use the existing
accessibility artifact and require the same actual visual review.

In missions and free workshops, confirmed placement returns to selection.
Drag the new part, move it with the arrow keys, or press R to rotate it.
Keep adding the same type in the free-workshop library enables repeat mode
for the current editor session. Guided practice retains its lesson behavior.
A failed placement leaves the preview available to retry. A newer draft or
selection takes precedence over an earlier confirmation.

On touch, the preview anchors to the finger from the initial contact. Releasing
on the canvas uses the actual final contact, even if no final move event was
delivered. Releasing over a control or outside the canvas cancels a captured
single-part move; a placement retains its draft and inventory for retry.
The KUX08 first-campaign browser scenario exercises the public campaign menu,
compact part rail, native touch, durable room state, reload and Undo/Redo.
On 320×568 and 844×390, the local test uses the initial view. It taps Parts,
the available ramp and the board. It checks the scene against the controls,
one saved edit and one unit of stock consumed. Cancelling the next preview
keeps the remaining stock and the saved revision.

A separate local scenario exercises the actual local campaign route with
the offline flag emulated, IndexedDB, invalid release and retry, cancellation,
commit, run controls and reload without a room socket. It checks that an
unfinished gesture does not save. After the timing samples, Chromium freezes
the running page and restores it. The test checks that the app pauses once,
reopens the same checkpoint after reload and resumes without changing the
saved design. Offline asset delivery and physical devices need separate tests.

The planar canvas owns movement through Pointer Events. It prevents the
legacy cancelable touchmove default on the canvas only, so Chromium does not
discard the next native control click after a drag. Pointer movement, release
and cancellation still use the existing edit pipeline; controls retain
native click, keyboard and accessibility activation. The first-campaign local
test requires the first Play tap to enter Running without retry or reload.
