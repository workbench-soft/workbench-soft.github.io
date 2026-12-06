import { circuit } from './machine-curated-circuit-builder.ts';
import { stage, wheel, high, low, stopGoal, on, notes } from './machine-curated-circuit-tools.ts';

export const EXCLUSIVE_WINDOW = circuit({
  title: 'Close when the second key arrives',
  description:
    'Use one immediate key and a delayed copy. Power the wheel only while exactly one key is high; close the window after half a second.',
  metadata: notes(
    8,
    'Engineer',
    5,
    ['xor', 'parallel-paths', 'timed-window'],
    'Parallel immediate and delayed copies create a temporary exclusive-permission window.',
    [
      'Exactly one high input is permission; two high inputs must cancel it.',
      'Split the supply into a direct path and a delayed path before comparing them.',
      'Set the adjustable timer to 30 ticks. Connect ON to XOR and timer, timer to XOR, then XOR to the wheel.',
    ],
  ),
  locked: [on(), wheel()],
  stages: [{ ...stage('delay', 'adjustableTimer', 300, 240), delayTicks: 30 }, stage('exclusive', 'xorGate', 500)],
  connections: [
    ['on', 'delay'],
    ['on', 'exclusive'],
    ['delay', 'exclusive'],
    ['exclusive', 'wheel'],
  ],
  goals: [
    stopGoal('wheel', [{ ...high('exclusive', 'wheel', 1, 30), maxDuration: 30 }, low('exclusive', 'wheel', 31)]),
  ],
});
