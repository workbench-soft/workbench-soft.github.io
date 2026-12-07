import assert from 'node:assert/strict';
import { modelCacheName, runtimeIntegrity, upscaleModels } from '../public/paint/modules/model-config.js';

export async function verifyRealUpscaleCache(page, model) {
  const weights = upscaleModels[model];
  const expected = [
    { path: '/paint/model-cache/' + weights.hash + '.onnx', hash: weights.hash },
    ...Object.entries(runtimeIntegrity).map(([file, asset]) => ({
      path: '/paint/runtime-cache/1.22.0/' + file,
      ...asset,
    })),
  ];
  const actual = await page.evaluate(
    async ({ name, assets }) => {
      const cache = await caches.open(name);
      const proof = [];
      for (const { path } of assets) {
        const response = await cache.match(new URL(path, location.origin).href);
        if (!response) throw new Error('Missing verified neural cache entry: ' + path);
        const buffer = await response.arrayBuffer();
        const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', buffer))]
          .map((byte) => byte.toString(16).padStart(2, '0'))
          .join('');
        proof.push({ path, hash, bytes: buffer.byteLength });
      }
      return proof;
    },
    { name: modelCacheName, assets: expected },
  );
  for (const [index, item] of actual.entries()) {
    assert.equal(item.hash, expected[index].hash, 'Exact model/runtime cache hash');
    if (expected[index].bytes) assert.equal(item.bytes, expected[index].bytes);
  }
  return actual;
}
