import { describe, expect, it, vi } from 'vitest';
import { solveInpaint } from './engine/inpaint-solve';
import { localInpaint } from '../../public/paint/modules/inpaint.js';
import { fillHarmonic } from '../../public/paint/modules/inpaint-harmonic.js';
import { uniformRepair } from '../../public/paint/modules/inpaint-uniform.js';

describe('Paint shared smooth repair', () => {
  const w = 9;
  const h = 7;

  function sample(alpha: number) {
    const pixels = new Uint8ClampedArray(w * h * 4);
    const mask = new Uint8ClampedArray(pixels.length);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        pixels.set([x * 20, y * 30, 100, alpha], i);
        if (x > 2 && x < 6 && y > 1 && y < 5) mask[i + 3] = x === 3 ? 128 : 255;
      }
    return { pixels, mask };
  }

  it.each([255, 128, 0])('keeps the worker and object lift identical for alpha %i', (alpha) => {
    const { pixels, mask } = sample(alpha);
    const before = pixels.slice();
    const selection = mask.slice();
    expect(solveInpaint(w, h, pixels, mask, { uniformRepair, fillHarmonic })).toEqual(
      localInpaint(w, h, pixels, mask, false),
    );
    expect(pixels).toEqual(before);
    expect(mask).toEqual(selection);
  });

  it('uses one uniform scan and does not allocate solver state on a uniform repair', () => {
    const pixels = new Uint8ClampedArray([20, 30, 40, 255, 255, 0, 0, 255]);
    const mask = new Uint8ClampedArray([0, 0, 0, 0, 0, 0, 0, 255]);
    const uniform = vi.fn(uniformRepair);
    const harmonic = vi.fn(fillHarmonic);
    const donor = vi.fn(() => null);
    expect(
      solveInpaint(2, 1, pixels, mask, { uniformRepair: uniform, fillHarmonic: harmonic, textureRepair: donor }),
    ).toEqual(new Uint8ClampedArray([20, 30, 40, 255, 20, 30, 40, 255]));
    expect(uniform).toHaveBeenCalledOnce();
    expect(harmonic).not.toHaveBeenCalled();
    expect(donor).not.toHaveBeenCalled();
  });
});
