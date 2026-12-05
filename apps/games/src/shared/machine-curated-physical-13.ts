import { physical, p, delivery, touch } from './machine-curated-physical-builder.ts';

export const PHYSICAL_13 = physical(
  {
    chapter: 4,
    difficulty: 'Engineer',
    concepts: ['powered-contact', 'capture', 'speed-limit'],
    estimateMinutes: 6,
    twist: 'The wheel supplies sideways motion that a separate stop must remove.',
    hints: [
      'The spinning edge should meet the ball off-centre.',
      'Catch the departing ball to the right and close the far edge so it cannot roll out.',
      'Place the hamster wheel at (480, 300). Place the impact cushion at (650, 430). Place the wall at (705, 380). Run the machine.',
    ],
    alternatives: ['The catcher and stop may be struck in either order.'],
    forbidden: ['A direct fall into the receiver without powered wheel contact cannot win.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Hamster soft return',
    description:
      'Redirect the brass ball with the hamster wheel, then touch the padded catcher and end stop below 35 pixels per second.',
    parts: [p('challenge-ball', 'ball', 520, 110)],
    goals: [
      delivery('challenge-ball', 650, 396, ['role-wheel', 'role-catch'], {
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
      p('solution-wheel', 'hamster', 480, 300),
      p('solution-catch', 'cushion', 650, 430),
      p('solution-stop', 'wall', 705, 380),
    ],
  },
);
