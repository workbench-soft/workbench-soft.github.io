import { describe, expect, it } from 'vitest';
import { createRetouchStroke, isRetouchKind } from './retouch-stroke.js';

function draw(points: { x: number; y: number }[]) {
  const dabs: number[] = [];
  const stroke = createRetouchStroke({ x: 0, y: 0 }, 16, (point) => {
    dabs.push(Math.round(point.x * 1000) / 1000);
    return { x: Math.floor(point.x), y: 0, w: 1, h: 1 };
  });
  for (const point of points) stroke.move(point);
  const last = stroke.finish();
  stroke.finish();
  stroke.move({ x: 40, y: 0 });
  return { dabs, last };
}

describe('Paint retouch stroke sampling', () => {
  it('keeps dab positions independent of pointer event density', () => {
    const sparse = draw([{ x: 24, y: 0 }]);
    const dense = draw(Array.from({ length: 120 }, (_, i) => ({ x: (i + 1) / 5, y: 0 })));
    expect(dense.dabs).toEqual(sparse.dabs);
    expect(sparse.last).toBeNull();
  });

  it('flushes a final short movement and closes only once', () => {
    const dabs: number[] = [];
    const stroke = createRetouchStroke({ x: 0, y: 0 }, 16, (point) => {
      dabs.push(point.x);
      return null;
    });
    stroke.move({ x: 1, y: 0 });
    expect(stroke.finish()).toBeNull();
    expect(dabs).toEqual([0, 1]);
    expect(stroke.finish()).toBeNull();
    expect(stroke.move({ x: 8, y: 0 })).toBeNull();
  });

  it('ends an even stroke with the uncovered share of a step', () => {
    const ends = [1, 2, 3, 4].map((length) => {
      const shares: number[] = [];
      const add = (_: unknown, share: number) => {
        shares.push(share);
        return null;
      };
      const stroke = createRetouchStroke({ x: 0, y: 0 }, 16, add, true);
      stroke.move({ x: length, y: 0 });
      stroke.finish();
      return shares;
    });
    expect(ends).toEqual([[1], [1], [1, 0.25], [1, 1]]);
  });

  it('ignores no-op dabs while preserving changed dirty regions', () => {
    const stroke = createRetouchStroke({ x: 0, y: 0 }, 16, (point) =>
      point.x < 8 ? null : { x: Math.floor(point.x), y: 0, w: 1, h: 1 },
    );
    expect(stroke.initialRegion).toBeNull();
    expect(stroke.move({ x: 12, y: 0 })).toEqual({ x: 8, y: 0, w: 5, h: 1 });
  });

  it('identifies only the raster retouch tools', () => {
    for (const tool of ['smudge', 'spotHealing', 'healing', 'smoothing', 'dodge', 'burn'])
      expect(isRetouchKind(tool)).toBe(true);
    expect(isRetouchKind('brush')).toBe(false);
    expect(isRetouchKind('liquify')).toBe(false);
  });
});
