import { describe, expect, it, vi } from 'vitest';
import { createProjectRasterAdmission, projectRasterAdmission } from './engine/project-raster-cache';
import { pngBlob, pngUrl } from './project-raster-admission-fixture';

describe('Project PNG operation cache', () => {
  it('shares concurrent and completed validation of exactly the same bytes and dimensions', async () => {
    const read = vi.fn(async () => {});
    const validate = createProjectRasterAdmission(read);
    for (const png of [pngBlob(), pngUrl()]) {
      const first = validate(png, 2, 3);
      expect(validate(png, 2, 3)).toBe(first);
      await first;
      expect(validate(png, 2, 3)).toBe(first);
    }
    expect(read).toHaveBeenCalledTimes(2);
  });

  it('does not trust a previous admission for different dimensions or a different Blob', async () => {
    const validate = createProjectRasterAdmission();
    const png = pngBlob();
    await validate(png, 2, 3);
    await expect(validate(png, 3, 2)).rejects.toThrow('dimensions');
    await expect(validate(new Blob(['corrupt'], { type: 'image/png' }), 2, 3)).rejects.toThrow('header');
  });

  it('evicts read failures so a later attempt can retry', async () => {
    const read = vi.fn(async () => {}).mockRejectedValueOnce(Error('Interrupted read'));
    const validate = createProjectRasterAdmission(read);
    const png = pngBlob();
    await expect(validate(png, 2, 3)).rejects.toThrow('Interrupted read');
    await expect(validate(png, 2, 3)).resolves.toBeUndefined();
    expect(read).toHaveBeenCalledTimes(2);
  });

  it('does not evict a newer dimension check when the older check fails late', async () => {
    let reject!: (error: Error) => void;
    const read = vi
      .fn(async () => {})
      .mockImplementationOnce(
        () =>
          new Promise<void>((_resolve, fail) => {
            reject = fail;
          }),
      );
    const validate = createProjectRasterAdmission(read);
    const png = pngBlob();
    const first = validate(png, 3, 2);
    const replacement = validate(png, 2, 3);
    reject(Error('Wrong dimensions'));
    await expect(first).rejects.toThrow('Wrong dimensions');
    await replacement;
    expect(validate(png, 2, 3)).toBe(replacement);
    expect(read).toHaveBeenCalledTimes(2);
  });

  it('shares a validator only within one load operation', async () => {
    const operation = new Map();
    const first = projectRasterAdmission(operation);
    expect(projectRasterAdmission(operation)).toBe(first);
    expect(projectRasterAdmission(new Map())).not.toBe(first);
    await expect(first(pngUrl(), 2, 3)).resolves.toBeUndefined();
  });
});
