import { describe, expect, it } from 'vitest';
import { runtimeBase } from '../../public/paint/modules/model-config.js';
import { runtimeCacheFixture, runtimeKey, runtimeManifest, runtimePayloads } from './model-runtime-cache-fixture';

const files = Object.keys(runtimePayloads);
const first = files[0];

describe('Pinned neural runtime storage recovery', () => {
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

  it('keeps verified memory-only fallback when browser storage is unavailable', async () => {
    const fixture = runtimeCacheFixture(false);
    const loaded = await fixture.api.getRuntimeFiles();
    expect(new Uint8Array(loaded[first])).toEqual(runtimePayloads[first]);
    expect(fixture.digest).toHaveBeenCalledTimes(files.length);
    expect(fixture.cache.put).not.toHaveBeenCalled();
    fixture.fetch.mockResolvedValue(new Response(new Uint8Array(runtimeManifest[first].bytes).fill(255)));
    await expect(fixture.api.getRuntimeFiles()).rejects.toThrow(/integrity/i);
  });
});
