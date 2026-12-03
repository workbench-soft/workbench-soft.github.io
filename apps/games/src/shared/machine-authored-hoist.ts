import { mission, part, type Authored } from './machine-puzzle-builder.ts';

const puzzle = mission(
  'Counterweight lift',
  'Raise the brass ball with a heavier iron counterweight and a lifting block.',
  'Put the lifting block at (480, 100). Connect each load to its own side of the block.',
  [part('challenge-weight', 'weight', 432, 300), part('challenge-ball', 'ball', 528, 300)],
  [{ id: 'challenge-ball', kind: 'deliver', x: 528, y: 200, motion: 'up' }],
  { liftingBlock: 1 },
  [part('solution-hoist', 'liftingBlock', 480, 100)],
);

export const HOIST_MISSION: Authored = {
  ...puzzle,
  level: { ...puzzle.level, ropes: 2 },
  solutionWires: [
    ['solution-hoist', 'challenge-weight'],
    ['solution-hoist', 'challenge-ball'],
  ],
};
