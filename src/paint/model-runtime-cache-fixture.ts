import { createHash, webcrypto } from 'node:crypto';
import { vi } from 'vitest';
import { createModelIO } from '../../public/paint/modules/model-io.js';
import { createRuntimeStore } from '../../public/paint/modules/model-runtime.js';

export const runtimePayloads: Record<string, Uint8Array<ArrayBuffer>> = {
  'ort.webgpu.min.mjs': new Uint8Array([1, 2, 3, 4]),
  'ort-wasm-simd-threaded.jsep.mjs': new Uint8Array([5, 6, 7, 8, 9]),
  'ort-wasm-simd-threaded.jsep.wasm': new Uint8Array([10, 11, 12, 13, 14, 15]),
};
export const checksum = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');
export const runtimeManifest = Object.fromEntries(
  Object.entries(runtimePayloads).map(([file, bytes]) => [file, { hash: checksum(bytes), bytes: bytes.length }]),
);
export const runtimeKey = (file: string) => 'https://paint.test/paint/runtime-cache/1.22.0/' + file;

export function runtimeCacheFixture(persistent = true) {
  const store = new Map<string, Response>();
  const cache = {
    match: vi.fn(async (key: string) => store.get(key)?.clone()),
    put: vi.fn(async (key: string, response: Response) => {
      store.set(key, response.clone());
    }),
    delete: vi.fn(async (key: string) => store.delete(key)),
  };
  const digest = vi.fn(async (algorithm: string, bytes: ArrayBuffer) => webcrypto.subtle.digest(algorithm, bytes));
  const fetch = vi.fn(async (url: string, _init?: RequestInit) => {
    const bytes = runtimePayloads[url.slice(url.lastIndexOf('/') + 1)];
    if (!bytes) throw new Error('Unexpected runtime URL: ' + url);
    return new Response(bytes, { headers: { 'Content-Length': String(bytes.length) } });
  });
  const platform = {
    location: { hostname: 'paint.test', origin: 'https://paint.test' },
    caches: {
      open: vi.fn(async () => {
        if (!persistent) throw new DOMException('Storage is disabled.', 'SecurityError');
        return cache;
      }),
    },
    crypto: { subtle: { digest } },
    fetch,
  };
  const io = createModelIO(platform);
  const create = () => createRuntimeStore(platform, io, runtimeManifest);
  const seed = (headers?: HeadersInit) => {
    for (const [file, bytes] of Object.entries(runtimePayloads)) {
      store.set(runtimeKey(file), new Response(bytes, { headers }));
    }
  };
  return { api: create(), create, io, platform, store, cache, fetch, digest, seed };
}
