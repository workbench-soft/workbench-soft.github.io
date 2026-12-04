import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, wheel, high, low, stopGoal, notes } from './machine-curated-circuit-tools.ts';

export const CLOCK_PAUSE = circuit({
  title: 'Clockwork pause',
  description:
    'Wait six ticks after a clock pulse begins, run the wheel for the remaining 24 ticks, then stop it automatically.',
  metadata: notes(
    7,
    'Apprentice',
    4,
    ['clock', 'delay', 'automatic-stop'],
    'A continuous-input delay shortens each clock pulse instead of shifting its falling edge.',
    [
      'A delay relay needs uninterrupted power and releases immediately when that power disappears.',
      'Put the short timer between the clock and the wheel; watch the delayed start and immediate stop.',
      'Connect clock OUT to the 0.1-second timer, then timer OUT to the wheel. Run through tick 31.',
    ],
  ),
  locked: [fixed('clock', 'clock'), wheel()],
  stages: [stage('delay', 'timerFast')],
  connections: [
    ['clock', 'delay'],
    ['delay', 'wheel'],
  ],
  goals: [stopGoal('wheel', [{ ...high('delay', 'wheel', 7, 24), maxDuration: 24 }, low('delay', 'wheel', 31)])],
});
