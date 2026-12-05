import { physical, p, touch, sequence } from './machine-curated-physical-builder.ts';

export const PHYSICAL_12 = physical(
  {
    chapter: 3,
    difficulty: 'Engineer',
    concepts: ['pendulum', 'rope-constraint', 'impact-toppling'],
    estimateMinutes: 6,
    twist: 'A tension-only rope redirects gravity into a lateral domino strike.',
    hints: [
      'A rope turns falling motion into a sideways swing.',
      'Place the anchor left of the ball and above the domino, then connect the ball before running.',
      'Place the rope anchor at (480, 100). Connect rope anchor to brass ball. Run the machine.',
    ],
    alternatives: ['The anchor can shift within the tested window while keeping a valid rope length.'],
    forbidden: ['A missing rope or a domino that falls without ball contact does not count.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Pendulum domino strike',
    description: 'Suspend the ball from a rope anchor and swing it into the standing domino until the domino topples.',
    parts: [
      p('challenge-ball', 'ball', 680, 100),
      p('challenge-domino', 'domino', 500, 300),
      p('challenge-base', 'longBeam', 470, 340),
    ],
    goals: [
      {
        kind: 'topple',
        id: 'challenge-domino',
        x: 500,
        y: 300,
        evidence: sequence(touch('challenge-ball', 'challenge-domino')),
      },
    ],
    solution: [p('solution-anchor', 'ropeAnchor', 480, 100)],
    links: [['solution-anchor', 'challenge-ball']],
    limits: { ropes: 1 },
  },
);
