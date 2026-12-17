import { describe, expect, it, vi } from 'vitest';
import { isOrbitStep, resetOrbit, stepOrbit, type OrbitStep } from './orbit-step.ts';

function camera(orbit = true) {
  return {
    orbit,
    yaw: 0,
    pitch: 0,
    ox: 40,
    oy: 60,
    scale: 1.5,
    velocity: { x: 2, y: 3 },
    invalidate: vi.fn<() => void>(),
  };
}

describe('Discrete camera orbit', () => {
  it.each([
    ['orbit-left', -0.12, 0],
    ['orbit-right', 0.12, 0],
    ['orbit-up', 0, -0.12],
    ['orbit-down', 0, 0.12],
  ] satisfies [OrbitStep, number, number][])('moves %s on one axis, preserving zoom and pan', (action, yaw, pitch) => {
    const s = camera();
    expect(isOrbitStep(action)).toBe(true);
    expect(stepOrbit(s, action)).toBe(true);
    expect(s.yaw).toBeCloseTo(yaw);
    expect(s.pitch).toBeCloseTo(pitch);
    expect(s).toMatchObject({ ox: 40, oy: 60, scale: 1.5, velocity: { x: 0, y: 0 } });
    expect(s.invalidate).toHaveBeenCalledOnce();
  });

  it('uses the existing orbit limits in every direction', () => {
    const s = camera();
    for (let i = 0; i < 20; i++) {
      stepOrbit(s, 'orbit-left');
      stepOrbit(s, 'orbit-up');
    }
    expect(s).toMatchObject({ yaw: -1.15, pitch: -1.05 });
    for (let i = 0; i < 30; i++) {
      stepOrbit(s, 'orbit-right');
      stepOrbit(s, 'orbit-down');
    }
    expect(s).toMatchObject({ yaw: 1.15, pitch: 1.05 });
  });

  it('does not change 2D or recognize an unrelated action', () => {
    const s = camera(false);
    expect(stepOrbit(s, 'orbit-up')).toBe(false);
    expect(s).toMatchObject({ yaw: 0, pitch: 0, velocity: { x: 2, y: 3 } });
    expect(s.invalidate).not.toHaveBeenCalled();
    expect(isOrbitStep('orbit')).toBe(false);
    expect(isOrbitStep('reset-view')).toBe(false);
  });
});

for (const orbit of [true, false]) {
  it(`resets all angles without changing zoom, pan or projection (${orbit})`, () => {
    const s = { ...camera(orbit), yaw: 0.8, pitch: -0.4, roll: 1.2 };
    resetOrbit(s);
    expect(s).toMatchObject({ yaw: 0, pitch: 0, roll: 0, orbit, ox: 40, oy: 60, scale: 1.5 });
    expect(s.velocity).toEqual({ x: 0, y: 0 });
    expect(s.invalidate).toHaveBeenCalledOnce();
  });
}
