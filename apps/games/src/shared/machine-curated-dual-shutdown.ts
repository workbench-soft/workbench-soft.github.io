import { circuit } from './machine-curated-circuit-builder.ts';
import { stage, wheel, high, low, stopGoal, on, notes } from './machine-curated-circuit-tools.ts';

export const DUAL_SHUTDOWN = circuit({
  title: 'Wait for both shutdown keys',
  description:
    'Start immediately. Two independent delays provide shutdown keys after six and twenty-one ticks; stop only after both arrive.',
  metadata: notes(
    8,
    'Engineer',
    5,
    ['nand', 'parallel-delays', 'two-key-stop'],
    'The first shutdown key alone must not stop the wheel; the second closes the interlock.',
    [
      'Running is allowed until both independent shutdown conditions are true.',
      'Send the supply through both timers, then combine their outputs with NAND.',
      'Wire ON to Timer 0.1 s and Delay relay 0.35 s. Feed both outputs to NAND and NAND to the wheel.',
    ],
  ),
  locked: [on(), wheel()],
  stages: [
    stage('early', 'timerFast', 300, 100),
    stage('late', 'timer', 300, 250),
    stage('interlock', 'nandGate', 520, 160),
  ],
  connections: [
    ['on', 'early'],
    ['on', 'late'],
    ['early', 'interlock'],
    ['late', 'interlock'],
    ['interlock', 'wheel'],
  ],
  goals: [
    stopGoal('wheel', [
      { ...high('interlock', 'wheel', 1, 21), maxDuration: 21 },
      high('early', 'interlock', 7),
      low('interlock', 'wheel', 22),
    ]),
  ],
});
