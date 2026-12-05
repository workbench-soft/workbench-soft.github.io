import { physical, p, sequence } from './machine-curated-physical-builder.ts';

export const PHYSICAL_27 = physical(
  {
    chapter: 6,
    difficulty: 'Engineer',
    concepts: ['double-reversal', 'reduction', 'sustained-load'],
    estimateMinutes: 7,
    twist: 'Two gear reversals restore direction while the final joint must carry sustained physical load.',
    hints: [
      'Two external meshes reverse rotation twice.',
      'Put the small idler in the gap and connect both mesh pairs; the giant gear reduces the final speed.',
      'Place the small gear at (406, 300). Connect motor gear to small gear, then small gear to large reduction gear (128 px). Run the machine.',
    ],
    alternatives: ['Small idler offsets remain valid inside the measured mesh tolerance.'],
    forbidden: ['A bypass that skips the idler or lacks sustained joint load cannot count.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Gear direction bridge',
    description:
      'Bridge the fixed motor and giant receiver with a small idler. Spin the receiver in the motor direction above 1.4 radians per second while carrying native transmission load for 30 ticks.',
    parts: [p('challenge-drive', 'gearDrive', 350, 300), p('challenge-receiver', 'gearGiant', 494, 300)],
    goals: [
      {
        kind: 'spin',
        id: 'challenge-receiver',
        x: 494,
        y: 300,
        spin: 1.4,
        evidence: sequence({
          type: 'transmission-load',
          sourceId: 'role-idler',
          targetId: 'challenge-receiver',
          sourcePort: 'axle',
          targetPort: 'axle',
          minDuration: 30,
        }),
      },
    ],
    solution: [p('solution-idler', 'gearSmall', 406, 300)],
    links: [
      ['challenge-drive', 'solution-idler'],
      ['solution-idler', 'challenge-receiver'],
    ],
    limits: { transmissions: 2 },
  },
);
