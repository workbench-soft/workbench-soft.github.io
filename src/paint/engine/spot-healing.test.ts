import { describe, expect, it } from 'vitest';
import { applyRetouchRasterDab } from './retouch-raster-dab.js';
import { applySpotHealingDab, spotHealingContext } from './spot-healing.js';
import { testRaster, width, height } from './smudge-test-fixture.js';

type RGBA = readonly [number, number, number, number];
const skin = [182, 140, 115, 255] as const;
const blemish = [212, 50, 65, 255] as const;
const dab = { x: 32.5, y: 16.5, size: 10, feather: 0.4, strength: 1 };
const near = (x: number, y: number, cx = 32, cy = 16) => Math.hypot(x - cx, y - cy) <= 2;
const flat = () => testRaster((x, y) => (near(x, y) ? blemish : skin));
function apply(raster: ReturnType<typeof testRaster>, settings = dab, mask?: ReturnType<typeof testRaster>) {
  return applyRetouchRasterDab(raster, settings, spotHealingContext(settings.size), applySpotHealingDab, mask);
}
function error(actual: Uint8ClampedArray, expected: Uint8ClampedArray) {
  return actual.reduce((sum, value, index) => sum + Math.abs(value - expected[index]), 0);
}

describe('Paint R03 spot healing', () => {
  it('removes a blemish with one dab and reports exact changed bounds', () => {
    const raster = flat();
    expect(apply(raster)).toEqual({ x: 30, y: 14, w: 5, h: 5 });
    expect(raster.data).toEqual(testRaster(() => skin).data);
    expect(raster.maxRead).toBeLessThanOrEqual(52 * 52);
  });

  it('preserves a sharp boundary on a textured, clipped donor search', () => {
    const pattern = (x: number, y: number): RGBA => {
      const texture = (y % 3) * 12;
      return x < 32 ? [50 + texture, 65, 80, 255] : [180 + texture, 140, 115, 255];
    };
    const raster = testRaster((x, y) => (near(x, y) ? blemish : pattern(x, y)));
    const clean = testRaster(pattern);
    const before = error(raster.data, clean.data);
    expect(apply(raster)).not.toBeNull();
    expect(error(raster.data, clean.data)).toBeLessThan(before / 2);
    for (let y = 12; y <= 20; y++) {
      for (let x = 28; x <= 36; x++) {
        const red = raster.at(x, y)[0];
        if (x < 32) expect(red).toBeLessThan(100);
        else expect(red).toBeGreaterThan(150);
      }
    }
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (Math.hypot(x - 32, y - 16) >= 5.5) expect(raster.at(x, y)).toEqual(pattern(x, y));
      }
    }
  });

  it('preserves alpha and applies partial selection and strength', () => {
    const raster = testRaster((x, y) => {
      if (x < 32) return [90, 10, 20, 0];
      return near(x, y) ? [212, 50, 65, 160] : [182, 140, 115, 160];
    });
    const original = raster.data.slice();
    const mask = testRaster((_, y) => [0, 0, 0, y === 16 ? 128 : 0]);
    apply(raster, { ...dab, strength: 0.5 }, mask);
    expect(raster.at(32, 16)[1]).toBeGreaterThan(50);
    expect(raster.at(32, 16)[1]).toBeLessThan(140);
    for (let i = 0; i < original.length; i += 4) {
      expect(raster.data[i + 3]).toBe(original[i + 3]);
      if (Math.floor(i / 4 / width) !== 16 || (i / 4) % width < 32) {
        expect(raster.data.slice(i, i + 4)).toEqual(original.slice(i, i + 4));
      }
    }
  });

  it('repairs a blemish at the image edge', () => {
    const raster = testRaster((x, y) => (near(x, y, 0, 0) ? blemish : skin));
    expect(apply(raster, { ...dab, x: 0.5, y: 0.5 })).not.toBeNull();
    expect(raster.at(0, 0)).toEqual(skin);
  });

  it('does not write for clean skin, zero strength, empty selection or no surrounding pixels', () => {
    expect(apply(testRaster(() => skin))).toBeNull();
    const raster = flat();
    expect(apply(raster, { ...dab, strength: 0 })).toBeNull();
    expect(apply(raster, dab, testRaster(() => [0, 0, 0, 0]))).toBeNull();
    expect(raster.writes).toBe(0);
    expect(raster.data).toEqual(flat().data);
    const tiny = { width: 1, height: 1, data: new Uint8ClampedArray(skin) };
    expect(applySpotHealingDab(tiny, { ...dab, x: 0.5, y: 0.5 })).toBeNull();
  });

  it('does not copy another blemish into the target while repairing a cluster', () => {
    const raster = testRaster((x, y) => (near(x, y, 20, 16) || near(x, y, 34, 16) ? blemish : skin));
    apply(raster, { ...dab, x: 20.5 });
    apply(raster, { ...dab, x: 34.5 });
    expect(raster.data).toEqual(testRaster(() => skin).data);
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
