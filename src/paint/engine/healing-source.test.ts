import { describe, expect, it } from 'vitest';
import { applyHealingBrushDab } from './healing-brush.js';
import { applyHealingRasterDab } from './healing-raster-dab.js';
import { testRaster } from './smudge-test-fixture.js';

const dab = { x: 32.5, y: 16.5, size: 16, feather: 0.5, strength: 1 };
const patch = (raster: ReturnType<typeof testRaster>) => ({ ...raster.canvas, data: raster.data });

describe('Paint healing source admission', () => {
  it('does not write for zero strength, out-of-range source or transparent donor', () => {
    const target = testRaster();
    const source = testRaster();
    const original = target.data.slice();
    expect(applyHealingRasterDab(target, source, { ...dab, strength: 0 }, { x: 0, y: 0 })).toBeNull();
    expect(applyHealingRasterDab(target, source, dab, { x: 1000, y: 1000 })).toBeNull();
    expect(
      applyHealingRasterDab(
        target,
        testRaster(() => [200, 20, 30, 0]),
        dab,
        { x: 0, y: 0 },
      ),
    ).toBeNull();
    expect(target.writes).toBe(0);
    expect(target.data).toEqual(original);
  });

  it('validates aligned patch dimensions', () => {
    const wrong = { width: 1, height: 1, data: new Uint8ClampedArray(4) };
    expect(() => applyHealingBrushDab(patch(testRaster()), wrong, dab)).toThrow(RangeError);
  });
});
