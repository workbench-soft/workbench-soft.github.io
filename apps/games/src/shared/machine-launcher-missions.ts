import { mission, part, type Authored } from './machine-puzzle-builder.ts';
import { CANNON_LESSON_TEXT, TOY_GUN_LESSON_TEXT } from './machine-launcher-missions-copy.ts';
import { FUSE_CANNON_TEXT } from './machine-launcher-missions-combined-copy.ts';

const floor = (...xs: number[]) => xs.map((x, i) => part('challenge-floor-' + i, 'longBeam', x, 420));
const text = (copy: typeof CANNON_LESSON_TEXT) => copy.en;

/** A candle at the touch-hole fires the cannon; the ball topples a far domino. */
function cannonLesson(): Authored {
  const [title, description, hint] = text(CANNON_LESSON_TEXT);
  return mission(
    title,
    description,
    hint,
    [
      ...floor(300, 530, 760, 990),
      part('challenge-candle', 'candle', 200, 391),
      part('challenge-domino', 'domino', 560, 379),
    ],
    [{ id: 'challenge-domino', kind: 'topple', x: 560, y: 379 }],
    { cannon: 1 },
    [part('solution-cannon', 'cannon', 242, 396)],
  );
}

/** A ball rolls off its ramp; the rope jerks the toy gun trigger and the marble topples the domino. */
function toyGunLesson(): Authored {
  const [title, description, hint] = text(TOY_GUN_LESSON_TEXT);
  const puzzle = mission(
    title,
    description,
    hint,
    [
      ...floor(300, 530, 760),
      part('challenge-gun', 'toyGun', 200, 200),
      part('challenge-ramp', 'ramp', 200, 320, -0.3),
      part('challenge-ball', 'ball', 215, 284),
      part('challenge-domino', 'domino', 600, 379),
    ],
    [{ id: 'challenge-domino', kind: 'topple', x: 600, y: 379 }],
    {},
    [],
  );
  puzzle.level.ropes = 1;
  puzzle.solutionWires = [['challenge-gun', 'challenge-ball']];
  return puzzle;
}

/** Combined: the candle lights a fuse, the burned-through fuse fires the cannon, the ball topples the domino. */
function fuseCannon(): Authored {
  const [title, description, hint] = text(FUSE_CANNON_TEXT);
  return mission(
    title,
    description,
    hint,
    [
      ...floor(300, 530, 760, 990),
      part('challenge-candle', 'candle', 190, 398),
      part('challenge-domino', 'domino', 707, 379),
    ],
    [{ id: 'challenge-domino', kind: 'topple', x: 707, y: 379 }],
    { fuse: 1, cannon: 1 },
    [part('solution-fuse', 'fuse', 275, 408), part('solution-cannon', 'cannon', 389, 396)],
  );
}

export const LAUNCHER_MISSIONS = [cannonLesson(), toyGunLesson(), fuseCannon()];
