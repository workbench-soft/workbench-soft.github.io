import { describe, expect, it, vi } from 'vitest';
import { disk, model, otherPayload, payload, weightCacheFixture as fixture } from './model-weight-cache-fixture';

describe('Verified neural weight cache storage', () => {
  it('returns a verified disk hit without opening browser storage', async () => {
    const f = fixture();
    f.open.mockRejectedValue(new DOMException('Storage blocked', 'SecurityError'));
    expect(new Uint8Array(await f.api.getModelBytes('video', model, disk))).toEqual(payload);
    expect(f.fetch).toHaveBeenCalledExactlyOnceWith('/paint/models/video', expect.any(Object));
    expect(f.platform.caches.open).not.toHaveBeenCalled();
    expect(f.cache.match).not.toHaveBeenCalled();
    expect(f.cache.put).not.toHaveBeenCalled();
  });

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
});
