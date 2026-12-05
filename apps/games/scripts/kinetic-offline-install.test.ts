import { describe, expect, it } from 'vitest';
import { offlineHarness, ASSET, PAGE, VERSION, pageBody } from './kinetic-offline-test-support.ts';

describe('offline worker installation', () => {
  it('stores the exact static manifest using anonymous requests', async () => {
    const worker = offlineHarness();
    await worker.emit('install');
    expect(worker.fetch.mock.calls).toEqual([
      [PAGE, { credentials: 'omit', cache: 'reload' }],
      [ASSET, { credentials: 'omit', cache: 'reload' }],
    ]);
    const cache = await worker.caches.open(worker.cacheName);
    expect([...cache.entries.keys()]).toEqual([PAGE, ASSET]);
    expect(await (await cache.match(PAGE))?.text()).toBe(pageBody());
    expect(await worker.status()).toEqual({ ready: true, version: VERSION });
    expect(worker.fetch).toHaveBeenCalledTimes(2);
  });

  it('rejects a deployment-raced page and keeps the previous build cache', async () => {
    const worker = offlineHarness();
    const previous = await worker.caches.open('kinetic-offline-previous');
    await previous.put(PAGE, new Response(pageBody('previous')));
    worker.fetch.mockResolvedValue(new Response(pageBody('newer')));
    await expect(worker.emit('install')).rejects.toThrow('Offline build changed');
    expect(await worker.caches.keys()).toEqual(['kinetic-offline-previous']);
    expect(await (await previous.match(PAGE))?.text()).toBe(pageBody('previous'));
  });

  it.each(['redirect', 'http error', 'quota'])('discards an incomplete installation on %s', async (failure) => {
    const worker = offlineHarness();
    const cache = await worker.caches.open(worker.cacheName);
    if (failure === 'quota') cache.quota = true;
    else {
      const response = new Response(pageBody(), { status: failure === 'http error' ? 503 : 200 });
      if (failure === 'redirect') Object.defineProperty(response, 'redirected', { value: true });
      worker.fetch.mockResolvedValue(response);
    }
    await expect(worker.emit('install')).rejects.toThrow(
      failure === 'quota' ? 'Storage full' : 'Offline file unavailable',
    );
    expect(await worker.caches.keys()).toEqual([]);
  });

  it('removes obsolete Kinetic caches on activation and preserves unrelated application caches', async () => {
    const worker = offlineHarness();
    await worker.caches.open('other-app-cache');
    await worker.caches.open('kinetic-offline-previous');
    await worker.emit('install');
    await worker.emit('activate');
    expect((await worker.caches.keys()).toSorted()).toEqual(['kinetic-offline-build-a', 'other-app-cache']);
    expect(worker.claim).toHaveBeenCalledOnce();
  });
});
