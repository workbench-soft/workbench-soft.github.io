import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, wheel, high, spinGoal, rule, notes } from './machine-curated-circuit-tools.ts';

export const REGISTERED_APPOINTMENT = circuit({
  title: 'An appointment that outlives its message',
  description:
    'On the third beat, issue a six-tick message. Register it, remember it after it ends, and wait six more ticks before keeping the wheel running for at least twenty-four ticks (0.4 seconds).',
  metadata: notes(
    10,
    'Master',
    9,
    ['counting', 'one-shot', 'tick-register', 'memory', 'delay'],
    'A finite counted message crosses a sampled boundary and becomes persistent state before the final waiting period.',
    [
      'The final delay is as long as the message itself, so delaying the message directly will not work.',
      'Register and remember the message before starting the final continuous-input timer.',
      'Connect clock → Counter 3 → Pulse 0.1 s → Tick register → Toggle latch → Timer 0.1 s → wheel. It starts at tick 128.',
    ],
  ),
  locked: [fixed('clock', 'clock', 80, 100), wheel('wheel', 850, 300)],
  stages: [
    stage('counter', 'counterThree', 240),
    stage('pulse', 'pulseGenerator', 400),
    stage('register', 'tickRegister', 560),
    stage('memory', 'toggleLatch', 720),
    stage('delay', 'timerFast', 600, 300),
  ],
  connections: [
    ['clock', 'counter'],
    ['counter', 'pulse'],
    ['pulse', 'register'],
    ['register', 'memory'],
    ['memory', 'delay'],
    ['delay', 'wheel'],
  ],
  goals: [
    rule(spinGoal('wheel', []), {
      schemaVersion: 1,
      sequence: [{ ...high('pulse', 'register', 121, 6), maxDuration: 6 }, high('delay', 'wheel', 128, 24)],
      forbidden: [{ ...high('pulse', 'register'), minTick: 1, maxTick: 120 }],
    }),
  ],
});
