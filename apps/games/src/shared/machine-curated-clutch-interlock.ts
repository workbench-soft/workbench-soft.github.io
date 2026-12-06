import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, high, spinGoal, on, notes } from './machine-curated-circuit-tools.ts';

export const CLUTCH_INTERLOCK = circuit({
  title: 'A steady hand on the clutch',
  description:
    'The motor is already running. After six stable clock samples and the operator key, engage the clutch for twelve ticks. The receiver must reach −3.8 rad/s or faster in the motor’s negative direction.',
  metadata: notes(
    9,
    'Inventor',
    7,
    ['debounce', 'and', 'clutch', 'belt-power'],
    'Conditioned permission engages a passive clutch between an already-running motor and its load.',
    [
      'An enabled motor and an engaged clutch are different parts of the power path.',
      'Filter the clock before combining it with the key, then control the clutch between the two pulleys.',
      'Connect clock → Debounce; Debounce and ON → AND; AND → clutch at (520, 400). Belt motor → clutch → receiver.',
    ],
  ),
  locked: [
    fixed('clock', 'clock', 100, 80),
    on('key', 100, 230),
    fixed('motor', 'pulleyDrive', 260, 400),
    fixed('receiver', 'pulleySmall', 760, 400),
  ],
  stages: [
    stage('smooth', 'debounce', 300, 80),
    stage('both', 'andGate', 520, 160),
    stage('clutch', 'beltClutch', 520, 400),
  ],
  connections: [
    ['clock', 'smooth'],
    ['smooth', 'both'],
    ['key', 'both'],
    ['both', 'clutch'],
    ['motor', 'clutch'],
    ['clutch', 'receiver'],
  ],
  goals: [spinGoal('receiver', [high('both', 'clutch', 6, 12)], -3.8, ['motor', 'clutch'])],
});
