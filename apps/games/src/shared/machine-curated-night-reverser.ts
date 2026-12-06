import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, high, spinGoal, notes } from './machine-curated-circuit-tools.ts';

export const NIGHT_REVERSER = circuit({
  title: 'Night-shift countershaft',
  description:
    'Use the clock’s quiet half to run a two-mesh gear train. After twelve powered ticks, reach +1.8 rad/s or faster in the motor’s positive direction, after two reversals.',
  metadata: notes(
    9,
    'Inventor',
    6,
    ['inversion', 'gear-idler', 'direction-parity'],
    'Signal inversion selects the quiet phase while an idler restores mechanical rotation direction.',
    [
      'Electrical inversion changes permission; mechanical reversals change rotation.',
      'Use NOT before the motor and a small idler between the motor and large receiver.',
      'Wire clock → NOT → switched gear at (560, 300). Add the small gear at (616, 300) and connect both gear meshes.',
    ],
  ),
  locked: [fixed('clock', 'clock'), fixed('receiver', 'gearLarge', 688, 300)],
  stages: [
    stage('invert', 'notGate', 320, 100),
    stage('drive', 'switchedGear', 560, 300),
    stage('idler', 'gearSmall', 616, 300),
  ],
  connections: [
    ['clock', 'invert'],
    ['invert', 'drive'],
    ['drive', 'idler'],
    ['idler', 'receiver'],
  ],
  goals: [spinGoal('receiver', [high('invert', 'drive', 31, 12)], 1.8, ['invert', 'drive', 'idler'])],
});
