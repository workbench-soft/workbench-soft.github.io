import { describe, expect, it } from 'vitest';
import { runtimeBase } from '../../public/paint/modules/model-config.js';
import { checksum, runtimeCacheFixture, runtimeKey, runtimePayloads } from './model-runtime-cache-fixture';

const files = Object.keys(runtimePayloads);
const first = files[0];

describe('Pinned neural runtime cache reuse', () => {
  it('verifies downloaded files and reuses them after a fresh store opens offline', async () => {
    const fixture = runtimeCacheFixture();
    const initial = await fixture.api.getRuntimeFiles();
    expect(Object.keys(initial)).toEqual(files);
    for (const [file, bytes] of Object.entries(runtimePayloads)) {
      expect(new Uint8Array(initial[file])).toEqual(bytes);
      expect(new Uint8Array(await fixture.store.get(runtimeKey(file))!.clone().arrayBuffer())).toEqual(bytes);
    }
    expect(fixture.fetch).toHaveBeenCalledTimes(files.length);
    expect(fixture.fetch.mock.calls.every(([, init]) => init?.credentials === 'omit')).toBe(true);
    fixture.fetch.mockRejectedValue(new Error('Offline'));
    const reopened = await fixture.create().getRuntimeFiles();
    expect(new Uint8Array(reopened[first])).toEqual(runtimePayloads[first]);
    expect(fixture.fetch).toHaveBeenCalledTimes(files.length);
  });

  it.each([undefined, { 'X-Paint-SHA256': '0'.repeat(64) }])(
    'validates legacy cache bytes against the manifest, independently of digest headers: %j',
    async (headers) => {
      const fixture = runtimeCacheFixture();
      fixture.seed(headers);
      fixture.fetch.mockRejectedValue(new Error('Offline'));
      const loaded = await fixture.api.getRuntimeFiles();
      expect(new Uint8Array(loaded[first])).toEqual(runtimePayloads[first]);
      expect(fixture.fetch).not.toHaveBeenCalled();
      expect(fixture.cache.put).not.toHaveBeenCalled();
      expect(fixture.cache.delete).not.toHaveBeenCalled();
    },
  );

  it('repairs hostile cached bytes even when their stored checksum agrees with the hostile content', async () => {
    const fixture = runtimeCacheFixture();
    fixture.seed();
    const hostile = new Uint8Array(runtimePayloads[first].length).fill(255);
    fixture.store.set(runtimeKey(first), new Response(hostile, { headers: { 'X-Paint-SHA256': checksum(hostile) } }));
    const loaded = await fixture.api.getRuntimeFiles();
    expect(new Uint8Array(loaded[first])).toEqual(runtimePayloads[first]);
    expect(fixture.cache.delete).toHaveBeenCalledWith(runtimeKey(first));
    expect(fixture.fetch).toHaveBeenCalledExactlyOnceWith(runtimeBase + first, expect.any(Object));
    fixture.fetch.mockRejectedValue(new Error('Offline'));
    await fixture.create().getRuntimeFiles();
    expect(fixture.fetch).toHaveBeenCalledTimes(1);
  });

  it('replaces an unreadable cached response while preserving the other verified assets', async () => {
    const fixture = runtimeCacheFixture();
    fixture.seed();
    fixture.store.set(
      runtimeKey(first),
      new Response(new ReadableStream({ start: (controller) => controller.error(new Error('Cache read failed')) })),
    );
    const loaded = await fixture.api.getRuntimeFiles();
    expect(new Uint8Array(loaded[first])).toEqual(runtimePayloads[first]);
    expect(fixture.cache.delete).toHaveBeenCalledExactlyOnceWith(runtimeKey(first));
    expect(fixture.fetch).toHaveBeenCalledExactlyOnceWith(runtimeBase + first, expect.any(Object));
    expect(fixture.store.size).toBe(files.length);
  });
});
