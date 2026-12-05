import { describe, expect, it, vi } from 'vitest';
import { upscaleTiles } from './engine/upscale-tiles';
import { nearest4x, upscalePixels } from './upscale-tile-fixture';

describe('Paint neural tile resource ownership', () => {
  it('reuses one bounded input buffer with exact planar edge views', async () => {
    const inputBuffers = new Set<ArrayBuffer>();
    const sizes: number[][] = [];
    const dispose = vi.fn();
    const rgba = upscalePixels(5, 3);
    const progress = vi.fn();
    const result = await upscaleTiles(
      rgba,
      5,
      3,
      2,
      2,
      1,
      async (input, w, h) => {
        inputBuffers.add(input.buffer);
        sizes.push([w, h, input.length]);
        expect(input.byteLength).toBe(w * h * 3 * 4);
        expect(input.buffer.byteLength).toBe(4 * 3 * 3 * 4);
        return { ...(await nearest4x(input, w, h)), dispose };
      },
      progress,
    );
    expect(inputBuffers.size).toBe(1);
    expect(sizes).toEqual([
      [3, 3, 27],
      [4, 3, 36],
      [2, 3, 18],
      [3, 2, 18],
      [4, 2, 24],
      [2, 2, 12],
    ]);
    expect(dispose).toHaveBeenCalledTimes(6);
    expect(progress.mock.calls).toEqual([
      [1, 6],
      [2, 6],
      [3, 6],
      [4, 6],
      [5, 6],
      [6, 6],
    ]);
    for (let y = 0; y < 6; y++)
      for (let x = 0; x < 10; x++) {
        const from = (Math.floor(y / 2) * 5 + Math.floor(x / 2)) * 4;
        const to = (y * 10 + x) * 4;
        expect(result.pixels.slice(to, to + 4)).toEqual(rgba.slice(from, from + 4));
      }
  });

  it('releases completed predictions before progress and stops on inference failure', async () => {
    const dispose = vi.fn();
    const infer = vi
      .fn(nearest4x)
      .mockImplementationOnce(async (input, w, h) => ({
        ...(await nearest4x(input, w, h)),
        dispose,
      }))
      .mockRejectedValueOnce(new Error('GPU exhausted'));
    const progress = vi.fn(() => expect(dispose).toHaveBeenCalledTimes(1));
    await expect(upscaleTiles(upscalePixels(3, 1), 3, 1, 2, 1, 0, infer, progress)).rejects.toThrow('GPU exhausted');
    expect(infer).toHaveBeenCalledTimes(2);
    expect(dispose).toHaveBeenCalledTimes(1);
    expect(progress).toHaveBeenCalledTimes(1);
  });

  it('releases the prediction before propagating progress failure', async () => {
    const dispose = vi.fn();
    const infer = vi.fn(async (input: Float32Array, w: number, h: number) => ({
      ...(await nearest4x(input, w, h)),
      dispose,
    }));
    await expect(
      upscaleTiles(upscalePixels(2, 1), 2, 1, 2, 1, 0, infer, () => {
        throw new Error('Observer stopped');
      }),
    ).rejects.toThrow('Observer stopped');
    expect(infer).toHaveBeenCalledTimes(1);
    expect(dispose).toHaveBeenCalledTimes(1);
  });
});
