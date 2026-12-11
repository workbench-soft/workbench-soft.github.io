import { mission, part, type Authored } from './machine-puzzle-builder.ts';
import { DETONATOR_LESSON_TEXT, FUSE_LESSON_TEXT } from './machine-fire-missions-copy.ts';
import { SPARK_RELAY_TEXT } from './machine-fire-missions-combined-copy.ts';

const floor = (...xs: number[]) => xs.map((x, i) => part('challenge-floor-' + i, 'longBeam', x, 420));

/** A candle lights the fuse, the fuse fires dynamite, the blast splinters the plank wall and pushes the ball. */
function fuseLesson(): Authored {
  const [title, description, hint] = FUSE_LESSON_TEXT.en;
  return mission(
    title,
    description,
    hint,
    [
      ...floor(420, 650),
      part('challenge-candle', 'candle', 190, 398),
      part('challenge-ball', 'ball', 423, 389),
      part('challenge-wall', 'plankWall', 454, 351),
    ],
    [{ id: 'challenge-ball', kind: 'deliver', x: 640, y: 389, via: 'dynamite' }],
    { fuse: 1, dynamite: 1 },
    [part('solution-fuse', 'fuse', 275, 408), part('solution-dynamite', 'dynamite', 378, 402)],
  );
}

/** A falling weight presses the detonator; dynamite at the brick panel frees the steel ball on the slope. */
function detonatorLesson(): Authored {
  const [title, description, hint] = DETONATOR_LESSON_TEXT.en;
  const puzzle = mission(
    title,
    description,
    hint,
    [
      part('challenge-slope', 'longBeam', 330, 405, 0.12),
      ...floor(560, 790),
      part('challenge-weight', 'ball', 150, 100),
      part('challenge-ball', 'steel', 427, 390),
      part('challenge-wall', 'brickPanel', 456, 351),
    ],
    [{ id: 'challenge-ball', kind: 'deliver', x: 640, y: 394, via: 'dynamite' }],
    { detonator: 1, dynamite: 1 },
    [part('solution-detonator', 'detonator', 150, 400), part('solution-dynamite', 'dynamite', 491, 402)],
  );
  return {
    ...puzzle,
    level: { ...puzzle.level, wires: 1 },
    solutionWires: [['solution-detonator', 'solution-dynamite']],
  };
}

/** Combined: weight, flint, spark, powder keg, chain to nitro and match, and a rocket that climbs. */
function sparkRelay(): Authored {
  const [title, description, hint] = SPARK_RELAY_TEXT.en;
  return mission(
    title,
    description,
    hint,
    [
      ...floor(190, 420, 650),
      part('challenge-weight', 'steel', 330, 100),
      part('challenge-flint', 'flint', 330, 400),
      part('challenge-match', 'match', 280, 407),
      part('challenge-nitro', 'nitro', 230, 394),
      part('challenge-rocket', 'rocket', 600, 382),
    ],
    [{ id: 'challenge-rocket', kind: 'deliver', x: 820, y: 140, motion: 'up', via: 'powderKeg' }],
    { powderKeg: 1 },
    [part('solution-keg', 'powderKeg', 390, 385)],
  );
}

/** G01: two lessons and one combined mission. */
export const FIRE_MISSIONS: Authored[] = [fuseLesson(), detonatorLesson(), sparkRelay()];
