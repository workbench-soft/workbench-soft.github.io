import { expect, it, vi } from 'vitest';
import { createLiquifyRuntimeLoader } from './liquify-runtime-loader.js';

const raster = { createLiquifyRasterSession() {} };
const transaction = { createLiquifyLayerTransaction() {} };
const runtime = (url: URL) => (url.pathname.endsWith('liquify-raster-session.js') ? raster : transaction);

it('loads both runtime modules only on demand and coalesces concurrent opens', async () => {
  const importer = vi.fn(async (url: URL) => runtime(url));
  const loader = createLiquifyRuntimeLoader(importer);
  expect(importer).not.toHaveBeenCalled();
  const first = loader.load();
  expect(loader.load()).toBe(first);
  expect(await first).toEqual({ ...raster, ...transaction });
  expect(await loader.load()).toEqual({ ...raster, ...transaction });
  expect(importer).toHaveBeenCalledTimes(2);
  expect(importer.mock.calls.map(([url]) => url.pathname.split('/').at(-1))).toEqual([
    'liquify-raster-session.js',
    'liquify-layer-transaction.js',
  ]);
});

it('retries a failed entry fetch with a fresh URL without retaining the failure', async () => {
  const importer = vi.fn(async (url: URL) => {
    if (!url.searchParams.has('retry')) throw new Error('Offline');
    return runtime(url);
  });
  const loader = createLiquifyRuntimeLoader(importer);
  await expect(loader.load()).rejects.toThrow('Offline');
  expect(await loader.load()).toEqual({ ...raster, ...transaction });
  expect(importer.mock.calls.map(([url]) => url.searchParams.get('retry'))).toEqual([null, null, '1', '1']);
});

it('rejects an incompatible runtime instead of caching it as usable', async () => {
  let valid = false;
  const importer = vi.fn(async (url: URL) => (valid ? runtime(url) : {}));
  const loader = createLiquifyRuntimeLoader(importer);
  await expect(loader.load()).rejects.toThrow('Liquify runtime is unavailable.');
  valid = true;
  expect(await loader.load()).toEqual({ ...raster, ...transaction });
});
