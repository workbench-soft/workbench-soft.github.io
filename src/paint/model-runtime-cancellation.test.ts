import { webcrypto } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { runtimeCacheFixture, runtimeKey, runtimePayloads } from './model-runtime-cache-fixture';

const files = Object.keys(runtimePayloads);
const first = files[0];

describe('Pinned neural runtime cancellation', () => {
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
});
