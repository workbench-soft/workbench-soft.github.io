# Kinetic: friction clutches

A friction clutch transfers rotation while limiting torque. A heavy load can
make its belt slip. Releasing the clutch lets the load coast under its own
inertia and the usual friction.

## Choose a clutch

| Part                  | Default torque at the clutch shaft | Use                              |
| --------------------- | ---------------------------------- | -------------------------------- |
| Light friction clutch | 4 N m per belt                     | Gentle starts and lighter loads  |
| Heavy friction clutch | 24 N m per belt                    | Larger loads and opposing motors |

Both parts have a 64 px pulley and a signal input. Find them under **Power**
in the parts library. Their split friction rings distinguish them in the
library, 2D workbench and 3D view.

The existing **Signal-controlled belt clutch** keeps its rigid coupling.
Saved constructions using that part keep their previous behavior.

## Connect and run

1. Place a motor, a friction clutch and a receiving pulley.
2. Select the motor and choose **Connect selected part**. Select the clutch
   and confirm. Connect the clutch to the receiver the same way.
3. Connect a signal source to the clutch. A manual switch is useful for
   trying engagement and release while the machine runs.
4. Run the machine. HIGH engages the clutch. LOW or a missing input releases
   both connected belts. The inspector shows the signal state.
5. Use Reset to restore the saved positions and initial switch state.

The part picker and connection controls work with a keyboard and on touch
screens. A belt must span between the pulley edges and stay within 480 px.
The editor rejects invalid spacing and transmission loops before Run.
Select a belt in the connection picker to remove just that connection.

## Torque and slip

In **Free workshop**, select the clutch and change **Maximum clutch torque
per belt (N m)**. The permitted range is 0.5 to 120 N m. Changes apply to
the next run. Authored missions keep their specified settings.

The cap applies at the clutch shaft independently on each connected belt.
A branched clutch can therefore transfer the cap on each branch. A larger
receiving pulley turns more slowly and receives proportionally more torque.
When both ends of a belt are friction clutches, both shaft limits apply.

A load demanding more torque makes the belt slip instead of forcing the
shafts to the same speed. The clutch remains passive: the motor supplies
the energy. Switching on a clutch does not add kinetic energy. Released
rotors retain their motion, so switching OFF is not an instant brake.

The model dissipates slip energy without simulating temperature or wear.
It solves torque limits alongside motors at a fixed physics step.
The displayed belt is an ideal torque connection without
elastic stretch or collision-enabled segments.

## Learn the mechanism

- **Gentle clutch engagement:** accelerate a large pulley through the light
  clutch. Victory requires the specified belt path and measured power
  transfer through the clutch.
- **Clutch against resistance:** wait for a timer, then reverse an opposing
  motor through the heavy clutch. A direct motor connection or bypassing
  the timer does not complete the lesson.

## Saving and recovery

Blueprints, room reconnect, backups and copied parts retain the clutch
kind, torque setting and links. A recovered compatible paused run replays
the same physics and switch inputs. Reset retains the blueprint and clears
the run's physical state.

## Release notes: 4 December 2026

Added light and heavy friction clutches, editable torque limits, friction
details in both view modes, measured power evidence and the two lessons.
Existing part kinds and published mission IDs are preserved. Replay engine
v33 restarts older paused simulations while retaining their blueprints.

The broader W03 catalogue and physical-device acceptance remain in progress.
