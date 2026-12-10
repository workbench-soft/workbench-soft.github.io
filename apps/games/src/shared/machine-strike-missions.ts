import { mission, part, type Authored } from './machine-puzzle-builder.ts';
import { GLOVE_LESSON_TEXT, HAMMER_LESSON_TEXT } from './machine-strike-missions-copy.ts';
import { PUNCH_PRESS_DROP_TEXT } from './machine-strike-missions-combined-copy.ts';

const floor = (...xs: number[]) => xs.map((x, i) => part('challenge-floor-' + i, 'longBeam', x, 420));
const on = (x: number, y: number) => ({ ...part('challenge-switch', 'manualSwitch', x, y), switchOn: true });

/** A switch drives the spring glove into a domino. */
function gloveLesson(): Authored {
  const [title, description, hint] = GLOVE_LESSON_TEXT.en;
  const puzzle = mission(
    title,
    description,
    hint,
    [...floor(300, 530), on(150, 300), part('challenge-domino', 'domino', 400, 379)],
    [{ id: 'challenge-domino', kind: 'topple', x: 400, y: 379 }],
    { springGlove: 1 },
    [part('solution-glove', 'springGlove', 300, 376)],
  );
  return { ...puzzle, level: { ...puzzle.level, wires: 1 }, solutionWires: [['challenge-switch', 'solution-glove']] };
}

/** A switch opens the latch; the hammer swings down through a domino. */
function hammerLesson(): Authored {
  const [title, description, hint] = HAMMER_LESSON_TEXT.en;
  const puzzle = mission(
    title,
    description,
    hint,
    [...floor(300, 530), on(150, 200), part('challenge-domino', 'domino', 280, 379)],
    [{ id: 'challenge-domino', kind: 'topple', x: 280, y: 379 }],
    { latchHammer: 1 },
    [part('solution-hammer', 'latchHammer', 350, 300)],
  );
  return { ...puzzle, level: { ...puzzle.level, wires: 1 }, solutionWires: [['challenge-switch', 'solution-hammer']] };
}

/** Combined: the glove punches a domino onto the detonator, which drops the hammer on the far domino. */
function punchPressDrop(): Authored {
  const [title, description, hint] = PUNCH_PRESS_DROP_TEXT.en;
  const puzzle = mission(
    title,
    description,
    hint,
    [
      ...floor(300, 530, 760),
      on(120, 200),
      part('challenge-first', 'domino', 290, 379),
      part('challenge-detonator', 'detonator', 400, 396),
      part('challenge-domino', 'domino', 630, 379),
    ],
    [{ id: 'challenge-domino', kind: 'topple', x: 630, y: 379 }],
    { springGlove: 1, latchHammer: 1 },
    [part('solution-glove', 'springGlove', 200, 376), part('solution-hammer', 'latchHammer', 700, 300)],
  );
  return {
    ...puzzle,
    level: { ...puzzle.level, wires: 2 },
    solutionWires: [
      ['challenge-switch', 'solution-glove'],
      ['challenge-detonator', 'solution-hammer'],
    ],
  };
}

export const STRIKE_MISSIONS = [gloveLesson(), hammerLesson(), punchPressDrop()];
