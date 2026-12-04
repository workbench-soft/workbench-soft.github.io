import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, wheel, high, spinGoal, rule, notes } from './machine-curated-circuit-tools.ts';

export const DIVIDED_PULSE = circuit({
  title: 'Every other beat',
  description:
    'Give the wheel a six-tick pulse on the first clock beat, skip the second, and pulse again on the third.',
  metadata: notes(
    7,
    'Inventor',
    6,
    ['frequency-division', 'skipped-beat', 'pulse-shaping'],
    'Divide the input frequency before turning rising edges into fixed-width motor pulses.',
    [
      'A toggle latch changes state on every rising edge, so its own rising edges happen half as often.',
      'The pulse generator should see the toggle’s divided output, so the second clock beat produces no new pulse.',
      'Connect clock → Toggle latch → Pulse 0.1 s → wheel. Observe pulses at ticks 1 and 121, with none in between.',
    ],
  ),
  locked: [fixed('clock', 'clock'), wheel('wheel', 840)],
  stages: [stage('divide', 'toggleLatch', 280), stage('pulse', 'pulseGenerator', 640)],
  connections: [
    ['clock', 'divide'],
    ['divide', 'pulse'],
    ['pulse', 'wheel'],
  ],
  goals: [
    rule(spinGoal('wheel', []), {
      schemaVersion: 1,
      sequence: [
        { ...high('pulse', 'wheel', 1, 6), maxDuration: 6 },
        { ...high('pulse', 'wheel', 121, 6), minDelay: 120, maxDelay: 120 },
      ],
      forbidden: [{ ...high('pulse', 'wheel'), minTick: 2, maxTick: 120 }],
    }),
  ],
});
