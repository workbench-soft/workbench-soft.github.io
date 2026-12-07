// @ts-check
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runtimeIntegrity } from '../public/paint/modules/model-config.js';
import { createModelIO } from '../public/paint/modules/model-io.js';

/** @param {string} directory */
export async function loadRuntimeArtifacts(directory) {
  const entries = await Promise.all(
    Object.entries(runtimeIntegrity).map(async ([file, expected]) => {
      const bytes = Uint8Array.from(await readFile(join(directory, file))).buffer;
      assert.equal(bytes.byteLength, expected.bytes, file + ' artifact size');
      return /** @type {[string, ArrayBuffer]} */ ([file, bytes]);
    }),
  );
  return new Map(entries);
}

/** @param {Map<string, ArrayBuffer>} artifacts */
export function createBenchmarkPlatform(artifacts) {
  /** @type {Map<string, {bytes: ArrayBuffer, headers: Headers}>} */
  const entries = new Map();
  const metrics = { requests: 0, bytes: 0, hashMs: 0, hashes: 0 };
  const state = { offline: false };
  /** @type {import('../src/paint/engine/model-cache-types.js').ModelPlatform} */
  const platform = {
    location: { hostname: 'paint.benchmark', origin: 'https://paint.benchmark' },
    caches: {
      open: async () => ({
        match: async (key) => {
          const entry = entries.get(key);
          return entry && new Response(entry.bytes, { headers: entry.headers });
        },
        put: async (key, response) => {
          entries.set(key, { bytes: await response.arrayBuffer(), headers: new Headers(response.headers) });
        },
        delete: async (key) => entries.delete(key),
      }),
    },
    crypto: {
      subtle: {
        digest: async (algorithm, bytes) => {
          const started = performance.now();
          try {
            return await webcrypto.subtle.digest(algorithm, bytes);
          } finally {
            metrics.hashMs += performance.now() - started;
            metrics.hashes++;
          }
        },
      },
    },
    fetch: async (url) => {
      assert.equal(state.offline, false, 'warm cache must not request an artifact');
      const bytes = artifacts.get(new URL(url).pathname.split('/').at(-1) ?? '');
      assert.ok(bytes, 'unexpected runtime artifact URL');
      metrics.requests++;
      metrics.bytes += bytes.byteLength;
      return new Response(bytes, { headers: { 'Content-Length': String(bytes.byteLength) } });
    },
  };
  const reset = () => Object.assign(metrics, { requests: 0, bytes: 0, hashMs: 0, hashes: 0 });
  return { platform, metrics, state, reset, clear: () => entries.clear() };
}

export async function measureCancellation() {
  const controller = new AbortController();
  let cancellations = 0;
  const body = new ReadableStream({
    cancel: () => {
      cancellations++;
    },
  });
  const fixture = createBenchmarkPlatform(new Map());
  fixture.platform.fetch = async () => new Response(body);
  const pending = createModelIO(fixture.platform).downloadBytes('https://paint.benchmark/stalled', controller.signal);
  await Promise.resolve();
  assert.equal(body.locked, true, 'benchmark must cancel an active reader');
  const started = performance.now();
  controller.abort();
  await assert.rejects(pending, { name: 'AbortError' });
  const elapsedMs = performance.now() - started;
  assert.equal(cancellations, 1);
  assert.equal(body.locked, false);
  return elapsedMs;
}
