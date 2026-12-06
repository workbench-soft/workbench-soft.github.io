import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, wheel, high, low, stopGoal, notes } from './machine-curated-circuit-tools.ts';

export const DELAYED_RELEASE = circuit({
  title: 'A calm shutdown',
  description:
    'Run during the clock’s quiet half, smoothing both changes for six samples. The wheel must run from tick 36 through 65 and stop at 66.',
  metadata: notes(
    7,
    'Engineer',
    5,
    ['inversion', 'debounce', 'falling-edge'],
    'Debouncing the inverted clock delays shutdown as well as startup without changing pulse width.',
    [
      'An inverter selects the quiet half of a clock. A debouncer waits for stable new input.',
      'Invert first, then debounce; the wheel should continue briefly after the clock becomes high again.',
      'Connect clock to NOT, NOT to Debounce, and Debounce to the wheel. Run through tick 66.',
    ],
  ),
  locked: [fixed('clock', 'clock'), wheel()],
  stages: [stage('invert', 'notGate', 300), stage('smooth', 'debounce', 500)],
  connections: [
    ['clock', 'invert'],
    ['invert', 'smooth'],
    ['smooth', 'wheel'],
  ],
  goals: [stopGoal('wheel', [{ ...high('smooth', 'wheel', 36, 30), maxDuration: 30 }, low('smooth', 'wheel', 66)])],
});
