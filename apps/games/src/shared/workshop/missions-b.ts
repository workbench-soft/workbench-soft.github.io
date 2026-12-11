import { part } from '../machine-puzzle-builder.ts';
import { workshop } from './builder.ts';
import { floors } from './kit.ts';
import { TEXT_04 } from './text-04.ts';
import { TEXT_05 } from './text-05.ts';
import { TEXT_06 } from './text-06.ts';

export const WORKSHOP_B = [
  workshop(
    {
      difficulty: 'Apprentice',
      concepts: ['pressure plate', 'can opener', 'cat'],
      estimateMinutes: 5,
      twist: 'The cat only walks once the can is open, and the can only opens on the plate signal.',
      alternatives: ['a plate a little higher under the weight'],
      forbidden: ['moving the cat'],
    },
    TEXT_04,
    {
      parts: [
        ...floors(115, 345, 575),
        part('challenge-weight', 'steel', 640, 100),
        part('challenge-cat', 'cat', 150, 394),
        part('challenge-can', 'foodCan', 520, 398),
      ],
      goals: [{ id: 'challenge-cat', kind: 'reach', x: 474, y: 394 }],
      solution: [part('solution-plate', 'pressureSwitch', 640, 300), part('solution-opener', 'canOpener', 520, 360)],
      joints: [['solution-plate', 'solution-opener', 'wire']],
    },
  ),
  workshop(
    {
      difficulty: 'Apprentice',
      concepts: ['flashlight', 'light sensor', 'dynamite'],
      estimateMinutes: 6,
      twist: 'Light carries the signal: the weight presses the torch, the eye sees it and fires the charge.',
      alternatives: ['a charge a little lower against the brick panel'],
      forbidden: ['a torch pointing away from the eye'],
    },
    TEXT_05,
    {
      parts: [
        part('challenge-weight', 'steel', 60, 100),
        part('challenge-eye', 'lightSensor', 180, 375),
        part('challenge-slope', 'longBeam', 330, 405, 0.12),
        part('challenge-ball', 'steel', 427, 390),
        part('challenge-wall', 'brickPanel', 456, 351),
        ...floors(560, 790),
      ],
      goals: [{ id: 'challenge-ball', kind: 'deliver', x: 640, y: 394, via: 'dynamite' }],
      solution: [part('solution-torch', 'flashlight', 60, 380), part('solution-dynamite', 'dynamite', 491, 402)],
      joints: [['challenge-eye', 'solution-dynamite', 'wire']],
    },
  ),
  workshop(
    {
      difficulty: 'Engineer',
      concepts: ['fuse', 'dynamite', 'pressure plate', 'spring glove'],
      estimateMinutes: 7,
      twist: 'The blast frees the ball, but only a wall stops it on the plate long enough to fire the glove.',
      alternatives: ['a stop wall a little further right'],
      forbidden: ['a glove in the path of the rolling ball'],
    },
    TEXT_06,
    {
      parts: [
        ...floors(420, 650, 880),
        part('challenge-candle', 'candle', 205, 398),
        part('challenge-fuse', 'fuse', 283, 408),
        part('challenge-dynamite', 'dynamite', 378, 402),
        part('challenge-ball', 'steel', 423, 389),
        part('challenge-wall', 'plankWall', 454, 351),
        part('challenge-plate', 'pressureSwitch', 700, 402),
        part('challenge-domino', 'domino', 915, 379),
      ],
      goals: [{ id: 'challenge-domino', kind: 'topple', x: 915, y: 379 }],
      solution: [part('solution-stop', 'wall', 770, 336), part('solution-glove', 'springGlove', 815, 376)],
      joints: [['challenge-plate', 'solution-glove', 'wire']],
    },
  ),
];
