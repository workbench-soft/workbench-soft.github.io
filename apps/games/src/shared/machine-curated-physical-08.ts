import { physical, p, delivery } from './machine-curated-physical-builder.ts';

export const PHYSICAL_08 = physical(
  {
    chapter: 3,
    difficulty: 'Engineer',
    concepts: ['passive-pivot', 'runout-capture', 'speed-limit'],
    estimateMinutes: 7,
    twist: 'A moving lever chooses the outgoing path; the landing bay must tolerate that motion.',
    hints: [
      'An off-centre load turns a free lever.',
      'Place the axle to the left of the drop and the catcher beneath the departing right-hand path.',
      'Place the pivot lever at (480, 285). Place the impact cushion at (570, 500). Place the wall at (625, 450). Run the machine.',
    ],
    alternatives: ['Independent shifts of the pivot, catcher and stop preserve the tested route.'],
    forbidden: ['Resting in the receiver without both lever and cushion contact does not count.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Lever to cushion',
    description:
      'Let the ball tilt the free lever, then catch it on the cushion below 35 pixels per second. Use the wall to contain the landing.',
    parts: [p('challenge-ball', 'ball', 530, 110)],
    goals: [delivery('challenge-ball', 570, 466, ['role-lever', 'role-catch'], { maxSpeed: 35 })],
    solution: [
      p('solution-lever', 'lever', 480, 285),
      p('solution-catch', 'cushion', 570, 500),
      p('solution-stop', 'wall', 625, 450),
    ],
  },
);
