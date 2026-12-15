import { expect, it, vi } from 'vitest';
import { removeModelOnDemand } from './editor/model-removal-action';
import { removeModelAssets } from './engine/model-removal';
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
