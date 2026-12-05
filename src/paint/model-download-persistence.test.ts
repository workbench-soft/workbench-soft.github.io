import { describe, expect, it, vi } from 'vitest';
import { createModelIO } from '../../public/paint/modules/model-io.js';
import { createRuntimeStore } from '../../public/paint/modules/model-runtime.js';
import { downloadModels } from './engine/model-download';
import { modelCatalogue, modelFixture } from './model-lifecycle-fixture';
import { disk, model, payload, weightCacheFixture } from './model-weight-cache-fixture';

const file = 'ort.webgpu.min.mjs';
const saved = { downloadStatus: 'Selected models and runtime are saved on this device.' };
const catalogue = {
  ...modelCatalogue,
  models: { video: { ...modelCatalogue.models.video, ...model } },
  runtimeFiles: [file],
};

function fixture(persistent: boolean) {
  const operation = modelFixture();
  const storage = weightCacheFixture();
  if (!persistent) storage.open.mockRejectedValue(new DOMException('Storage blocked', 'SecurityError'));
  const runtime = createRuntimeStore(storage.platform, createModelIO(storage.platform), {
    [file]: { hash: model.hash, bytes: payload.length },
  });
  const ports = {
    ...operation.ports,
    storage: () => disk,
    model: storage.api.getModelBytes,
    runtime: vi.fn(runtime.getRuntimeFiles),
  };
  return { ...operation, storage, runtime, ports };
}

describe('Explicit neural model download persistence', () => {
  it('reports unavailable runtime storage without a runtime download or false saved success', async () => {
    const f = fixture(false);
    await downloadModels(['video'], catalogue, f.operations, f.ports);
    expect(f.storage.fetch).toHaveBeenCalledExactlyOnceWith('/paint/models/video', expect.any(Object));
    expect(f.ports.runtime).toHaveBeenCalledExactlyOnceWith(expect.any(AbortSignal), expect.any(Function), {
      requireCache: true,
    });
    expect(f.events.update).toHaveBeenCalledWith({
      downloadStatus: 'Browser storage is unavailable. Allow site storage to save the neural runtime.',
    });
    expect(f.events.update).not.toHaveBeenCalledWith(saved);
    expect(f.storage.cache.put).not.toHaveBeenCalled();
    expect(f.events.current()).toBeNull();
  });

  it('reports saved only after verified runtime bytes are written to the device cache', async () => {
    const f = fixture(true);
    await downloadModels(['video'], catalogue, f.operations, f.ports);
    expect(f.storage.fetch).toHaveBeenCalledTimes(2);
    expect(f.storage.cache.put).toHaveBeenCalledOnce();
    const response = f.storage.store.values().next().value!;
    expect(new Uint8Array(await response.clone().arrayBuffer())).toEqual(payload);
    expect(f.events.update).toHaveBeenCalledWith(saved);
  });

  it('retains verified memory-only runtime loading for inference', async () => {
    const f = fixture(false);
    const assets = await f.runtime.getRuntimeFiles();
    expect(new Uint8Array(assets[file])).toEqual(payload);
    expect(f.storage.fetch).toHaveBeenCalledOnce();
    expect(f.storage.cache.put).not.toHaveBeenCalled();
  });
});
