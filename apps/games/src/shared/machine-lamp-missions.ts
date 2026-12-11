import { mission, part, type Authored } from './machine-puzzle-builder.ts';
import { linked } from './machine-appliance-missions.ts';
import { applianceCopy } from '../kinetic/appliance-copy.ts';

const en = applianceCopy('en');

// Training: the lamp starts switched off and mirrored to face the sensor. A steel ball on a rope
// with 40 px of slack jerks the pull cord, and the lit lamp's cone reaches the light sensor.
const cord = linked(
  mission(
    en.cord.title,
    en.cord.description,
    en.cord.hint,
    [
      { ...part('challenge-socket', 'wallSocket', 60, 380), switchOn: true },
      { ...part('challenge-lamp', 'deskLamp', 420, 300), switchOn: false, flip: true },
      part('challenge-eye', 'lightSensor', 220, 340),
    ],
    [{ id: 'challenge-eye', kind: 'state', state: 'on', holdTicks: 10, x: 220, y: 340 }],
    { steel: 1 },
    [part('solution-weight', 'steel', 420, 360)],
  ),
  [],
  [
    ['challenge-socket', 'challenge-lamp'],
    ['challenge-lamp', 'solution-weight'],
  ],
);
cord.level.wires = 1;
cord.level.ropes = 1;

/** G08 lamp pull cord lesson (#1637), appended after `MONKEY_MISSIONS`. */
export const LAMP_MISSIONS: Authored[] = [cord];
