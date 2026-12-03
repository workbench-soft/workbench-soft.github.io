import { describe, expect, it } from 'vitest';
import {
  composeAffine,
  createRasterTransformCache,
  transformedBounds,
} from '../../public/paint/modules/raster-transform-source.js';
import { trimHistory } from '../../public/paint/modules/history-budget.js';

describe('Paint raster transform source', () => {
  it('composes shrinking and enlarging into the original transform', () => {
    expect(composeAffine([2, 0, 0, 2, 0, 0], [0.5, 0, 0, 0.5, 0, 0])).toEqual([1, 0, 0, 1, 0, 0]);
  });

  it('applies translation after rotation in document coordinates', () => {
    expect(composeAffine([1, 0, 0, 1, 3, 4], [0, 1, -1, 0, 0, 0])).toEqual([0, 1, -1, 0, 3, 4]);
    expect(transformedBounds({ x: 2, y: 3, w: 4, h: 5 }, [0, 1, -1, 0, 3, 4])).toEqual({
      x: -5,
      y: 6,
      w: 5,
      h: 4,
    });
  });

  it('retains the original source through repeated transforms and undo versions', () => {
    const cache = createRasterTransformCache();
    const original = {};
    const smaller = {};
    const restored = {};
    const bounds = { x: 0, y: 0, w: 100, h: 100 };
    cache.remember(smaller, cache.get(original, bounds), [0.5, 0, 0, 0.5, 0, 0]);
    const result = cache.remember(restored, cache.get(smaller, bounds), [2, 0, 0, 2, 0, 0]);
    expect(result.canvas).toBe(original);
    expect(result.matrix).toEqual([1, 0, 0, 1, 0, 0]);
    expect(cache.get(smaller, bounds).matrix).toEqual([0.5, 0, 0, 0.5, 0, 0]);
    expect(cache.get({}, bounds).matrix).toEqual([1, 0, 0, 1, 0, 0]);
  });

  it('counts original raster sources retained only by history toward its budget', () => {
    const old = { width: 10, height: 10 };
    const original = { width: 10, height: 10 };
    const recent = { width: 10, height: 10 };
    const current = { width: 10, height: 10 };
    const history = [{ layers: [{ canvas: old }] }, { layers: [{ canvas: recent }] }];
    trimHistory(history, [{ canvas: current }], 25, 1000, (canvas) => (canvas === old ? original : null));
    expect(history).toEqual([{ layers: [{ canvas: recent }] }]);
  });
});
