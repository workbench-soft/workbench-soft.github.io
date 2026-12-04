import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, high, spinGoal, notes } from './machine-curated-circuit-tools.ts';

export const QUALIFIED_DRIVE = circuit({
  title: 'Three qualified beats',
  description:
    'Filter and register each clock edge, count three accepted events, and wait six more ticks. After twelve powered ticks, the belt receiver must reach −3.8 rad/s or faster in the motor’s negative direction.',
  metadata: notes(
    10,
    'Master',
    9,
    ['debounce', 'tick-register', 'counting', 'delay', 'belt-ratio'],
    'Five stages convert stable samples across a register into counted events, a settling interval, and finally mechanical speed.',
    [
      'Counting raw clock edges is too early: each event must first survive the stability check.',
      'Keep filtering and registration before counting; put settling and power transmission after it.',
      'Connect clock → Debounce → Tick register → Counter 3 → Timer 0.1 s → pulley at (640, 330), then belt to the receiver.',
    ],
  ),
  locked: [fixed('clock', 'clock', 80, 100), fixed('receiver', 'pulleySmall', 850, 330)],
  stages: [
    stage('smooth', 'debounce', 240),
    stage('register', 'tickRegister', 400),
    stage('counter', 'counterThree', 560),
    stage('delay', 'timerFast', 720),
    stage('drive', 'switchedPulley', 640, 330),
  ],
  connections: [
    ['clock', 'smooth'],
    ['smooth', 'register'],
    ['register', 'counter'],
    ['counter', 'delay'],
    ['delay', 'drive'],
    ['drive', 'receiver'],
  ],
  goals: [
    spinGoal(
      'receiver',
      [high('smooth', 'register', 6), high('counter', 'delay', 127), high('delay', 'drive', 133, 12)],
      -3.8,
      ['counter', 'delay', 'drive'],
    ),
  ],
});
