import { PARTS, type Kind } from './machine.ts';
import { deliver, mission, part, source } from './machine-puzzle-builder.ts';
import { GOAL_BASKETS } from './machine-goal-catalog.ts';
import { GOAL_SIGNAL_MISSIONS } from './machine-goal-signal-missions.ts';

function basketLesson(kind: keyof typeof GOAL_BASKETS, cargo: Kind) {
  const target = 300 + PARTS[kind].h / 2 - 8 - PARTS[cargo].h / 2;
  return mission(
    PARTS[kind].name + ' workshop',
    'Place the basket under the falling cargo and settle it inside.',
    'Align the open centre with the load.',
    [part('challenge-cargo', cargo, 480, 115)],
    [{ ...deliver('challenge-cargo', 480, target, kind), maxSpeed: 30 }],
    { [kind]: 1 },
    [part('solution-basket', kind, 480, 300)],
  );
}

function sizingLesson(kind: 'marbleSizer' | 'squareSizer', cargo: Kind, offset: number) {
  return mission(
    PARTS[kind].name + ' workshop',
    'Guide the falling cargo into the receiver below the sizing slot.',
    'Place the opening just to the side of the incoming cargo.',
    [part('challenge-cargo', cargo, 480 + offset, 115)],
    [deliver('challenge-cargo', 480, 378, kind)],
    { [kind]: 1 },
    [part('solution-slot', kind, 480, 300)],
  );
}

function soundLesson(kind: 'finishBell' | 'finishGong' | 'squeakPad') {
  return mission(
    PARTS[kind].name + ' workshop',
    'Strike the sounding part with the ball and send it back above the target.',
    'Place the part directly under the ball. Enable Effects in Sound to hear the strike.',
    [source(480, 95)],
    [deliver('challenge-ball', 480, 300 - PARTS[kind].h / 2 - 30, kind, 'up')],
    { [kind]: 1 },
    [part('solution-instrument', kind, 480, 300)],
  );
}

export const GOAL_PART_MISSIONS = [
  basketLesson('marbleBasket', 'marble'),
  basketLesson('paddedBasket', 'ball'),
  basketLesson('wideBasket', 'crate'),
  sizingLesson('marbleSizer', 'marble', 31),
  sizingLesson('squareSizer', 'ball', 42),
  soundLesson('finishBell'),
  soundLesson('finishGong'),
  soundLesson('squeakPad'),
  ...GOAL_SIGNAL_MISSIONS,
];
