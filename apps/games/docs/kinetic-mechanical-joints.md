# Kinetic: rigid brackets and cargo lifts

Rigid joints keep two parts at the same relative position and angle. They are
useful when cargo must stay attached to a structure or moving platform.

## Build a rigid connection

Choose **Rigid mounting bracket** for a stationary support, or **Rigid lifting
bracket** for a powered slide. Put a loose payload close to the bracket, select
either part, press **Connect selected part**, then select the other part and
confirm the connection. The keyboard controls and part picker work on desktop
and touch screens. Only a bracket and a compatible loose payload can connect.

Each bracket and payload accepts one rigid joint. **Rigid joints** shows the
independent connection budget. A joint appears in both the 2D and 3D views; if
editing puts its endpoints out of reach, it turns red and Run explains the
spacing problem. Select the joint in the connection picker and choose **Remove
selected connection** to detach it without deleting either part or other links.

The connection captures the parts' relative pose when the run starts. Moving or
rotating a part while editing changes that starting pose. Reset returns both
parts to the saved blueprint. Room reconnect and blueprint backup preserve the
joint, its endpoints, and any configured lift settings.

## Lift settings

The lifting bracket moves along its local right axis. Rotate it to point up for
lifting. Its default travel is 120 pixels, speed 60 pixels per second, and
maximum force 240 newtons. The force limit means excessive cargo can stall the
lift; it does not move an arbitrarily heavy load at a scripted speed.

In Free workshop, the inspector can adjust travel from 10 to 300 pixels, speed
from 1 to 200 pixels per second, and force from 1 to 240 newtons. Authored missions
keep their specified settings. The fixed mounting bracket has no motor.

## Learn the mechanism

- **Rigid cargo lift:** connect the supplied lifting bracket to its ball and
  carry the ball upward. This introduction focuses on attaching the cargo.
- **Brace a landing platform:** mount a loose crate beside a stationary bracket
  so the falling ball can settle on it. Directly propping up the crate or ball
  with an unconnected bracket does not complete this lesson.

Both lessons require the rigid attachment. The second lesson also verifies that
the ball physically contacts the specified crate and settles at low speed.

## Release notes — 4 December 2026

Added the fixed and powered rigid brackets, native fixed-joint physics, separate
connection budgets, saved-room support, both view modes, and two authored
lessons. Lift settings use the existing validated inspector controls. Existing
part and published mission IDs are unchanged. Earlier paused simulations restart
under the updated solver while retaining their blueprints.

The wider mechanical catalogue is still in development. The original belt
clutch keeps its binary coupling; the new [friction clutches](kinetic-friction-clutches.md)
add torque limits and overload slip. The existing hoist uses a taut 1:1
cable. [Winches](kinetic-winches.md) include reeling and reversible variants.
