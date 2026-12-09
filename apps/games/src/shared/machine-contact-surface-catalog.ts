import { payload, structure, type PartSpec } from './machine-materials.ts';

function springBumper(
  name: string,
  width: number,
  frequency: number,
  damping: number,
  travel: number,
  detail: string,
): PartSpec {
  return {
    ...payload(name, width, 18, '#a5d2c0', false, 1.7, 0.03),
    category: 'Structure',
    compliant: { frequency, damping, travel },
    detail,
  };
}

export const CONTACT_SURFACES = {
  metalPlate: {
    ...structure('Polished metal plate', 130, 14, '#b3c7d9', 0.12, 0.3),
    detail: 'A smooth rigid plate that preserves more sliding speed than the standard steel rail.',
  },
  coatedTrack: {
    ...structure('Cork-coated track', 172, 20, '#d8b78e', 0.85, 0.06),
    detail: 'A high-grip cork coating reduces rebound while offering more grip than bare timber.',
  },
  softStop: {
    ...structure('Foam stop', 42, 100, '#b9a6d4', 0.9, 0.005),
    detail: 'A tall, low-rebound stop catches sideways impacts. Turn it to cushion other approach angles.',
  },
  steelBrake: {
    ...structure('Steel brake pad', 104, 22, '#93a5bd', 1.48, 0.1),
    detail: 'A compact textured metal pad slows sliding cargo with moderate rebound.',
  },
  longBrake: {
    ...structure('Long braking strip', 264, 16, '#8fa391', 1.72, 0.01),
    detail: 'A long, high-friction strip gives heavy cargo more room to slow down.',
  },
  springBumper: springBumper(
    'Spring bumper',
    100,
    4,
    0.25,
    28,
    'The spring-mounted plate compresses under impact and pushes the load back as it returns.',
  ),
  dampedBumper: springBumper(
    'Damped spring bumper',
    144,
    3,
    0.82,
    42,
    'The plate compresses over a longer stroke and damps its return to settle loads.',
  ),
} as const;
