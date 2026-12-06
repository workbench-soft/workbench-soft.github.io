import { describe, expect, it } from 'vitest';
import { bodies, PARTS, type Blueprint, type Kind } from './machine.ts';
import { applyEdit } from './machine-commands.ts';
import { step } from './machine-physics.ts';
import { part } from './machine-puzzle-builder.ts';

const cases: [Kind, Kind, number, number][] = [
  ['gearDrive', 'gearPinion', 48, -6],
  ['gearDrive', 'gearGiant', 96, -1.5],
  ['pulleyDrive', 'pulleyCompact', 200, -6],
  ['pulleyDrive', 'pulleyGiant', 200, -1.5],
];

describe('W03 rotor size variants', () => {
  it.each(cases)('%s drives %s at the expected physical ratio', (driver, rotor, distance, spin) => {
    const design: Blueprint = {
      parts: [part('drive', driver, 300, 200), part('rotor', rotor, 300 + distance, 200)],
      links: [],
    };
    expect(PARTS[rotor].w).toBe(Math.abs(spin) === 6 ? 32 : 128);
    expect(applyEdit(design, -1, { t: 'link', from: 'drive', to: 'rotor' }, () => 'ratio')).toBe(true);
    const live = bodies(design);
    for (let i = 0; i < 300; i++) step(live, design.links);
    expect(live[1].spin).toBeCloseTo(spin, 1);
    expect(live[1].x).toBeCloseTo(300 + distance, 1);
    expect(live[1].y).toBeCloseTo(200, 1);
  });
});
