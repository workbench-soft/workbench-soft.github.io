import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, high, spinGoal, on, notes } from './machine-curated-circuit-tools.ts';

export const BELT_WARMUP = circuit({
  title: 'Warm up before transmission',
  description:
    'Wait one full second before powering the belt. After at least twelve powered ticks, the small receiver must reach −3.8 rad/s or faster in the motor’s negative direction.',
  metadata: notes(
    9,
    'Engineer',
    5,
    ['continuous-delay', 'belt-ratio', 'electromechanical'],
    'Electrical warm-up gates a mechanical speed increase across a distant belt connection.',
    [
      'The signal schedules when power becomes available; pulley size determines how fast the receiver turns.',
      'Feed a one-second timer into the switched pulley, then belt the powered pulley to the smaller receiver.',
      'Place the switched pulley at (500, 300). Connect ON → Timer 1 s → pulley, then pulley to receiver with a belt.',
    ],
  ),
  locked: [on(), fixed('receiver', 'pulleySmall', 760, 300)],
  stages: [stage('delay', 'timerSecond', 300, 100), stage('drive', 'switchedPulley', 500, 300)],
  connections: [
    ['on', 'delay'],
    ['delay', 'drive'],
    ['drive', 'receiver'],
  ],
  goals: [spinGoal('receiver', [high('delay', 'drive', 61, 12)], -3.8, ['delay', 'drive'])],
});
