# Kinetic 3D orientation

Kinetic and SkyAltar use Workspace's view rotation and orientation control
packages. Dragging in 3D uses SkyAltar's horizon-aware rotation and release
glide. Two fingers can twist the view while pinching and panning. The compass
dial toggles 3D, and the globe shows the current view. The View menu keeps
keyboard rotation available. Ctrl-click the compass or choose Reset orientation
in the 3D View menu to face the editing plane squarely. This resets yaw, pitch
and roll to zero without changing zoom, pan, projection mode or the mechanism.

Kinetic limits yaw and pitch so the editing plane stays invertible. Roll leaves
the plane invertible. Saved views from before roll was added open with zero
roll. The Canvas fallback and GPU renderer use the same orientation.

## Changes

### 2026-12-14 Neutral compass reset

- **Why:** Return a rotated view to a straight-on orientation in one action.
- **Behavior:** Ctrl-click resets on release without toggling 3D. An ordinary
  click still toggles 3D and a drag still rotates. The existing View menu offers
  Reset orientation in 3D for keyboard and touch users.
- **Verification:** Test angle reset, gesture handling, and menu dispatch. The
  reset is local and does not create an edit history entry.
