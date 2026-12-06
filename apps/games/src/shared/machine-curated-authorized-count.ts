import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, high, spinGoal, on, notes } from './machine-curated-circuit-tools.ts';

export const AUTHORIZED_COUNT = circuit({
  title: 'Permission after three beats',
  description:
    'Require both the operator’s key and three clock edges. Power the motor for at least twelve ticks, then reach −1.8 rad/s or faster in the large gear’s negative direction.',
  metadata: notes(
    9,
    'Inventor',
    6,
    ['edge-counting', 'and', 'gear-reduction'],
    'A counted event and an independent safety key jointly enable a direction-reversing gear reduction.',
    [
      'Neither a key alone nor a completed count alone is enough to release power.',
      'Combine the counter output and ON key before the switched gear; use a meshed pair for reversal.',
      'Wire clock → Counter 3; counter and ON → AND; AND → switched gear. Place the motor at (600, 300) and mesh the receiver.',
    ],
  ),
  locked: [fixed('clock', 'clock', 100, 80), on('key', 100, 250), fixed('receiver', 'gearLarge', 680, 300)],
  stages: [
    stage('counter', 'counterThree', 280, 80),
    stage('both', 'andGate', 450, 160),
    stage('drive', 'switchedGear', 600, 300),
  ],
  connections: [
    ['clock', 'counter'],
    ['counter', 'both'],
    ['key', 'both'],
    ['both', 'drive'],
    ['drive', 'receiver'],
  ],
  goals: [spinGoal('receiver', [high('both', 'drive', 121, 12)], -1.8, ['counter', 'both', 'drive'])],
});
