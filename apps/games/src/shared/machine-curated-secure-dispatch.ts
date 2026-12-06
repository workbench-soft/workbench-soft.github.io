import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, high, low, notes } from './machine-curated-circuit-tools.ts';

export const SECURE_DISPATCH = circuit({
  title: 'A dispatch with a safety memory',
  description:
    'Filter and register the passing trigger, SET the dispatch memory with RESET explicitly held low, then wait six ticks before moving the crate.',
  metadata: notes(
    10,
    'Master',
    10,
    ['debounce', 'tick-register', 'set-reset', 'delay', 'conveyor'],
    'A qualified transient request crosses a register into reset-safe memory, then releases a delayed physical delivery.',
    [
      'The trigger disappears before delivery. Keep proof of a stable request and a connected, inactive RESET.',
      'Filter before registering; register into SET, keep OFF on RESET, and delay the remembered output.',
      'Sensor → Debounce → Tick register → latch SET; OFF → latch RESET; latch → Timer 0.1 s → conveyor at (455, 301).',
    ],
  ),
  locked: [
    fixed('trigger', 'ball', 180, 70),
    fixed('sensor', 'contactSensor', 180, 135),
    fixed('off', 'manualSwitch', 120, 350),
    fixed('crate', 'crate', 385, 125),
  ],
  stages: [
    stage('smooth', 'debounce', 280, 50),
    stage('register', 'tickRegister', 420, 50),
    stage('memory', 'setResetLatch', 560, 50),
    stage('delay', 'timerFast', 690, 170),
    stage('belt', 'switchedBelt', 455, 301),
  ],
  connections: [
    ['sensor', 'smooth'],
    ['smooth', 'register'],
    ['register', 'memory', 'set'],
    ['off', 'memory', 'reset'],
    ['memory', 'delay'],
    ['delay', 'belt'],
  ],
  goals: [
    {
      id: 'crate',
      kind: 'deliver',
      x: 535,
      y: 265,
      viaIds: ['memory', 'delay', 'belt'],
      evidence: {
        schemaVersion: 1,
        sequence: [
          { ...low('off', 'memory', 1, 12), targetPort: 'reset' },
          high('sensor', 'smooth', undefined, 6),
          { ...high('register', 'memory'), targetPort: 'set', minDelay: 6, maxDelay: 6 },
        ],
      },
    },
  ],
});
