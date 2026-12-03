import { describe, expect, it } from 'vitest';
import { validateRasterSource } from '../../public/paint/modules/raster-transform-storage.js';

const png = 'data:image/png;base64,AA==';
const legacy = {
  bounds: { x: 0, y: 0, w: 100, h: 100 },
  matrix: [1, 0, 0, 1, 0, 0],
  png,
};

describe('Retained raster source dimensions', () => {
  it('accepts legacy sources and larger original imports', () => {
    expect(() => validateRasterSource(legacy, 100, 100, false)).not.toThrow();
    expect(() =>
      validateRasterSource(
        { ...legacy, width: 200, height: 100, bounds: { ...legacy.bounds, w: 200 } },
        100,
        100,
        false,
      ),
    ).not.toThrow();
  });

  it('rejects incomplete, malformed and oversized source dimensions', () => {
    for (const dimensions of [
      { width: 200 },
      { width: null, height: null },
      { width: 200.5, height: 100 },
      { width: 8193, height: 100 },
      { width: 4000, height: 4000 },
      { width: 50, height: 100 },
    ]) {
      expect(() => validateRasterSource({ ...legacy, ...dimensions }, 100, 100, false)).toThrow();
    }
  });
});
