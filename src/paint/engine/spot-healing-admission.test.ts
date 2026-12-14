import { describe, expect, it } from 'vitest';
import { applySpotHealingDab } from './spot-healing.js';
import { testRaster } from './smudge-test-fixture.js';
import { apply, blemish, dab, flat, near, skin } from './spot-healing-test-support.js';

describe('Paint R03 spot healing admission', () => {
  it(
    'does not write for clean skin, zero strength, empty selection or no surrounding pixels',
    () => {
      expect(apply(testRaster(() => skin))).toBeNull();
      const raster = flat();
      expect(apply(raster, { ...dab, strength: 0 })).toBeNull();
      expect(apply(raster, dab, testRaster(() => [0, 0, 0, 0]))).toBeNull();
      expect(raster.writes).toBe(0);
      expect(raster.data).toEqual(testRaster(() => skin).data);
      const tiny = { width: 1, height: 1, data: new Uint8ClampedArray(skin) };
      expect(applySpotHealingDab(tiny, { ...dab, x: 0.5, y: 0.5 })).toBeNull();
    },
  );

  it('does not copy another blemish into the target while repairing a cluster', () => {
    const raster = testRaster((x, y) =>
      near(x, y, 20, 16) || near(x, y, 34, 16) ? blemish : skin,
    );
    apply(raster, { ...dab, x: 20.5 });
    apply(raster, { ...dab, x: 34.5 });
    expect(raster.data).toEqual(flat().data);
    expect(raster.writes).toBe(2);
  });

  it('rejects oversized patches and nonfinite coordinates', () => {
    const patch = { width: 603, height: 1, data: new Uint8ClampedArray(603 * 4) };
    expect(() => applySpotHealingDab(patch, dab)).toThrow(RangeError);
    const raster = flat();
    expect(apply(raster, { ...dab, x: NaN })).toBeNull();
    expect(raster.maxRead).toBe(0);
  });
});
