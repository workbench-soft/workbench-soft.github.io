import { mission, part, source, type Authored } from './machine-puzzle-builder.ts';
import type { EventPattern } from './machine-goal-evidence.ts';

const input = {
  sourceId: 'challenge-timer',
  targetId: 'role-winch',
  sourcePort: 'signal-out',
  targetPort: 'signal-in',
} as const;
const low: EventPattern = { ...input, type: 'signal-low', minDuration: 30 };
const high: EventPattern = { ...input, type: 'signal-high', minTick: 61 };
const puzzle = mission(
  'Lower, then retrieve',
  'Pay out cable to lower the ball through the lower receiver, then reel it upwards through the upper receiver.',
  'Place the reversible winch at (480, 100). Connect the ball, wire the switch to the timer, then the timer to the winch.',
  [
    source(480, 260),
    { ...part('challenge-switch', 'manualSwitch', 640, 100), switchOn: true },
    part('challenge-timer', 'timerSecond', 640, 180),
  ],
  [
    {
      id: 'challenge-ball',
      kind: 'deliver',
      x: 480,
      y: 308,
      tolerance: { x: 12, y: 8 },
      evidence: { schemaVersion: 1, sequence: [low] },
    },
    {
      id: 'challenge-ball',
      kind: 'deliver',
      x: 480,
      y: 210,
      motion: 'up',
      tolerance: { x: 12, y: 8 },
      evidence: { schemaVersion: 1, sequence: [low, high] },
    },
  ],
  { reversibleWinch: 1 },
  [part('solution-winch', 'reversibleWinch', 480, 100)],
);

export const REVERSIBLE_WINCH_MISSION: Authored = {
  ...puzzle,
  level: {
    ...puzzle.level,
    completion: 'accumulate',
    ropes: 1,
    wires: 2,
    evidenceRoles: [{ id: 'role-winch', kind: 'reversibleWinch' }],
  },
  solutionWires: [
    ['solution-winch', 'challenge-ball'],
    ['challenge-switch', 'challenge-timer'],
    ['challenge-timer', 'solution-winch'],
  ],
};
