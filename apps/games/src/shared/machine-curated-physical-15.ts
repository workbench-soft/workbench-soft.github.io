import { physical, p, delivery, touch } from './machine-curated-physical-builder.ts';

export const PHYSICAL_15 = physical(
  {
    chapter: 4,
    difficulty: 'Inventor',
    concepts: ['powered-contact', 'forbidden-contact', 'clearance', 'capture'],
    estimateMinutes: 8,
    twist: 'A successful landing must also preserve clearance from an explicitly forbidden overhead fixture.',
    hints: [
      'A tall arc may reach the receiver but still strike the forbidden roof.',
      'Intercept the ball on the lower wheel edge and keep the landing bay beneath the roof.',
      'Place the hamster wheel at (480, 300). Place the impact cushion at (650, 430). Place the wall at (705, 380). Run the machine.',
    ],
    alternatives: ['Both cushion-first and stop-first landings remain valid if the roof is never touched.'],
    forbidden: ['Every contact with the overhead platform invalidates the delivery.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Hamster under the bridge',
    description:
      'Redirect the ball beneath the overhead platform, then touch the cushion and stop below 35 pixels per second. Any contact with the overhead platform invalidates the run.',
    parts: [p('challenge-ball', 'ball', 520, 110), p('challenge-roof', 'longBeam', 720, 260)],
    goals: [
      delivery('challenge-ball', 650, 396, ['role-wheel', 'role-catch'], {
        maxSpeed: 35,
        evidence: {
          schemaVersion: 1,
          alternatives: [
            [touch('challenge-ball', 'role-catch'), touch('challenge-ball', 'role-stop')],
            [touch('challenge-ball', 'role-stop'), touch('challenge-ball', 'role-catch')],
          ],
          forbidden: [touch('challenge-ball', 'challenge-roof')],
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
