# Kinetic 3D orientation

Kinetic and SkyAltar use Workspace's view rotation and orientation control
packages. Dragging in 3D uses SkyAltar's horizon-aware rotation and release
glide. Two fingers can twist the view while pinching and panning. The compass
dial toggles 3D, and the globe shows the current view. The View menu keeps
keyboard rotation available.

Kinetic limits yaw and pitch so the editing plane stays invertible. Roll leaves
the plane invertible. Saved views from before roll was added open with zero
roll. The Canvas fallback and GPU renderer use the same orientation.
