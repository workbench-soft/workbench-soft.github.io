import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { upscalePlan } from '../../public/paint/modules/upscale-plan.js';
import { extendTransparentRgb, sampleUpscaleAlpha } from '../../public/paint/modules/upscale-alpha.js';
import { upscaleTiles } from '../../public/paint/modules/upscale-tiles.js';
import { upscaleAttempts } from '../../public/paint/modules/upscale-attempts.js';

const html = readFileSync(new URL('../../public/paint/index.html', import.meta.url), 'utf8');
const modelSource = html.slice(
  html.indexOf('      const upscaleModels ='),
  html.indexOf('      const modelCacheName ='),
);
const { upscaleModels } = runInNewContext(modelSource + '({ upscaleModels });');

// Simulate a native 4× planar RGB model. This exercises tile overlap, tensor layout,
// cropping and output scale without downloading weights during the normal unit tests.
async function nearest4x(input: Float32Array, w: number, h: number) {
  const ow = w * 4;
  const oh = h * 4;
  const data = new Float32Array(ow * oh * 3);
  for (let c = 0; c < 3; c++)
    for (let y = 0; y < oh; y++)
      for (let x = 0; x < ow; x++)
        data[c * ow * oh + y * ow + x] = input[c * w * h + Math.floor(y / 4) * w + Math.floor(x / 4)];
  return { data, dims: [1, 3, oh, ow] };
}

describe('Paint AI upscale', () => {
  it('uses native image and video neural models with pinned checksums', () => {
    expect(upscaleModels.photo.repo).toBe('realesrgan-x4plus');
    expect(upscaleModels.video.repo).toBe('realesr-animevideov3');
    expect(upscaleModels.general.repo).toBe('realesr-general-x4v3');
    for (const model of Object.values(upscaleModels) as { hash: string; tile: number; pad: number }[]) {
      expect(model.hash).toMatch(/^[a-f0-9]{64}$/);
      expect(model.tile).toBeGreaterThan(model.pad);
    }
  });

  it('tries a smaller GPU tile before falling back to CPU', () => {
    expect(upscaleAttempts({ tile: 96, pad: 32 }, true)).toEqual([
      { provider: 'webgpu', tile: 96 },
      { provider: 'webgpu', tile: 48 },
      { provider: 'wasm', tile: 48 },
    ]);
    expect(upscaleAttempts({ tile: 192, pad: 24 }, false)).toEqual([{ provider: 'wasm', tile: 96 }]);
  });

  it('checks output size before allocating an image', () => {
    expect(upscalePlan(1000, 1500, 4)).toEqual({ width: 4000, height: 6000 });
    expect(() => upscalePlan(2000, 2000, 4)).toThrow('24 megapixels');
    expect(() => upscalePlan(4097, 1, 2)).toThrow('8192');
    expect(() => upscalePlan(100, 100, 3)).toThrow('Invalid');
  });

  it.each([2, 4])('joins overlapped tiles correctly at %s× with odd-sized edges', async (scale) => {
    const w = 5;
    const h = 3;
    const source = new Uint8ClampedArray(w * h * 4);
    for (let p = 0; p < w * h; p++) source.set([p * 11, 255 - p * 7, p * 3, 255], p * 4);
    const progress: number[][] = [];
    const result = await upscaleTiles(source, w, h, scale, 2, 1, nearest4x, (done: number, total: number) =>
      progress.push([done, total]),
    );
    expect(result.width).toBe(w * scale);
    expect(result.height).toBe(h * scale);
    for (let y = 0; y < result.height; y++)
      for (let x = 0; x < result.width; x++) {
        const p = (Math.floor(y / scale) * w + Math.floor(x / scale)) * 4;
        const q = (y * result.width + x) * 4;
        expect(Array.from(result.pixels.subarray(q, q + 4))).toEqual(Array.from(source.subarray(p, p + 4)));
      }
    expect(progress.at(-1)).toEqual([6, 6]);
  });

  it('extends transparent colors without changing alpha and interpolates alpha separately', async () => {
    const rgba = new Uint8ClampedArray([100, 150, 200, 255, 0, 0, 0, 0]);
    expect(extendTransparentRgb(rgba, 2, 1)).toBe(false);
    expect(Array.from(rgba)).toEqual([100, 150, 200, 255, 100, 150, 200, 0]);
    expect(sampleUpscaleAlpha(rgba, 2, 1, 0, 0, 4)).toBe(255);
    expect(sampleUpscaleAlpha(rgba, 2, 1, 7, 0, 4)).toBe(0);
    const result = await upscaleTiles(rgba, 2, 1, 4, 2, 1, nearest4x, () => {});
    expect(Array.from(result.pixels.slice(0, 4))).toEqual([100, 150, 200, 255]);
    expect(Array.from(result.pixels.slice(28, 32))).toEqual([100, 150, 200, 0]);
    expect(result.pixels[15]).toBeGreaterThan(0);
    expect(result.pixels[15]).toBeLessThan(255);
  });

  it('rejects a model with incompatible output rather than silently resizing', async () => {
    await expect(
      upscaleTiles(
        new Uint8ClampedArray([0, 0, 0, 255]),
        1,
        1,
        4,
        2,
        1,
        async () => ({ data: new Float32Array(3), dims: [1, 3, 1, 1] }),
        () => {},
      ),
    ).rejects.toThrow('Unexpected neural model output dimensions');
  });
});
