import { describe, expect, it } from 'vitest';
import { textureRepair } from './engine/inpaint-donor';
import { fillHarmonic } from './engine/inpaint-harmonic';
import { uniformRepair } from './engine/inpaint-uniform';
import { matchInpaintSeam, seamRadius } from './engine/inpaint-seam';
import { solveInpaint } from './engine/inpaint-solve';
import { localInpaint } from '../../public/paint/modules/inpaint.js';

describe('Paint typed texture repair and seam matching', () => {
  it.each(['off', 'gentle', 'auto', 'strong'])('recovers periodic texture exactly with %s blending', (blend) => {
    const w = 40;
    const h = 24;
    const expected = new Uint8ClampedArray(w * h * 4);
    const mask = new Uint8ClampedArray(expected.length);
    for (let p = 0; p < w * h; p++) {
      const value = (p % w) % 4 < 2 ? 30 : 220;
      expected.set([value, value, value, 255], p * 4);
    }
    const pixels = expected.slice();
    for (let y = 9; y < 15; y++)
      for (let x = 17; x < 23; x++) {
        const i = (y * w + x) * 4;
        pixels.set([255, 0, 0, 255], i);
        mask[i + 3] = 255;
      }
    const before = pixels.slice();
    const selection = mask.slice();
    const repaired = solveInpaint(w, h, pixels, mask, { uniformRepair, fillHarmonic, textureRepair }, blend);
    expect(repaired).toEqual(expected);
    expect(repaired).toEqual(localInpaint(w, h, pixels, mask, true, blend));
    expect(pixels).toEqual(before);
    expect(mask).toEqual(selection);
  });

  it('propagates exterior color offsets without restoring the removed object or editing the surroundings', () => {
    const original = Uint8ClampedArray.from([
      80, 100, 120, 255, 250, 10, 10, 255, 250, 10, 10, 255, 250, 10, 10, 255, 80, 100, 120, 255,
    ]);
    const generated = new Uint8ClampedArray(20);
    for (let i = 0; i < generated.length; i += 4) generated.set([60, 80, 100, 255], i);
    const mask = new Uint8ClampedArray(20);
    mask[7] = mask[11] = mask[15] = 128;
    const before = original.slice();
    const selection = mask.slice();
    const patch = generated.slice();
    expect(seamRadius(20, 'off')).toBe(0);
    expect(seamRadius(20, 'gentle')).toBe(2);
    expect(seamRadius(20, 'strong')).toBe(6);
    expect(matchInpaintSeam(5, 1, original, generated, mask, 2)).toEqual(
      Uint8ClampedArray.from([
        80, 100, 120, 255, 80, 100, 120, 255, 60, 80, 100, 255, 80, 100, 120, 255, 80, 100, 120, 255,
      ]),
    );
    expect(original).toEqual(before);
    expect(mask).toEqual(selection);
    expect(generated).toEqual(patch);
  });
});
