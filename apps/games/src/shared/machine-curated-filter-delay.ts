import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, wheel, high, low, stopGoal, notes } from './machine-curated-circuit-tools.ts';

export const FILTER_DELAY = circuit({
  title: 'Stable before ready',
  description:
    'First demand six stable input samples, then wait another six ticks before starting. Stop only after the filtered input falls.',
  metadata: notes(
    7,
    'Engineer',
    5,
    ['debounce', 'continuous-delay', 'signal-order'],
    'Filtering before a timer shifts the release time; swapping the stages produces a different timing contract.',
    [
      'A debouncer and timer handle falling edges differently, so their order matters.',
      'The debouncer should see the clock first. Use its stable output to start the timer.',
      'Wire clock → Debounce → Timer 0.1 s → wheel. The required high interval is ticks 12–35, then stop at 36.',
    ],
  ),
  locked: [fixed('clock', 'clock'), wheel()],
  stages: [stage('smooth', 'debounce', 300), stage('delay', 'timerFast', 500)],
  connections: [
    ['clock', 'smooth'],
    ['smooth', 'delay'],
    ['delay', 'wheel'],
  ],
  goals: [stopGoal('wheel', [{ ...high('delay', 'wheel', 12, 24), maxDuration: 24 }, low('delay', 'wheel', 36)])],
});
