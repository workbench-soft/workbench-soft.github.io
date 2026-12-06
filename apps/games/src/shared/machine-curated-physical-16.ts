import { physical, p, delivery, touch } from './machine-curated-physical-builder.ts';

export const PHYSICAL_16 = physical(
  {
    chapter: 4,
    difficulty: 'Inventor',
    concepts: ['powered-contact', 'slope-handoff', 'ordered-route', 'braking'],
    estimateMinutes: 9,
    twist: 'Combine powered redirection, passive rolling and a bounded-speed final catcher in one route.',
    hints: [
      'The wheel begins the journey; gravity should finish the transport.',
      'Put the slope beneath the departing arc and continue its runout into the stopped cushion.',
      'Place the hamster wheel at (480, 300). Place the ramp at (650, 430) at 20 degrees. Place the impact cushion at (760, 524). Place the wall at (815, 474). Run the machine.',
    ],
    alternatives: ['The cushion and end stop may be contacted in either order after the wheel and slope.'],
    forbidden: ['Skipping the wheel or slope, or finishing above the speed limit, is rejected.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Hamster and gravity relay',
    description:
      'Send the ball from the hamster wheel onto the sloped track, then through the cushion and end stop into the receiver below 60 pixels per second.',
    parts: [p('challenge-ball', 'ball', 520, 110)],
    goals: [
      delivery('challenge-ball', 760, 490, ['role-wheel', 'role-track', 'role-catch'], {
        maxSpeed: 60,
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
      p('solution-track', 'ramp', 650, 430, 0.35),
      p('solution-catch', 'cushion', 760, 524),
      p('solution-stop', 'wall', 815, 474),
    ],
  },
);
