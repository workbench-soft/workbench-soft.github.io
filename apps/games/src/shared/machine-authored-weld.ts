import { mission, part, type Authored } from './machine-puzzle-builder.ts';

const puzzle = mission(
  'Rigid cargo lift',
  'Attach the ball rigidly to a powered lifting bracket and carry it upward without sliding.',
  'Place the lifting bracket at (430, 340) pointing up. Connect it to the ball beside it.',
  [part('challenge-ball', 'ball', 480, 340)],
  [{ id: 'challenge-ball', kind: 'deliver', x: 480, y: 240, motion: 'up' }],
  { rigidLift: 1 },
  [part('solution-bracket', 'rigidLift', 430, 340, -Math.PI / 2)],
);

export const WELD_MISSION: Authored = {
  ...puzzle,
  level: { ...puzzle.level, welds: 1 },
  solutionWires: [['solution-bracket', 'challenge-ball']],
};
