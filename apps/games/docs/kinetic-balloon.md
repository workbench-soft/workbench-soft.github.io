# Kinetic Studio: balloon

The **Balloon** is a moving payload with a constant upward lifting force.
It collides with other parts, responds to airflow and can carry a light
load through a spring connection. A heavy load can pull it down.

## Lift a payload

1. Open Free workshop and add a Balloon from Payload.
2. Place a Cork ball below it, leaving space between the two parts.
3. Select the balloon and connect it to the cork ball. The ordinary
   spring connection transfers the load to the balloon.
4. Run. The cork rises with the balloon. Reset, replace the cork with
   an Iron weight, then Run again to see a load that exceeds the
   available lift.
5. Reset before adding a blower to steer the balloon, or a platform
   above it to stop it. Reset restores the original positions and
   velocities.

The knot and short string in the icon, 2D view and 3D view identify the
balloon. That string is decorative; use an explicit connection to attach
a load. The collision surface is the round envelope.

## Physics and inspector

| Property                             | Value                                     |
| ------------------------------------ | ----------------------------------------- |
| Envelope diameter                    | 56 px                                     |
| Envelope mass                        | Approximately 0.385 kg                    |
| Upward lift                          | 12 N                                      |
| Air resistance                       | 2 N per m/s, opposite the velocity        |
| Maximum combined lift and drag force | 24 N                                      |
| Unloaded ascent speed                | Approximately 130 px/s after acceleration |

Lift does not grow when a heavier load is attached. The free balloon
slows toward a terminal speed because air resistance increases with
velocity. Blower forces are added to buoyancy; gravity and collisions
continue to act normally. These are bounded game-physics rules.

Select the balloon to read its lift, drag and force limit in the
inspector. The profile is fixed; the editor exposes placement and
connections rather than arbitrary gas or density settings.

Try **Lighter than air** for the lifting lesson and **Airborne permission**
for a combined sensor, blower and balloon challenge. The combined mission
requires the powered airflow to interact with the balloon.

See [W04 troubleshooting](kinetic-w04-troubleshooting.md) for detached
loads, limited lift and blocked ascent.

## Воздушный шар

**Balloon / Воздушный шар** — подвижный груз с подъёмной силой 12 Н.
Соедините его пружиной с пробковым шариком: лёгкий груз поднимется.
Железная гиря слишком тяжёлая и утянет шар вниз. Вентилятор отклоняет
шар в сторону, а платформа над ним останавливает подъём.

Сопротивление воздуха ограничивает скорость. В инспекторе показаны
подъёмная сила, сопротивление и предел силы. Нарисованная нитка —
обозначение шара, а не физическое соединение; для подвеса груза нужно
создать отдельную связь. Reset возвращает исходное состояние.

Учебные задачи: **Lighter than air** — подъём лёгкого груза;
**Airborne permission** — управление полётом через датчик и вентилятор.
