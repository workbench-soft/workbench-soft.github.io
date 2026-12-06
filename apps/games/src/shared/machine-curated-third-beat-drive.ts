import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, high, spinGoal, notes } from './machine-curated-circuit-tools.ts';

export const THIRD_BEAT_DRIVE = circuit({
  title: 'A six-tick driving lesson',
  description:
    'On the third clock edge, give the belt motor a six-tick burst. At the end of that burst, the receiver must reach −3.8 rad/s or faster in the motor’s negative direction.',
  metadata: notes(
    9,
    'Inventor',
    6,
    ['edge-counting', 'one-shot', 'belt-acceleration'],
    'A counted trigger opens a brief mechanical acceleration window instead of a permanently powered drive.',
    [
      'A counter supplies a permanent high, so shape its first rise into one short burst.',
      'Put the pulse generator after the counter and before the motor; keep the belt ratio fast enough.',
      'Wire clock → Counter 3 → Pulse 0.1 s → switched pulley at (560, 300), then belt it to the small receiver.',
    ],
  ),
  locked: [fixed('clock', 'clock'), fixed('receiver', 'pulleySmall', 800, 300)],
  stages: [
    stage('counter', 'counterThree', 280),
    stage('pulse', 'pulseGenerator', 460),
    stage('drive', 'switchedPulley', 560, 300),
  ],
  connections: [
    ['clock', 'counter'],
    ['counter', 'pulse'],
    ['pulse', 'drive'],
    ['drive', 'receiver'],
  ],
  goals: [spinGoal('receiver', [high('pulse', 'drive', 121, 6)], -3.8, ['counter', 'pulse', 'drive'])],
});
