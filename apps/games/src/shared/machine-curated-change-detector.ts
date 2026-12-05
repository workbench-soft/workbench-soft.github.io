import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, wheel, high, low, stopGoal, notes } from './machine-curated-circuit-tools.ts';

export const CHANGE_DETECTOR = circuit({
  title: 'Notice either kind of change',
  description:
    'Compare the current clock with its previous tick. Give the wheel one-tick pulses on both rising and falling edges, then stop.',
  metadata: notes(
    8,
    'Inventor',
    6,
    ['xor', 'tick-register', 'both-edges'],
    'Comparing a signal with its registered past detects falling edges as well as rising edges.',
    [
      'A change is a disagreement between now and the previous sample.',
      'Keep one direct clock path and one path through a register, then compare them with XOR.',
      'Wire clock to register and XOR; register to XOR; XOR to wheel. Required pulses occur at ticks 1 and 31.',
    ],
  ),
  locked: [fixed('clock', 'clock'), wheel()],
  stages: [stage('past', 'tickRegister', 300, 240), stage('change', 'xorGate', 520)],
  connections: [
    ['clock', 'past'],
    ['clock', 'change'],
    ['past', 'change'],
    ['change', 'wheel'],
  ],
  goals: [
    stopGoal('wheel', [
      { ...high('change', 'wheel', 1), maxDuration: 1 },
      { ...high('change', 'wheel', 31), maxDuration: 1 },
      low('change', 'wheel', 32),
    ]),
  ],
});
