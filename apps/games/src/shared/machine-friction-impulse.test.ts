import { describe, expect, it } from 'vitest';
import { STEP } from './machine.ts';
import { accumulatedFrictionImpulse } from './machine-friction-impulse.ts';

const energy = (inertia: number, omega: number) => (inertia * omega * omega) / 2;
type Shaft = { inertia: number; omega: number; torque?: number };
function frictionImpulse(a: Shaft, b: Shaft, ratio: number, dt: number) {
  const limit = dt * Math.min(a.torque ?? Infinity, (b.torque ?? Infinity) / Math.abs(ratio));
  return accumulatedFrictionImpulse(a.omega + ratio * b.omega, 1 / a.inertia + ratio ** 2 / b.inertia, limit);
}

describe('W03 passive friction impulse', () => {
  it.each([-4, -2, -1, -0.5, -0.25])('caps both shaft torques for belt ratio %s', (ratio) => {
    const a = { inertia: 2, omega: 20, torque: 24 };
    const b = { inertia: 3, omega: -20, torque: 4 };
    const impulse = frictionImpulse(a, b, ratio, STEP);
    expect(Math.abs(impulse / STEP)).toBeLessThanOrEqual(a.torque);
    expect(Math.abs((ratio * impulse) / STEP)).toBeLessThanOrEqual(b.torque);
    expect(Math.abs(impulse)).toBeCloseTo(STEP * Math.min(a.torque, b.torque / Math.abs(ratio)), 12);
    expect(frictionImpulse(b, a, 1 / ratio, STEP)).toBeCloseTo(ratio * impulse, 12);
  });

  it('conserves momentum at equal radii and never overshoots matched rim speeds', () => {
    const a = { inertia: 2, omega: 3, torque: 120 };
    const b = { inertia: 1, omega: 2.9 };
    const impulse = frictionImpulse(a, b, -1, STEP);
    const afterA = a.omega + impulse / a.inertia;
    const afterB = b.omega - impulse / b.inertia;
    expect(afterA).toBeCloseTo(afterB, 12);
    expect(a.inertia * afterA + b.inertia * afterB).toBeCloseTo(a.inertia * a.omega + b.inertia * b.omega, 12);
  });

  it('dissipates energy across bounded inertias, directions, ratios and profile limits', () => {
    for (let i = 0; i < 600; i++) {
      const a = { inertia: 0.05 + (i % 17) / 3, omega: 20 * Math.sin(i), torque: 0.5 + (i % 120) };
      const b = { inertia: 0.08 + (i % 23) / 4, omega: 20 * Math.cos(i), torque: 0.5 + (i % 24) };
      const ratio = -[0.25, 0.5, 1, 2, 4][i % 5];
      const impulse = frictionImpulse(a, b, ratio, STEP);
      const before = energy(a.inertia, a.omega) + energy(b.inertia, b.omega);
      const after =
        energy(a.inertia, a.omega + impulse / a.inertia) + energy(b.inertia, b.omega + (ratio * impulse) / b.inertia);
      expect(after).toBeLessThanOrEqual(before + 1e-10);
    }
  });

  it('caps the accumulated impulse across repeated solver iterations', () => {
    let impulse = 0;
    for (let i = 0; i < 8; i++) impulse = accumulatedFrictionImpulse(20, 1, 4 * STEP, impulse);
    expect(impulse).toBe(-4 * STEP);
    expect(accumulatedFrictionImpulse(-20, 1, 4 * STEP, impulse)).toBe(4 * STEP);
  });

  it('rejects invalid solver values instead of allowing unbounded impulses', () => {
    for (const [speed, inverse, limit, previous] of [
      [Infinity, 1, 1, 0],
      [3, 0, 1, 0],
      [3, NaN, 1, 0],
      [3, 1, -1, 0],
      [3, 1, Infinity, 0],
      [3, 1, 1, NaN],
    ]) {
      expect(accumulatedFrictionImpulse(speed, inverse, limit, previous)).toBe(0);
    }
  });
});
