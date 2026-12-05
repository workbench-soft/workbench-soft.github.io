import { physical, p, delivery, touch, sequence } from './machine-curated-physical-builder.ts';

export const PHYSICAL_11 = physical(
  {
    chapter: 3,
    difficulty: 'Apprentice',
    concepts: ['continuous-support', 'bounded-lift', 'duration'],
    estimateMinutes: 5,
    twist: 'A sustained supported lift must replace a brief bounce or collision.',
    hints: [
      'The receiver needs a supported rise, not a momentary impact.',
      'Point the carriage upward under the payload and keep its broad face beneath the ball.',
      'Place the heavy lifting carriage at (480, 300) at -90 degrees. Run the machine.',
    ],
    alternatives: ['Small carriage offsets and rotations retain the continuous-contact lift.'],
    forbidden: ['A short collision or an unsupported upward crossing cannot count.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Rising load above the axle',
    description:
      'Lift the brass ball upward through the receiver after at least 60 consecutive ticks of contact with the lifting carriage.',
    parts: [p('challenge-ball', 'ball', 480, 260)],
    goals: [
      delivery('challenge-ball', 480, 160, ['role-lift'], {
        motion: 'up',
        evidence: sequence({ ...touch('challenge-ball', 'role-lift'), minDuration: 60 }),
      }),
    ],
    solution: [p('solution-lift', 'liftingCarriage', 480, 300, -1.5707963267948966)],
  },
);
