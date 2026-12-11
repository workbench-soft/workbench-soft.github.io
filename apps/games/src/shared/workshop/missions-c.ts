import { part } from '../machine-puzzle-builder.ts';
import { workshop } from './builder.ts';
import { domino, floors, topple } from './kit.ts';
import { TEXT_07 } from './text-07.ts';
import { TEXT_08 } from './text-08.ts';
import { TEXT_09 } from './text-09.ts';

export const WORKSHOP_C = [
  workshop(
    {
      difficulty: 'Engineer',
      concepts: ['heat', 'remote signal', 'motor', 'belt', 'fan'],
      estimateMinutes: 6,
      twist: 'Steam powers the whole line: kettle, wire, motor, belt, fan and a cork in the corner.',
      alternatives: ['a fan a little lower under the motor'],
      forbidden: ['a fan facing away from the cork'],
    },
    TEXT_07,
    {
      parts: [
        part('challenge-candle', 'candle', 120, 391),
        part('challenge-motor', 'electricMotor', 340, 200),
        part('challenge-shelf', 'shortBeam', 520, 330),
        part('challenge-cargo', 'cork', 520, 303),
        part('challenge-floor', 'longBeam', 640, 420),
        part('challenge-wall', 'wall', 760, 380),
      ],
      goals: [{ id: 'challenge-cargo', kind: 'deliver', x: 725, y: 393 }],
      solution: [part('solution-kettle', 'kettle', 120, 336), part('solution-fan', 'beltFan', 430, 303)],
      joints: [
        ['solution-kettle', 'challenge-motor', 'wire'],
        ['challenge-motor', 'solution-fan', 'belt'],
      ],
    },
  ),
  workshop(
    {
      difficulty: 'Engineer',
      concepts: ['laser', 'mirror', 'light sensor', 'cannon'],
      estimateMinutes: 7,
      twist: 'The eye sits above the laser, so a mirror has to fold the beam up before the cannon fires.',
      alternatives: ['a laser a little closer to the mirror'],
      forbidden: ['a cannon in the laser beam'],
    },
    TEXT_08,
    {
      parts: [
        { ...part('challenge-socket', 'wallSocket', 60, 380), switchOn: true },
        part('challenge-eye', 'lightSensor', 560, 220),
        ...floors(880),
        domino('challenge-domino', 900),
      ],
      goals: topple('challenge-domino', 900),
      solution: [
        part('solution-laser', 'laser', 400, 380),
        { ...part('solution-mirror', 'mirror', 560, 380), a: -Math.PI / 4 },
        part('solution-cannon', 'cannon', 700, 396),
      ],
      joints: [
        ['challenge-socket', 'solution-laser', 'wire'],
        ['challenge-eye', 'solution-cannon', 'wire'],
      ],
    },
  ),
  workshop(
    {
      difficulty: 'Engineer',
      concepts: ['monkey', 'belt', 'generator', 'cannon'],
      estimateMinutes: 7,
      twist: 'The monkey pedals for the banana, and its pedalling becomes the power that fires the cannon.',
      alternatives: ['a generator a little higher on the belt line'],
      forbidden: ['a banana out of the monkey sight'],
    },
    TEXT_09,
    {
      parts: [
        part('challenge-bike', 'monkeyBike', 240, 300),
        part('challenge-banana-shelf', 'shortBeam', 120, 365),
        ...floors(600, 830),
        domino('challenge-domino', 820),
      ],
      goals: topple('challenge-domino', 820),
      solution: [
        part('solution-banana', 'banana', 120, 350),
        part('solution-generator', 'beltGenerator', 420, 300),
        part('solution-cannon', 'cannon', 560, 396),
      ],
      joints: [
        ['challenge-bike', 'solution-generator', 'belt'],
        ['solution-generator', 'solution-cannon', 'wire'],
      ],
    },
  ),
];
