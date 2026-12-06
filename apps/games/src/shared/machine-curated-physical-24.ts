import { physical, p, delivery } from './machine-curated-physical-builder.ts';

export const PHYSICAL_24 = physical(
  {
    chapter: 6,
    difficulty: 'Inventor',
    concepts: ['counterweight-hoist', 'travel-stop', 'accumulated-checkpoints'],
    estimateMinutes: 8,
    twist: 'Braking the descending counterweight sets the useful travel of the ascending load.',
    hints: [
      'Both loads share one cable constraint, so stopping one also stops the other.',
      'Suspend each load from its own hoist side and place the cushion beneath the falling iron weight.',
      'Place the counterweight lifting block at (480, 100). Place the impact cushion at (432, 430). Connect counterweight lifting block to iron weight, then counterweight lifting block to brass ball. Run the machine.',
    ],
    alternatives: ['Small hoist and cushion adjustments preserve both checkpoints.'],
    forbidden: ['An incomplete hoist, missing rope, or uncaught counterweight cannot win.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Hoist counterweight brake',
    description:
      'Use the iron counterweight to lift the brass ball through its upper receiver. Then settle the counterweight on the cushion below 35 pixels per second.',
    parts: [p('challenge-weight', 'weight', 432, 300), p('challenge-ball', 'ball', 528, 300)],
    goals: [
      { kind: 'deliver', id: 'challenge-ball', x: 528, y: 220, motion: 'up' },
      delivery('challenge-weight', 432, 392, ['role-catch'], { maxSpeed: 35 }),
    ],
    solution: [p('solution-hoist', 'liftingBlock', 480, 100), p('solution-catch', 'cushion', 432, 430)],
    links: [
      ['solution-hoist', 'challenge-weight'],
      ['solution-hoist', 'challenge-ball'],
    ],
    limits: { ropes: 2, completion: 'accumulate' },
  },
);
