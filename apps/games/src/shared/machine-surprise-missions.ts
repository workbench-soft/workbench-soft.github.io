import { mission, part } from './machine-puzzle-builder.ts';
import { fill, floor, linked, text } from './machine-surprise-mission-kit.ts';
import { jackLesson, needleLesson, scissorsLesson } from './machine-surprise-lessons.ts';

// Training 4: three belt turns open the delay box; the lid throws the ball over the wall.
const delayLesson = linked(
  mission(
    ...text('delayLesson'),
    [
      part('challenge-motor', 'pulleyDrive', 250, 400),
      part('challenge-shelf', 'shortBeam', 420, 388),
      part('challenge-ball', 'ball', 420, 360),
      part('challenge-wall', 'wall', 500, 400),
      part('challenge-basket', 'basket', 570, 433),
      floor(400),
    ],
    fill(570, 433),
    { delayBox: 1 },
    [part('solution-box', 'delayBox', 420, 432)],
  ),
  [['challenge-motor', 'solution-box']],
  { belts: 1 },
);

// Training 5: the wind-up toy drives along the shelf and pushes the ball into the basket.
const windupLesson = mission(
  ...text('windupLesson'),
  [
    part('challenge-shelf', 'longBeam', 400, 300),
    part('challenge-ball', 'ball', 470, 272),
    part('challenge-basket', 'basket', 610, 433),
    floor(420),
  ],
  fill(610, 433),
  { windupToy: 1 },
  [part('solution-toy', 'windupToy', 340, 281)],
);

// Combined: the candle heats the kettle; its whistle starts the pulley, whose belt springs the jack.
const combined = linked(
  mission(
    ...text('combined'),
    [
      part('challenge-candle', 'candle', 250, 430),
      part('challenge-kettle', 'kettle', 250, 375),
      part('challenge-motor', 'switchedPulley', 380, 300),
      part('challenge-vase', 'vase', 560, 433),
      floor(420),
      floor(640, 'challenge-floor-2'),
    ],
    [{ id: 'challenge-vase', kind: 'break', x: 560, y: 433 }],
    { jackBox: 1 },
    [part('solution-jack', 'jackBox', 490, 430)],
  ),
  [
    ['challenge-kettle', 'challenge-motor'],
    ['challenge-motor', 'solution-jack'],
  ],
  { wires: 1, belts: 1 },
);

export const SURPRISE_MISSIONS = [scissorsLesson, needleLesson, jackLesson, delayLesson, windupLesson, combined];
