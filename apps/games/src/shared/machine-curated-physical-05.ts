import { physical, p, delivery, touch, sequence } from './machine-curated-physical-builder.ts';

export const PHYSICAL_05 = physical(
  {
    chapter: 2,
    difficulty: 'Apprentice',
    concepts: ['repeated-rebound', 'event-delay', 'accumulated-checkpoints'],
    estimateMinutes: 5,
    twist: 'One trampoline must provide two separate impacts separated by a complete flight.',
    hints: [
      'A single bounce cannot satisfy both checkpoints.',
      'Leave room for the full return flight above the trampoline; the later impact unlocks the lower receiver.',
      'Place the trampoline at (480, 350). Run the machine.',
    ],
    alternatives: ['Small trampoline shifts and rotations preserve the two-impact route.'],
    forbidden: ['A first-pass crossing of the lower receiver cannot replace the delayed second impact.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'One bounce two checkpoints',
    description:
      'Cross the upper receiver while rising, then return to the lower receiver after a second trampoline impact at least 50 ticks later.',
    parts: [p('challenge-ball', 'ball', 480, 100)],
    goals: [
      delivery('challenge-ball', 480, 180, ['role-bounce'], { motion: 'up' }),
      delivery('challenge-ball', 480, 290, ['role-bounce'], {
        evidence: sequence(
          { ...touch('challenge-ball', 'role-bounce'), minTick: 40 },
          { ...touch('challenge-ball', 'role-bounce'), minDelay: 50 },
        ),
      }),
    ],
    solution: [p('solution-bounce', 'trampoline', 480, 350)],
    limits: { completion: 'accumulate' },
  },
);
