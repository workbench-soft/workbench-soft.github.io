import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { createRasterTransformCache } from './engine/raster-transform-source';
import {
  encodeRasterSource,
  encodeRecoverySource,
  restoreRasterSource,
  validateRasterSource,
} from './engine/raster-transform-storage';
import type { AffineMatrix } from './engine/raster-transform-source';

const bounds = { x: 0, y: 0, w: 8, h: 9 };
const matrix: AffineMatrix = [1, 0, 0, 1, -10, 5];
const png = 'data:image/png;base64,AA==';

describe('Paint canonical retained raster storage', () => {
  it('keeps the compatibility runtime identical to its canonical source', () => {
    const source = readFileSync(new URL('./engine/raster-transform-storage.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(
      new URL('../../public/paint/modules/raster-transform-storage.js', import.meta.url),
      'utf8',
    );
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });

  it('preserves resized source dimensions and reuses the recovery pixel identity', async () => {
    const original = { width: 8, height: 9, toDataURL: () => png };
    const current = { ...original, width: 10, height: 10 };
    const cache = createRasterTransformCache<typeof original>();
    cache.restore(current, { canvas: original, bounds, matrix });
    expect(encodeRasterSource(current, cache)).toEqual({ bounds, matrix, png, width: 8, height: 9 });
    const pixels = new Map<typeof original, number>();
    const blob = new Blob(['png'], { type: 'image/png' });
    const encode = async () => ({ png: blob });
    const first = await encodeRecoverySource(current, cache, pixels, encode);
    expect(await encodeRecoverySource(current, cache, pixels, encode)).toEqual(first);
    expect(pixels.size).toBe(1);
    expect(first?.pixelId).toBe(0);
  });

  it('rejects inconsistent source geometry, transforms and mismatched PNG representations', () => {
    const source = { bounds, matrix, png };
    expect(() => validateRasterSource(source, 10, 10, false)).not.toThrow();
    expect(() => validateRasterSource({ ...source, width: 8 }, 10, 10, false)).toThrow();
    expect(() => validateRasterSource({ ...source, matrix: [NaN] }, 10, 10, false)).toThrow();
    expect(() => validateRasterSource(source, 10, 10, true)).toThrow();
    expect(() => validateRasterSource(null, 10, 10, false)).toThrow();
  });

  it('rejects invalid retained PNG data before allocating a canvas', async () => {
    const canvas = { width: 10, height: 10 } as HTMLCanvasElement;
    const cache = createRasterTransformCache();
    const newLayer = vi.fn(() => {
      throw Error('Unexpected canvas allocation.');
    });
    await expect(
      restoreRasterSource({ canvas }, { bounds, matrix, png }, 10, 10, {
        cache,
        pixels: new Map(),
        recovery: false,
        newLayer,
      }),
    ).rejects.toThrow('Invalid project PNG data.');
    expect(newLayer).not.toHaveBeenCalled();
    expect(cache.record(canvas)).toBeUndefined();
  });
});
