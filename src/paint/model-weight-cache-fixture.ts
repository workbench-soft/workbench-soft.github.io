import { createHash, webcrypto } from 'node:crypto';
import { vi } from 'vitest';
import { createModelStore } from '../../public/paint/modules/model-store.js';

export const payload = Uint8Array.of(5, 9, 20, 1);
export const otherPayload = Uint8Array.of(7, 8, 9);
const checksum = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');
export const model = { repo: 'test-model', hash: checksum(payload) };
const otherModel = { repo: 'other-model', hash: checksum(otherPayload) };
export const disk = { version: 1, sizes: {}, directory: 'models' };

export function weightCacheFixture(hostname = '127.0.0.1') {
  const store = new Map<string, Response>();
  const cache = {
    match: vi.fn(async (key: string) => store.get(key)?.clone()),
    put: vi.fn(async (key: string, response: Response) => {
      store.set(key, response.clone());
    }),
    delete: vi.fn(async (key: string) => store.delete(key)),
  };
  const fetch = vi.fn(
    async (_url: string, _init?: RequestInit) =>
      new Response(payload, { headers: { 'Content-Length': String(payload.length) } }),
  );
  const digest = vi.fn(async (algorithm: string, bytes: ArrayBuffer) => webcrypto.subtle.digest(algorithm, bytes));
  const open = vi.fn(async () => cache);
  const platform = {
    caches: { open },
    crypto: { subtle: { digest } },
    location: { hostname, origin: 'https://' + hostname },
    fetch,
  };
  const create = () => createModelStore(platform);
  const api = create();
  const key = api.modelKey(model);
  const otherKey = api.modelKey(otherModel);
  const seed = () => {
    store.set(key, new Response(payload));
    store.set(otherKey, new Response(otherPayload));
  };
  return { api, create, platform, store, cache, fetch, digest, open, key, otherKey, seed };
}
