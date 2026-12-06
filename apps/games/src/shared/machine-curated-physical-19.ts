import { physical, p, delivery } from './machine-curated-physical-builder.ts';

export const PHYSICAL_19 = physical(
  {
    chapter: 5,
    difficulty: 'Engineer',
    concepts: ['powered-transport', 'free-flight', 'dissipation'],
    estimateMinutes: 6,
    twist: 'A powered runout must end in a low-speed unpowered landing.',
    hints: [
      'The belt should release the crate before the padded receiver.',
      'Catch the crate beyond the moving belt’s far end rather than trapping it on the belt.',
      'Place the conveyor belt at (455, 301). Place the impact cushion at (640, 400). Run the machine.',
    ],
    alternatives: ['Both belt and catcher may vary within the tested placement window.'],
    forbidden: ['A delivery without both belt and cushion contact, or above the speed limit, cannot win.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Conveyor to soft dock',
    description:
      'Carry the crate along the conveyor, let it leave the belt, and catch it on the cushion below 35 pixels per second.',
    parts: [p('challenge-crate', 'crate', 385, 125)],
    goals: [delivery('challenge-crate', 640, 364, ['role-belt', 'role-catch'], { maxSpeed: 35 })],
    solution: [p('solution-belt', 'conveyor', 455, 301), p('solution-catch', 'cushion', 640, 400)],
  },
);
