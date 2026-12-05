import { physical, p } from './machine-curated-physical-builder.ts';

export const PHYSICAL_26 = physical(
  {
    chapter: 6,
    difficulty: 'Engineer',
    concepts: ['gear-branch', 'ratio', 'parallel-goals'],
    estimateMinutes: 6,
    twist: 'One motor must satisfy two different speed thresholds simultaneously through separate meshes.',
    hints: [
      'A single external mesh reverses direction, and a smaller receiver turns faster.',
      'Mesh the same motor with both receiver gears while preserving both centre distances.',
      'Place the motor gear at (480, 300). Connect motor gear to large gear, then motor gear to small gear. Run the machine.',
    ],
    alternatives: ['The motor centre has a tested placement tolerance within both mesh-spacing limits.'],
    forbidden: ['An unconnected receiver or only one successful speed target cannot win.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Parallel opposite gear outputs',
    description:
      'Use one motor gear to drive both receiver gears opposite to the motor. Reach at least 1.8 radians per second on the large gear and 3.8 on the small gear.',
    parts: [p('challenge-left', 'gearLarge', 400, 300), p('challenge-right', 'gearSmall', 536, 300)],
    goals: [
      { kind: 'spin', id: 'challenge-left', x: 400, y: 300, spin: -1.8 },
      { kind: 'spin', id: 'challenge-right', x: 536, y: 300, spin: -3.8 },
    ],
    solution: [p('solution-drive', 'gearDrive', 480, 300)],
    links: [
      ['solution-drive', 'challenge-left'],
      ['solution-drive', 'challenge-right'],
    ],
    limits: { transmissions: 2 },
  },
);
