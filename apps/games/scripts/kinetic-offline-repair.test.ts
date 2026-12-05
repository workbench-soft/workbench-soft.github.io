import { describe, expect, it } from 'vitest';
import { offlineHarness, PAGE, ASSET, VERSION, pageBody } from './kinetic-offline-test-support.ts';

describe('offline cache recovery', () => {
  it('repairs only missing static files and reports the matching build version', async () => {
    const worker = offlineHarness();
    await worker.emit('install');
    const cache = await worker.caches.open(worker.cacheName);
    cache.entries.delete(ASSET);
    worker.fetch.mockClear();
    expect(await worker.status()).toEqual({ ready: true, version: VERSION });
    expect(worker.fetch.mock.calls).toEqual([[ASSET, { credentials: 'omit', cache: 'reload' }]]);
    expect(await (await cache.match(ASSET))?.text()).toBe('engine source');
  });

  it('rejects newer HTML during repair without replacing the remaining valid assets', async () => {
    const worker = offlineHarness();
    await worker.emit('install');
    const cache = await worker.caches.open(worker.cacheName);
    cache.entries.delete(PAGE);
    worker.fetch.mockResolvedValue(new Response(pageBody('next-build')));
    expect(await worker.status()).toEqual({ ready: false, version: VERSION });
    expect(await cache.match(PAGE)).toBeUndefined();
    expect(await (await cache.match(ASSET))?.text()).toBe('engine source');
  });

  it.each(['offline', 'quota'])('reports incomplete storage on %s and permits a later repair', async (failure) => {
    const worker = offlineHarness();
    await worker.emit('install');
    const cache = await worker.caches.open(worker.cacheName);
    cache.entries.delete(ASSET);
    if (failure === 'offline') worker.fetch.mockRejectedValue(new TypeError('Offline'));
    else cache.quota = true;
    expect(await worker.status()).toEqual({ ready: false, version: VERSION });
    expect(await (await cache.match(PAGE))?.text()).toBe(pageBody());
    cache.quota = false;
    worker.fetch.mockResolvedValue(new Response('recovered engine source'));
    expect(await worker.status()).toEqual({ ready: true, version: VERSION });
    expect(await (await cache.match(ASSET))?.text()).toBe('recovered engine source');
  });

  it('repairs a cleared cache with the same build and ignores unrelated messages', async () => {
    const worker = offlineHarness();
    await worker.emit('install');
    await worker.caches.delete(worker.cacheName);
    expect(await worker.status()).toEqual({ ready: true, version: VERSION });
    worker.fetch.mockClear();
    await worker.emit('message', { data: { t: 'cache-this', url: '/private' } });
    expect(worker.fetch).not.toHaveBeenCalled();
    expect([...(await worker.caches.open(worker.cacheName)).entries.keys()]).toEqual([PAGE, ASSET]);
  });
});
