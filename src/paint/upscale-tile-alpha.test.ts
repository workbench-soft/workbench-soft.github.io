import { describe, expect, it, vi } from 'vitest';
import { upscaleTiles } from './engine/upscale-tiles';
import { nearest4x } from './upscale-tile-fixture';

const width = 6;
const height = 4;
/** One color, clear on the left, solid on the right and a column of half alpha between. */
function cutout(alpha = (x: number): number => (x < 2 ? 0 : x === 2 ? 128 : 255)) {
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let p = 0; p < width * height; p++) rgba.set([10, 20, 200, alpha(p % width)], p * 4);
  return rgba;
}
const alphaRow = (pixels: Uint8ClampedArray, w: number, y: number) =>
  Array.from({ length: w }, (_, x) => pixels[(y * w + x) * 4 + 3]);

describe('Paint upscale of a transparent outline', () => {
  it.each([2, 4])('takes the outline from the model at %i times', async (scale) => {
    const infer = vi.fn(nearest4x);
    const { pixels, width: w } = await upscaleTiles(cutout(), width, height, scale, 8, 0, infer, () => {});
    expect(infer).toHaveBeenCalledTimes(2);
    const row = alphaRow(pixels, w, scale);
    // The nearest-pixel model keeps the 3 steps, where interpolation makes a ramp.
    expect(new Set(row)).toEqual(new Set([0, 128, 255]));
    expect(row.slice(scale * 2, scale * 3)).toEqual(Array(scale).fill(128));
    expect(Array.from(pixels.slice(0, 3))).toEqual([10, 20, 200]);
  });

  it('gives the same outline with small tiles', async () => {
    const whole = await upscaleTiles(cutout(), width, height, 4, 8, 0, nearest4x, () => {});
    const tiled = await upscaleTiles(cutout(), width, height, 4, 2, 1, nearest4x, () => {});
    expect(tiled.pixels).toEqual(whole.pixels);
  });

  it('keeps clear and solid areas exact when the model is a little off', async () => {
    const infer = async (input: Float32Array, w: number, h: number) => {
      const prediction = await nearest4x(input, w, h);
      return { ...prediction, data: prediction.data.map((value) => value * 0.98 + 0.01) };
    };
    const { pixels, width: w } = await upscaleTiles(cutout(), width, height, 4, 8, 0, infer, () => {});
    const row = alphaRow(pixels, w, 4);
    expect(row.slice(0, 6)).toEqual(Array(6).fill(0));
    expect(row.slice(-10)).toEqual(Array(10).fill(255));
  });

  it('runs the model once for an opaque or an evenly transparent picture', async () => {
    for (const alpha of [255, 90]) {
      const infer = vi.fn(nearest4x);
      const { pixels } = await upscaleTiles(
        cutout(() => alpha),
        width,
        height,
        4,
        8,
        0,
        infer,
        () => {},
      );
      expect(infer).toHaveBeenCalledTimes(1);
      expect(pixels[3]).toBe(alpha);
    }
  });

  it('releases both predictions, and stops on a broken outline', async () => {
    const dispose = vi.fn();
    const progress = vi.fn();
    let call = 0;
    const infer = async (input: Float32Array, w: number, h: number) => {
      const prediction = await nearest4x(input, w, h);
      if (++call === 2) prediction.data[0] = NaN;
      return { ...prediction, dispose };
    };
    await expect(upscaleTiles(cutout(), width, height, 4, 8, 0, infer, progress)).rejects.toThrow('invalid pixel');
    expect(dispose).toHaveBeenCalledTimes(2);
    expect(progress).not.toHaveBeenCalled();
  });
});
