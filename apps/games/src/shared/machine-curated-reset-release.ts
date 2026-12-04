import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, wheel, high, low, stopGoal, on, notes } from './machine-curated-circuit-tools.ts';

export const RESET_RELEASE = circuit({
  title: 'Release before restart',
  description:
    'SET is always requested, but the clock holds RESET. Run only during the released half-cycle, then stop when RESET returns.',
  metadata: notes(
    8,
    'Engineer',
    5,
    ['set-reset', 'interlock', 'restart'],
    'A permanently requested SET cannot overcome RESET; releasing RESET permits a later restart.',
    [
      'A request to run and permission to run are separate signals.',
      'The ON switch should request SET; the clock should occupy RESET.',
      'Wire ON to latch SET, clock to latch RESET, and latch OUT to the wheel. Run during ticks 31–60, then stop.',
    ],
  ),
  locked: [on('on', 100, 100), fixed('clock', 'clock', 100, 250), wheel()],
  stages: [stage('memory', 'setResetLatch', 420, 160)],
  connections: [
    ['on', 'memory', 'set'],
    ['clock', 'memory', 'reset'],
    ['memory', 'wheel'],
  ],
  goals: [stopGoal('wheel', [{ ...high('memory', 'wheel', 31, 30), maxDuration: 30 }, low('memory', 'wheel', 61)])],
});
