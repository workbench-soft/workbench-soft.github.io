import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, wheel, high, low, stopGoal, notes } from './machine-curated-circuit-tools.ts';

export const RESET_PRIORITY = circuit({
  title: 'Reset wins the argument',
  description:
    'SET starts the wheel on the first clock pulse. A delayed RESET must stop it even while SET remains high.',
  metadata: notes(
    8,
    'Engineer',
    5,
    ['set-reset', 'named-ports', 'reset-priority'],
    'Simultaneously high SET and RESET must resolve to OFF after an initial running interval.',
    [
      'The latch has two different inputs. RESET has priority over SET.',
      'Send the clock directly to SET and a delayed copy to RESET.',
      'Connect clock to latch SET and Timer 0.1 s; connect timer to latch RESET and latch OUT to the wheel.',
    ],
  ),
  locked: [fixed('clock', 'clock'), wheel()],
  stages: [stage('delay', 'timerFast', 300, 240), stage('memory', 'setResetLatch', 520)],
  connections: [
    ['clock', 'memory', 'set'],
    ['clock', 'delay'],
    ['delay', 'memory', 'reset'],
    ['memory', 'wheel'],
  ],
  goals: [stopGoal('wheel', [{ ...high('memory', 'wheel', 1, 6), maxDuration: 6 }, low('memory', 'wheel', 7)])],
});
