import { describe, expect, it } from 'vitest';
import { offlineHarness, PAGE, ASSET, request, pageBody } from './kinetic-offline-test-support.ts';

describe('offline worker request boundaries', () => {
  it('serves anonymous cached HTML for an offline project navigation without saving query data', async () => {
    const worker = offlineHarness();
    await worker.emit('install');
    worker.fetch.mockRejectedValue(new TypeError('Offline'));
    const response = await worker.emit('fetch', { request: request(PAGE + '?draft=project-id', 'navigate') });
    expect(await response?.text()).toBe(pageBody());
    const cache = await worker.caches.open(worker.cacheName);
    expect([...cache.entries.keys()]).toEqual([PAGE, ASSET]);
  });

  it('prefers live navigation without caching a personalized response', async () => {
    const worker = offlineHarness();
    await worker.emit('install');
    worker.fetch.mockResolvedValue(new Response('personalized page'));
    const response = await worker.emit('fetch', { request: request(PAGE + '?room=private', 'navigate') });
    expect(await response?.text()).toBe('personalized page');
    const cache = await worker.caches.open(worker.cacheName);
    expect(await (await cache.match(PAGE))?.text()).toBe(pageBody());
  });

  it('uses cached static assets while offline and returns a failed response when no page exists', async () => {
    const worker = offlineHarness();
    await worker.emit('install');
    worker.fetch.mockRejectedValue(new TypeError('Offline'));
    const asset = await worker.emit('fetch', { request: request(ASSET) });
    expect(await asset?.text()).toBe('engine source');
    (await worker.caches.open(worker.cacheName)).entries.delete(PAGE);
    const page = await worker.emit('fetch', { request: request(PAGE, 'navigate') });
    expect(page?.type).toBe('error');
  });

  it.each([
    ['/games/api/private-room', 'cors', 'GET'],
    ['/games/api/profile', 'cors', 'POST'],
    [PAGE, 'navigate', 'POST'],
    [ASSET + '?token=private', 'cors', 'GET'],
    ['/games/_astro/unlisted.hash.js', 'cors', 'GET'],
    ['https://external.example/games/kinetic/', 'navigate', 'GET'],
  ])('passes %s through without reading or changing the offline cache', async (path, mode, method) => {
    const worker = offlineHarness();
    await worker.emit('install');
    worker.fetch.mockClear();
    expect(await worker.emit('fetch', { request: request(path, mode, method) })).toBeUndefined();
    expect(worker.fetch).not.toHaveBeenCalled();
    expect([...(await worker.caches.open(worker.cacheName)).entries.keys()]).toEqual([PAGE, ASSET]);
  });
});
