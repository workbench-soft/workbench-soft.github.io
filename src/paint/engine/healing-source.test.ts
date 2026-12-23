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
    const transparent = testRaster(() => [200, 20, 30, 0]);
    expect(applyHealingRasterDab(target, transparent, dab, { x: 0, y: 0 })).toBeNull();
    expect(target.writes).toBe(0);
    expect(target.data).toEqual(original);
  });

  it('takes the tone from the snapshot, not from pixels the stroke already healed', () => {
    const skin = () => [120, 100, 80, 255] as const;
    const before = testRaster(skin);
    // An earlier dab of the same stroke left the left half too bright.
    const during = testRaster((x) => (x < 32 ? ([180, 160, 140, 255] as const) : skin()));
    applyHealingRasterDab(during, before, dab, { x: 0, y: 0 });
    expect(during.at(32, 16)).toEqual([120, 100, 80, 255]);
    expect(during.at(30, 16)).toEqual([120, 100, 80, 255]);
  });

  it('validates aligned patch dimensions', () => {
    const wrong = { width: 1, height: 1, data: new Uint8ClampedArray(4) };
    expect(() => applyHealingBrushDab(patch(testRaster()), wrong, dab)).toThrow(RangeError);
  });
});
