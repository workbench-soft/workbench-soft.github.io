import { createHash, webcrypto } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';

import { createModelStore } from '../../public/paint/modules/model-store.js';

const payload = new Uint8Array([5, 9, 20, 1]);
const model = { repo: 'test-model', hash: createHash('sha256').update(payload).digest('hex') };

function setup(hostname = 'workbench-soft.com') {
  const store = new Map<string, Response>();
  const cache = {
    match: async (key: string) => store.get(key)?.clone(),
    put: async (key: string, response: Response) => {
      store.set(key, response.clone());
    },
    delete: async (key: string) => store.delete(key),
  };
  const fetch = vi.fn(
    async (_url: string, _init?: RequestInit) =>
      new Response(payload, {
        headers: { 'Content-Length': String(payload.length) },
      }),
  );
  const api = createModelStore({
    caches: { open: async () => cache },
    crypto: webcrypto,
    location: { hostname, origin: 'https://' + hostname },
    fetch,
  });
  return { api, store, fetch, cache };
}

describe('Persistent AI model storage', () => {
  it('downloads anonymously, saves verified bytes and reuses them offline', async () => {
    const { api, fetch, store } = setup();
    expect(new Uint8Array(await api.getModelBytes('video', model, null))).toEqual(payload);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0][1]?.credentials).toBe('omit');
    expect(store.size).toBe(1);
    fetch.mockRejectedValue(new Error('Offline'));
    expect(new Uint8Array(await api.getModelBytes('video', model, null))).toEqual(payload);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('does not store corrupted weights and replaces a damaged cached model', async () => {
    const { api, cache, fetch, store } = setup();
    await cache.put(api.modelKey(model), new Response(new Uint8Array([255])));
    expect(new Uint8Array(await api.getModelBytes('video', model, null))).toEqual(payload);
    expect(fetch).toHaveBeenCalledTimes(1);
    await cache.delete(api.modelKey(model));
    fetch.mockResolvedValue(new Response(new Uint8Array([255])));
    await expect(api.getModelBytes('video', model, null)).rejects.toThrow('integrity');
    expect(store.size).toBe(0);
  });

  it('prefers the shared local disk and avoids caching duplicate weights in the browser', async () => {
    const { api, fetch, store } = setup('127.0.0.1');
    const disk = { version: 1, sizes: {} };
    fetch.mockImplementation(async (url, init) => {
      if (url === '/paint/models/video' && init?.method !== 'PUT') return new Response('', { status: 404 });
      if (url === '/paint/models/video' && init?.method === 'PUT') {
        expect(new Uint8Array(init.body as ArrayBuffer)).toEqual(payload);
        return Response.json({ stored: true });
      }
      return new Response(payload);
    });
    expect(new Uint8Array(await api.getModelBytes('video', model, disk))).toEqual(payload);
    expect(store.size).toBe(0);
    expect(fetch).toHaveBeenCalledTimes(3);
    fetch.mockResolvedValue(new Response(payload));
    expect(new Uint8Array(await api.getModelBytes('video', model, disk))).toEqual(payload);
    expect(fetch).toHaveBeenCalledTimes(4);
  });

  it('does not probe loopback or private storage from the public site', async () => {
    const { api, fetch } = setup();
    expect(await api.detectModelStorage()).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('rejects a cancelled download before fetching or saving anything', async () => {
    const { api, fetch, store } = setup();
    const controller = new AbortController();
    controller.abort();
    await expect(api.getModelBytes('video', model, null, controller.signal)).rejects.toMatchObject({
      name: 'AbortError',
    });
    expect(fetch).not.toHaveBeenCalled();
    expect(store.size).toBe(0);
  });

  it('reports streamed byte progress and rejects excessive downloads', async () => {
    const { api, fetch } = setup();
    const progress = vi.fn();
    await api.downloadBytes('https://example.test/model', undefined, progress);
    expect(progress).toHaveBeenLastCalledWith(payload.length, payload.length);
    fetch.mockResolvedValue(new Response(payload, { headers: { 'Content-Length': '100' } }));
    await expect(api.downloadBytes('https://example.test/model', undefined, progress, 20)).rejects.toThrow(
      'size limit',
    );
  });
});
