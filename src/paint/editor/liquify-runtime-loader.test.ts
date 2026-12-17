import { expect, it, vi } from 'vitest';
import { createLiquifyRuntimeLoader } from './liquify-runtime-loader.js';

const runtime = { createLiquifyPreviewSession() {} };

it('loads the runtime only on demand and coalesces concurrent opens', async () => {
  const importer = vi.fn(async (_url: URL) => runtime);
  const loader = createLiquifyRuntimeLoader(importer);
  expect(importer).not.toHaveBeenCalled();
  const first = loader.load();
  expect(loader.load()).toBe(first);
  expect(await first).toBe(runtime);
  expect(await loader.load()).toBe(runtime);
  expect(importer).toHaveBeenCalledTimes(1);
  expect(importer.mock.calls[0]?.[0].pathname).toMatch(/\/liquify-preview-session\.js$/);
});

it('retries a failed entry fetch with a fresh URL without retaining the failure', async () => {
  const importer = vi.fn(async (url: URL) => {
    if (!url.searchParams.has('retry')) throw new Error('Offline');
    return runtime;
  });
  const loader = createLiquifyRuntimeLoader(importer);
  await expect(loader.load()).rejects.toThrow('Offline');
  expect(await loader.load()).toBe(runtime);
  expect(importer.mock.calls.map(([url]) => url.searchParams.get('retry'))).toEqual([null, '1']);
});

it('rejects an incompatible runtime instead of caching it as usable', async () => {
  let valid = false;
  const importer = vi.fn(async () => (valid ? runtime : {}));
  const loader = createLiquifyRuntimeLoader(importer);
  await expect(loader.load()).rejects.toThrow('Liquify runtime is unavailable.');
  valid = true;
  expect(await loader.load()).toBe(runtime);
});
