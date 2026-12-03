import { describe, expect, it } from 'vitest';
import { edgeSupport } from '../../public/paint/modules/smart-edge-support.js';
import { translationRegion } from '../../public/paint/modules/transform-region.js';

describe('Bounded smart edge traversal', () => {
  it('matches the nearest Chebyshev distance for sparse and dense selections', () => {
    const w = 17;
    const h = 13;
    for (const dense of [false, true]) {
      const mask = new Uint8Array(w * h * 4);
      const seeds = [];
      for (let i = 0; i < w * h; i++) {
        if (dense ? i % 7 !== 0 : i % 17 === 3) {
          mask[i * 4 + 3] = 255;
          seeds.push(i);
        }
      }
      const distance = (a: number, b: number) =>
        Math.max(Math.abs((a % w) - (b % w)), Math.abs(Math.floor(a / w) - Math.floor(b / w)));
      for (const radius of [0, 1, 3]) {
        const nearest = edgeSupport(mask, w, h, radius);
        for (let i = 0; i < nearest.length; i++) {
          const expected = Math.min(...seeds.map((seed) => distance(seed, i)));
          if (expected > radius) expect(nearest[i]).toBe(-1);
          else expect(distance(nearest[i], i)).toBe(expected);
        }
      }
    }
  });

  it('supports completely selected and low-opacity masks', () => {
    const mask = new Uint8Array(16).fill(255);
    expect([...edgeSupport(mask, 2, 2, 3)]).toEqual([0, 1, 2, 3]);
    mask.fill(0);
    mask[3] = 32;
    expect([...edgeSupport(mask, 2, 2, 1)]).toEqual([0, 0, 0, 0]);
  });
});

describe('Translation repaint region', () => {
  const source = { x: 100, y: 100, w: 20, h: 30 };
  const matrix = (x: number, y: number) => [1, 0, 0, 1, x, y];

  it('includes both footprints and fractional sampling guard', () => {
    expect(translationRegion(source, matrix(0, 0), matrix(10.5, 5), 1000, 1000)).toEqual({
      x: 98,
      y: 98,
      w: 35,
      h: 39,
    });
  });

  it('clips outside-canvas moves and falls back to full rendering for rotation', () => {
    expect(translationRegion(source, null, matrix(-110, -100), 1000, 1000)).toEqual({
      x: 0,
      y: 0,
      w: 122,
      h: 132,
    });
    expect(translationRegion(source, null, [0, 1, -1, 0, 0, 0], 1000, 1000)).toBeNull();
  });
});
