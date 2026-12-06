import { physical, p, delivery, touch, sequence } from './machine-curated-physical-builder.ts';

export const PHYSICAL_06 = physical(
  {
    chapter: 2,
    difficulty: 'Engineer',
    concepts: ['shared-resource', 'arrival-order', 'accumulated-checkpoints'],
    estimateMinutes: 6,
    twist: 'One limited surface serves two vertically staggered arrivals without reversing their order.',
    hints: [
      'The different starting heights create a useful time gap.',
      'Centre the trampoline between the two falling paths so both balls reach its flat section.',
      'Place the trampoline at (480, 350). Run the machine.',
    ],
    alternatives: ['The shared trampoline accepts small independent placement and angle changes.'],
    forbidden: ['Reversing the contact order or failing either upward delivery cannot win.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Staggered shared trampoline',
    description:
      'Return both balls upward with one shared trampoline. Within the first 100 ticks, the second ball must contact it at least eight ticks after the first.',
    parts: [p('challenge-first', 'ball', 455, 100), p('challenge-second', 'ball', 505, -20)],
    goals: [
      delivery('challenge-first', 455, 180, ['role-bounce'], { motion: 'up' }),
      delivery('challenge-second', 505, 180, ['role-bounce'], {
        motion: 'up',
        evidence: sequence(touch('challenge-first', 'role-bounce'), {
          ...touch('challenge-second', 'role-bounce'),
          minDelay: 8,
          maxTick: 100,
        }),
      }),
    ],
    solution: [p('solution-bounce', 'trampoline', 480, 350)],
    limits: { completion: 'accumulate' },
  },
);
