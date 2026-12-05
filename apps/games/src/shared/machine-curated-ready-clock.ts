import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, wheel, high, low, stopGoal, notes } from './machine-curated-circuit-tools.ts';

export const READY_CLOCK = circuit({
  title: 'Wait for the next train',
  description:
    'The falling ball grants permission after the first clock pulse. Wait for the next pulse, run for its entire half-second, then stop.',
  metadata: notes(
    8,
    'Engineer',
    5,
    ['physical-permission', 'and', 'clock-window'],
    'A physical readiness event must coincide with a later clock window instead of starting the motor immediately.',
    [
      'Readiness and the departure window must both be true.',
      'Keep the optical sensor and clock as separate inputs to the same gate.',
      'Connect sensor and clock to AND, then AND to the wheel. The first permitted run is ticks 61–90.',
    ],
  ),
  locked: [
    fixed('ball', 'ball', 100, 70),
    fixed('sensor', 'sensor', 100, 220),
    fixed('clock', 'clock', 100, 350),
    wheel(),
  ],
  stages: [stage('both', 'andGate', 420, 220)],
  connections: [
    ['sensor', 'both'],
    ['clock', 'both'],
    ['both', 'wheel'],
  ],
  goals: [stopGoal('wheel', [{ ...high('both', 'wheel', 61, 30), maxDuration: 30 }, low('both', 'wheel', 91)])],
});
