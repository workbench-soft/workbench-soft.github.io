# Kinetic Studio: troubleshoot a W04 machine

Use this guide when an electrical, pneumatic, magnetic or airborne
machine does not behave as expected. Select one part and read its
inspector, then follow the connections back toward the source.

Read live outputs during Run or Pause. While paused, the last completed
tick's output remains visible; Resume advances timers, pulses and
pressure-controlled motion. Reset returns to editing, restores the
blueprint's initial states and clears the current run's live inputs.

## Electrical signals

| Inspector state or symptom                   | What to do                                                                                                                                  |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `disconnected` or `connect input`            | Connect a source's OUT to the device's input. A missing wire is different from a connected LOW input.                                       |
| `input low` or `input off`                   | Inspect the upstream switch, sensor or gate. The connection exists, but its source is LOW.                                                  |
| `timing`                                     | Keep the timer input HIGH for the full configured delay. LOW cancels the pending delay. Resume if paused.                                   |
| `connect two inputs`                         | AND, XOR, NAND and NOR require two connected sources. An unused input is not treated as a LOW input.                                        |
| `SET: disconnected` or `RESET: disconnected` | Connect both named latch inputs. If both are HIGH, RESET wins.                                                                              |
| `beam latched` after the object leaves       | The Optical sensor remembers its trigger until Reset. Choose a Momentary contact sensor for output that ends when contact ends.             |
| A feedback wire is rejected                  | Put an explicit Tick register in the feedback path. A timer or latch does not replace the register required to break a combinational cycle. |

A timer needs a sustained input. If a short pulse ends before the delay
completes, use a Manual switch or a latch to hold the input HIGH. The
Adjustable timer uses simulation ticks: 60 ticks equal one second, and
paused wall-clock time does not count toward the delay.

## Switches and pulse buttons

Select a single Manual switch or Pulse button while connected as an
owner or editor. Live controls are available during Run and Pause;
viewers and group selections cannot operate them. The initial switch
setting belongs to the blueprint. Use the live switch control to change
the current run.

The room shares one allowance of **256 accepted manual-switch changes
and pulse-button presses per run**, across all controls and editors.
Reset starts a fresh allowance. If another editor changes a control at
the same time, wait for the latest shared state and try again.

A Pulse button stays HIGH for six simulation ticks, then releases.
Pressing it while already HIGH restarts the pulse without creating a
new rising edge. Wait for LOW before pressing again if a Toggle latch,
Counter or Edge detector needs a new edge. A press made during Pause is
saved; its pulse starts or continues when you Resume.

## Air pressure and piston movement

| Inspector state or symptom                        | What to do                                                                                                       |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `Air: disconnected`                               | Connect a hose to AIR IN. An electrical wire supplies a control signal, not air pressure.                        |
| `Valve closed · output vented`                    | Supply a HIGH electrical input to the valve. Its air hose alone does not open it.                                |
| `Air: 0 kPa · no supply`                          | Follow the hoses upstream to a compressor. Every valve along that path must be open.                             |
| Pressure is present, but the piston is stationary | Check its travel end, obstacles and load. Available pressure sets a force limit; it does not guarantee movement. |
| A vented piston does not return                   | Resume if paused. The return spring is force-limited, so a load or obstacle can prevent return.                  |
| A hose cannot be added                            | Check inlet/outlet capacity, distance, cycles and the mission's separate hose allowance.                         |

At 120 kPa, the Pneumatic piston can apply up to 120 N and the Wide
pneumatic piston up to 240 N. The High-pressure compressor doubles
those force limits. The listed 100 px/s and 60 px/s speeds are powered
motor targets; an opposing load can slow or stall movement. The
prismatic joint limits travel to 150 px and 120 px respectively.

Hoses accept one connection per inlet and up to four per outlet, with
an initial endpoint separation of at most 720 px. Cylinders have AIR IN
only. A closed valve vents its output, so check downstream pressure
separately from the compressor's supply pressure.

## Magnets, airflow and balloons

- **A repeller has no visible effect:** check the matching material,
  range and, for a switched variant, its HIGH input. Steel repellers
  affect Steel bearings; Iron repellers affect Iron weights. Force
  weakens near the edge of the range.
- **A repeller pushes in the wrong direction:** Reset and move its
  centre to the other side of the payload. The circular field acts
  outward; rotating the repeller does not aim it.
- **A nearby blower misses a payload:** check its direction and cone.
  Reset and rotate the blower toward the payload. Being within the
  range is insufficient if the payload is outside the cone.
- **A payload keeps moving after a field switches off:** its existing
  velocity, gravity and other forces still act. Switching off the field
  does not stop the payload in place.
- **A balloon rises without its load:** add an explicit spring
  connection. The short string drawn under the balloon attaches nothing.
- **A balloon and its load fall or stop rising:** check the load and
  overhead obstacles. The balloon's lift stays fixed at 12 N; attaching
  more mass does not increase it. Reset before changing the construction.

## The payload arrived, but the mission is incomplete

Read the mission objective and hint for the required mechanism and
sequence. Physical arrival alone may not satisfy the lesson:

- **Valve-controlled lift** requires pressure through the valve and
  the piston's physical contact with the payload. A direct compressor
  connection cannot replace the required valve route.
- **Steel repulsion on cue** and **Iron repulsion on cue** require the
  sensor, timer and actual repelling-field interaction. Bypassing the
  timer does not complete the mission.
- **Press and release** and **Remember a press** require a user press
  after starting the run. The mission does not press the button for you.

## Mechanism guides

- [Electrical signals, timing and fields](kinetic-electrical-fields.md)
- [Pneumatic circuits](kinetic-pneumatics.md)
- [Magnetic repulsion](kinetic-repulsion.md)
- [Balloon](kinetic-balloon.md)
- [Pulse button](kinetic-pulse-button.md)
