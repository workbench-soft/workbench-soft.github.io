import { describe, expect, it } from 'vitest';
import { validateProjectRaster } from './engine/project-raster-admission';
import { pngBlob, pngHeader, pngUrl } from './project-raster-admission-fixture';

describe('Paint project PNG header admission', () => {
  it.each([
    [0, [1, 2, 4, 8, 16]],
    [2, [8, 16]],
    [3, [1, 2, 4, 8]],
    [4, [8, 16]],
    [6, [8, 16]],
  ] as const)('accepts every legal bit depth for color type %i and both interlace methods', async (color, depths) => {
    for (const depth of depths) {
      for (const interlace of [0, 1]) {
        const bytes = pngHeader(2, 3, [depth, color, 0, 0, interlace]);
        await expect(validateProjectRaster(pngUrl(bytes), 2, 3)).resolves.toBeUndefined();
        await expect(validateProjectRaster(pngBlob(bytes), 2, 3)).resolves.toBeUndefined();
      }
    }
  });

  it.each([
    [4000, 2000],
    [8192, 1],
    [1, 8192],
  ])('admits the existing canvas limits at %i × %i', async (width, height) => {
    await expect(validateProjectRaster(pngUrl(pngHeader(width, height)), width, height)).resolves.toBeUndefined();
  });

  it.each([
    [0, 3],
    [2, 0],
    [2.5, 3],
    [NaN, 3],
    [8193, 1],
    [1, 8193],
    [4000, 2001],
  ])('rejects invalid declared dimensions %i × %i', async (width, height) => {
    await expect(validateProjectRaster(pngUrl(), width, height)).rejects.toThrow('dimensions');
  });

  it('rejects encoded dimensions that differ from the document before browser decoding', async () => {
    await expect(validateProjectRaster(pngUrl(pngHeader(8192, 8192)), 2, 3)).rejects.toThrow('dimensions');
    await expect(validateProjectRaster(pngBlob(pngHeader(3, 2)), 2, 3)).rejects.toThrow('dimensions');
  });

  it.each([0, 7, 8, 11, 12, 15, 29, 32])('rejects a damaged signature, IHDR or checksum at byte %i', async (offset) => {
    const bytes = pngHeader();
    bytes[offset] ^= 1;
    await expect(validateProjectRaster(pngUrl(bytes), 2, 3)).rejects.toThrow('header');
  });

  it.each([
    [8, 1, 0, 0, 0],
    [8, 5, 0, 0, 0],
    [3, 0, 0, 0, 0],
    [4, 2, 0, 0, 0],
    [16, 3, 0, 0, 0],
    [4, 4, 0, 0, 0],
    [4, 6, 0, 0, 0],
    [8, 6, 1, 0, 0],
    [8, 6, 0, 1, 0],
    [8, 6, 0, 0, 2],
  ])('rejects unsupported IHDR fields %j with a correct checksum', async (...fields) => {
    await expect(validateProjectRaster(pngUrl(pngHeader(2, 3, fields)), 2, 3)).rejects.toThrow('header');
  });

  it('rejects a truncated header', async () => {
    await expect(validateProjectRaster(pngBlob(pngHeader().subarray(0, 32)), 2, 3)).rejects.toThrow('header');
    await expect(validateProjectRaster(pngUrl(pngHeader().subarray(0, 32)), 2, 3)).rejects.toThrow('header');
  });
});
