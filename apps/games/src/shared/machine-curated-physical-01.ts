import { physical, p } from './machine-curated-physical-builder.ts';

export const PHYSICAL_01 = physical(
  {
    chapter: 1,
    difficulty: 'Foundation',
    concepts: ['slope-handoff', 'ordered-contacts'],
    estimateMinutes: 4,
    twist: 'Join two slopes without launching the ball past the second surface.',
    hints: [
      'A rolling ball needs a continuous downhill route.',
      'Match the slope directions and overlap their usable ends without a step.',
      'Place the ramp at (220, 220) at 26 degrees. Place the ramp at (348, 282) at 26 degrees. Run the machine.',
    ],
    alternatives: ['Any ramp positions and angles count if the ball contacts both distinct ramps and reaches the receiver.'],
    forbidden: ['Skipping either ramp contact cannot complete the delivery.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Continuous downhill handoff',
    description:
      'Guide the brass ball across both ramps in order and into the lower receiver. Neither ramp may be skipped.',
    parts: [p('challenge-ball', 'ball', 210, 132)],
    goals: [{ kind: 'deliver', id: 'challenge-ball', x: 395, y: 277, via: ['ramp', 'ramp'] }],
    bindRoles: false,
    solution: [p('solution-entry', 'ramp', 220, 220, 0.45), p('solution-exit', 'ramp', 348, 282, 0.45)],
  },
);
