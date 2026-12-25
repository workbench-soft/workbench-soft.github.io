import assert from 'node:assert/strict';
import { engine } from './paint-browser-engine-steps.mjs';

async function exerciseCache(phase) {
  const { createModelIO } = await import('/paint/modules/model-io.js');
  const { createRuntimeStore } = await import('/paint/modules/model-runtime.js');
  const files = ['ort.webgpu.min.mjs', 'ort-wasm-simd-threaded.jsep.wasm'];
  const payload = new Uint8Array([11, 22, 33, 44]);
  const checksum = async (bytes) =>
    Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (b) =>
      b.toString(16).padStart(2, '0'),
    ).join('');
  const hash = await checksum(payload);
  const manifest = Object.fromEntries(files.map((file) => [file, { hash, bytes: payload.byteLength }]));
  const cache = await caches.open('paint-model-cache-regression');
  const key = (file) => location.origin + '/paint/runtime-cache/1.22.0/' + file;
  const hostile = new Uint8Array([99, 22, 33, 44]);
  if (phase === 'repair') {
    await cache.put(key(files[0]), new Response(hostile, { headers: { 'X-Paint-SHA256': await checksum(hostile) } }));
  }
  if (phase === 'invalid') await cache.delete(key(files[0]));
  const controller = new AbortController();
  let fetches = 0;
  const platform = {
    location,
    caches: { open: async () => cache },
    crypto: {
      subtle: {
        digest: async (algorithm, bytes) => {
          const digest = await crypto.subtle.digest(algorithm, bytes);
          if (phase === 'cancel') controller.abort();
          return digest;
        },
      },
    },
    fetch: async () => {
      fetches++;
      if (phase === 'offline' || phase === 'cancel') throw new Error('Offline');
      return new Response(phase === 'invalid' ? hostile : payload);
    },
  };
  let error = null;
  let values = [];
  try {
    const assets = await createRuntimeStore(platform, createModelIO(platform), manifest).getRuntimeFiles(
      controller.signal,
    );
    values = Object.values(assets).map((bytes) => Array.from(new Uint8Array(bytes)));
  } catch (failure) {
    error = { name: failure.name, message: failure.message };
  }
  return { fetches, values, error, cached: (await cache.keys()).length };
}

export async function verifyModelCache(browser, url) {
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    await page.goto(url);
    for (const [phase, requests] of [
      ['download', 2],
      ['offline', 0],
      ['repair', 1],
    ]) {
      // A private WebKit window empties Cache Storage when the page reloads.
      if (phase === 'offline' && engine === 'webkit') console.log('webkit skips the reload of the model cache check');
      else if (phase === 'offline') await page.reload();
      const result = await page.evaluate(exerciseCache, phase);
      assert.equal(result.error, null, phase);
      assert.equal(result.fetches, requests, phase);
      assert.equal(result.cached, 2, phase);
      assert.deepEqual(
        result.values,
        [
          [11, 22, 33, 44],
          [11, 22, 33, 44],
        ],
        phase,
      );
    }
    const cancelled = await page.evaluate(exerciseCache, 'cancel');
    assert.equal(cancelled.error?.name, 'AbortError');
    assert.equal(cancelled.fetches, 0);
    assert.equal(cancelled.cached, 2);
    const rejected = await page.evaluate(exerciseCache, 'invalid');
    assert.match(rejected.error?.message ?? '', /integrity/i);
    assert.equal(rejected.fetches, 1);
    assert.equal(rejected.cached, 1);
    console.log('Model cache integrity, reload/offline reuse, repair and cancellation passed');
  } finally {
    await context.close();
  }
}
