import { physical, p } from './machine-curated-physical-builder.ts';

export const PHYSICAL_28 = physical(
  {
    chapter: 6,
    difficulty: 'Engineer',
    concepts: ['belt-branch', 'ratio', 'parallel-goals'],
    estimateMinutes: 6,
    twist: 'One belt drive creates a simultaneous slow output and fast output without reversing either.',
    hints: [
      'Belts retain direction while pulley diameter determines speed.',
      'Place the motor far enough from both receivers to fit two belts, then connect each output.',
      'Place the motor pulley at (420, 340). Connect motor pulley to large reduction pulley (128 px), then motor pulley to compact pulley (32 px). Run the machine.',
    ],
    alternatives: ['Motor position and angle changes inside the tested window preserve both ratios.'],
    forbidden: ['Driving just one receiver or reversing an output does not satisfy the pair.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Belt branching speed pair',
    description:
      'Drive the giant and compact pulleys together from one motor. Both must rotate with the motor, above 1.4 and 5.8 radians per second respectively.',
    parts: [p('challenge-large', 'pulleyGiant', 650, 250), p('challenge-fast', 'pulleyCompact', 650, 430)],
    goals: [
      { kind: 'spin', id: 'challenge-large', x: 650, y: 250, spin: -1.4 },
      { kind: 'spin', id: 'challenge-fast', x: 650, y: 430, spin: -5.8 },
    ],
    solution: [p('solution-drive', 'pulleyDrive', 420, 340)],
    links: [
      ['solution-drive', 'challenge-large'],
      ['solution-drive', 'challenge-fast'],
    ],
    limits: { transmissions: 2 },
  },
);
