import { physical, p, sequence } from './machine-curated-physical-builder.ts';

export const PHYSICAL_29 = physical(
  {
    chapter: 6,
    difficulty: 'Engineer',
    concepts: ['belt-relay', 'intermediate-stage', 'sustained-load'],
    estimateMinutes: 7,
    twist: 'The final speed must come through a particular intermediate pulley and a sustained loaded belt.',
    hints: [
      'The intermediate pulley carries the route without changing the final motor-to-receiver ratio.',
      'Connect the motor to the intermediate pulley, then connect that pulley to the compact receiver.',
      'Place the large pulley at (500, 300). Connect motor pulley to large pulley, then large pulley to compact pulley (32 px). Run the machine.',
    ],
    alternatives: ['The intermediate pulley can move within the tested range while keeping both belts valid.'],
    forbidden: ['A direct motor-to-receiver belt that skips the intermediate stage is rejected.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Two stage belt delivery',
    description:
      'Relay power through the large intermediate pulley to the compact receiver. Reach 5.8 radians per second with at least 20 consecutive ticks of load on the final belt.',
    parts: [p('challenge-drive', 'pulleyDrive', 300, 300), p('challenge-receiver', 'pulleyCompact', 700, 300)],
    goals: [
      {
        kind: 'spin',
        id: 'challenge-receiver',
        x: 700,
        y: 300,
        spin: -5.8,
        viaIds: ['challenge-drive', 'role-idler'],
        evidence: sequence({
          type: 'transmission-load',
          sourceId: 'role-idler',
          targetId: 'challenge-receiver',
          sourcePort: 'axle',
          targetPort: 'axle',
          minDuration: 20,
        }),
      },
    ],
    solution: [p('solution-idler', 'pulleyLarge', 500, 300)],
    links: [
      ['challenge-drive', 'solution-idler'],
      ['solution-idler', 'challenge-receiver'],
    ],
    limits: { transmissions: 2 },
  },
);
