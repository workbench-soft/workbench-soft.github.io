import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, wheel, high, spinGoal, notes } from './machine-curated-circuit-tools.ts';

export const MESSAGE_MEMORY = circuit({
  title: 'Store yesterday’s edge',
  description:
    'Capture a one-tick rising-edge message, delay it by one simulation tick, then remember it through the clock’s quiet half.',
  metadata: notes(
    7,
    'Inventor',
    6,
    ['edge-detection', 'tick-register', 'memory'],
    'A one-tick event crosses a register boundary before it becomes persistent state.',
    [
      'The register remembers a sampled input, while a toggle remembers that an event happened.',
      'Make a one-tick pulse, pass it through the register, then latch the delayed event.',
      'Wire clock → Rising edge detector → Tick register → Toggle latch → wheel. The wheel starts at tick 2 and stays on through tick 60.',
    ],
  ),
  locked: [fixed('clock', 'clock'), wheel('wheel', 840)],
  stages: [
    stage('edge', 'edgeDetector', 280),
    stage('register', 'tickRegister', 460),
    stage('memory', 'toggleLatch', 640),
  ],
  connections: [
    ['clock', 'edge'],
    ['edge', 'register'],
    ['register', 'memory'],
    ['memory', 'wheel'],
  ],
  goals: [
    spinGoal('wheel', [high('edge', 'register', 1), { ...high('memory', 'wheel', 2, 59), minDelay: 1, maxDelay: 1 }]),
  ],
});
