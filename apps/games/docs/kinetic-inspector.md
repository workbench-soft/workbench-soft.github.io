# Kinetic Studio: part inspector

The placed-part selector and selection summary use Preact. The editor
remains the source of truth for selection and the shared blueprint.
Selection options retain their stable IDs; pose-only changes do not
rerender the selection panel or reset its focus.

Physical properties are available in an expandable section for the selected
part, including locked mission fixtures. The panel shows dimensions in
blueprint pixels, movement type, fixture friction and restitution. These
are catalog and solver properties, not measurements of live velocities.

This is an incremental U03/E01 implementation. Existing coordinate,
rotation, connection and simulation controls continue to work through
the existing editor. Editable parameters are available for supported
parts; see [electrical and field mechanisms](kinetic-electrical-fields.md)
for timer and switch controls. Multiselection remains a separate feature.

## Compact inspector

The six independent accordion groups keep existing controls mounted. Build &
edit starts expanded; advanced groups start closed. The save state is outside
the accordions. Multiple sections can be opened at once, and the native
summary controls work with pointer, touch and keyboard. Tall desktop panels
keep group headings visible while one or two open groups scroll internally.
Keyboard focus is kept within the visible portion of both the inspector and
its internally scrolling sections, including when connection status changes.
The sticky section heading does not cover the focused control.
On compact screens both sheets have a Back to mechanism action in their
header. It returns to the existing canvas without changing the camera or the
shared design. Use Fit all above the workbench to return to the mechanism, even after opening
an editing sheet or changing the camera. No blueprint data is affected.

The camera toolbar uses the browser language for Russian and English labels.
In Russian, **Обзор** fits the complete mechanism; the view menu also contains
selection fitting, reset and all four graphics-quality presets. Keyboard focus
and camera actions remain the same in either language. Other languages fall
back to English for these controls.

### Rotate the 3D view without dragging

Enable 3D, then open the existing More view controls menu (⋯). Choose Rotate
left/right or Tilt up/down to change the local camera by a small step. The four
options are available only in 3D and are localized. Reset orientation returns
the camera to zero yaw, pitch and roll without changing zoom or pan. Ctrl-click
the compass for the same action.
They work through the native menu with keyboard, touch or mouse, even when
canvas shortcuts are disabled. Each step stops camera inertia, keeps the
current zoom and never edits the mechanism. The camera preference is saved
locally, including changes made through the menu. Older saved angles outside
normal orbit limits are safely brought back within the same limits used by
pointer gestures and menu actions. Zoom and the view centre are retained;
clicking and dragging still map to the editable plane.

### Keyboard camera movement

Focus the canvas and press **H** to activate Pan. Arrow keys move the view by
48 screen pixels, or 12 with Shift, in both 2D and 3D. Holding an arrow repeats
camera movement without sending blueprint edits or starting inertia. In Select
mode the existing 10-unit movement and Shift 1-unit precision remain unchanged.
Press **V** to return to Select. Canvas shortcuts can be disabled in the
Shortcuts section.

Single-part nudges stop at the workspace coordinate limits; a further
outward nudge reports the limit without creating a shared edit or Undo
entry. Rotation steps outside the supported angle range are refused with
an explanation. Moving or rotating back into the allowed range still
works. Nonfinite or zero increments never send a command.

## Dragging a single part

A drag keeps the original authoritative part as its edit precondition.
Unrelated room snapshots retain the preview. A different selection, changed
part, replaced mission or non-editable room cancels the drag instead of
sending an outdated command. Cancellation restores only the latest shared
position; a deleted part is never recreated. Invalid pointer coordinates
are ignored, and the final pose is validated before sending.

## Precise coordinates

In Precision, enter X, Y and rotation with a decimal point or comma (for
example, `420,25` or `420.25`). Do not use thousands separators. Apply position
validates finite numbers and the existing coordinate and rotation limits;
invalid input is announced and focus returns to the first invalid field.
The shared blueprint is unchanged until a valid edit is sent. Changing the
selection or receiving a remote pose refresh discards unfinished values with
an explicit notice. Unchanged fields retain their exact stored precision.
Applying an identical pose reports that nothing changed; it does not send
an edit, advance the room revision or add an Undo item.
While an edit is saving or waiting for synchronization, Apply is disabled
with a localized explanation. The numeric draft stays editable; a new
pose from the room still refreshes it with the existing notice. Apply
becomes available when saving completes or a rejected edit is retained.
The precise editor uses English or Russian according to the browser language;
Russian labels, validation, remote-change notices and send outcomes all carry
`lang="ru"`. The same decimal syntax and authoritative edit checks apply in
both languages; other locales use English.

## Physical parameter values

Numeric settings in Precision (including motor speed, spring damping and
adjustable timer ticks) accept a decimal point or comma. The displayed
range comes from the existing parameter registry. Invalid, nonfinite or
out-of-range values and fractional integer-only settings are announced
without sending an edit; focus returns to the field. Equivalent decimal
representations of the current value do not create a new revision or Undo
entry, including parameters that still use their catalogue defaults.
Live switch controls retain their separate run-command checks.

## Selected-part tools

