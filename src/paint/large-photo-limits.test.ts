import { describe, expect, it } from 'vitest';
import { validRasterSize, localPhotoPixels, projectPngByteLimit } from './engine/raster-limits';
import { validExportSize } from './engine/export-image';
import { validateProjectRaster } from './engine/project-raster-admission';
import { pngHeader, pngBlob } from './project-raster-admission-fixture';
import { validateProject } from './engine/project-validation';

describe('Paint full-resolution local photos', () => {
  it.each([
    [8256, 5504],
    [5504, 8256],
    [10000, 5000],
  ])('accepts %i × %i locally but not under the existing shared limit', async (width, height) => {
    expect(validRasterSize(width, height, localPhotoPixels)).toBe(true);
    expect(validRasterSize(width, height, 8_000_000)).toBe(false);
    expect(validExportSize(width, height, localPhotoPixels)).toBe(true);
    const png = pngBlob(pngHeader(width, height));
    await expect(validateProjectRaster(png, width, height, localPhotoPixels)).resolves.toBeUndefined();
    await expect(validateProjectRaster(png, width, height)).rejects.toThrow('dimensions');
    expect(() =>
      validateProject(
        { format: 'workbench-paint', version: 1, width, height, layers: [{}] },
        { maxPixels: localPhotoPixels, maxLayers: 32, maxLayerPixels: 100_000_000 },
      ),
    ).not.toThrow();
  });

  it('bounds size, integer dimensions and compressed storage', () => {
    expect(validRasterSize(10001, 5000, localPhotoPixels)).toBe(false);
    expect(validRasterSize(16385, 1, localPhotoPixels)).toBe(false);
    expect(validRasterSize(1.5, 1, localPhotoPixels)).toBe(false);
    expect(projectPngByteLimit(8256, 5504)).toBe(256 * 1024 * 1024);
    expect(projectPngByteLimit(4000, 2000)).toBe(64 * 1024 * 1024);
    expect(projectPngByteLimit(10001, 5000)).toBe(64 * 1024 * 1024);
  });
});
