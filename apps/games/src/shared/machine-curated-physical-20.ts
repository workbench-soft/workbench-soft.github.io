import { physical, p, delivery } from './machine-curated-physical-builder.ts';

export const PHYSICAL_20 = physical(
  {
    chapter: 5,
    difficulty: 'Engineer',
    concepts: ['conveyor-handoff', 'height-transition', 'ordered-route'],
    estimateMinutes: 6,
    twist: 'A crate must transfer between two separated moving surfaces without bypassing either stage.',
    hints: [
      'The first belt should deliver onto the second belt, not directly into the receiver.',
      'Put the second belt below and slightly beyond the first belt’s exit.',
      'Place the conveyor belt at (370, 301). Place the conveyor belt at (555, 396). Run the machine.',
    ],
    alternatives: ['Each conveyor accepts independent placement and angle changes within its role area.'],
    forbidden: ['Direct delivery from the first conveyor skips a required stage.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Belt transfer with descending stage',
    description:
      'Move the crate along the upper conveyor, transfer it onto the lower conveyor, and reach the final receiver after both contacts in order.',
    parts: [p('challenge-crate', 'crate', 300, 125)],
    goals: [delivery('challenge-crate', 600, 360, ['role-first', 'role-second'])],
    solution: [p('solution-first', 'conveyor', 370, 301), p('solution-second', 'conveyor', 555, 396)],
    limits: { completion: 'accumulate' },
  },
);
