import { physical, p, delivery, touch } from './machine-curated-physical-builder.ts';

export const PHYSICAL_21 = physical(
  {
    chapter: 5,
    difficulty: 'Inventor',
    concepts: ['field-transport', 'field-exit', 'enclosure', 'braking'],
    estimateMinutes: 8,
    twist: 'A non-contact accelerator must release the payload into a two-sided mechanical catcher.',
    hints: [
      'The magnet gives the steel bearing sideways momentum even after it leaves the field.',
      'Put the padded bay beyond the magnet’s influence and contain both sides of the landing.',
      'Place the electromagnet at (550, 200). Place the impact cushion at (730, 530). Place the wall at (785, 420). Place the wall at (675, 480). Run the machine.',
    ],
    alternatives: ['The cushion and far stop may be reached in either order.'],
    forbidden: ['A bearing that never experiences the magnetic field cannot complete the route.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Magnetic catch and release',
    description:
      'Pull the steel bearing sideways with the magnet, then catch it outside the field on the cushion and end stop below 35 pixels per second.',
    parts: [p('challenge-metal', 'steel', 400, 150)],
    goals: [
      delivery('challenge-metal', 730, 501, ['role-magnet', 'role-catch'], {
        maxSpeed: 35,
        evidence: {
          schemaVersion: 1,
          alternatives: [
            [touch('challenge-metal', 'role-catch'), touch('challenge-metal', 'role-stop')],
            [touch('challenge-metal', 'role-stop'), touch('challenge-metal', 'role-catch')],
          ],
        },
      }),
    ],
    solution: [
      p('solution-magnet', 'magnet', 550, 200),
      p('solution-catch', 'cushion', 730, 530),
      p('solution-stop', 'wall', 785, 420),
      p('solution-left', 'wall', 675, 480),
    ],
  },
);
