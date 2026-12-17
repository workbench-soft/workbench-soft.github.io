import type { Blueprint } from '../machine.ts';
import type { Quat } from '../machine-space.ts';

export type RockerKind = 'impactPanel' | 'rockerSwitch';

// Tilt around world y. The long arm is both to the side and closer in depth.
const pose: Quat = [0, 0.2, 0, Math.sqrt(0.96)];

export function rockerFixture(kind: RockerKind, miss = false): Blueprint {
  const reach = kind === 'impactPanel' ? 37 : 53;
  return {
    space: 'spatial',
    parts: [
      { id: 'panel', kind, x: 480, y: 300, z: 100, a: 0, q: pose },
      { id: 'weight', kind: 'weight', x: 480 + reach, y: 95, z: miss ? 250 : 100 - reach * 0.43, a: 0, q: pose },
      { id: 'wheel', kind: 'switchedWheel', x: 770, y: 260, z: 160, a: 0 },
    ],
    links: [{ id: 'output', from: 'panel', to: 'wheel', length: 0, type: 'wire' }],
  };
}
