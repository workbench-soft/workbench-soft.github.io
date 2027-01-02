# Kinetic spatial workshop

Build machines in a true 3D workspace. Choose **Free workshop 3D**; existing 2D projects and missions keep their planar physics.

## Draw a chute

1. Open **Structure** and choose **Drawn chute**.
2. Click or tap where the chute starts, then where it turns and ends. Points land on the build height in the perspective and top views, and in the plane of the screen in the front and side views.
3. In Top or Perspective, set **Height** above the floor before tapping the next point. Change the height between points so the chute runs downhill. Page Up, Page Down and Shift with the wheel also change the height. You can turn the camera while you draw.
4. The preview shows the real solid with rounded bends. A bend that is too tight, a wall or another part in the way refuses the point and says why.
5. Press Enter or **Finish the chute** to place it as one part, which is one undo step. Backspace or a tap on the last point takes that point back. Escape cancels the drawing.

One chute has up to 16 points and one design holds up to 24 chutes. Two chutes may touch, so you can join them. To change a placed chute, undo or delete it and draw it again. You can move and turn it like any other part. A ball placed on a chute sits in the middle of its track.

The mission **Behind the block** in chapter 11 needs one chute that turns into the depth. **Over and under** needs two that cross at different heights.

Place a one-way shelf with its marked side facing the cargo that should land on it. A load approaching the reverse side can pass through.

## Carry cargo with a conveyor

Open **Power** and place a conveyor beneath a ball or crate. Rotate it so the arrows point along the intended route. Use a reverse conveyor to send cargo back or a compact conveyor in a narrow space. Connect a signal to a switched conveyor to start its moving surface.

## Spatial signals

The Pulse button sends a server-accepted HIGH signal for six simulation ticks (0.1 seconds), then returns LOW. During Pause, a press is queued and its duration starts on resume. Reset clears pending pulses. A SET/RESET latch can retain a pulse effect after the button returns LOW. Supported spatial timers and snapshots preserve in-progress signal state across recovery.

The tick register starts LOW, samples its input after the circuit is evaluated, and publishes that value on the next tick. Place one in a feedback path to give the loop a one-tick delay. Snapshots preserve the next sample while the inspector shows the current output.

The 3D Power catalog also has a periodic clock, rising-edge detector, pulse generator, toggle latch, three-edge counter and debounce circuit. Timing pauses with the simulation and resumes from the snapshot.

You can wire supported blowers, magnets, repellers and motor wheels in the 3D workshop. The motor rotates around its own axle, including when the part is tilted.

Wire a switch to the laser in **Power** and aim the beam at a light sensor or solar panel. A mirror can redirect the beam into depth. Connect the receiver to the next part in the circuit.

Place an **Impact panel** or **Weighted rocker switch** under a falling load. Aim the long arm at the load and align their depth. The output goes high when the panel tips past its threshold and drops low when its counterweight brings it back. Wire the output to a motor or a logic input.

A switched gear or pulley uses the same wires. A high signal powers its axle. When the signal drops, the wheel coasts.

In a local 3D workshop, **Play** and **Step** wait for the spatial engine on the first run. The controls are temporarily unavailable while it loads.

## Balance and swing

Place a counterweighted lever from **Structure** and drop a load on its light arm to lift the marked end. A pendulum hangs from one end and pushes what it meets. Turn either part to swing it into depth. The blocks with a heavy end in **Payload** tip towards their mark.

## Pin a plank or a wheel

Place a **Nail** inside a plank, a loose wheel or a gear without a motor. The nail holds the first part it goes through, and that part turns about the length of the nail. Turn the nail to swing the part into depth. A rope ties to the end of a plank or seesaw nearer the anchor.

## Plug in the household

Wire a wall socket to an appliance, or through a power strip to several. A moving object that hits the socket flips it. The toaster throws what sits on it, or its own slice, the way its top points. The vacuum cleaner pulls light objects to its nozzle. A jerk on a rope tied to the desk lamp flips its switch.

