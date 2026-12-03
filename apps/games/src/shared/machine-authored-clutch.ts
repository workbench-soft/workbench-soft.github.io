import { mission, part, type Authored } from './machine-puzzle-builder.ts';

const puzzle = mission(
  'Engage the clutch',
  'A clock controls a passive belt clutch. Transfer rotation from the motor to the receiver only while engaged.',
  'Connect the motor and receiver through the clutch at (480, 300), and connect the clock to the clutch.',
  [
    part('challenge-drive', 'pulleyTorqueHeavy', 280, 300),
    part('challenge-receiver', 'pulleySmall', 680, 300),
    part('challenge-clock', 'clock', 480, 100),
  ],
  [{ id: 'challenge-receiver', kind: 'spin', x: 680, y: 300, spin: 3.6, via: 'pulleyTorqueHeavy' }],
  { beltClutch: 1 },
  [part('solution-clutch', 'beltClutch', 480, 300)],
);

export const CLUTCH_MISSION: Authored = {
  ...puzzle,
  level: { ...puzzle.level, wires: 1, transmissions: 2 },
  solutionWires: [
    ['challenge-drive', 'solution-clutch'],
    ['solution-clutch', 'challenge-receiver'],
    ['challenge-clock', 'solution-clutch'],
  ],
};
