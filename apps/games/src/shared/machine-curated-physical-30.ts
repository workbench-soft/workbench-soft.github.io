import { physical, p } from './machine-curated-physical-builder.ts';

export const PHYSICAL_30 = physical(
  {
    chapter: 6,
    difficulty: 'Engineer',
    concepts: ['angled-winch', 'obstacle-routing', 'accumulated-checkpoints'],
    estimateMinutes: 7,
    twist: 'A shortening diagonal cable must guide a load through two separated checkpoints around a fixed overhang.',
    hints: [
      'A winch can pull sideways as well as upward when its cable begins at an angle.',
      'Place the winch above and left of the load so the cable draws the ball around the platform edge.',
      'Place the fast cable winch at (400, 100). Connect fast cable winch to brass ball. Run the machine.',
    ],
    alternatives: ['The winch anchor accepts the tested independent placement and rotation changes.'],
    forbidden: ['A missing cable, skipped checkpoint, or excessive speed at the upper receiver cannot win.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Winch around the overhang',
    description:
      'Use the angled winch cable to lift the ball around the platform through both receivers. The upper crossing must be upward and below 120 pixels per second.',
    parts: [p('challenge-ball', 'ball', 480, 350), p('challenge-obstacle', 'beam', 570, 250)],
    goals: [
      { kind: 'deliver', id: 'challenge-ball', x: 430, y: 280, motion: 'up' },
      { kind: 'deliver', id: 'challenge-ball', x: 400, y: 150, motion: 'up', maxSpeed: 120 },
    ],
    solution: [p('solution-winch', 'lightWinch', 400, 100)],
    links: [['solution-winch', 'challenge-ball']],
    limits: { ropes: 1, completion: 'accumulate' },
  },
);
