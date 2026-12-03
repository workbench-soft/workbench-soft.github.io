import { mission, part, source, type Authored } from './machine-puzzle-builder.ts';

const puzzle = mission(
  'Emergency stop',
  'Start the receiver wheel before the trigger ball crosses its sensor, then stop it automatically.',
  'Wire the sensor into NOT and NOT into the wheel. The inverted signal powers the motor until the sensor activates.',
  [
    source(180, 90, 'challenge-ball-trigger'),
    part('challenge-sensor', 'sensor', 180, 240),
    part('challenge-receiver', 'switchedWheel', 560, 300),
  ],
  [{ id: 'challenge-receiver', kind: 'stop', x: 560, y: 300 }],
  { notGate: 1 },
  [part('solution-not', 'notGate', 360, 240)],
);

export const INVERTER: Authored = {
  ...puzzle,
  level: { ...puzzle.level, wires: 2 },
  solutionWires: [
    ['challenge-sensor', 'solution-not'],
    ['solution-not', 'challenge-receiver'],
  ],
};
