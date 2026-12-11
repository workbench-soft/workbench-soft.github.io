import { part } from '../machine-puzzle-builder.ts';
import { workshop } from './builder.ts';
import { floors, low } from './kit.ts';
import { TEXT_10 } from './text-10.ts';
import { TEXT_11 } from './text-11.ts';
import { TEXT_12 } from './text-12.ts';

export const WORKSHOP_D = [
  workshop(
    {
      difficulty: 'Inventor',
      concepts: ['sunlight', 'magnifier', 'fuse', 'dynamite'],
      estimateMinutes: 7,
      twist: 'The sun is the only flame: the lens lights the fuse that sets off the charge.',
      alternatives: ['a lens a little higher with the same focus'],
      forbidden: ['a charge in the light path'],
    },
    TEXT_10,
    {
      parts: [
        part('challenge-sun', 'sunWindow', 400, 40),
        part('challenge-fuse', 'fuse', 400, 408),
        part('challenge-ball', 'steel', 548, 389),
        part('challenge-wall', 'plankWall', 579, 351),
        ...floors(545, 775),
      ],
      goals: [{ id: 'challenge-ball', kind: 'deliver', x: 765, y: 389, via: 'dynamite' }],
      solution: [part('solution-lens', 'magnifier', 400, 280), part('solution-dynamite', 'dynamite', 496, 402)],
    },
  ),
  workshop(
    {
      difficulty: 'Inventor',
      concepts: ['flint', 'powder keg', 'rocket', 'balloon'],
      estimateMinutes: 8,
      twist: 'The fire chain already works; the puzzle is keeping the balloon in the rocket path.',
      alternatives: ['a ceiling beam a little lower over the rocket path'],
      forbidden: ['moving the powder keg'],
    },
    TEXT_11,
    {
      parts: [
        ...floors(190, 420, 650),
        part('challenge-weight', 'steel', 330, 100),
        part('challenge-flint', 'flint', 330, 400),
        part('challenge-match', 'match', 280, 407),
        part('challenge-nitro', 'nitro', 230, 394),
        part('challenge-rocket', 'rocket', 600, 382),
        part('challenge-keg', 'powderKeg', 390, 385),
        part('challenge-balloon', 'balloon', 850, 180),
      ],
      goals: [{ id: 'challenge-balloon', kind: 'pop', x: 850, y: 180 }],
      solution: [part('solution-ceiling', 'longBeam', 850, 142)],
    },
  ),
  workshop(
    {
      difficulty: 'Inventor',
      concepts: ['wind-up toy', 'pressure plate', 'spring glove'],
      estimateMinutes: 6,
      twist: 'The toy pushes the steel ball off the shelf; its landing on the plate fires the glove.',
      alternatives: ['a toy started a little further from the ball'],
      forbidden: ['a glove on the shelf'],
    },
    TEXT_12,
    {
      parts: [
        part('challenge-shelf', 'longBeam', 400, 300),
        part('challenge-ball', 'steel', 470, 272),
        part('challenge-plate', 'pressureSwitch', 580, 452),
        low(560),
        ...floors(830),
        part('challenge-domino', 'domino', 860, 379),
      ],
      goals: [{ id: 'challenge-domino', kind: 'topple', x: 860, y: 379 }],
      solution: [part('solution-toy', 'windupToy', 340, 281), part('solution-glove', 'springGlove', 760, 376)],
      joints: [['challenge-plate', 'solution-glove', 'wire']],
    },
  ),
];
