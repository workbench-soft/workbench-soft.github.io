import { physical, p, delivery, touch, sequence } from './machine-curated-physical-builder.ts';

export const PHYSICAL_09 = physical(
  {
    chapter: 3,
    difficulty: 'Engineer',
    concepts: ['counterweight', 'lever-launch', 'ordered-impact'],
    estimateMinutes: 7,
    twist: 'A heavier delayed load launches an already-supported lighter payload.',
    hints: [
      'The falling weight can trade its downward motion for the ball’s upward motion.',
      'Put the long seesaw below both payloads, with the lighter ball on one arm and the iron weight on the other.',
      'Place the long seesaw at (480, 300). Run the machine.',
    ],
    alternatives: ['The seesaw position and angle can vary inside the tested window.'],
    forbidden: ['An upward crossing before the weight strikes the seesaw cannot win.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Counterweight catapult',
    description:
      'The ball must first rest on the seesaw; the falling iron weight must then strike it and launch the ball upward into the receiver.',
    parts: [p('challenge-ball', 'ball', 570, 250), p('challenge-weight', 'weight', 400, 100)],
    goals: [
      delivery('challenge-ball', 600, 240, ['role-seesaw'], {
        motion: 'up',
        evidence: sequence(touch('challenge-ball', 'role-seesaw'), touch('challenge-weight', 'role-seesaw')),
      }),
    ],
    solution: [p('solution-seesaw', 'seesaw', 480, 300)],
  },
);
