import { expect, it, vi } from 'vitest';
import { createLazyModelStore } from './editor/lazy-model-store.js';

function fakeStore() {
  return {
    modelKey: () => 'unused',
    openModelCache: vi.fn(async () => null),
    detectModelStorage: vi.fn(async () => null),
    getModelBytes: vi.fn(async () => new ArrayBuffer(4)),
    getRuntimeFiles: vi.fn(async () => ({})),
  };
}

it('keeps synchronous cache keys available without loading model storage', async () => {
  const actual = fakeStore();
  const load = vi.fn(async () => actual);
  const store = createLazyModelStore('https://paint.test', load);
  expect(store.modelKey({ hash: 'abc' })).toBe('https://paint.test/paint/model-cache/abc.onnx');
  expect(load).not.toHaveBeenCalled();
  await Promise.all([store.openModelCache(), store.detectModelStorage()]);
  expect(load).toHaveBeenCalledTimes(1);
  expect(actual.openModelCache).toHaveBeenCalledTimes(1);
  expect(actual.detectModelStorage).toHaveBeenCalledTimes(1);
  expect(await store.getRuntimeFiles()).toEqual({});
  expect(load).toHaveBeenCalledTimes(1);
});

it('retries a failed model-store module load', async () => {
  const load = vi.fn(async () => fakeStore()).mockRejectedValueOnce(new Error('unavailable'));
  const store = createLazyModelStore('https://paint.test', load);
  await expect(store.openModelCache()).rejects.toThrow('unavailable');
  expect(await store.openModelCache()).toBeNull();
  expect(load).toHaveBeenCalledTimes(2);
});
