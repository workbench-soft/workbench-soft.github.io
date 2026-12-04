import { describe, expect, it, vi } from 'vitest';
import { downloadModels } from './engine/model-download';
import { removeModel, removeRuntime } from './engine/model-removal';
import { persistModels } from './engine/model-persistence';
import { modelCatalogue, modelFixture } from './model-lifecycle-fixture';
import { deferred } from './upscale-workflow-fixture';

describe('Paint model operations', () => {
  it('downloads models sequentially before the runtime and requests persistence during the user action', async () => {
    const f = modelFixture();
    const first = deferred<ArrayBuffer>();
    f.ports.model.mockReturnValueOnce(first.promise);
    const pending = downloadModels(['photo', 'video'], modelCatalogue, f.operations, f.ports);
    expect(f.ports.persist).toHaveBeenCalledTimes(1);
    await vi.waitFor(() => expect(f.ports.model).toHaveBeenCalledTimes(1));
    expect(f.ports.runtime).not.toHaveBeenCalled();
    expect(f.ports.model.mock.calls[0][0]).toBe('photo');
    first.resolve(new ArrayBuffer(4));
    await pending;
    expect(f.ports.model.mock.calls.map(([id]) => id)).toEqual(['photo', 'video']);
    expect(f.ports.runtime).toHaveBeenCalledTimes(1);
    expect(f.events.current()).toBeNull();
    expect(f.events.options).toHaveBeenCalledTimes(1);
    expect(f.events.refresh).toHaveBeenCalledTimes(1);
    expect(f.events.busy.mock.calls).toEqual([[true], [false]]);
    expect(f.events.update).toHaveBeenLastCalledWith({ busy: false, downloading: false, downloadProgress: null });
    expect(f.events.update).toHaveBeenCalledWith({
      downloadStatus: 'Selected models and runtime are saved on this device.',
    });
  });

  it('blocks storage mutations while another model operation or upscaler owns the state', async () => {
    const f = modelFixture();
    f.events.upscaling.mockReturnValue(true);
    await downloadModels(['photo'], modelCatalogue, f.operations, f.ports);
    f.events.upscaling.mockReturnValue(false);
    f.events.set(new AbortController());
    await removeModel('photo', modelCatalogue, f.operations, f.ports);
    expect(f.ports.refresh).not.toHaveBeenCalled();
    expect(f.ports.persist).not.toHaveBeenCalled();
    expect(f.ports.fetch).not.toHaveBeenCalled();
  });

  it('stops before the next download and ignores progress after cancellation', async () => {
    const f = modelFixture();
    const first = deferred<ArrayBuffer>();
    f.ports.model.mockReturnValueOnce(first.promise);
    const pending = downloadModels(['photo', 'video'], modelCatalogue, f.operations, f.ports);
    await vi.waitFor(() => expect(f.ports.model).toHaveBeenCalledTimes(1));
    f.events.current()!.abort();
    f.events.update.mockClear();
    f.ports.model.mock.calls[0][4](3, 4);
    expect(f.events.update).not.toHaveBeenCalled();
    first.resolve(new ArrayBuffer(4));
    await pending;
    expect(f.ports.model).toHaveBeenCalledTimes(1);
    expect(f.ports.runtime).not.toHaveBeenCalled();
    expect(f.events.update).toHaveBeenCalledWith({ downloadStatus: 'Download cancelled.' });
    expect(f.events.current()).toBeNull();
  });

  it('cannot clear or update a replacement operation after an old failure', async () => {
    const f = modelFixture();
    const first = deferred<ArrayBuffer>();
    f.ports.model.mockReturnValueOnce(first.promise);
    const pending = downloadModels(['photo'], modelCatalogue, f.operations, f.ports);
    await vi.waitFor(() => expect(f.ports.model).toHaveBeenCalledTimes(1));
    const replacement = new AbortController();
    f.events.set(replacement);
    f.events.update.mockClear();
    first.reject(new Error('Old failure'));
    await pending;
    expect(f.events.current()).toBe(replacement);
    expect(f.events.update).not.toHaveBeenCalled();
    expect(f.events.options).not.toHaveBeenCalled();
    expect(f.events.refresh).not.toHaveBeenCalled();
  });

  it('does not start downloads after cancellation during inventory inspection', async () => {
    const f = modelFixture();
    f.ports.refresh.mockImplementationOnce(async () => {
      f.events.current()!.abort();
    });
    await downloadModels(['photo'], modelCatalogue, f.operations, f.ports);
    expect(f.ports.model).not.toHaveBeenCalled();
    expect(f.ports.runtime).not.toHaveBeenCalled();
    expect(f.events.update).toHaveBeenCalledWith({ downloadStatus: 'Download cancelled.' });
  });

  it('reports failures and refreshes storage without attempting remaining models or runtime', async () => {
    const f = modelFixture();
    f.ports.model.mockRejectedValueOnce(new Error('Integrity check failed'));
    await downloadModels(['photo', 'video'], modelCatalogue, f.operations, f.ports);
    expect(f.ports.model).toHaveBeenCalledTimes(1);
    expect(f.ports.runtime).not.toHaveBeenCalled();
    expect(f.events.update).toHaveBeenCalledWith({ downloadStatus: 'Integrity check failed' });
    expect(f.events.current()).toBeNull();
    expect(f.events.refresh).toHaveBeenCalledTimes(1);
  });

  it('removes a disk model and its browser copy without touching runtime keys', async () => {
    const f = modelFixture();
    f.ports.storage.mockReturnValue({ directory: '/models', sizes: {} });
    await removeModel('photo', modelCatalogue, f.operations, f.ports);
    expect(f.ports.fetch).toHaveBeenCalledWith('/paint/models/photo', {
      method: 'DELETE',
      headers: f.ports.headers,
      signal: expect.any(AbortSignal),
    });
    expect(f.cache.delete.mock.calls).toEqual([['/models/photo-hash']]);
    expect(f.events.update).toHaveBeenCalledWith({ downloadStatus: 'Photo removed from this device.' });
  });

  it('retains the browser copy when remote removal fails or is cancelled', async () => {
    const f = modelFixture();
    f.ports.storage.mockReturnValue({ directory: '/models', sizes: {} });
    f.ports.fetch.mockResolvedValueOnce(new Response(null, { status: 503 }));
    await removeModel('photo', modelCatalogue, f.operations, f.ports);
    expect(f.cache.delete).not.toHaveBeenCalled();
    expect(f.events.update).toHaveBeenCalledWith({ downloadStatus: 'Could not delete the shared model.' });
    f.ports.fetch.mockImplementationOnce(async () => {
      f.events.current()!.abort();
      return new Response();
    });
    await removeModel('photo', modelCatalogue, f.operations, f.ports);
    expect(f.cache.delete).not.toHaveBeenCalled();
    expect(f.events.update).toHaveBeenCalledWith({ downloadStatus: 'Model removal cancelled.' });
  });

  it('removes runtime keys sequentially and stops further deletion after cancellation', async () => {
    const f = modelFixture();
    f.cache.delete.mockImplementationOnce(async () => {
      f.events.current()!.abort();
      return true;
    });
    await removeRuntime(modelCatalogue, f.operations, f.ports);
    expect(f.cache.delete.mock.calls).toEqual([['/runtime/runtime.mjs']]);
    expect(f.events.update).toHaveBeenCalledWith({ downloadStatus: 'Runtime removal cancelled.' });
    f.cache.delete.mockClear();
    await removeRuntime(modelCatalogue, f.operations, f.ports);
    expect(f.cache.delete.mock.calls).toEqual([['/runtime/runtime.mjs'], ['/runtime/runtime.wasm']]);
    expect(f.events.update).toHaveBeenCalledWith({ downloadStatus: 'Neural runtime removed. Models are retained.' });
  });

  it.each(['granted', 'declined', 'unavailable'])('handles %s persistence and refreshes inventory', async (state) => {
    const f = modelFixture();
    if (state === 'declined') f.ports.persist.mockResolvedValueOnce(false);
    if (state === 'unavailable') f.ports.persist.mockRejectedValueOnce(new Error('Denied'));
    const pending = persistModels(f.operations, f.ports.persist);
    expect(f.ports.persist).toHaveBeenCalledTimes(1);
    await pending;
    expect(f.events.update).toHaveBeenCalledWith({
      downloadStatus:
        state === 'granted'
          ? 'Browser granted persistent storage.'
          : state === 'declined'
            ? 'Browser did not grant persistence. Downloads still use the device cache.'
            : 'Persistent storage is unavailable in this browser.',
    });
    expect(f.events.current()).toBeNull();
    expect(f.events.refresh).toHaveBeenCalledTimes(1);
    expect(f.events.options).not.toHaveBeenCalled();
  });
});
