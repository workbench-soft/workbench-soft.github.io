import { webcrypto } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { runtimeBase, runtimeIntegrity } from '../../public/paint/modules/model-config.js';
import { createRuntimeStore } from '../../public/paint/modules/model-runtime.js';
import {
  checksum,
  runtimeCacheFixture,
  runtimeKey,
  runtimeManifest,
  runtimePayloads,
} from './model-runtime-cache-fixture';

const files = Object.keys(runtimePayloads);
const first = files[0];

describe('Pinned neural runtime cache', () => {
  it('verifies downloaded files and reuses them after a fresh store opens offline', async () => {
    const fixture = runtimeCacheFixture();
    const initial = await fixture.api.getRuntimeFiles();
    expect(Object.keys(initial)).toEqual(files);
    for (const [file, bytes] of Object.entries(runtimePayloads)) {
      expect(new Uint8Array(initial[file])).toEqual(bytes);
      expect(new Uint8Array(await fixture.store.get(runtimeKey(file))!.clone().arrayBuffer())).toEqual(bytes);
    }
    expect(fixture.fetch).toHaveBeenCalledTimes(files.length);
    expect(fixture.fetch.mock.calls.every(([, init]) => init?.credentials === 'omit')).toBe(true);
    fixture.fetch.mockRejectedValue(new Error('Offline'));
    const reopened = await fixture.create().getRuntimeFiles();
    expect(new Uint8Array(reopened[first])).toEqual(runtimePayloads[first]);
    expect(fixture.fetch).toHaveBeenCalledTimes(files.length);
  });

  it.each([undefined, { 'X-Paint-SHA256': '0'.repeat(64) }])(
    'validates legacy cache bytes against the manifest, independently of digest headers: %j',
    async (headers) => {
      const fixture = runtimeCacheFixture();
      fixture.seed(headers);
      fixture.fetch.mockRejectedValue(new Error('Offline'));
      const loaded = await fixture.api.getRuntimeFiles();
      expect(new Uint8Array(loaded[first])).toEqual(runtimePayloads[first]);
      expect(fixture.fetch).not.toHaveBeenCalled();
      expect(fixture.cache.put).not.toHaveBeenCalled();
      expect(fixture.cache.delete).not.toHaveBeenCalled();
    },
  );

  it('repairs hostile cached bytes even when their stored checksum agrees with the hostile content', async () => {
    const fixture = runtimeCacheFixture();
    fixture.seed();
    const hostile = new Uint8Array(runtimePayloads[first].length).fill(255);
    fixture.store.set(runtimeKey(first), new Response(hostile, { headers: { 'X-Paint-SHA256': checksum(hostile) } }));
    const loaded = await fixture.api.getRuntimeFiles();
    expect(new Uint8Array(loaded[first])).toEqual(runtimePayloads[first]);
    expect(fixture.cache.delete).toHaveBeenCalledWith(runtimeKey(first));
    expect(fixture.fetch).toHaveBeenCalledExactlyOnceWith(runtimeBase + first, expect.any(Object));
    fixture.fetch.mockRejectedValue(new Error('Offline'));
    await fixture.create().getRuntimeFiles();
    expect(fixture.fetch).toHaveBeenCalledTimes(1);
  });

  it('rejects altered network content before persisting it', async () => {
    const fixture = runtimeCacheFixture();
    const hostile = new Uint8Array(runtimePayloads[first].length).fill(255);
    fixture.fetch.mockResolvedValue(new Response(hostile, { headers: { 'X-Paint-SHA256': checksum(hostile) } }));
    await expect(fixture.api.getRuntimeFiles()).rejects.toThrow(/integrity/i);
    expect(fixture.store.size).toBe(0);
    expect(fixture.cache.put).not.toHaveBeenCalled();
    expect(fixture.fetch).toHaveBeenCalledTimes(1);
  });

  it('replaces an unreadable cached response while preserving the other verified assets', async () => {
    const fixture = runtimeCacheFixture();
    fixture.seed();
    fixture.store.set(
      runtimeKey(first),
      new Response(new ReadableStream({ start: (controller) => controller.error(new Error('Cache read failed')) })),
    );
    const loaded = await fixture.api.getRuntimeFiles();
    expect(new Uint8Array(loaded[first])).toEqual(runtimePayloads[first]);
    expect(fixture.cache.delete).toHaveBeenCalledExactlyOnceWith(runtimeKey(first));
    expect(fixture.fetch).toHaveBeenCalledExactlyOnceWith(runtimeBase + first, expect.any(Object));
    expect(fixture.store.size).toBe(files.length);
  });

  it('evicts an oversized cached response without hashing or returning its bytes when offline', async () => {
    const fixture = runtimeCacheFixture();
    fixture.seed();
    fixture.store.set(
      runtimeKey(first),
      new Response(new Uint8Array(runtimeManifest[first].bytes + 1), {
        headers: { 'Content-Length': String(runtimeManifest[first].bytes + 1) },
      }),
    );
    fixture.fetch.mockRejectedValue(new Error('Offline'));
    await expect(fixture.api.getRuntimeFiles()).rejects.toThrow('Offline');
    expect(fixture.digest).not.toHaveBeenCalled();
    expect(fixture.cache.delete).toHaveBeenCalledExactlyOnceWith(runtimeKey(first));
    expect(fixture.store.size).toBe(files.length - 1);
  });

  it('rejects truncated downloads before hashing or persisting them', async () => {
    const fixture = runtimeCacheFixture();
    fixture.fetch.mockResolvedValue(new Response(new Uint8Array([1])));
    await expect(fixture.api.getRuntimeFiles()).rejects.toThrow(/integrity/i);
    expect(fixture.digest).not.toHaveBeenCalled();
    expect(fixture.cache.put).not.toHaveBeenCalled();
  });

  it('retains completed assets after a network interruption and retries only missing files', async () => {
    const fixture = runtimeCacheFixture();
    fixture.fetch
      .mockResolvedValueOnce(new Response(runtimePayloads[first]))
      .mockRejectedValueOnce(new Error('Connection lost'));
    await expect(fixture.api.getRuntimeFiles()).rejects.toThrow('Connection lost');
    expect([...fixture.store.keys()]).toEqual([runtimeKey(first)]);
    await fixture.api.getRuntimeFiles();
    expect(fixture.fetch.mock.calls.map(([url]) => url)).toEqual([
      runtimeBase + first,
      runtimeBase + files[1],
      runtimeBase + files[1],
      runtimeBase + files[2],
    ]);
    expect(fixture.store.size).toBe(files.length);
  });

  it('reports quota failure, preserves existing assets, and succeeds after storage becomes available', async () => {
    const fixture = runtimeCacheFixture();
    fixture.store.set(runtimeKey(first), new Response(runtimePayloads[first]));
    fixture.cache.put.mockRejectedValueOnce(new DOMException('Quota exceeded', 'QuotaExceededError'));
    await expect(fixture.api.getRuntimeFiles()).rejects.toThrow(/free.*storage/i);
    expect([...fixture.store.keys()]).toEqual([runtimeKey(first)]);
    expect(fixture.cache.delete).not.toHaveBeenCalled();
    await fixture.api.getRuntimeFiles();
    expect(fixture.store.size).toBe(files.length);
    expect(fixture.fetch.mock.calls.some(([url]) => url === runtimeBase + first)).toBe(false);
  });

  it('rejects a pre-cancelled request without opening storage or requesting network data', async () => {
    const fixture = runtimeCacheFixture();
    const controller = new AbortController();
    controller.abort();
    await expect(fixture.api.getRuntimeFiles(controller.signal)).rejects.toMatchObject({ name: 'AbortError' });
    expect(fixture.platform.caches.open).not.toHaveBeenCalled();
    expect(fixture.fetch).not.toHaveBeenCalled();
  });

  it('honors cancellation while looking up a cached file', async () => {
    const fixture = runtimeCacheFixture();
    fixture.seed();
    const controller = new AbortController();
    fixture.cache.match.mockImplementationOnce(async (key) => {
      controller.abort();
      return fixture.store.get(key)!.clone();
    });
    await expect(fixture.api.getRuntimeFiles(controller.signal)).rejects.toMatchObject({ name: 'AbortError' });
    expect(fixture.fetch).not.toHaveBeenCalled();
    expect(fixture.digest).not.toHaveBeenCalled();
    expect(fixture.cache.match).toHaveBeenCalledTimes(1);
  });

  it('honors cancellation during cached integrity verification without evicting valid data', async () => {
    const fixture = runtimeCacheFixture();
    fixture.seed();
    const controller = new AbortController();
    fixture.digest.mockImplementationOnce(async (algorithm, bytes) => {
      const digest = await webcrypto.subtle.digest(algorithm, bytes);
      controller.abort();
      return digest;
    });
    await expect(fixture.api.getRuntimeFiles(controller.signal)).rejects.toMatchObject({ name: 'AbortError' });
    expect(fixture.fetch).not.toHaveBeenCalled();
    expect(fixture.cache.delete).not.toHaveBeenCalled();
    expect(fixture.store.size).toBe(files.length);
  });

  it('honors cancellation during downloaded integrity verification before a cache write', async () => {
    const fixture = runtimeCacheFixture();
    const controller = new AbortController();
    fixture.digest.mockImplementationOnce(async (algorithm, bytes) => {
      const digest = await webcrypto.subtle.digest(algorithm, bytes);
      controller.abort();
      return digest;
    });
    await expect(fixture.api.getRuntimeFiles(controller.signal)).rejects.toMatchObject({ name: 'AbortError' });
    expect(fixture.fetch).toHaveBeenCalledTimes(1);
    expect(fixture.cache.put).not.toHaveBeenCalled();
    expect(fixture.store.size).toBe(0);
  });

  it('does not fetch later assets when cancellation happens during a completed cache write', async () => {
    const fixture = runtimeCacheFixture();
    const controller = new AbortController();
    fixture.cache.put.mockImplementationOnce(async (key, response) => {
      fixture.store.set(key, response.clone());
      controller.abort();
    });
    await expect(fixture.api.getRuntimeFiles(controller.signal)).rejects.toMatchObject({ name: 'AbortError' });
    expect(fixture.fetch).toHaveBeenCalledTimes(1);
    expect([...fixture.store.keys()]).toEqual([runtimeKey(first)]);
  });

  it('keeps verified memory-only fallback when browser storage is unavailable', async () => {
    const fixture = runtimeCacheFixture(false);
    const loaded = await fixture.api.getRuntimeFiles();
    expect(new Uint8Array(loaded[first])).toEqual(runtimePayloads[first]);
    expect(fixture.digest).toHaveBeenCalledTimes(files.length);
    expect(fixture.cache.put).not.toHaveBeenCalled();
    fixture.fetch.mockResolvedValue(new Response(new Uint8Array(runtimeManifest[first].bytes).fill(255)));
    await expect(fixture.api.getRuntimeFiles()).rejects.toThrow(/integrity/i);
  });

  it('uses the production manifest by default and rejects arbitrary downloaded bytes', async () => {
    const fixture = runtimeCacheFixture();
    const api = createRuntimeStore(fixture.platform, fixture.io);
    await expect(api.getRuntimeFiles()).rejects.toThrow(/integrity/i);
    expect(fixture.cache.put).not.toHaveBeenCalled();
  });

  it('applies the production per-file byte bound before hashing an oversized download', async () => {
    const fixture = runtimeCacheFixture();
    fixture.fetch.mockResolvedValue(
      new Response(new Uint8Array([1]), {
        headers: { 'Content-Length': String(Object.values(runtimeIntegrity)[0].bytes + 1) },
      }),
    );
    const api = createRuntimeStore(fixture.platform, fixture.io);
    await expect(api.getRuntimeFiles()).rejects.toThrow(/size limit/i);
    expect(fixture.digest).not.toHaveBeenCalled();
    expect(fixture.cache.put).not.toHaveBeenCalled();
    expect(fixture.fetch).toHaveBeenCalledTimes(1);
  });
});
