import { physical, p, delivery, touch, sequence } from './machine-curated-physical-builder.ts';

export const PHYSICAL_17 = physical(
  {
    chapter: 4,
    difficulty: 'Engineer',
    concepts: ['parallel-routes', 'arrival-order', 'accumulated-checkpoints'],
    estimateMinutes: 7,
    twist: 'Two powered routes preserve a required ordering created by different drop heights.',
    hints: [
      'Both balls need their own powered contact, but the contacts should not be simultaneous.',
      'Centre a wheel below and left of each falling ball; keep the two routes independent.',
      'Place the hamster wheel at (280, 300). Place the hamster wheel at (680, 300). Run the machine.',
    ],
    alternatives: ['Each wheel accepts independent position and angle changes inside its role area.'],
    forbidden: ['One wheel cannot substitute for both designated contacts or reverse their order.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Twin wheel arrivals',
    description:
      'Redirect both falling balls with their own hamster wheels. The second wheel contact must occur at least eight ticks after the first.',
    parts: [p('challenge-first', 'ball', 320, 110), p('challenge-second', 'ball', 720, 30)],
    goals: [
      delivery('challenge-first', 374, 344, ['role-first']),
      delivery('challenge-second', 774, 344, ['role-second'], {
        evidence: sequence(touch('challenge-first', 'role-first'), {
          ...touch('challenge-second', 'role-second'),
          minDelay: 8,
        }),
      }),
    ],
    solution: [p('solution-first', 'hamster', 280, 300), p('solution-second', 'hamster', 680, 300)],
    limits: { completion: 'accumulate' },
  },
);
