import { describe, expect, it } from 'vitest';
import { bodies } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { step } from './machine-physics.ts';
import { activeSignals } from './machine-signals.ts';
import { fieldForce, fieldProfile } from './machine-field-force.ts';

describe('W03 impact triggers and field variants', () => {
  it('signals from actual panel deflection and clears when the ballast tips it back', () => {
    const parts = [part('panel', 'impactPanel', 480, 300), part('ball', 'weight', 516, 95)];
    const active = [];
    for (const angle of [0, Math.PI / 60]) {
      const live = bodies({ parts: [{ ...parts[0], a: angle }, parts[1]], links: [] });
      const ticks = [];
      for (let tick = 0; tick < 360; tick++) {
        step(live, []);
        if (activeSignals(live).includes('panel')) ticks.push(tick);
      }
      expect(ticks.length).toBeGreaterThan(0);
      expect(ticks.at(-1)).toBeLessThan(300);
      active.push(ticks[0]);
    }
    expect(active.every((tick) => tick > 15)).toBe(true);
  });

  it('distinguishes jet range and cone, and repels only both declared metal loads', () => {
    const cargo = { mass: 1, speed: 0 };
    const jet = fieldProfile('precisionJet')!;
    const gentle = fieldProfile('gentleFan')!;
    expect(fieldForce(jet, 'ball', 5, 0, 1, 0, cargo)?.x).toBeGreaterThan(20);
    expect(fieldForce(gentle, 'ball', 5, 0, 1, 0, cargo)).toBeUndefined();
    expect(fieldForce(jet, 'ball', 2, 1.5, 1, 0, cargo)).toBeUndefined();
    expect(fieldForce(gentle, 'ball', 2, 1.5, 1, 0, cargo)?.x).toBeGreaterThan(0);
    const repeller = fieldProfile('mixedMetalRepeller')!;
    for (const kind of ['steel', 'weight'] as const)
      expect(fieldForce(repeller, kind, 2, 0, 1, 0, cargo)?.x).toBeGreaterThan(50);
    expect(fieldForce(repeller, 'ball', 2, 0, 1, 0, cargo)).toBeUndefined();
  });
});
