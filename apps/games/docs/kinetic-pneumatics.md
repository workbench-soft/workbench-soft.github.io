# Kinetic Studio: pneumatic circuits

Open [Kinetic Studio](https://games.workbench-soft.com/games/kinetic/)
and choose Free workshop, Air-powered delivery, or Valve-controlled lift.

## Build a pressure circuit

1. Place an Air compressor, Venting air valve, Pneumatic piston and
   Manual switch from the Power category.
2. Connect compressor to valve, then valve to piston. These connections
   become air hoses. Connect the manual switch to the valve to add an
   electrical control wire.
3. Select the switch and set its initial state ON, then Run. The valve
   passes pressure to the piston, which extends along its local right
   axis. Rotate the piston before Run to aim it upward or sideways.
4. Select the piston to read its pressure and maximum force. Select a
   hose endpoint to see AIR OUT and AIR IN. Cyan hoses carry pressure;
   grey hoses have no pressure. The inspector also states the pressure
   numerically, so colour is not the only indication.
5. During Run or Pause, switch OFF. On the next simulation tick the
   valve closes and vents its output. The piston returns under a limited
   spring force. A load can prevent extension or return; no hidden
   position animation moves it through obstacles. Reset restores the
   starting position and initial switch state.

## Parts and units

| Part                     | Pressure or area                        | Travel | Powered target speed |
| ------------------------ | --------------------------------------- | ------ | -------------------- |
| Air compressor           | 120 kPa regulated supply                | —      | —                    |
| High-pressure compressor | 240 kPa regulated supply                | —      | —                    |
| Venting air valve        | Passes supply when high; vents when low | —      | —                    |
| Pneumatic piston         | 10 cm² piston area                      | 150 px | 100 px/s             |
| Wide pneumatic piston    | 20 cm² piston area                      | 120 px | 60 px/s              |

Force is pressure times piston area. At 120 kPa the two pistons provide
at most 120 N and 240 N respectively. The higher-pressure compressor
doubles these force limits. A real prismatic joint limits travel. Its
motor targets the listed speed within the available force, so an
opposing load can slow or stall the piston. Return spring forces are
capped at 24 N and 32 N.

Each inlet accepts one hose; an outlet accepts up to four. Hoses are
limited to 720 px between their initial endpoints. Cyclic, reversed,
duplicate and incompatible air circuits are rejected before Run.
Air hoses have their own mission budget and persist in room saves,
backups and offline drafts. Removing a required hose prevents a
reference mission from winning. Valve-controlled lift also requires
recorded pressure through the valve, so directly feeding its piston
from the compressor cannot bypass the lesson.

The model uses ideal regulated pressure with instantaneous propagation.
It has no stored compressed volume, compressible-fluid simulation or
physical hose collision. A closed valve vents downstream immediately
on a simulation tick. Electrical control and all piston motion are
authoritative and deterministically replayed by the server.

See [W04 troubleshooting](kinetic-w04-troubleshooting.md) for pressure,
valve and stalled-piston guidance.

## Browser recovery acceptance

The pneumatic smoke scenario verifies the owner and viewer agree on Run,
Pause and Edit. After reloading both pages, it requires the restored paused
phase and extended piston, then waits for both clients to confirm Run and
120 kPa before switching OFF. The viewer must observe zero pressure and the
authoritative piston returning before Reset. This sequence does not replace
physical-device or independent W04 acceptance.

A read-only viewer has no simulation command outbox. Its transport always
shows the authoritative room phase on reconnect, even if no additional frame
arrives while paused. Run, Pause, Reset, Step and speed remain disabled;
only an authorized editor can display a pending simulation save.

## Краткое руководство

Соедините компрессор → клапан → поршень шлангами, а выключатель → клапан
электрическим проводом. HIGH открывает клапан; LOW закрывает подачу и
сбрасывает давление. Поршень движется вдоль своей локальной оси вправо;
для подъёма поверните его вверх перед запуском. Инспектор показывает
давление в кПа и предельную силу в ньютонах. Нагрузка может остановить
поршень. Reset возвращает исходное положение и состояние выключателя.
Модель игровая: давление распространяется мгновенно, запас сжатого
воздуха и столкновения шлангов не моделируются.
