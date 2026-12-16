import type { Blueprint, Kind, Part } from '../machine.ts';

const rotor = (id: string, kind: Kind, x: number, z: number): Part => ({
  id,
  kind,
  x,
  z,
  y: 400,
  a: 0,
  q: [0, Math.SQRT1_2, 0, Math.SQRT1_2],
});

export const transmissionFixture: Blueprint = {
  space: 'spatial',
  parts: [
    { id: 'clock', kind: 'clock', x: 120, y: 120, z: 60, a: 0 },
    rotor('motor', 'switchedGear', 400, 0),
    rotor('transfer', 'gearLarge', 400, 80),
    rotor('gear', 'gearSmall', 400, 152),
    rotor('driver-pulley', 'switchedPulley', 590, 0),
    rotor('pulley', 'pulleyLarge', 590, 140),
  ],
  links: [
    { id: 'gear-power', from: 'clock', to: 'motor', length: 0, type: 'wire' },
    { id: 'pulley-power', from: 'clock', to: 'driver-pulley', length: 0, type: 'wire' },
    { id: 'gear-mesh', from: 'motor', to: 'transfer', length: 80, type: 'gear' },
    { id: 'gear-train', from: 'transfer', to: 'gear', length: 72, type: 'gear' },
    { id: 'belt', from: 'driver-pulley', to: 'pulley', length: 140, type: 'belt' },
  ],
};
