import { physical, p, delivery } from './machine-curated-physical-builder.ts';

export const PHYSICAL_07 = physical(
  {
    chapter: 2,
    difficulty: 'Engineer',
    concepts: ['angled-launch', 'raised-landing', 'braking'],
    estimateMinutes: 7,
    twist: 'Convert vertical fall into a sideways flight onto a shelf above the launch surface.',
    hints: [
      'Tilt the trampoline to combine upward and sideways motion.',
      'Keep the raised catcher beyond the launch path and close its outer edge.',
      'Place the trampoline at (480, 350) at 9 degrees. Place the impact cushion at (620, 274). Place the wall at (675, 224). Run the machine.',
    ],
    alternatives: ['The trampoline, shelf and stop each accept the tested placement window.'],
    forbidden: ['A direct fall that never touches the trampoline cannot count.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Airborne shelf landing',
    description:
      'Bounce sideways onto the raised cushion and slow below 45 pixels per second inside its receiver. Use the stop to prevent rolling off.',
    parts: [p('challenge-ball', 'ball', 480, 100)],
    goals: [delivery('challenge-ball', 620, 240, ['role-bounce', 'role-shelf'], { maxSpeed: 45 })],
    solution: [
      p('solution-bounce', 'trampoline', 480, 350, 0.15),
      p('solution-shelf', 'cushion', 620, 274),
      p('solution-stop', 'wall', 675, 224),
    ],
  },
);
