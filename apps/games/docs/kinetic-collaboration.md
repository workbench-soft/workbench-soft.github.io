# Kinetic shared rooms

How people build one machine together in a Kinetic room.

## Room rules

The owner of a private workshop sets three rules under **Room access**, each
to **All editors** or **Owner only**:

- **Run controls** run, pause, resume, step and speed.
- **Design reset** reset the shared blueprint.
- **Mission change** pick another mission or the sandbox.

Editors and viewers see the same rules read-only. A control the rules forbid
stays disabled and says why. The room checks every command on the server, so a
raw WebSocket message from an editor is refused with the same reason.

Public rooms by link have no owner, so every visitor edits and runs.

## Modes and rounds

Rooms made before modes existed are free co-op. Specialization, turn and
competition modes keep their own mode record with the round and the turn, and
refuse a command for an ended round before the room rules run. The room rules
then check the role and what the owner left to editors.