## Let the animals out

Build a floor from beams side by side. A mouse runs to toy cheese it can see and away from a cat, and a cat runs after a mouse or to open food, across the floor and into depth. Fixed parts block their view. A pedestrian walks the way it faces and turns back at a wall. A monkey pedals its belt while it sees a banana. A tug on its rope opens a curtain for good. A lizard flicks a slow object in front of it up and forward.

## Spring a surprise

Scissors cut each rope at their blades on a high signal or when a moving part hits them. A needle, a flame, a shot or a spinning wheel pops a balloon. Drive a jack-in-the-box or a delay box with a belt: after its turns it throws what is in front of it or on top of it. A wind-up toy drives where it points for five seconds. A kettle over a flame whistles after two seconds, sends a high signal and blows steam along its spout.

## Use hot air and draughts

Drop a load on the bellows to blow a puff the way its spout points. Put a candle straight below a hot-air balloon to lift it. A flame at another depth does not warm it. A puff or a fan that stays on a candle or a match puts it out.

## Fire a cannon

Turn the cannon to aim it into depth and set its speed and elevation in the inspector. A flame at its back or a high signal fires one ball, and the cannon kicks back. Hang a load on the rope of a toy gun: it fires a marble once the rope goes taut.

## Light a fuse

A candle burns from the start. Flames pass by touch, so set a fuse against the wick and dynamite at the far end of the fuse. A match and a flint need a hard hit, and nitro goes off when it lands hard. A detonator wired to a charge sets it off at once. A blast pushes loose parts away in every direction and breaks brick and wood near it. A rocket flies the way its nose points.

The mission **Through the brick** in chapter 11 asks for a gap in a brick wall. Only the bricks near the blast fall.

## Trigger and launch

Wire a button or sensor to a trapdoor, latch, catapult or spring glove. A trapdoor and a latch hold until the first signal. A catapult and a glove follow their input. Cycling pushers and lifts need no wire. Turn any of them to act into depth. A balloon always rises, whatever its rotation. A rush pipe pushes loose parts along its arrow.

Connect a winch to a loose load to lift it. A reversible winch reels in on a signal and pays out without one. The load can hang at another depth than the winch.

A vase, aquarium or bird cage breaks when something hits it hard enough. A belt fan blows only while its shaft turns, so connect it to a running wheel or hand crank with a belt.

## Transfer rotation between axles

Place two gears or two pulleys with parallel axles and align their faces in the same plane. Mesh gears at their outer edges or leave a gap between pulleys. In **Connections**, select the two axle ports and connect them. The preview follows the parts in depth. Gear pairs reverse the direction of rotation. An open belt turns both pulleys in the same direction, with the larger pulley turning more slowly.

Place a signal-controlled belt clutch or a light or heavy friction clutch between two open belts. Wire a switch to its signal input. A high input engages the belts, and a low or disconnected input lets the driven pulleys coast. The friction clutches slip above their torque limit, which you can adjust per belt at the clutch shaft in the sandbox inspector.

Connect a motor pulley to a **Belt generator**, then wire the generator’s signal output to a device. The generator sends HIGH once its shaft reaches 1.2 rad/s in either direction. Its coil slows the shaft, and its belt can slip under load. When the shaft falls below the threshold, the signal goes LOW.

The inspector shows the shared server-confirmed output; it does not activate a control optimistically. Shared switches and buttons have a per-run command limit. Stale run revisions and storage failures are rejected.

## Limits

Every catalogue part works in 3D. Automated geometry and physics checks do not replace touch, accessibility and human mission playtests.

## Implementation references

- [Spatial 3D model and physics](../../../specs/kinetic-studio/14-spatial-3d.md)
- [Spatial workshop specification](../../../specs/kinetic-studio/15-spatial-workshop.md)
- [Pulse button](kinetic-pulse-button.md)
