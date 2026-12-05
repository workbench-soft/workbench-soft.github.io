# Kinetic Studio: magnetic repulsion

Repellers push a matching metal payload away from their centre. Steel
repellers affect Steel bearings; Iron repellers affect Iron weights.
Other materials pass through the field without receiving magnetic force.
Existing attractive magnets keep their original behavior.

## Push a payload

1. Open Free workshop and place a Steel bearing from Payload.
2. Add a Steel repeller from Power, about 100 px to its left.
3. Run. The bearing moves away from the repeller while gravity still
   pulls it downward. Reset, move the repeller above, below or to the
   other side, then Run again to change the direction of the push.
4. Select the repeller to see its range and outward arrows. The
   inspector shows the affected material and maximum force.
5. Reset to restore the initial construction.

The force acts in every direction within the circular range. Rotating
the repeller does not aim this circular field. It gets weaker with
distance and stops outside the range. Outward arrows in the
library icon, 2D view, 3D view and selected range distinguish repellers
from attractive magnets.

| Part                    | Affected payload | Range  | Maximum force |
| ----------------------- | ---------------- | ------ | ------------- |
| Steel repeller          | Steel bearing    | 160 px | 100 N         |
| Iron repeller           | Iron weight      | 280 px | 150 N         |
| Switched steel repeller | Steel bearing    | 160 px | 100 N         |
| Switched iron repeller  | Iron weight      | 280 px | 150 N         |

## Control the field

Connect a Manual switch, sensor or logic output to a switched repeller.
The field is active only while the input is high. Low or disconnected
inputs turn it off; a payload already moving continues under gravity,
inertia and other forces. Live switch changes are shared with the other
editors and restored when the run reconnects.

Try **Steel repulsion** and **Iron repulsion** for the basic lessons.
**Steel repulsion on cue** and **Iron repulsion on cue** combine a
falling trigger, an optical sensor, a 0.1-second timer and a switched
repeller. The required timer and actual field interaction must occur;
bypassing the timer does not complete these missions.

See [W04 troubleshooting](kinetic-w04-troubleshooting.md) for inactive
fields, material selection and weak motion.

## Магнитное отталкивание

**Steel repeller** отталкивает стальной шарик, **Iron repeller** — железную
гирю. Сила направлена от центра магнита и ослабевает с расстоянием.
Стрелки в значке детали и на границе поля показывают направление.
Инспектор сообщает материал, радиус и максимальную силу.

Управляемые варианты включаются при высоком сигнале и выключаются при
низком сигнале или отсутствии провода. Для учебных задач **repulsion on
cue** соедините датчик, таймер 0.1 с и управляемый магнит. Обход таймера
не засчитывается. Reset восстанавливает исходную конструкцию.
