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

Every room has a mode and a round. Rooms made before modes existed are free
co-op in their first round. Commands may name the round they were built for; a
command for an ended round is refused and the room shows the current one.
Specialization, turn and competition modes add their own rules on top of the
room rules.
