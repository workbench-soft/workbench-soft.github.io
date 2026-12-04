import { afterEach, describe, expect, it, vi } from 'vitest';
import { restoreRasterSource } from '../../public/paint/modules/raster-transform-storage.js';
import { projectRasterFixture } from './project-raster-decoding-fixture';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Retained original PNG admission', () => {
  it.each([false, true])('rejects before native decoding or object URL allocation (recovery=%s)', async (recovery) => {
    const { layer, options, newLayer } = projectRasterFixture(recovery);
    const image = vi.fn();
    vi.stubGlobal('Image', image);
    const createURL = vi.spyOn(URL, 'createObjectURL');
    const source = { png: layer.png, width: 2, height: 1 };
    await expect(restoreRasterSource({ canvas: {} }, source, 1, 1, { ...options, pixels: new Map() })).rejects.toThrow(
      /PNG.*dimensions/,
    );
    expect(image).not.toHaveBeenCalled();
    expect(createURL).not.toHaveBeenCalled();
    expect(newLayer).not.toHaveBeenCalled();
    expect(options.cache.restore).not.toHaveBeenCalled();
  });

  it('keeps native decode failure and object URL cleanup after header admission succeeds', async () => {
    const { layer, options, newLayer } = projectRasterFixture(true);
    const failure = new Error('Invalid PNG image data');
    const decode = vi.fn(async () => {
      throw failure;
    });
    vi.stubGlobal(
      'Image',
      class {
        decode = decode;
      },
    );
    const createURL = vi.spyOn(URL, 'createObjectURL');
    const revokeURL = vi.spyOn(URL, 'revokeObjectURL');
    await expect(
      restoreRasterSource({ canvas: {} }, { png: layer.png }, 1, 1, { ...options, pixels: new Map() }),
    ).rejects.toBe(failure);
    expect(decode).toHaveBeenCalledOnce();
    expect(createURL).toHaveBeenCalledOnce();
    expect(revokeURL).toHaveBeenCalledWith(createURL.mock.results[0]!.value);
    expect(newLayer).not.toHaveBeenCalled();
    expect(options.cache.restore).not.toHaveBeenCalled();
  });
});
