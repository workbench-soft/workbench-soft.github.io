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
On compact screens both sheets have a Back to mechanism action in their
header. It returns to the existing canvas without changing the camera or the
shared design. Use Fit all above the workbench to return to the mechanism, even after opening
an editing sheet or changing the camera. No blueprint data is affected.

The camera toolbar uses the browser language for Russian and English labels.
In Russian, **Обзор** fits the complete mechanism; the view menu also contains
selection fitting, reset and all four graphics-quality presets. Keyboard focus
and camera actions remain the same in either language. Other languages fall
back to English for these controls.

### Keyboard camera movement

Focus the canvas and press **H** to activate Pan. Arrow keys move the view by
48 screen pixels, or 12 with Shift, in both 2D and 3D. Holding an arrow repeats
camera movement without sending blueprint edits or starting inertia. In Select
mode the existing 10-unit movement and Shift 1-unit precision remain unchanged.
Press **V** to return to Select. Canvas shortcuts can be disabled in the
Shortcuts section.
