import { webcrypto } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { disk, model, payload, weightCacheFixture as fixture } from './model-weight-cache-fixture';

describe('Verified neural weight cache cancellation', () => {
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
