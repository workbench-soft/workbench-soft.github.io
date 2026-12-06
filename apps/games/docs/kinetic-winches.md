# Kinetic Studio: reversible winch

The reversible cable winch has one cable attachment and one signal input.
Connect it to a loose load and to an electrical source. A connected high input
reels the cable in; a connected low input pays it out. Without a signal wire,
the spool keeps its current target length. A manual switch lets you change
direction during Run; a timer or clock can automate the change.

The winch can pay out up to 180 pixels beyond the length at connection, with
an absolute maximum of 480 pixels. For example, an initial 160-pixel cable
can extend to 340 pixels; an initial 400-pixel cable can extend to 480 pixels.
Connecting at 480 pixels leaves no additional payout. The inspector displays
the exact target range for the connected rope.

The default cable speed is 60 pixels/second, the pulling-force limit is 160 N,
and the minimum target is 70 pixels. In the sandbox, the inspector can change
speed from 1–200 pixels/second, force from 1–240 N, and the minimum target
from 40–480 pixels. The effective minimum never exceeds the initial length.
Changes use the existing saved-room, backup, and replay parameter contracts.

The motor only pulls: a slack cable never pushes the load. A load beyond the
force rating stalls reeling and may extend the compliant cable until the
native hard limit catches it. The displayed range describes the spool target
and hard maximum; it does not promise zero elastic extension under load.
Reset restores the initial cable and switch settings. Pause/reconnect replay
uses the same recorded switch transitions and fixed simulation ticks.

The **Lower, then retrieve** mission teaches both directions. Wire the ON
switch to the one-second timer, the timer to the reversible winch, and the
winch to the ball. The initially low timer pays out cable through the lower
receiver; its later high signal reels the ball through the upper receiver.
Both receivers and the observed low-to-high input sequence are required.

The fast and heavy legacy winches keep their original reeling-only behavior.
Ropes constrain endpoints; the line is not a collision-enabled chain.
