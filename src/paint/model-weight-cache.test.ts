import { createHash, webcrypto } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { createModelStore } from '../../public/paint/modules/model-store.js';

const payload = Uint8Array.of(5, 9, 20, 1);
const otherPayload = Uint8Array.of(7, 8, 9);
const checksum = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');
const model = { repo: 'test-model', hash: checksum(payload) };
const otherModel = { repo: 'other-model', hash: checksum(otherPayload) };
const disk = { version: 1, sizes: {}, directory: 'models' };

function fixture() {
  const store = new Map<string, Response>();
  const cache = {
    match: vi.fn(async (key: string) => store.get(key)?.clone()),
    put: vi.fn(async (key: string, response: Response) => {
      store.set(key, response.clone());
    }),
    delete: vi.fn(async (key: string) => store.delete(key)),
  };
  const fetch = vi.fn(async (_url: string, _init?: RequestInit) => new Response(payload));
  const digest = vi.fn(async (algorithm: string, bytes: ArrayBuffer) => webcrypto.subtle.digest(algorithm, bytes));
  const open = vi.fn(async () => cache);
  const platform = {
    caches: { open },
    crypto: { subtle: { digest } },
    location: { hostname: '127.0.0.1', origin: 'http://127.0.0.1' },
    fetch,
  };
  const create = () => createModelStore(platform);
  const api = create();
  const key = api.modelKey(model);
  const otherKey = api.modelKey(otherModel);
  const seed = () => {
    store.set(key, new Response(payload));
    store.set(otherKey, new Response(otherPayload));
  };
  return { api, create, platform, store, cache, fetch, digest, open, key, otherKey, seed };
}

