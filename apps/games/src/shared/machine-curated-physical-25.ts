import { physical, p, delivery } from './machine-curated-physical-builder.ts';

export const PHYSICAL_25 = physical(
  {
    chapter: 6,
    difficulty: 'Engineer',
    concepts: ['pendulum', 'damping', 'speed-limit'],
    estimateMinutes: 7,
    twist: 'A bounded swinging load must lose energy through contact rather than merely crossing the target.',
    hints: [
      'The rope gives the ball a fast sideways pass at the bottom of its swing.',
      'Place the cushion near the lowest arc so repeated contact removes the swing’s energy.',
      'Place the rope anchor at (480, 100). Place the impact cushion at (500, 314). Connect rope anchor to brass ball. Run the machine.',
    ],
    alternatives: ['The anchor and cushion each accept independent small position and angle changes.'],
    forbidden: ['A fast first pass or an unconnected free fall cannot complete the dock.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Swing into the padded dock',
    description:
      'Swing the ball on a rope, touch the cushion near the bottom of its arc, and reach the padded receiver below 50 pixels per second.',
    parts: [p('challenge-ball', 'ball', 680, 100)],
    goals: [delivery('challenge-ball', 470, 280, ['role-catch'], { maxSpeed: 50, tolerance: { x: 65, y: 35 } })],
    solution: [p('solution-anchor', 'ropeAnchor', 480, 100), p('solution-catch', 'cushion', 500, 314)],
    links: [['solution-anchor', 'challenge-ball']],
    limits: { ropes: 1 },
  },
);
