import { physical, p, delivery } from './machine-curated-physical-builder.ts';

export const PHYSICAL_23 = physical(
  {
    chapter: 5,
    difficulty: 'Engineer',
    concepts: ['material-selectivity', 'sorting', 'multiple-payloads'],
    estimateMinutes: 7,
    twist: 'One field separates two materials sharing the same drop column.',
    hints: [
      'Only the steel bearing responds to the magnet.',
      'Keep the magnetic side route clear and catch the unaffected brass ball below its original drop line.',
      'Place the electromagnet at (550, 200). Place the impact cushion at (400, 500). Run the machine.',
    ],
    alternatives: ['Independent magnet and cushion offsets preserve the tested separation.'],
    forbidden: ['Delivering only one material cannot complete the sorting station.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Selective sorting station',
    description:
      'Pull the steel bearing into the side receiver with the magnet while the brass ball falls into the lower cushion below 35 pixels per second. Complete both in one run.',
    parts: [p('challenge-metal', 'steel', 400, 150), p('challenge-brass', 'ball', 400, 40)],
    goals: [
      delivery('challenge-metal', 505, 215, ['role-magnet']),
      delivery('challenge-brass', 400, 466, ['role-catch'], { maxSpeed: 35 }),
    ],
    solution: [p('solution-magnet', 'magnet', 550, 200), p('solution-catch', 'cushion', 400, 500)],
    limits: { completion: 'accumulate' },
  },
);
