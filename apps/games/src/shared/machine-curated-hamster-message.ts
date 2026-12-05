import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, high, notes } from './machine-curated-circuit-tools.ts';

export const HAMSTER_MESSAGE = circuit({
  title: 'A remembered message for the hamster',
  description:
    'Sample the passing trigger through a register and remember its arrival. Keep the hamster running after the trigger leaves, then redirect the other ball.',
  metadata: notes(
    9,
    'Inventor',
    7,
    ['momentary-sensor', 'tick-register', 'memory', 'deflection'],
    'A sampled, transient physical message becomes persistent motor permission before a later ball reaches the wheel.',
    [
      'The visitor leaves its sensor before the delivery ball reaches the hamster.',
      'Pass the sensor through a register, then remember that delayed rising edge with a toggle latch.',
      'Wire sensor → Tick register → Toggle latch → hamster at (480, 300). Aim the wheel below and left of the delivery ball.',
    ],
  ),
  locked: [
    fixed('trigger', 'ball', 170, 80),
    fixed('sensor', 'contactSensor', 170, 115),
    fixed('ball', 'ball', 520, 110),
  ],
  stages: [
    stage('register', 'tickRegister', 280, 80),
    stage('memory', 'toggleLatch', 400, 80),
    stage('hamster', 'switchedHamster', 480, 300),
  ],
  connections: [
    ['sensor', 'register'],
    ['register', 'memory'],
    ['memory', 'hamster'],
  ],
  goals: [
    {
      id: 'ball',
      kind: 'deliver',
      x: 574,
      y: 344,
      viaIds: ['memory', 'hamster'],
      evidence: {
        schemaVersion: 1,
        sequence: [high('sensor', 'register'), { ...high('register', 'memory'), minDelay: 1, maxDelay: 1 }],
      },
    },
  ],
});
