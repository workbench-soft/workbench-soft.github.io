import { describe, expect, it } from 'vitest';
import { snapBounds, snapTargets } from '../../public/paint/modules/smart-snap.js';

describe('Paint smart snapping', () => {
  const targets = snapTargets(200, 100, 16, [{ x: 40, y: 20, w: 30, h: 20 }]);

  it('aligns object centers to the canvas center', () => {
    const result = snapBounds({ x: 91, y: 39, w: 20, h: 20 }, targets, 1);
    expect(result.bounds).toEqual({ x: 90, y: 40, w: 20, h: 20 });
  });

  it('aligns to margins and other layers', () => {
    const result = snapBounds({ x: 14, y: 41, w: 10, h: 10 }, targets, 1);
    expect(result.bounds).toEqual({ x: 16, y: 40, w: 10, h: 10 });
  });

  it('keeps the opposite resize corner fixed', () => {
    const result = snapBounds({ x: 13, y: 19, w: 67, h: 31 }, targets, 1, 0);
    expect(result.bounds.x + result.bounds.w).toBe(80);
    expect(result.bounds.y + result.bounds.h).toBe(50);
    expect(result.bounds.x).toBe(16);
    expect(result.bounds.y).toBe(20);
  });

  it('uses a screen-space tolerance and releases with hysteresis', () => {
    const bounds = { x: 13, y: 80, w: 2, h: 2 };
    const first = snapBounds(bounds, targets, 1);
    expect(first.guides.x?.target).toBe(16);
    expect(snapBounds({ ...bounds, x: 7 }, targets, 1, -1, first.guides).guides.x?.target).toBe(16);
    expect(snapBounds(bounds, targets, 8).guides.x).toBeUndefined();
  });
});
