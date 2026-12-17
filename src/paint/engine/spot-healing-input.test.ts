import { describe, expect, it } from 'vitest';
import { applyRetouchRasterDab } from './retouch-raster-dab.js';
import { applySpotHealingDab, spotHealingContext } from './spot-healing.js';
import { testRaster } from './smudge-test-fixture.js';

const skin = [182, 140, 115, 255] as const;
const blemish = [212, 50, 65, 255] as const;
const dab = { x: 32.5, y: 16.5, size: 10, feather: 0.4, strength: 1 };
const near = (x: number, y: number, cx = 32, cy = 16) => Math.hypot(x - cx, y - cy) <= 2;
const flat = () => testRaster((x, y) => (near(x, y) ? blemish : skin));
const apply = (raster: ReturnType<typeof testRaster>, settings = dab) =>
  applyRetouchRasterDab(raster, settings, spotHealingContext(settings.size), applySpotHealingDab);

describe('Paint R03 spot healing input validation', () => {
  it('rejects oversized patches and nonfinite coordinates', () => {
    const patch = { width: 603, height: 1, data: new Uint8ClampedArray(603 * 4) };
    expect(() => applySpotHealingDab(patch, dab)).toThrow(RangeError);
    const raster = flat();
    expect(apply(raster, { ...dab, x: NaN })).toBeNull();
    expect(raster.maxRead).toBe(0);
  });
});
