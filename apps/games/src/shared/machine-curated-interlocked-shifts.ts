import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, high, spinGoal, on, notes } from './machine-curated-circuit-tools.ts';

export const INTERLOCKED_SHIFTS = circuit({
  title: 'Hand over the workshop',
  description:
    'Power the belt for four ticks and reach −3.8 rad/s or faster. At tick seven, RESET hands permission to a two-mesh gear train; power it for twelve ticks and reach +1.8 rad/s or faster. Both results accumulate.',
  metadata: notes(
    10,
    'Master',
    10,
    ['set-reset', 'inversion', 'interlock', 'belt-ratio', 'gear-idler'],
    'One remembered permission controls two complementary mechanical branches, transferring work from belt to gear train.',
    [
      'Use the latch output for one drive and its inverse for the other, so the handover cannot power both together.',
      'Delay RESET, then use the resulting permission change to start the double-reversal branch.',
      'ON → SET; clock → Timer 0.1 s → RESET. Latch → belt motor and NOT; NOT → gear motor. Belt centres: (300, 400), (520, 400). Gear centres: (650, 400), (706, 400), (778, 400).',
    ],
  ),
  locked: [
    on('key', 80, 100),
    fixed('clock', 'clock', 80, 250),
    fixed('belt-load', 'pulleySmall', 520, 400),
    fixed('gear-load', 'gearLarge', 778, 400),
  ],
  stages: [
    stage('delay', 'timerFast', 240, 220),
    stage('memory', 'setResetLatch', 400, 100),
    stage('inverse', 'notGate', 590, 100),
    stage('belt-drive', 'switchedPulley', 300, 400),
    stage('gear-drive', 'switchedGear', 650, 400),
    stage('idler', 'gearSmall', 706, 400),
  ],
  connections: [
    ['key', 'memory', 'set'],
    ['clock', 'delay'],
    ['delay', 'memory', 'reset'],
    ['memory', 'belt-drive'],
    ['memory', 'inverse'],
    ['inverse', 'gear-drive'],
    ['belt-drive', 'belt-load'],
    ['gear-drive', 'idler'],
    ['idler', 'gear-load'],
  ],
  completion: 'accumulate',
  goals: [
    spinGoal('belt-load', [high('memory', 'belt-drive', 1, 4)], -3.8, ['memory', 'belt-drive']),
    spinGoal('gear-load', [high('inverse', 'gear-drive', 7, 12)], 1.8, ['inverse', 'gear-drive', 'idler']),
  ],
});
