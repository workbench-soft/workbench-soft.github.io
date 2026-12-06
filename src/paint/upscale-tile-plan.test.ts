import { describe, expect, it, vi } from 'vitest';
import { upscaleAttempts } from './engine/upscale-attempts';
import { UPSCALE_TILE_WORKING_SET_BYTES, upscaleTilePlan } from './engine/upscale-tile-plan';
import { upscaleTiles } from './engine/upscale-tiles';
import { upscaleModels } from '../../public/paint/modules/model-config.js';
import { nearest4x, upscalePixels } from './upscale-tile-fixture';

describe('Paint neural tile allocation limits', () => {
  it.each([
    [0, 0],
    [-1, 0],
    [1.5, 0],
    [NaN, 0],
    [Infinity, 0],
    [1, -1],
    [1, 0.5],
    [1, NaN],
    [1, Infinity],
    [Number.MAX_SAFE_INTEGER + 1, 0],
    [1, Number.MAX_SAFE_INTEGER],
  ])('rejects tile %s and padding %s before inference or pixel mutation', async (tile, pad) => {
    const rgba = new Uint8ClampedArray([40, 80, 120, 255, 0, 0, 0, 0]);
    const before = rgba.slice();
    const infer = vi.fn(nearest4x);
    await expect(upscaleTiles(rgba, 2, 1, 2, tile, pad, infer, vi.fn())).rejects.toThrow('Invalid neural tile');
    expect(infer).not.toHaveBeenCalled();
    expect(rgba).toEqual(before);
    expect(() => upscaleAttempts({ tile, pad }, true)).toThrow('Invalid neural tile');
  });

  it.each([new Uint8ClampedArray(3), new Uint8ClampedArray(5), new Uint8Array(4)])(
    'rejects mismatched or incorrectly typed RGBA before inference',
    async (rgba) => {
      const infer = vi.fn(nearest4x);
      await expect(upscaleTiles(rgba as Uint8ClampedArray, 1, 1, 2, 1, 0, infer, vi.fn())).rejects.toThrow(
        'Invalid neural image pixels',
      );
      expect(infer).not.toHaveBeenCalled();
    },
  );

  it('bounds input and native prediction even when the exported image fits', async () => {
    const rgba = upscalePixels(406, 406);
    const infer = vi.fn(nearest4x);
    await expect(upscaleTiles(rgba, 406, 406, 2, 406, 0, infer, vi.fn())).rejects.toThrow('32 MiB');
    expect(infer).not.toHaveBeenCalled();
    expect(upscaleTilePlan(rgba, 406, 406, 2, 405, 0).workingSetBytes).toBeLessThanOrEqual(
      UPSCALE_TILE_WORKING_SET_BYTES,
    );
  });

  it('allows every shipped GPU and CPU model plan within the processing budget', () => {
    const rgba = upscalePixels(512, 512);
    for (const model of Object.values(upscaleModels))
      for (const attempt of upscaleAttempts(model, true)) {
        const plan = upscaleTilePlan(rgba, 512, 512, 2, attempt.tile, model.pad);
        expect(plan.workingSetBytes).toBeLessThanOrEqual(UPSCALE_TILE_WORKING_SET_BYTES);
        expect(plan.workingSetBytes).toBe(plan.inputLength * 4 * 17);
      }
  });

  it('sizes scratch to the largest actual padded tile on partial edge grids', () => {
    const rgba = upscalePixels(513, 385);
    expect(upscaleTilePlan(rgba, 513, 385, 4, 192, 24).inputLength).toBe(240 * 217 * 3);
    for (let width = 1; width <= 17; width++)
      for (let tile = 1; tile <= 7; tile++)
        for (let pad = 0; pad <= 6; pad++) {
          let maximum = 0;
          for (let x = 0; x < width; x += tile)
            maximum = Math.max(maximum, Math.min(width, x + tile + pad) - Math.max(0, x - pad));
          expect(upscaleTilePlan(upscalePixels(width, 1), width, 1, 2, tile, pad).inputLength).toBe(maximum * 3);
        }
  });
});
