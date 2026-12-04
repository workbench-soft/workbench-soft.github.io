import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, wheel, high, spinGoal, notes } from './machine-curated-circuit-tools.ts';

export const COMPLEMENTARY_SUPPLY = circuit({
  title: 'A supply with no gaps',
  description:
    'Keep the wheel powered for ninety consecutive ticks using a clock and its opposite phase. Neither half alone is enough.',
  metadata: notes(
    8,
    'Engineer',
    5,
    ['or', 'inversion', 'continuous-supply'],
    'Complementary branches must cover each other’s low intervals to form a continuous supply.',
    [
      'Every clock high is followed by a low. A complementary branch can fill that gap.',
      'Merge the original clock with an inverted copy, preserving both branches.',
      'Wire clock to NOT and OR, NOT to OR, then OR to the wheel. It must remain high through tick 90.',
    ],
  ),
  locked: [fixed('clock', 'clock'), wheel()],
  stages: [stage('opposite', 'notGate', 300, 240), stage('either', 'orGate', 500)],
  connections: [
    ['clock', 'opposite'],
    ['clock', 'either'],
    ['opposite', 'either'],
    ['either', 'wheel'],
  ],
  goals: [spinGoal('wheel', [high('either', 'wheel', 1, 90)])],
});
