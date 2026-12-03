import { mission, part, source, type Authored } from './machine-puzzle-builder.ts';

const suspension = mission(
  'Settle the suspension',
  'Suspend the brass ball using a damped spring and settle it inside the receiver.',
  'Place the damped anchor at (480, 100) and connect it to the ball.',
  [source(480, 300)],
  [{ id: 'challenge-ball', kind: 'deliver', x: 480, y: 330, maxSpeed: 5 }],
  { dampedSpring: 1 },
  [part('solution-spring', 'dampedSpring', 480, 100)],
);

export const SPRING_MISSIONS: Authored[] = [
  { ...suspension, level: { ...suspension.level, springs: 1 }, solutionWires: [['solution-spring', 'challenge-ball']] },
];
