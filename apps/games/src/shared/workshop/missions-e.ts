import { part } from '../machine-puzzle-builder.ts';
import { workshop } from './builder.ts';
import { domino, floors, low, topple } from './kit.ts';
import { TEXT_13 } from './text-13.ts';
import { TEXT_14 } from './text-14.ts';
import { TEXT_15 } from './text-15.ts';

export const WORKSHOP_E = [
  workshop(
    {
      difficulty: 'Master',
      concepts: ['heat', 'remote signal', 'pulley', 'belt', 'jack-in-the-box'],
      estimateMinutes: 8,
      twist: 'The jack only touches the ball; the thrown ball breaks the vase.',
      alternatives: ['a kettle a little higher over the flame'],
      forbidden: ['a jack facing away from the ball'],
    },
    TEXT_13,
    {
      parts: [
        part('challenge-candle', 'candle', 250, 430),
        part('challenge-motor', 'switchedPulley', 380, 300),
        part('challenge-ball', 'ball', 560, 438),
        part('challenge-vase', 'vase', 700, 434),
        low(420),
        low(650, 'challenge-floor-2'),
      ],
      goals: [{ id: 'challenge-vase', kind: 'break', x: 700, y: 434 }],
      solution: [part('solution-kettle', 'kettle', 250, 375), part('solution-jack', 'jackBox', 490, 430)],
      joints: [
        ['solution-kettle', 'challenge-motor', 'wire'],
        ['challenge-motor', 'solution-jack', 'belt'],
      ],
    },
  ),
  workshop(
    {
      difficulty: 'Master',
      concepts: ['heat', 'cannon', 'domino', 'optical sensor', 'spring glove'],
      estimateMinutes: 9,
      twist: 'Two wires and two shots: the cannon fells one domino, the glove the other.',
      alternatives: ['a cannon a little closer to the first domino'],
      forbidden: ['a glove beside the first domino'],
    },
    TEXT_14,
    {
      parts: [
        ...floors(115, 345, 575, 805),
        part('challenge-candle', 'candle', 100, 391),
        domino('challenge-first', 560),
        part('challenge-eye', 'sensor', 630, 402),
        domino('challenge-domino', 820),
      ],
      goals: topple('challenge-domino', 820),
      solution: [
        part('solution-kettle', 'kettle', 100, 336),
        part('solution-cannon', 'cannon', 300, 396),
        part('solution-glove', 'springGlove', 720, 376),
      ],
      joints: [
        ['solution-kettle', 'solution-cannon', 'wire'],
        ['challenge-eye', 'solution-glove', 'wire'],
      ],
    },
  ),
  workshop(
    {
      difficulty: 'Master',
      concepts: ['heat', 'remote signal', 'motor', 'fan', 'balloon'],
      estimateMinutes: 9,
      twist: 'Every part from the flame to the pin is yours to place, and each one carries the push on.',
      alternatives: ['a pin a little lower on the stop wall'],
      forbidden: ['a pin under the balloon'],
    },
    TEXT_15,
    {
      parts: [
        part('challenge-candle', 'candle', 120, 391),
        part('challenge-motor', 'electricMotor', 340, 200),
        part('challenge-ceiling', 'longBeam', 560, 250),
        part('challenge-balloon', 'balloon', 520, 290),
        part('challenge-stop', 'wall', 720, 300),
      ],
      goals: [{ id: 'challenge-balloon', kind: 'pop', x: 680, y: 290 }],
      solution: [
        part('solution-kettle', 'kettle', 120, 336),
        part('solution-fan', 'beltFan', 430, 303),
        part('solution-needle', 'needle', 690, 290),
      ],
      joints: [
        ['solution-kettle', 'challenge-motor', 'wire'],
        ['challenge-motor', 'solution-fan', 'belt'],
      ],
    },
  ),
];
