import { describe, expect, it } from 'vitest';
import { runtimeIntegrity } from '../../public/paint/modules/model-config.js';
import { createRuntimeStore } from '../../public/paint/modules/model-runtime.js';
import {
  checksum,
  runtimeCacheFixture,
  runtimeKey,
  runtimeManifest,
  runtimePayloads,
} from './model-runtime-cache-fixture';

const files = Object.keys(runtimePayloads);
const first = files[0];

describe('Pinned neural runtime integrity', () => {
  it('rejects altered network content before persisting it', async () => {
    const fixture = runtimeCacheFixture();
    const hostile = new Uint8Array(runtimePayloads[first].length).fill(255);
    fixture.fetch.mockResolvedValue(new Response(hostile, { headers: { 'X-Paint-SHA256': checksum(hostile) } }));
    await expect(fixture.api.getRuntimeFiles()).rejects.toThrow(/integrity/i);
    expect(fixture.store.size).toBe(0);
    expect(fixture.cache.put).not.toHaveBeenCalled();
    expect(fixture.fetch).toHaveBeenCalledTimes(1);
  });

  it('evicts an oversized cached response without hashing or returning its bytes when offline', async () => {
    const fixture = runtimeCacheFixture();
    fixture.seed();
    fixture.store.set(
      runtimeKey(first),
      new Response(new Uint8Array(runtimeManifest[first].bytes + 1), {
        headers: { 'Content-Length': String(runtimeManifest[first].bytes + 1) },
      }),
    );
    fixture.fetch.mockRejectedValue(new Error('Offline'));
    await expect(fixture.api.getRuntimeFiles()).rejects.toThrow('Offline');
    expect(fixture.digest).not.toHaveBeenCalled();
    expect(fixture.cache.delete).toHaveBeenCalledExactlyOnceWith(runtimeKey(first));
    expect(fixture.store.size).toBe(files.length - 1);
  });

  it('rejects truncated downloads before hashing or persisting them', async () => {
    const fixture = runtimeCacheFixture();
    fixture.fetch.mockResolvedValue(new Response(new Uint8Array([1])));
    await expect(fixture.api.getRuntimeFiles()).rejects.toThrow(/integrity/i);
    expect(fixture.digest).not.toHaveBeenCalled();
    expect(fixture.cache.put).not.toHaveBeenCalled();
  });

  it('uses the production manifest by default and rejects arbitrary downloaded bytes', async () => {
    const fixture = runtimeCacheFixture();
    const api = createRuntimeStore(fixture.platform, fixture.io);
    await expect(api.getRuntimeFiles()).rejects.toThrow(/integrity/i);
    expect(fixture.cache.put).not.toHaveBeenCalled();
  });

  it('applies the production per-file byte bound before hashing an oversized download', async () => {
    const fixture = runtimeCacheFixture();
    fixture.fetch.mockResolvedValue(
      new Response(new Uint8Array([1]), {
        headers: { 'Content-Length': String(Object.values(runtimeIntegrity)[0].bytes + 1) },
      }),
    );
    const api = createRuntimeStore(fixture.platform, fixture.io);
    await expect(api.getRuntimeFiles()).rejects.toThrow(/size limit/i);
    expect(fixture.digest).not.toHaveBeenCalled();
    expect(fixture.cache.put).not.toHaveBeenCalled();
    expect(fixture.fetch).toHaveBeenCalledTimes(1);
  });
});
