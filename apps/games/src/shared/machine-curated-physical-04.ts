import { physical, p, delivery, touch } from './machine-curated-physical-builder.ts';

export const PHYSICAL_04 = physical(
  {
    chapter: 2,
    difficulty: 'Inventor',
    concepts: ['bank-rebound', 'impact-braking', 'enclosure'],
    estimateMinutes: 8,
    twist: 'A fast inclined rebound must enter a two-sided catcher instead of escaping.',
    hints: [
      'The bouncer changes direction but preserves considerable speed.',
      'Send the arc above the near wall and use the far wall and cushion to absorb the landing.',
      'Place the bouncer at (480, 300) at 37 degrees. Place the impact cushion at (720, 450). Place the wall at (775, 350). Place the wall at (665, 400). Run the machine.',
    ],
    alternatives: ['The ball may strike the far stop before the cushion, or the cushion before the stop.'],
    forbidden: ['Missing the bouncer, cushion, stop, or low-speed receiver is not a valid finish.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Rebound and brake',
    description:
      'Bank the ball off the bouncer and trap it in the padded bay below 35 pixels per second. Touch both the cushion and the far stop.',
    parts: [p('challenge-ball', 'ball', 480, 110)],
    goals: [
      delivery('challenge-ball', 720, 416, ['role-bank', 'role-catch'], {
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
      p('solution-bank', 'bumper', 480, 300, 0.65),
      p('solution-catch', 'cushion', 720, 450),
      p('solution-stop', 'wall', 775, 350),
      p('solution-left', 'wall', 665, 400),
    ],
  },
);
