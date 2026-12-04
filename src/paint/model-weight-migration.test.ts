import { describe, expect, it } from 'vitest';
import { disk, model, otherPayload, payload, weightCacheFixture as fixture } from './model-weight-cache-fixture';

describe('Verified neural weight disk migration', () => {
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
});
