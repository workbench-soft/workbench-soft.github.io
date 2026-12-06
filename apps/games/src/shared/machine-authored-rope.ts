import { mission, part, source, type Authored } from './machine-puzzle-builder.ts';

const puzzle = mission(
  'Swing on a rope',
  'Use a rope anchor to swing the brass ball into the receiver instead of letting it fall straight down.',
  'Place the rope anchor at (480, 100), then connect it to the ball. The rope keeps its initial length.',
  [source(680, 100)],
  [{ id: 'challenge-ball', kind: 'deliver', x: 480, y: 300 }],
  { ropeAnchor: 1 },
  [part('solution-anchor', 'ropeAnchor', 480, 100)],
);

export const ROPE_MISSION: Authored = {
  ...puzzle,
  level: { ...puzzle.level, ropes: 1 },
  solutionWires: [['solution-anchor', 'challenge-ball']],
};
