import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, wheel, high, spinGoal, notes } from './machine-curated-circuit-tools.ts';

export const COUNT_SETTLE = circuit({
  title: 'Three beats, then settle',
  description:
    'Count three rising clock edges, wait another six uninterrupted ticks, then run the wheel for at least twelve ticks.',
  metadata: notes(
    7,
    'Engineer',
    5,
    ['edge-counting', 'delay', 'ordered-stages'],
    'The settling delay starts only after the third clock edge, not on the first clock pulse.',
    [
      'Counting events and delaying a continuous signal are different operations.',
      'Place the counter before the timer so the short clock pulses cannot repeatedly restart the wait.',
      'Wire clock to Counter 3, counter to Timer 0.1 s, and timer to the wheel. The wheel starts at tick 127.',
    ],
  ),
  locked: [fixed('clock', 'clock'), wheel()],
  stages: [stage('counter', 'counterThree', 300), stage('delay', 'timerFast', 500)],
  connections: [
    ['clock', 'counter'],
    ['counter', 'delay'],
    ['delay', 'wheel'],
  ],
  goals: [
    spinGoal('wheel', [
      high('counter', 'delay', 121),
      { ...high('delay', 'wheel', 127, 12), minDelay: 6, maxDelay: 6 },
    ]),
  ],
});
