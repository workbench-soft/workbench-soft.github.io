import { describe, expect, it } from 'vitest';
import { PARTS } from './machine.ts';
import { BALLOON_PROFILE, balloonForce, validBuoyancy } from './machine-balloon-profile.ts';
import { physicalSpecError } from './machine-physical-parameters.ts';

describe('Balloon force bounds', () => {
  it('bounds lift plus drag and rejects invalid force profiles', () => {
    expect(balloonForce(BALLOON_PROFILE, 0, 0).x).toBeCloseTo(0);
    expect(balloonForce(BALLOON_PROFILE, 0, 0).y).toBe(-12);
    for (const velocity of [1, 50, 1000, Number.MAX_VALUE]) {
      const force = balloonForce(BALLOON_PROFILE, velocity, -velocity);
      expect(force.x).toBeLessThan(0);
      expect(Math.hypot(force.x, force.y)).toBeLessThanOrEqual(24.000001);
    }
    for (const profile of [
      { ...BALLOON_PROFILE, lift: NaN },
      { ...BALLOON_PROFILE, drag: 0 },
      { ...BALLOON_PROFILE, maxForce: 11 },
      { ...BALLOON_PROFILE, maxForce: Infinity },
    ]) {
      expect(validBuoyancy(profile)).toBe(false);
      expect(physicalSpecError({ ...PARTS.balloon, buoyancy: profile })).toBe('buoyancy configuration');
    }
    expect(physicalSpecError({ ...PARTS.balloon, fixed: true })).toBe('buoyancy configuration');
  });
});
