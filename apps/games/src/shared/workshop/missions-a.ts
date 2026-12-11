import { part } from '../machine-puzzle-builder.ts';
import { workshop } from './builder.ts';
import { domino, floors, topple } from './kit.ts';
import { TEXT_01 } from './text-01.ts';
import { TEXT_02 } from './text-02.ts';
import { TEXT_03 } from './text-03.ts';

export const WORKSHOP_A = [
  workshop(
    {
      difficulty: 'Foundation',
      concepts: ['heat', 'remote signal', 'cannon'],
      estimateMinutes: 4,
      twist: 'The flame stays far from the cannon: the kettle whistle fires it by wire.',
      alternatives: ['a kettle a little to the side of the flame'],
      forbidden: ['a cannon touching the candle'],
    },
    TEXT_01,
    {
      parts: [...floors(300, 530, 760), part('challenge-candle', 'candle', 200, 391), domino('challenge-domino', 700)],
      goals: topple('challenge-domino', 700),
      solution: [part('solution-kettle', 'kettle', 200, 336), part('solution-cannon', 'cannon', 420, 396)],
      joints: [['solution-kettle', 'solution-cannon', 'wire']],
    },
  ),
  workshop(
    {
      difficulty: 'Foundation',
      concepts: ['pressure plate', 'spring glove'],
      estimateMinutes: 4,
      twist: 'A falling weight closes the plate, and the plate throws the punch.',
      alternatives: ['a glove a little closer to the domino'],
      forbidden: ['a glove under the falling weight'],
    },
    TEXT_02,
    {
      parts: [...floors(300, 530), part('challenge-weight', 'steel', 150, 100), domino('challenge-domino', 420)],
      goals: topple('challenge-domino', 420),
      solution: [part('solution-plate', 'pressureSwitch', 150, 402), part('solution-glove', 'springGlove', 320, 376)],
      joints: [['solution-plate', 'solution-glove', 'wire']],
    },
  ),
  workshop(
    {
      difficulty: 'Apprentice',
      concepts: ['runner wheel', 'belt', 'fan', 'balloon'],
      estimateMinutes: 5,
      twist: 'The balloon hugs the ceiling until a belt-driven fan pushes it onto the pin.',
      alternatives: ['a pin a little lower on the stop wall'],
      forbidden: ['a pin under the balloon'],
    },
    TEXT_03,
    {
      parts: [
        part('challenge-wheel', 'runnerWheel', 240, 300),
        part('challenge-ceiling', 'longBeam', 560, 250),
        part('challenge-balloon', 'balloon', 520, 290),
        part('challenge-stop', 'wall', 720, 300),
      ],
      goals: [{ id: 'challenge-balloon', kind: 'pop', x: 680, y: 290 }],
      solution: [part('solution-fan', 'beltFan', 430, 303), part('solution-needle', 'needle', 690, 290)],
      joints: [['challenge-wheel', 'solution-fan', 'belt']],
    },
  ),
];
