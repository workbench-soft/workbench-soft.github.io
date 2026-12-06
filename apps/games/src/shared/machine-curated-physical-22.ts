import { physical, p, delivery, touch } from './machine-curated-physical-builder.ts';

export const PHYSICAL_22 = physical(
  {
    chapter: 5,
    difficulty: 'Engineer',
    concepts: ['airflow', 'free-flight', 'braking'],
    estimateMinutes: 6,
    twist: 'A directional air impulse must be followed by a passive controlled landing.',
    hints: [
      'Air can provide the sideways motion without touching the ball.',
      'Point the blower across the falling path and catch the ball beyond the airflow.',
      'Place the air blower at (310, 165). Place the impact cushion at (620, 430). Place the wall at (675, 380). Run the machine.',
    ],
    alternatives: ['The catcher and stop may be reached in either order.'],
    forbidden: ['A direct fall without observed blower influence cannot win.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Air assisted landing',
    description:
      'Blow the brass ball sideways, then touch the cushion and end stop inside the receiver below 35 pixels per second.',
    parts: [p('challenge-ball', 'ball', 410, 130)],
    goals: [
      delivery('challenge-ball', 620, 396, ['role-fan', 'role-catch'], {
        maxSpeed: 35,
        evidence: {
          schemaVersion: 1,
          alternatives: [
            [touch('challenge-ball', 'role-catch'), touch('challenge-ball', 'role-stop')],
            [touch('challenge-ball', 'role-stop'), touch('challenge-ball', 'role-catch')],
          ],
        },
      }),
    ],
    solution: [
      p('solution-fan', 'fan', 310, 165),
      p('solution-catch', 'cushion', 620, 430),
      p('solution-stop', 'wall', 675, 380),
    ],
  },
);
