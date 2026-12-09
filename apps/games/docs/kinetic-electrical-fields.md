# Kinetic Studio: electrical and field mechanisms

Open [Kinetic Studio](https://games.workbench-soft.com/games/kinetic/).
Choose Free workshop to experiment without mission-specific inventory
restrictions, or try Set your delay, Remember the trigger and Manual
permission.

If a machine stalls or its signal is unclear, follow the
[W04 troubleshooting guide](kinetic-w04-troubleshooting.md).

## Build a circuit

1. Place a Manual switch, a Relay or Adjustable timer, and a Switched
   motor wheel from the Power category.
2. Select the switch, choose Connect selected part, select the relay
   or timer you placed and connect. Repeat from that part to the wheel.
3. Select the switch, set its initial state to ON and apply. Select the
   adjustable timer to set a delay from 1 to 600 ticks (60 ticks per
   second).
4. Run. A powered wire is highlighted; the inspector explains whether
   a device is waiting, powered, low or disconnected.
5. During Run or Pause, select the Manual switch, choose its live
   state and press Set switch. Other connected editors see the shared
   result. Reset restores the blueprint's initial settings.

Selected electrical links highlight their endpoints. OUT is a source;
IN is an ordinary input. A Set/reset latch has independent SET and RESET
inputs; choose the named port when connecting it. Both must be connected.
SET stores high, RESET clears it, and RESET wins if both are high.

## Electrical behavior

- Optical sensor latches after a moving object crosses its beam.
  Momentary contact sensor is high only during contact. Pressure switch
  uses a 2 kg contact threshold; Limit switch detects contact.
- AND requires two high inputs, OR accepts either of up to two, NOT
  inverts one connected input. XOR, NAND and NOR require two inputs.
- Relay has no delay. Preset timers wait 0.1, 0.35, 1 or 2 seconds.
  A low input cancels a pending delay and switches the output off.
- Clock alternates at 1 Hz. Edge detector emits one tick on a rising
  edge. Pulse emits six ticks; Toggle latch changes state on a rising
  edge; Counter 3 goes high after three rising edges; Debounce waits six
  consistent samples.
- A Tick register outputs its previous tick's sample and starts low.
  Feedback must cross an explicit register; pure combinational loops
  are rejected.

One electrical output can drive at most 16 wires. Input capacities and
mission wire budgets also apply. Use a relay to distribute larger
circuits. A run accepts up to 256 manual-switch changes and pulse-button
presses in total. All controls and editors share that allowance. Reset
starts a fresh run and restores the blueprint's initial switch states.
Viewers cannot change live settings. The server checks commands against
the current run and saves accepted inputs before confirming them.

## Magnetic fields, airflow and hamster motors

Steel and iron magnets attract their respective payload materials.
Narrow and wide blowers produce directional cones; rotate the blower
to aim it. A nearby payload outside the cone receives no airflow.
The inspector shows range, maximum force and supported
materials or cone angle. Force falls off with distance and angle,
opposing airflow combines, and payload mass affects acceleration.
These are bounded game-physics models, not a fluid simulation.

Switched steel magnets, switched narrow blowers and triggered hamster
wheels work only when powered. The hamster turns a real physical wheel,
rather than simply animating. Place a payload within the effective
range and wire a sensor or manual switch to trigger the mechanism.

Try the magnetic and airflow training and combined missions to see
how these mechanisms interact with other physical parts. A mission
may require a particular source and actual physical interaction; merely
drawing a wire is not enough to satisfy a causal goal.

## Release notes and limits

W04 adds contact/pressure/limit sensors, manual switch and live
switching, timers, stateful logic, explicit feedback, named latch ports,
selective magnetic/air fields, triggered hamster, nine authored
missions and electrical diagnostics. Existing optical sensor, legacy
fields and published mission IDs retain their behavior. Live state
is recovered by deterministic checkpoint replay; older incompatible
replay versions may reset the run while preserving its blueprint.
See [implementation evidence](../../../specs/kinetic-studio/08-status.md)
for verification and remaining acceptance gates.

## Additional W04 mechanisms

- [Repelling magnets](kinetic-repulsion.md): material-selective outward
  force, including electrically switched steel and iron variants.
- [Pneumatics](kinetic-pneumatics.md): regulated compressors, venting
  valves, typed air hoses and pressure-driven pistons with limited force.
- [Balloon](kinetic-balloon.md): bounded buoyancy, drag, collisions and
  suspended payload behavior.
- [Pulse button](kinetic-pulse-button.md): authoritative six-tick presses
  with automatic release and deterministic replay.

These additions include ten further authored missions. Published mission
IDs are unchanged. The W04 replay version changes, so incompatible
running checkpoints reset while their blueprints remain available.

## Family missions

Six more missions give every W04 mechanism family both a lesson and a
combined challenge:

- **Lessons** drive a wheel from a clock, launch a ball with a switched
  wheel, and supply a piston from the 240 kPa compressor.
- **Combined challenges** pull a steel bearing into a limit switch, repel
  an iron weight onto a pressure plate, and blow a ball into a limit
  switch that starts the wheel through a 0.1 s timer.

A combined challenge counts only in order: the field moves the load, the
load presses the switch, and the switch powers the wheel. A switch placed
under a falling load, or a wire that skips the timer, still turns the
wheel but does not complete the mission.
