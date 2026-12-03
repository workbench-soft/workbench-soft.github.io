import { describe, expect, it } from 'vitest';
import { createRasterTransformCache } from '../../public/paint/modules/raster-transform-source.js';
import {
  encodeRasterSource,
  encodeRecoverySource,
  restoreRasterSource,
  validateRasterSource,
} from '../../public/paint/modules/raster-transform-storage.js';
import { encodeProject } from '../../public/paint/modules/project-format.js';
import { createRecoveryEncoder } from '../../public/paint/modules/recovery-encoder.js';

const bounds = { x: 20, y: 30, w: 20, h: 20 };
const matrix = [1, 0, 0, 1, -50, 0];
const png = 'data:image/png;base64,AA==';

function canvas() {
  return { width: 100, height: 100, toDataURL: () => png };
}

describe('Off-canvas raster provenance', () => {
  it('keeps complete bounds when the layer becomes invisible and restores its original matrix', () => {
    const cache = createRasterTransformCache();
    const original = canvas();
    const moved = canvas();
    cache.remember(moved, cache.get(original, bounds), matrix);
    expect(cache.bounds(moved)).toEqual({ x: -30, y: 30, w: 20, h: 20 });
    const returned = canvas();
    const result = cache.remember(returned, cache.get(moved, bounds), [1, 0, 0, 1, 50, 0]);
    expect(result.canvas).toBe(original);
    expect(cache.bounds(returned)).toEqual(bounds);
    expect(result.matrix).toEqual([1, 0, 0, 1, 0, 0]);
  });

  it('serializes original raster and remains compatible with existing projects', () => {
    const cache = createRasterTransformCache();
    const original = canvas();
    const moved = canvas();
    cache.remember(moved, cache.get(original, bounds), matrix);
    const layers = [{ id: 1, canvas: moved, name: 'Moved' }];
    const source = { bounds, matrix, png };
    expect(encodeRasterSource(moved, cache)).toEqual(source);
    expect(encodeProject(100, 100, layers, 1, cache).layers[0].originalRaster).toEqual(source);
    expect(encodeProject(100, 100, layers, 1).layers[0]).not.toHaveProperty('originalRaster');
    expect(() => validateRasterSource(source, 100, 100, false)).not.toThrow();
    expect(() => validateRasterSource({ ...source, matrix: [NaN] }, 100, 100, false)).toThrow();
    expect(() => validateRasterSource({ ...source, bounds: { ...bounds, w: 100 } }, 100, 100, false)).toThrow();
  });

  it('reuses the original PNG and source identity across recovery snapshots', async () => {
    const cache = createRasterTransformCache();
    const blob = new Blob(['png'], { type: 'image/png' });
    let encodes = 0;
    const original = {
      ...canvas(),
      toBlob: (callback: (value: Blob) => void) => {
        encodes++;
        callback(blob);
      },
    };
    const moved = canvas();
    const later = canvas();
    cache.remember(moved, cache.get(original, bounds), matrix);
    cache.remember(later, cache.get(moved, bounds), [1, 0, 0, 1, 10, 0]);
    const pixels = new Map();
    const encode = createRecoveryEncoder();
    const a = await encodeRecoverySource(moved, cache, pixels, encode);
    const b = await encodeRecoverySource(later, cache, pixels, encode);
    expect(a?.png).toBe(blob);
    expect(a?.pixelId).toBe(b?.pixelId);
    expect(encodes).toBe(1);
    const restored = createRasterTransformCache();
    await restoreRasterSource({ canvas: moved }, a, 100, 100, {
      cache: restored,
      pixels: new Map([[a?.pixelId, original]]),
      recovery: true,
      newLayer: () => {
        throw Error('Existing original should be reused');
      },
    });
    expect(restored.record(moved)?.canvas).toBe(original);
    expect(restored.bounds(moved)).toEqual({ x: -30, y: 30, w: 20, h: 20 });
  });
});
