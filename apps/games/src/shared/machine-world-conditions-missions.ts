import type { Kind } from './machine.ts';
import type { Lang } from './langs.ts';
import type { Level } from './machine-level-types.ts';
import { mission, part, type Authored } from './machine-puzzle-builder.ts';
import type { MissionText } from './machine-w04-mission-copy-training.ts';
import { DENSE_AIR_TEXT, LIGHT_GRAVITY_TEXT } from './machine-world-conditions-copy.ts';
import { MOON_BALLOON_TEXT } from './machine-world-conditions-combined-copy.ts';

type Conditions = Pick<Level, 'gravity' | 'airDensity'>;

function withConditions(puzzle: Authored, conditions: Conditions, extra: Partial<Level> = {}): Authored {
  return { ...puzzle, level: { ...puzzle.level, ...conditions, ...extra } };
}

/** Light gravity lets a blower lift a ball that stays down in the usual workshop. */
function lightGravity(): Authored {
  const [title, description, hint] = LIGHT_GRAVITY_TEXT.en;
  const puzzle = mission(
    title,
    description,
    hint,
    [part('challenge-floor', 'longBeam', 480, 420), part('challenge-ball', 'rubber', 480, 380)],
    [{ id: 'challenge-ball', kind: 'deliver', x: 480, y: 200, motion: 'up', via: 'gentleFan' }],
    { gentleFan: 1 },
    [part('solution-fan', 'gentleFan', 480, 405, -Math.PI / 2)],
  );
  return withConditions(puzzle, { gravity: 0.3 });
}

/** A balloon lifts a payload tied to it; air density decides how heavy it may be. */
function balloonLift(text: Record<Lang, MissionText>, payload: Kind, conditions: Conditions): Authored {
  const [title, description, hint] = text.en;
  const puzzle = mission(
    title,
    description,
    hint,
    [part('challenge-ball', payload, 480, 300)],
    [{ id: 'challenge-ball', kind: 'deliver', x: 480, y: 160, motion: 'up' }],
    { balloon: 1 },
    [part('solution-balloon', 'balloon', 480, 230)],
  );
  return {
    ...withConditions(puzzle, conditions, { springs: 1 }),
    solutionWires: [['solution-balloon', 'challenge-ball']],
  };
}

/** G12: two lessons, one per condition, and one that needs both. */
export const WORLD_CONDITION_MISSIONS: Authored[] = [
  lightGravity(),
  balloonLift(DENSE_AIR_TEXT, 'ball', { airDensity: 2 }),
  balloonLift(MOON_BALLOON_TEXT, 'steel', { gravity: 0.4, airDensity: 1.6 }),
];
