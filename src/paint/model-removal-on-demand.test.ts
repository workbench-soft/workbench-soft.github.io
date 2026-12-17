import { expect, it, vi } from 'vitest';
import { removeModelOnDemand, removeRuntimeOnDemand } from './editor/model-removal-action';
import { removeModelAssets, removeRuntimeAssets } from './engine/model-removal';
import { modelCatalogue, modelFixture } from './model-lifecycle-fixture';
import { deferred } from './upscale-workflow-fixture';

it('holds the removal guard during loading and skips mutations after cancellation', async () => {
  const f = modelFixture();
  f.ports.storage.mockReturnValue({ directory: '/models', sizes: {} });
  const loading = deferred<{ removeModelAssets: typeof removeModelAssets }>();
  const load = vi.fn(() => loading.promise);
  const pending = removeModelOnDemand('photo', modelCatalogue, f.operations, f.ports, load);
  expect(f.events.current()).not.toBeNull();
  await removeModelOnDemand('video', modelCatalogue, f.operations, f.ports, load);
  expect(load).toHaveBeenCalledTimes(1);
  f.events.current()!.abort();
  loading.resolve({ removeModelAssets });
  await pending;
  expect(f.ports.refresh).not.toHaveBeenCalled();
  expect(f.ports.fetch).not.toHaveBeenCalled();
  expect(f.cache.delete).not.toHaveBeenCalled();
  expect(f.events.update).toHaveBeenCalledWith({ downloadStatus: 'Model removal cancelled.' });
  expect(f.events.current()).toBeNull();
  expect(f.events.busy.mock.calls).toEqual([[true], [false]]);
});

it('reports a lazy loader failure and releases ownership for a successful retry', async () => {
  const f = modelFixture();
  f.ports.storage.mockReturnValue({ directory: '/models', sizes: {} });
  await removeModelOnDemand('photo', modelCatalogue, f.operations, f.ports, async () => {
    throw new Error('Model removal unavailable');
  });
  expect(f.events.update).toHaveBeenCalledWith({ downloadStatus: 'Model removal unavailable' });
  expect(f.events.current()).toBeNull();
  expect(f.cache.delete).not.toHaveBeenCalled();

  await removeModelOnDemand('photo', modelCatalogue, f.operations, f.ports, async () => ({ removeModelAssets }));
  expect(f.ports.fetch).toHaveBeenCalledWith('/paint/models/photo', {
    method: 'DELETE',
    headers: f.ports.headers,
    signal: expect.any(AbortSignal),
  });
  expect(f.cache.delete.mock.calls).toEqual([['/models/photo-hash']]);
  expect(f.events.update).toHaveBeenCalledWith({ downloadStatus: 'Photo removed from this device.' });
  expect(f.events.current()).toBeNull();
});

it('guards runtime deletion while loading and preserves model cache keys', async () => {
  const f = modelFixture();
  const loading = deferred<{ removeRuntimeAssets: typeof removeRuntimeAssets }>();
  const load = vi.fn(() => loading.promise);
  const pending = removeRuntimeOnDemand(modelCatalogue, f.operations, f.ports, load);
  expect(f.events.current()).not.toBeNull();
  f.events.current()!.abort();
  loading.resolve({ removeRuntimeAssets });
  await pending;
  expect(f.cache.delete).not.toHaveBeenCalled();
  expect(f.events.update).toHaveBeenCalledWith({ downloadStatus: 'Runtime removal cancelled.' });

  await removeRuntimeOnDemand(modelCatalogue, f.operations, f.ports, async () => ({ removeRuntimeAssets }));
  expect(f.cache.delete.mock.calls).toEqual([['/runtime/runtime.mjs'], ['/runtime/runtime.wasm']]);
  expect(f.events.current()).toBeNull();
});
