import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, wheel, high, low, spinGoal, notes } from './machine-curated-circuit-tools.ts';

export const QUIET_PERMISSION = circuit({
  title: 'Both rooms quiet',
  description:
    'Run the wheel only after the clock becomes quiet and the second, connected input remains OFF for at least twelve ticks.',
  metadata: notes(
    8,
    'Apprentice',
    4,
    ['nor', 'connected-low', 'quiet-window'],
    'An explicitly connected low input and a changing clock jointly grant permission during the quiet phase.',
    [
      'An absent input is not proof that a monitored room is quiet.',
      'Both the clock and the OFF switch must feed a gate that requires two low inputs.',
      'Wire clock and OFF to NOR, then NOR to the wheel. It starts at tick 31; keep both input wires.',
    ],
  ),
  locked: [fixed('clock', 'clock'), fixed('off', 'manualSwitch', 100, 240), wheel()],
  stages: [stage('quiet', 'norGate', 420, 150)],
  connections: [
    ['clock', 'quiet'],
    ['off', 'quiet'],
    ['quiet', 'wheel'],
  ],
  goals: [spinGoal('wheel', [low('off', 'quiet', 1, 12), high('quiet', 'wheel', 31, 12)])],
});
