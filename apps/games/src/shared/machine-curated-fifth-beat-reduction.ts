import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, high, spinGoal, notes } from './machine-curated-circuit-tools.ts';

export const FIFTH_BEAT_REDUCTION = circuit({
  title: 'The fifth-beat engine',
  description:
    'Divide the clock by two, count three divided rising edges, settle six ticks, and cross a register. After twelve powered ticks, the giant pulley must reach −1.4 rad/s or faster in the motor’s negative direction.',
  metadata: notes(
    10,
    'Master',
    10,
    ['frequency-division', 'counting', 'delay', 'tick-register', 'belt-reduction'],
    'Nested event counting selects the fifth original beat, followed by a deterministic sampled boundary and mechanical speed reduction.',
    [
      'Three rises of a divided clock occur on the first, third, and fifth original beats.',
      'The divider must precede the counter; the register belongs after the settling timer.',
      'Connect clock → Toggle latch → Counter 3 → Timer 0.1 s → Tick register → pulley at (640, 330), then belt to the giant receiver. Power starts at tick 248.',
    ],
  ),
  locked: [fixed('clock', 'clock', 80, 100), fixed('receiver', 'pulleyGiant', 850, 330)],
  stages: [
    stage('divide', 'toggleLatch', 240),
    stage('counter', 'counterThree', 400),
    stage('delay', 'timerFast', 560),
    stage('register', 'tickRegister', 720),
    stage('drive', 'switchedPulley', 640, 330),
  ],
  connections: [
    ['clock', 'divide'],
    ['divide', 'counter'],
    ['counter', 'delay'],
    ['delay', 'register'],
    ['register', 'drive'],
    ['drive', 'receiver'],
  ],
  goals: [
    spinGoal(
      'receiver',
      [high('divide', 'counter', 1), high('counter', 'delay', 241), high('register', 'drive', 248, 12)],
      -1.4,
      ['counter', 'delay', 'register', 'drive'],
    ),
  ],
});
