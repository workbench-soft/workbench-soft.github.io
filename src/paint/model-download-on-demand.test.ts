import { expect, it, vi } from 'vitest';
import { downloadModelsOnDemand } from './editor/model-download-action';
import { downloadModelAssets } from './engine/model-download';
import { modelCatalogue, modelFixture } from './model-lifecycle-fixture';
import { deferred } from './upscale-workflow-fixture';

it('requests persistence during the initiating action and holds the operation guard while loading', async () => {
  const f = modelFixture();
  const loading = deferred<{ downloadModelAssets: typeof downloadModelAssets }>();
  const load = vi.fn(() => loading.promise);
  const pending = downloadModelsOnDemand(['photo'], modelCatalogue, f.operations, f.ports, load);
  expect(f.events.current()).not.toBeNull();
  expect(f.ports.persist).toHaveBeenCalledOnce();
  expect(f.ports.model).not.toHaveBeenCalled();
  await downloadModelsOnDemand(['video'], modelCatalogue, f.operations, f.ports, load);
  expect(load).toHaveBeenCalledOnce();
  f.events.current()!.abort();
  loading.resolve({ downloadModelAssets });
  await pending;
  expect(f.ports.refresh).not.toHaveBeenCalled();
  expect(f.ports.model).not.toHaveBeenCalled();
  expect(f.ports.runtime).not.toHaveBeenCalled();
  expect(f.events.update).toHaveBeenCalledWith({ downloadStatus: 'Download cancelled.' });
  expect(f.events.current()).toBeNull();
});

it('reports loader errors and downloads models and cached runtime after retry', async () => {
  const f = modelFixture();
  await downloadModelsOnDemand(['photo'], modelCatalogue, f.operations, f.ports, async () => {
    throw new Error('Download module unavailable');
  });
  expect(f.events.current()).toBeNull();
  expect(f.events.update).toHaveBeenCalledWith({ downloadStatus: 'Download module unavailable' });
  expect(f.ports.model).not.toHaveBeenCalled();

  await downloadModelsOnDemand(['photo', 'video'], modelCatalogue, f.operations, f.ports, async () => ({
    downloadModelAssets,
  }));
  expect(f.ports.model.mock.calls.map(([id]) => id)).toEqual(['photo', 'video']);
  expect(f.ports.runtime).toHaveBeenCalledOnce();
  expect(f.ports.persist).toHaveBeenCalledTimes(2);
  expect(f.events.current()).toBeNull();
});
