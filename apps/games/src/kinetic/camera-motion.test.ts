import { describe, expect, it } from 'vitest';
import { releaseVelocity } from './camera.ts';
import { advanceCamera } from './camera-motion.ts';

const camera = () => ({
  velocity: { x: 2, y: -2 },
  ox: 10,
  oy: 20,
});

describe('bounded camera inertia', () => {
  it('bounds a fast flick and eventually reaches idle with finite travel', () => {
    expect(
      releaseVelocity(
        [
          { x: 0, y: 0, t: 0 },
          { x: 10000, y: -10000, t: 10 },
        ],
        10,
      ),
    ).toEqual({ x: 2, y: -2 });
    const s = camera();
    let moving = true;
    let frames = 0;
    while (moving && frames++ < 150) moving = advanceCamera(s, 16, false);
    expect(moving).toBe(false);
    expect(s.ox).toBeGreaterThan(400);
    expect(s.ox).toBeLessThan(530);
    expect(s.oy).toBeGreaterThan(-500);
  });
  it('disables existing momentum immediately for reduced motion', () => {
    const s = camera();
    expect(advanceCamera(s, 16, true)).toBe(false);
    expect(s).toMatchObject({ ox: 10, oy: 20, velocity: { x: 0, y: 0 } });
  });
});
