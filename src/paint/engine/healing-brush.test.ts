import { describe, expect, it } from 'vitest';
import { applyHealingBrushDab } from './healing-brush.js';
import { applyHealingRasterDab } from './healing-raster-dab.js';
import { testRaster, width, height } from './smudge-test-fixture.js';

type RGBA = readonly [number, number, number, number];
const dab = { x: 32.5, y: 16.5, size: 16, feather: 0.5, strength: 1 };
const targetBase = (x: number, y: number): RGBA => [130 + x, 100 + y, 90, 255];
function donorBase(x: number, y: number): RGBA {
  const texture = y % 2 ? 4 : -4;
  return [40 + Math.floor(x / 2) + texture, 45 + Math.floor(y / 2) + texture, 55 + texture, 255];
}
function wrinkle(x: number, y: number): RGBA {
  const base = targetBase(x, y);
  return x === 32 && Math.abs(y - 16) < 5 ? [base[0] - 60, base[1] - 50, base[2] - 40, 255] : base;
}
const patch = (raster: ReturnType<typeof testRaster>) => ({ ...raster.canvas, data: raster.data });

describe('Paint R04 healing brush', () => {
  it('matches destination illumination and preserves donor texture', () => {
    const target = testRaster(wrinkle);
    const source = testRaster(donorBase);
    const original = target.data.slice();
    const donor = source.data.slice();
    expect(applyHealingBrushDab(patch(target), patch(source), dab)).not.toBeNull();
    for (let y = 14; y <= 18; y++) {
      const healed = target.at(32, y);
      const expected = targetBase(32, y);
      for (let k = 0; k < 3; k++) expect(Math.abs(healed[k] - expected[k])).toBeLessThan(8);
    }
    expect(target.at(32, 17)[0] - target.at(32, 16)[0]).toBeGreaterThan(5);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (Math.hypot(x - 32, y - 16) >= 8.5) {
          const i = (y * width + x) * 4;
          expect(target.at(x, y)).toEqual(Array.from(original.slice(i, i + 4)));
        }
      }
    }
    expect(source.data).toEqual(donor);
  });

  it('corrects different source gradients, not only constant offsets', () => {
    const target = testRaster((x, y) => [140 + x, 130 + y, 110, 255]);
    const source = testRaster((x, y) => [40 + x * 2, 60 + y * 3, 20, 255]);
    const original = target.data.slice();
    expect(applyHealingBrushDab(patch(target), patch(source), dab)).toBeNull();
    expect(target.data).toEqual(original);
  });

  it('preserves alpha and hidden RGB under partial selection', () => {
    const target = testRaster((x, y) =>
      x === 31 ? [5, 9, 20, 0] : x === 32 && y === 16 ? [100, 50, 40, 128] : [180, 150, 120, 128],
    );
    const source = testRaster(() => [70, 40, 20, 128]);
    const mask = new Uint8Array(width * height);
    const i = 16 * width + 32;
    mask[i] = 128;
    const before = target.data.slice();
    applyHealingBrushDab(patch(target), patch(source), { ...dab, strength: 0.5 }, mask);
    expect(target.at(32, 16)[0]).toBeGreaterThan(100);
    expect(target.at(32, 16)[0]).toBeLessThan(180);
    expect(target.at(32, 16)[3]).toBe(128);
    for (let p = 0; p < before.length; p += 4) {
      if (p !== i * 4) expect(target.data.slice(p, p + 4)).toEqual(before.slice(p, p + 4));
    }
  });

  it('reads a bounded aligned source and never writes to it', () => {
    const target = testRaster(wrinkle);
    // The editor passes the layer as it was before the stroke, so it holds the donor and the target.
    const source = testRaster((x, y) => (x < 22 ? donorBase(x, y) : wrinkle(x, y)));
    const original = source.data.slice();
    expect(applyHealingRasterDab(target, source, dab, { x: -29, y: 0 })).not.toBeNull();
    expect(target.at(32, 16)[0]).toBeGreaterThan(140);
    // One brush and halo, 33 px wide, clipped by the 32 px raster height.
    expect(source.maxRead).toBeLessThanOrEqual(33 * 32);
    expect(source.writes).toBe(0);
    expect(source.data).toEqual(original);
  });
});
