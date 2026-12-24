import type { Blueprint, Kind } from '../machine.ts';
import type { Quat } from '../machine-space.ts';

export const BALLAST_KINDS = [
  'offsetWeightLeft',
  'offsetWeightRight',
  'lightCounterLever',
  'heavyCounterLever',
  'reverseCounterLever',
  'shortPendulum',
  'longPendulum',
  'heavyPendulum',
] as const satisfies readonly Kind[];

// Tilt around world y, so the hinge axis leaves the screen plane.
export const BALLAST_POSE: Quat = [0, 0.2, 0, Math.sqrt(0.96)];

export const ballastFixture: Blueprint = {
  space: 'spatial',
  parts: [
    { id: 'floor', kind: 'beam', x: 200, y: 500, z: 40, a: 0 },
    { id: 'cargo', kind: 'offsetWeightRight', x: 200, y: 420, z: 40, a: 0, q: BALLAST_POSE },
    { id: 'lever', kind: 'heavyCounterLever', x: 480, y: 300, z: 60, a: 0, q: BALLAST_POSE },
    { id: 'pendulum', kind: 'longPendulum', x: 760, y: 300, z: 80, a: 0, q: BALLAST_POSE },
  ],
  links: [],
};
