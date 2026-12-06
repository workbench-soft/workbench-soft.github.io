import { describe, expect, it, vi } from 'vitest';
import { createCorrectionLoader } from './engine/color-correction-loader';

describe('P25 cold correction renderer', () => {
  it('does not import at construction and coalesces simultaneous demand', async () => {
    const runtime = { renderer: true };
    const importer = vi.fn(async () => runtime);
    const loader = createCorrectionLoader(importer);
    expect(importer).not.toHaveBeenCalled();
    expect(() => loader.current()).toThrow();
    const first = loader.load();
    const second = loader.load();
    expect(first).toBe(second);
    expect(await first).toBe(runtime);
    expect(await second).toBe(runtime);
    expect(loader.current()).toBe(runtime);
    expect(await loader.load()).toBe(runtime);
    expect(importer).toHaveBeenCalledTimes(1);
  });

  it('does not expose a failed module and retries demand without a stale promise', async () => {
    const runtime = { renderer: true };
    const importer = vi.fn<() => Promise<typeof runtime>>().mockRejectedValueOnce(new Error('offline'));
    importer.mockResolvedValueOnce(runtime);
    const loader = createCorrectionLoader(importer);
    const first = loader.load();
    expect(loader.load()).toBe(first);
    await expect(first).rejects.toThrow('offline');
    expect(() => loader.current()).toThrow();
    expect(await loader.load()).toBe(runtime);
    expect(importer).toHaveBeenCalledTimes(2);
  });
});
