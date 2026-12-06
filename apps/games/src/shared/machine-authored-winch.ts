import { mission, part, source, type Authored } from './machine-puzzle-builder.ts';

const light = mission(
  'Cable retrieval',
  'Use a fast winch and a rope to lift a brass ball against gravity.',
  'Place the winch at (480, 100), then connect it to the ball below.',
  [source(480, 300)],
  [{ id: 'challenge-ball', kind: 'deliver', x: 480, y: 190, motion: 'up' }],
  { lightWinch: 1 },
  [part('solution-winch', 'lightWinch', 480, 100)],
);

const heavy = mission(
  'Lift the iron weight',
  'Use the higher-force winch to raise an iron weight. A light winch would stall.',
  'Place the heavy winch at (480, 100) and connect the rope to the weight.',
  [part('challenge-weight', 'weight', 480, 340)],
  [{ id: 'challenge-weight', kind: 'deliver', x: 480, y: 240, motion: 'up' }],
  { heavyWinch: 1 },
  [part('solution-winch', 'heavyWinch', 480, 100)],
);

export const WINCH_MISSIONS: Authored[] = [
  { ...light, level: { ...light.level, ropes: 1 }, solutionWires: [['solution-winch', 'challenge-ball']] },
  { ...heavy, level: { ...heavy.level, ropes: 1 }, solutionWires: [['solution-winch', 'challenge-weight']] },
];
