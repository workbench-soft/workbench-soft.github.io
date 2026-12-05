import { physical, p, delivery, touch } from './machine-curated-physical-builder.ts';

export const PHYSICAL_02 = physical(
  {
    chapter: 1,
    difficulty: 'Engineer',
    concepts: ['gravity-runout', 'impact-braking', 'bounded-delivery'],
    estimateMinutes: 6,
    twist: 'Use a slope to gain motion, then remove that motion inside a short landing bay.',
    hints: [
      'Gravity supplies motion; a landing bay must remove it.',
      'Catch the outgoing arc on the cushion and close its far end with the wall.',
      'Place the ramp at (430, 220) at 29 degrees. Place the impact cushion at (620, 400). Place the wall at (675, 350). Run the machine.',
    ],
    alternatives: ['The wall may be reached before or after the first cushion contact.'],
    forbidden: ['A fly-through or delivery that misses the cushion or stop does not count.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Roll then rest',
    description:
      'Roll down the ramp, touch the cushion and end stop, and reach the receiver below 35 pixels per second.',
    parts: [p('challenge-ball', 'ball', 380, 100)],
    goals: [
      delivery('challenge-ball', 620, 366, ['role-slope', 'role-catch'], {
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
      p('solution-slope', 'ramp', 430, 220, 0.5),
      p('solution-catch', 'cushion', 620, 400),
      p('solution-stop', 'wall', 675, 350),
    ],
  },
);