describe('Verified neural weight cache', () => {
  it('reuses verified weights from a fresh store offline without rewriting unrelated models', async () => {
    const f = fixture();
    f.seed();
    f.fetch.mockRejectedValue(new Error('Offline'));
    expect(new Uint8Array(await f.create().getModelBytes('video', model, null))).toEqual(payload);
    expect(f.fetch).not.toHaveBeenCalled();
    expect(f.digest).toHaveBeenCalledOnce();
    expect(f.cache.put).not.toHaveBeenCalled();
    expect(f.cache.delete).not.toHaveBeenCalled();
    expect(f.store.size).toBe(2);
  });

  it.each(['browser', 'disk'])('rejects cancellation after a verified %s cache hash', async (storage) => {
    const f = fixture();
    f.seed();
    const controller = new AbortController();
    f.digest.mockImplementationOnce(async (algorithm, bytes) => {
      const digest = await webcrypto.subtle.digest(algorithm, bytes);
      controller.abort();
      return digest;
    });
    await expect(
      f.api.getModelBytes('video', model, storage === 'disk' ? disk : null, controller.signal),
    ).rejects.toMatchObject({ name: 'AbortError' });
    expect(f.fetch).toHaveBeenCalledTimes(storage === 'disk' ? 1 : 0);
    expect(f.cache.put).not.toHaveBeenCalled();
    expect(f.cache.delete).not.toHaveBeenCalled();
    expect(f.store.size).toBe(2);
  });

  it.each(['browser', 'disk'])('releases an unread %s response that arrives after cancellation', async (storage) => {
    const f = fixture();
    const controller = new AbortController();
    const cancel = vi.fn();
    const body = new ReadableStream<Uint8Array>({
      start(source) {
        source.enqueue(payload);
      },
      cancel,
    });
    const response = new Response(body);
    const complete = async () => {
      controller.abort();
      return response;
    };
    if (storage === 'browser') f.cache.match.mockImplementationOnce(complete);
    else f.fetch.mockImplementationOnce(complete);
    await expect(
      f.api.getModelBytes('video', model, storage === 'disk' ? disk : null, controller.signal),
    ).rejects.toMatchObject({ name: 'AbortError' });
    expect(cancel).toHaveBeenCalledOnce();
    expect(body.locked).toBe(false);
    expect(f.digest).not.toHaveBeenCalled();
    expect(f.cache.put).not.toHaveBeenCalled();
    expect(f.cache.delete).not.toHaveBeenCalled();
  });

  it('preserves browser copies when migration to shared disk fails', async () => {
    const f = fixture();
    f.seed();
    f.fetch
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockResolvedValueOnce(new Response(null, { status: 507 }));
    await expect(f.api.getModelBytes('video', model, disk)).rejects.toThrow('save model to the shared disk cache');
    expect(f.fetch.mock.calls.map(([url, init]) => [url, init?.method ?? 'GET'])).toEqual([
      ['/paint/models/video', 'GET'],
      ['/paint/models/video', 'PUT'],
    ]);
    expect(new Uint8Array(f.fetch.mock.calls[1][1]!.body as ArrayBuffer)).toEqual(payload);
    expect(f.cache.delete).not.toHaveBeenCalled();
    expect(f.store.size).toBe(2);
    f.fetch.mockRejectedValue(new Error('Offline'));
    expect(new Uint8Array(await f.create().getModelBytes('video', model, null))).toEqual(payload);
  });

  it('evicts only the migrated browser copy after shared disk confirms success', async () => {
    const f = fixture();
    f.seed();
    f.fetch
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockResolvedValueOnce(Response.json({ stored: true }));
    expect(new Uint8Array(await f.api.getModelBytes('video', model, disk))).toEqual(payload);
    expect(f.fetch).toHaveBeenCalledTimes(2);
    expect(f.cache.delete).toHaveBeenCalledExactlyOnceWith(f.key);
    expect([...f.store.keys()]).toEqual([f.otherKey]);
    expect(new Uint8Array(await f.store.get(f.otherKey)!.clone().arrayBuffer())).toEqual(otherPayload);
  });

  it('does not evict the browser copy when disk migration completes after cancellation', async () => {
    const f = fixture();
    f.seed();
    const controller = new AbortController();
    f.fetch.mockImplementation(async (_url, init) => {
      if (init?.method !== 'PUT') return new Response(null, { status: 404 });
      controller.abort();
      return Response.json({ stored: true });
    });
    await expect(f.api.getModelBytes('video', model, disk, controller.signal)).rejects.toMatchObject({
      name: 'AbortError',
    });
    expect(f.cache.delete).not.toHaveBeenCalled();
    expect(f.store.size).toBe(2);
  });

  it('preserves unrelated weights after quota failure and succeeds on retry', async () => {
    const f = fixture();
    f.store.set(f.otherKey, new Response(otherPayload));
    f.cache.put.mockRejectedValueOnce(new DOMException('Quota exceeded', 'QuotaExceededError'));
    await expect(f.api.getModelBytes('video', model, null)).rejects.toThrow(/free.*storage/i);
    expect([...f.store.keys()]).toEqual([f.otherKey]);
    expect(f.cache.delete).not.toHaveBeenCalled();
    expect(new Uint8Array(await f.api.getModelBytes('video', model, null))).toEqual(payload);
    expect(f.fetch).toHaveBeenCalledTimes(2);
    expect(f.store.size).toBe(2);
    expect(new Uint8Array(await f.store.get(f.otherKey)!.clone().arrayBuffer())).toEqual(otherPayload);
  });

  it('fails before downloading when browser storage is unavailable and no disk is configured', async () => {
    const f = fixture();
    f.open.mockRejectedValue(new DOMException('Storage blocked', 'SecurityError'));
    await expect(f.api.getModelBytes('video', model, null)).rejects.toThrow('Browser storage is unavailable');
    expect(f.fetch).not.toHaveBeenCalled();
    expect(f.digest).not.toHaveBeenCalled();
  });

  it.each(['browser', 'disk'])(
    'rejects an oversized %s cache response before reading and repairs it',
    async (storage) => {
      const f = fixture();
      const cancel = vi.fn();
      const body = new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(payload);
        },
        cancel,
      });
      const response = new Response(body, { headers: { 'content-length': String(80 * 1024 * 1024 + 1) } });
      if (storage === 'browser') f.cache.match.mockResolvedValueOnce(response);
      else {
        f.fetch
          .mockResolvedValueOnce(response)
          .mockResolvedValueOnce(new Response(payload))
          .mockResolvedValueOnce(Response.json({ stored: true }));
      }
      expect(new Uint8Array(await f.api.getModelBytes('video', model, storage === 'disk' ? disk : null))).toEqual(
        payload,
      );
      expect(cancel).toHaveBeenCalledOnce();
      expect(body.locked).toBe(false);
      expect(f.digest).toHaveBeenCalledOnce();
      expect(f.fetch).toHaveBeenCalledTimes(storage === 'disk' ? 3 : 1);
      expect(f.cache.delete).toHaveBeenCalledWith(f.key);
    },
  );

  it('rejects cancellation during the downloaded hash before writing cache data', async () => {
    const f = fixture();
    const controller = new AbortController();
    f.digest.mockImplementationOnce(async (algorithm, bytes) => {
      const digest = await webcrypto.subtle.digest(algorithm, bytes);
      controller.abort();
      return digest;
    });
    await expect(f.api.getModelBytes('video', model, null, controller.signal)).rejects.toMatchObject({
      name: 'AbortError',
    });
    expect(f.cache.put).not.toHaveBeenCalled();
    expect(f.store.size).toBe(0);
  });

  it('reports cancellation after an atomic cache write without reporting false success or deleting valid bytes', async () => {
    const f = fixture();
    const controller = new AbortController();
    f.cache.put.mockImplementationOnce(async (key, response) => {
      f.store.set(key, response.clone());
      controller.abort();
    });
    await expect(f.api.getModelBytes('video', model, null, controller.signal)).rejects.toMatchObject({
      name: 'AbortError',
    });
    expect(f.cache.delete).not.toHaveBeenCalled();
    expect(new Uint8Array(await f.store.get(f.key)!.clone().arrayBuffer())).toEqual(payload);
    f.fetch.mockRejectedValue(new Error('Offline'));
    expect(new Uint8Array(await f.create().getModelBytes('video', model, null))).toEqual(payload);
    expect(f.fetch).toHaveBeenCalledTimes(1);
  });
});
