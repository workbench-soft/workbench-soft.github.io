import { physical, p, touch, sequence } from './machine-curated-physical-builder.ts';

export const PHYSICAL_14 = physical(
  {
    chapter: 4,
    difficulty: 'Apprentice',
    concepts: ['powered-contact', 'impulse-transfer', 'toppling'],
    estimateMinutes: 5,
    twist: 'Powered surface motion must become a collision with a different goal object.',
    hints: [
      'The receiver is the domino, so the ball must carry its motion onward.',
      'Aim the departing ball at the upper portion of the domino from the left.',
      'Place the hamster wheel at (480, 300). Run the machine.',
    ],
    alternatives: ['Small wheel position and angle changes preserve the causal strike.'],
    forbidden: ['A domino that topples before the ball touches the wheel is not accepted.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Hamster domino courier',
    description: 'Use the hamster wheel to send the brass ball into the standing domino and topple it.',
    parts: [
      p('challenge-ball', 'ball', 520, 110),
      p('challenge-domino', 'domino', 650, 390),
      p('challenge-base', 'longBeam', 650, 430),
    ],
    goals: [
      {
        kind: 'topple',
        id: 'challenge-domino',
        x: 650,
        y: 390,
        evidence: sequence(touch('challenge-ball', 'role-wheel'), touch('challenge-ball', 'challenge-domino')),
      },
    ],
    solution: [p('solution-wheel', 'hamster', 480, 300)],
  },
);
