import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, high, on, notes } from './machine-curated-circuit-tools.ts';

export const SAFE_MAGNET = circuit({
  title: 'Magnetic safety procedure',
  description:
    'Require the physical trigger and operator permission, then wait six ticks before attracting the steel bearing into its receiver.',
  metadata: notes(
    9,
    'Inventor',
    7,
    ['physical-permission', 'and', 'delay', 'magnet'],
    'A magnetic delivery depends on two independent permissions followed by a continuous safety delay.',
    [
      'The magnet must wait until both permissions have arrived; delaying just one input is a different circuit.',
      'Combine sensor and key first, then delay that combined permission before energizing the magnet.',
      'Wire sensor and ON → AND → Timer 0.1 s → magnet at (550, 200). The bearing must pass the lower side receiver.',
    ],
  ),
  locked: [
    fixed('trigger', 'ball', 170, 80),
    fixed('sensor', 'sensor', 170, 115),
    on('key', 100, 300),
    fixed('bearing', 'steel', 400, 110),
  ],
  stages: [
    stage('both', 'andGate', 280, 80),
    stage('delay', 'timerFast', 380, 80),
    stage('magnet', 'switchedMagnet', 550, 200),
  ],
  connections: [
    ['sensor', 'both'],
    ['key', 'both'],
    ['both', 'delay'],
    ['delay', 'magnet'],
  ],
  goals: [
    {
      id: 'bearing',
      kind: 'deliver',
      x: 460,
      y: 255,
      viaIds: ['both', 'delay', 'magnet'],
      evidence: {
        schemaVersion: 1,
        sequence: [high('both', 'delay'), { ...high('delay', 'magnet'), minDelay: 6, maxDelay: 6 }],
      },
    },
  ],
});
