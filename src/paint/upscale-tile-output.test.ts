import { describe, expect, it, vi } from 'vitest';
import { upscaleTiles } from './engine/upscale-tiles';
import { nearest4x, upscalePixels } from './upscale-tile-fixture';

describe('Paint neural prediction validation', () => {
  it.each([NaN, Infinity, -Infinity])('rejects nonfinite prediction %s and releases its tensor', async (value) => {
    const dispose = vi.fn();
    const progress = vi.fn();
    const infer = vi.fn(async (input: Float32Array, w: number, h: number) => {
      const prediction = await nearest4x(input, w, h);
      prediction.data[prediction.data.length - 1] = value;
      return { ...prediction, dispose };
    });
    await expect(upscaleTiles(upscalePixels(2, 1), 2, 1, 2, 1, 1, infer, progress)).rejects.toThrow(
      'invalid pixel values',
    );
    expect(infer).toHaveBeenCalledTimes(1);
    expect(dispose).toHaveBeenCalledTimes(1);
    expect(progress).not.toHaveBeenCalled();
  });

  it.each(['shape', 'length', 'type'] as const)(
    'releases an invalid %s prediction without publishing progress',
    async (kind) => {
      const dispose = vi.fn();
      const progress = vi.fn();
      const prediction = { data: new Float32Array(48), dims: [1, 3, 4, 4], dispose };
      if (kind === 'shape') prediction.dims = [1, 3, 2, 8];
      if (kind === 'length') prediction.data = new Float32Array(47);
      if (kind === 'type') prediction.data = new Uint8Array(48) as unknown as Float32Array<ArrayBuffer>;
      await expect(upscaleTiles(upscalePixels(1, 1), 1, 1, 2, 1, 0, async () => prediction, progress)).rejects.toThrow(
        'Unexpected neural model output dimensions',
      );
      expect(dispose).toHaveBeenCalledTimes(1);
      expect(progress).not.toHaveBeenCalled();
    },
  );

  it('clamps valid finite values and area-averages native 4× predictions at 2×', async () => {
    const dispose = vi.fn();
    const data = new Float32Array(48);
    data.fill(-0.25, 0, 16);
    data.fill(1.25, 16, 32);
    for (let i = 32; i < 48; i++) data[i] = i % 2;
    const result = await upscaleTiles(
      upscalePixels(1, 1),
      1,
      1,
      2,
      1,
      0,
      async () => ({ data, dims: [1, 3, 4, 4], dispose }),
      vi.fn(),
    );
    expect([...result.pixels]).toEqual([0, 255, 128, 255, 0, 255, 128, 255, 0, 255, 128, 255, 0, 255, 128, 255]);
    expect(dispose).toHaveBeenCalledTimes(1);
  });

  it('preserves finite saturation, rounding and planar RGB order in the native 4× path', async () => {
    const data = new Float32Array(48).fill(0.5);
    data[0] = -2;
    data[1] = 2;
    data[16] = 1;
    data[17] = 0;
    data[32] = 0.25;
    data[33] = 0.75;
    const result = await upscaleTiles(
      upscalePixels(1, 1),
      1,
      1,
      4,
      1,
      0,
      async () => ({ data, dims: [1, 3, 4, 4] }),
      vi.fn(),
    );
    expect(Array.from(result.pixels.subarray(0, 8))).toEqual([0, 255, 64, 255, 255, 0, 191, 255]);
    expect(Array.from(result.pixels.subarray(8, 12))).toEqual([128, 128, 128, 255]);
  });
});
