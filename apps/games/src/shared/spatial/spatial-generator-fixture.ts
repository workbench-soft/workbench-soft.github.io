import type { Blueprint, Part } from '../machine.ts';

const rotor = (id: string, kind: Part['kind'], z: number): Part => ({
  id,
  kind,
  x: 400,
  y: 400,
  z,
  a: 0,
  q: [0, Math.SQRT1_2, 0, Math.SQRT1_2],
});

export function generatorFixture(driveSpeed = 3, source: 'manualSwitch' | 'clock' = 'manualSwitch'): Blueprint {
  return {
    space: 'spatial',
    parts: [
      {
        id: 'switch',
        kind: source,
        x: 120,
        y: 120,
        z: 60,
        a: 0,
        ...(source === 'manualSwitch' ? { switchOn: true } : {}),
      },
      { ...rotor('drive', 'switchedPulley', 0), driveSpeed },
      rotor('generator', 'beltGenerator', 140),
      { id: 'wheel', kind: 'switchedWheel', x: 700, y: 400, z: 100, a: 0 },
    ],
    links: [
      { id: 'drive-wire', from: 'switch', to: 'drive', length: 0, type: 'wire' },
      { id: 'belt', from: 'drive', to: 'generator', length: 140, type: 'belt' },
      { id: 'output', from: 'generator', to: 'wheel', length: 0, type: 'wire' },
    ],
  };
}
