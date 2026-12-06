import { physical, p, delivery } from './machine-curated-physical-builder.ts';

export const PHYSICAL_18 = physical(
  {
    chapter: 5,
    difficulty: 'Apprentice',
    concepts: ['powered-transport', 'incline', 'direction'],
    estimateMinutes: 5,
    twist: 'The belt must overcome the downhill component of gravity while carrying a non-round load.',
    hints: [
      'A rising belt can move a crate against gravity.',
      'Point the moving top surface uphill toward the receiver and start its low end below the crate.',
      'Place the conveyor belt at (455, 301) at -11 degrees. Run the machine.',
    ],
    alternatives: ['Small conveyor shifts and angle changes preserve upward delivery.'],
    forbidden: ['Falling or rolling downward through the receiver cannot count.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Conveyor climbs the slope',
    description: 'Carry the wooden crate uphill on the conveyor and reach the receiver while moving upward.',
    parts: [p('challenge-crate', 'crate', 385, 125)],
    goals: [delivery('challenge-crate', 520, 240, ['role-belt'], { motion: 'up' })],
    solution: [p('solution-belt', 'conveyor', 455, 301, -0.2)],
  },
);
