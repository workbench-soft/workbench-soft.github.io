import type { Blueprint, Part } from '../machine.ts';

export type ClutchKind = 'beltClutch' | 'lightFrictionClutch' | 'heavyFrictionClutch';

const axle = (id: string, rotor: Part['kind'], z: number): Part => ({
  id,
  kind: rotor,
  x: 400,
  y: 400,
  z,
  a: 0,
  q: [0, Math.SQRT1_2, 0, Math.SQRT1_2],
});

export function clutchFixture(kind: ClutchKind, source: 'clock' | 'manualSwitch' = 'manualSwitch'): Blueprint {
  return {
    space: 'spatial',
    parts: [
      { id: 'switch', kind: source, x: 120, y: 120, z: 60, a: 0 },
      axle('driver', 'pulleyDrive', 0),
      axle('clutch', kind, 125),
      axle('receiver', 'pulleyLarge', 250),
      axle('output', 'pulleySmall', 375),
    ],
    links: [
      { id: 'a', from: 'driver', to: 'clutch', length: 125, type: 'belt' },
      { id: 'b', from: 'clutch', to: 'receiver', length: 125, type: 'belt' },
      { id: 'c', from: 'receiver', to: 'output', length: 125, type: 'belt' },
      { id: 'on', from: 'switch', to: 'clutch', length: 0, type: 'wire' },
    ],
  };
}