Build & edit shows an illustrated card for the selected part with its name,
lock status and dimensions. Show on mechanism frames the selected part or
group using the same camera action as Fit selection. Connections identifies
belts, gears, signals or air hoses for the relevant catalogue part and opens
the native port picker; the attached-link count comes from the blueprint.
Settings links appear only for controls supported in the current mission or
free workshop, including the pulse button and manual switch. Group selection
keeps camera framing but leaves individual settings and connections in their
existing inspector sections. Navigation opens and focuses the existing
control, never edits the blueprint, and does not open sections merely because
the selection changes. Idle placement controls no longer take up space;
choosing a new part restores its full preview and confirmation controls.

## Connect directly on the mechanism

In Connections, select the first part and, if necessary, its exact port.
**Connect on mechanism** arms that first endpoint and frames the whole
workshop; on a compact screen the inspector closes so the mechanism is
visible. If a first endpoint was already armed, **Choose destination on
mechanism** preserves the original source and port. Ready destinations have
a green check mark. A diamond means an exact port must be selected through
the compatible destination picker. The native picker remains available for
keyboard and precise connections. After reloading a workshop, Connections
starts collapsed. Tab to its heading and press Enter (or tap the heading)
to reveal the controls; the browser acceptance exercises this native
sequence without setting accordion state or focus programmatically. The connection rail's Cancel action
returns to ordinary selection. Switching to the mechanism does not submit
an edit; only choosing a valid destination does, using the existing
authoritative connection checks.

The quick Connect button also brings offscreen mechanisms into view. It
preserves the existing camera if all parts and goals are already visible.
The desktop and touch browser scenarios start with a wide mechanism that
extends beyond the reset view, then use the expected fitted camera to
click its source and destination and inspect the green marker pixels.

### Primary editing layout

The selected-part card uses a compact action grid. Move and Rotate come
before multiselection and physical properties, so frequently used edits
are not buried under reference information. Position and rotation readouts
share one compact row where space permits. Copy, Paste, Duplicate and
Delete remain directly available; their longer explanations are in Action
details, with current blocking reasons shown without opening it.

### Focused inspector acceptance

The contextual Connections button focuses Connect on mechanism when
available, leaving the exact port selector immediately below. The panel
focus helper accounts for sticky group headings rather than scrolling the
whole document. A short acceptance scenario checks all six desktop group
headings, independent expansion, first-screen mobile task stock, and a
real belt connection from the mobile inspector. It runs before the broader
browser suite and again against the exact W07 production release.

For focused verification, the Kinetic inspector acceptance workflow runs
on the relevant main changes or manual dispatch, with per-commit
concurrency. It does not replace the full Games, browser or production
gates. Its screenshot artifact records the exact checked source.
The full Chromium quality workflow also retains independent main-commit runs
(including manual retries), while superseded pull-request runs are cancelled.
These checks run against a local Worker and never deploy an older commit.
See the [December 8 browser acceptance record](kinetic-browser-acceptance.md)
for exact-source regression and separate production transport evidence.

### Replay launcher language

The Run replays section follows the browser language: English or Russian,
with English fallback for other languages. The capture and library buttons,
opening state, and all five capture restrictions use the same language and
carry language metadata for assistive technology. Capture stays disabled
when unavailable, while the library remains accessible. The read-only replay
studio itself and server error messages still need a separate localization pass.

The visual acceptance also checks that the complete short connection
instruction fits above the transport controls and that Cancel stays on
one readable line with a native touch target.

The Replay Studio title, capture/import controls, preparation progress and
known opening errors follow the same English/Russian locale. Unknown server
errors retain their original text. Playback and saved-replay controls remain
separate localization slices.

Replay playback now uses the browser language for the timeline, transport,
speed labels, camera controls and preview instructions. Russian numeric
readouts use a decimal comma without changing range values, speed values,
fixed ticks or camera behavior. The part inspector and saved-replay library
still retain their English labels until their separate localization pass.

## Compact selection toolbar

In compact planar and spatial workshops, tap a part to reveal nearby rotate, delete and property actions. The toolbar uses 48 px minimum touch targets, keeps the shared 8 px control gap, and avoids the selected part, its handles and the visible HUD; close it or tap empty space to dismiss it. If there is no free space or the selection is off-screen, the same controls move to a dock outside the board. During a gesture, dock controls are hidden without changing the board size. Choosing placement, connection or pan removes the contextual controls before the new tool can receive input. Rotation and deletion reuse the existing guarded commands; properties open the existing inspector. Escape or the close button dismisses the toolbar without changing selection. Confirm deletion before sending a guarded command; a changed selection or revision invalidates the confirmation. Closing the inspector before deferred focus completes does not steal focus. In a spatial view the step turns about the view's X, Y or Z axis using the existing validated pose editor. Desktop retains the existing inspector.

At 320 CSS pixels the five docked actions fit in one row. A single connection suggestion shares a row with its description to leave room for moving the selected part after Reset.

In short landscape workspaces with the side panels closed, simulation controls sit on the right. Feedback appears on the left so the centre of the board stays available for selection.

Short feedback remains visible and accessible but does not intercept board gestures. Notices that need scrolling remain touch-scrollable and keyboard-focusable.

On compact boards up to 500 CSS pixels, Pan and zoom steps remain available from More view controls instead of wrapping a second toolbar row over mission goals.

The narrow main action rail does not reserve space for empty placement or context mounts. The connector shares available width without shrinking below the normal touch minimum; a contextual dock, when needed, stays separate from the main action row.

The mobile browser test taps the rotation, properties, deletion and Undo controls. It checks that Properties focuses the precision controls and Escape returns focus to the inspector toggle.
