import { physical, p, touch, sequence } from './machine-curated-physical-builder.ts';

export const PHYSICAL_03 = physical(
  {
    chapter: 1,
    difficulty: 'Engineer',
    concepts: ['impulse-relay', 'ordered-contacts', 'toppling'],
    estimateMinutes: 7,
    twist: 'The last domino only counts after the complete four-contact chain.',
    hints: [
      'Each falling domino must hand its impulse to the next.',
      'Aim the ramp at the first domino rather than the last one.',
      'Place the ramp at (430, 220) at 29 degrees. Run the machine.',
    ],
    alternatives: ['Small ramp shifts and rotations preserve the full relay.'],
    forbidden: ['Directly striking the last domino bypasses the required relay.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Three domino relay',
    description:
      'Make the brass ball strike the first domino, which must strike the middle domino, which must topple the last one.',
    parts: [
      p('challenge-ball', 'ball', 380, 100),
      p('challenge-first', 'domino', 550, 270),
      p('challenge-middle', 'domino', 580, 270),
      p('challenge-last', 'domino', 610, 270),
      p('challenge-base', 'longBeam', 580, 310),
    ],
    goals: [
      {
        kind: 'topple',
        id: 'challenge-last',
        x: 610,
        y: 270,
        evidence: sequence(
          touch('challenge-ball', 'role-ramp'),
          touch('challenge-ball', 'challenge-first'),
          touch('challenge-first', 'challenge-middle'),
          touch('challenge-middle', 'challenge-last'),
        ),
      },
    ],
    solution: [p('solution-ramp', 'ramp', 430, 220, 0.5)],
  },
);
