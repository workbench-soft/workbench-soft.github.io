import { mission, part } from './machine-puzzle-builder.ts';
import { fill, floor, linked, text } from './machine-surprise-mission-kit.ts';

// Training 1: the ball swings on its rope; the optical sensor fires the scissors on the way up.
export const scissorsLesson = linked(
  mission(
    ...text('scissorsLesson'),
    [
      part('challenge-anchor', 'ropeAnchor', 420, 120),
      part('challenge-ledge', 'shortBeam', 290, 160, 0.3),
      part('challenge-ball', 'ball', 300, 132),
      part('challenge-eye', 'sensor', 512, 212),
      part('challenge-basket', 'basket', 600, 433),
      floor(400),
    ],
    fill(600, 433),
    { scissors: 1 },
    [part('solution-scissors', 'scissors', 440, 180)],
  ),
  [
    ['challenge-anchor', 'challenge-ball'],
    ['challenge-eye', 'solution-scissors'],
  ],
  { ropes: 1, wires: 1 },
);

// Training 2: the balloon rises; a needle above it pops it.
export const needleLesson = mission(
  ...text('needleLesson'),
  [part('challenge-balloon', 'balloon', 420, 380), floor(420)],
  [{ id: 'challenge-balloon', kind: 'pop', x: 420, y: 380 }],
  { needle: 1 },
  [part('solution-needle', 'needle', 420, 220)],
);

// Training 3: a belt turns the jack-in-the-box; after half a turn it breaks the vase in front.
export const jackLesson = linked(
  mission(
    ...text('jackLesson'),
    [part('challenge-motor', 'pulleyDrive', 250, 400), part('challenge-vase', 'vase', 460, 433), floor(400)],
    [{ id: 'challenge-vase', kind: 'break', x: 460, y: 433 }],
    { jackBox: 1 },
    [part('solution-jack', 'jackBox', 390, 430)],
  ),
  [['challenge-motor', 'solution-jack']],
  { belts: 1 },
);
