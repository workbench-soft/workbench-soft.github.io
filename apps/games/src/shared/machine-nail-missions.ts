import { mission, part, type Authored } from './machine-puzzle-builder.ts';
import { nailCopy } from '../kinetic/nail-copy.ts';

const en = nailCopy('en');
const floor = (x: number, id = 'challenge-floor') => part(id, 'longBeam', x, 470);

// Training 1: a nail near the left end turns the plank into a seesaw; the ball rolls off into the basket.
const plankLesson: Authored = mission(
  en.plankLesson.title,
  en.plankLesson.description,
  en.plankLesson.hint,
  [
    part('challenge-plank', 'plank', 400, 250),
    part('challenge-ball', 'ball', 440, 221),
    part('challenge-stop', 'peg', 450, 310),
    part('challenge-basket', 'basket', 540, 433),
    floor(380),
    floor(610, 'challenge-floor-2'),
  ],
  [{ id: 'challenge-basket', kind: 'fill', via: 'ball', x: 540, y: 433 }],
  { nail: 1 },
  [part('solution-nail', 'nail', 340, 250)],
);

// Training 2: a nailed loose wheel turns under the falling ball and sends it right into the box.
const wheelLesson: Authored = mission(
  en.wheelLesson.title,
  en.wheelLesson.description,
  en.wheelLesson.hint,
  [
    part('challenge-wheel', 'looseWheel', 400, 260),
    part('challenge-ball', 'ball', 445, 120),
    part('challenge-box', 'goalBox', 524, 430),
  ],
  [{ id: 'challenge-box', kind: 'fill', via: 'ball', x: 524, y: 430 }],
  { nail: 1 },
  [part('solution-nail', 'nail', 400, 260)],
);

// Combined: a nail holds the plank's left end, a rope holds its right end; the ball rolls down into the basket.
const combined: Authored = {
  ...mission(
    en.combined.title,
    en.combined.description,
    en.combined.hint,
    [
      part('challenge-plank', 'plank', 400, 300),
      part('challenge-ball', 'ball', 330, 271),
      part('challenge-anchor', 'ropeAnchor', 500, 220),
      part('challenge-basket', 'basket', 620, 433),
      floor(380),
      floor(610, 'challenge-floor-2'),
    ],
    [{ id: 'challenge-basket', kind: 'fill', via: 'ball', x: 620, y: 433 }],
    { nail: 1 },
    [part('solution-nail', 'nail', 306, 300)],
  ),
  solutionWires: [['challenge-anchor', 'challenge-plank']],
};
combined.level.ropes = 1;

export const NAIL_MISSIONS = [plankLesson, wheelLesson, combined];
