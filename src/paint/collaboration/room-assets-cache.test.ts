import { describe, expect, it, vi } from 'vitest';
import { createRoomAssetCache } from './room-assets-cache';
import { roomV2Fixture } from './room-project-v2-fixture';
import { readDocumentV2 } from './document-v2-read';
import { roomAssetIdentity } from './room-asset-identity';

describe('bounded cancellable private asset preparation', () => {
  it('serializes concurrent canonical and canvas verification without invalidating either manifest', async () => {
    const f = await roomV2Fixture();
    const snapshot = readDocumentV2(f.prepared.doc);
    const entries = [...snapshot.assets];
    const cache = createRoomAssetCache({ ...f, record: f.prepared.record });
    await Promise.all(entries.map((entry) => cache.ensure({ ...snapshot, assets: new Map([entry]) })));
    for (const [digest] of entries)
      expect(await cache.read(digest)).toEqual((await f.storage.asset(f.prepared.record.id, digest))!.bytes);
    await cache.ensure({ ...snapshot, assets: new Map() });
    expect(await cache.read(entries[0][0])).toEqual(
      (await f.storage.asset(f.prepared.record.id, entries[0][0]))!.bytes,
    );
    cache.dispose();
    f.prepared.dispose();
    f.doc.destroy();
  });
  it('downloads one asset at a time and does not expose a half-verified manifest', async () => {
    const f = await roomV2Fixture();
    const first = new Uint8Array([1, 2, 3, 255]),
      second = new Uint8Array([3, 2, 1, 255]);
    const digests = await Promise.all(
      [first, second].map(
        async (bytes) => (await roomAssetIdentity(bytes, { kind: 'rgba', width: 1, height: 1 }, 2)).digest,
      ),
    );
    const resolvers: ((bytes: Uint8Array<ArrayBuffer>) => void)[] = [];
    const asset = vi.fn(() => new Promise<Uint8Array<ArrayBuffer>>((resolve) => resolvers.push(resolve)));
    const cache = createRoomAssetCache({ ...f, record: f.prepared.record, api: { ...f.api, asset } });
    const snapshot = {
      ...readDocumentV2(f.prepared.doc),
      assets: new Map(digests.map((digest) => [digest, { kind: 'rgba' as const, width: 1, height: 1 }])),
    };
    const prepare = cache.ensure(snapshot);
    await vi.waitFor(() => expect(resolvers).toHaveLength(1));
    await expect(cache.read(digests[0])).rejects.toMatchObject({ code: 'operation' });
    resolvers[0](first);
    await vi.waitFor(() => expect(resolvers).toHaveLength(2));
    resolvers[1](second);
    await prepare;
    expect(await cache.read(digests[0])).toEqual(first);
    expect(asset).toHaveBeenCalledTimes(2);
    cache.dispose();
    f.prepared.dispose();
    f.doc.destroy();
  });
  it('forwards cancellation to the asset request and leaves the accepted manifest intact', async () => {
    const f = await roomV2Fixture();
    const bytes = new Uint8Array([12, 13, 14, 255]),
      { digest } = await roomAssetIdentity(bytes, { kind: 'rgba', width: 1, height: 1 }, 2);
    let pendingSignal: AbortSignal | undefined;
    const asset = vi.fn(async (_record, _digest, _size, _bytes, signal?: AbortSignal) => {
      pendingSignal = signal;
      return new Promise<Uint8Array<ArrayBuffer>>((_resolve, reject) =>
        signal!.addEventListener('abort', () => reject(new Error('cancelled')), { once: true }),
      );
    });
    const cache = createRoomAssetCache({ ...f, record: f.prepared.record, api: { ...f.api, asset } });
    const accepted = readDocumentV2(f.prepared.doc);
    await cache.ensure(accepted);
    const cancel = new AbortController();
    const next = { ...accepted, assets: new Map([[digest, { kind: 'rgba' as const, width: 1, height: 1 }]]) };
    const prepare = cache.ensure(next, cancel.signal);
    const rejected = expect(prepare).rejects.toMatchObject({ name: 'AbortError' });
    await vi.waitFor(() => expect(pendingSignal).toBeDefined());
    cancel.abort();
    await rejected;
    expect(pendingSignal!.aborted).toBe(true);
    expect(await cache.read(accepted.layers[0].asset!)).toEqual(new Uint8Array(f.source.layers[0].pixels));
    expect(await f.storage.asset(f.prepared.record.id, digest)).toBeUndefined();
    cache.dispose();
    f.prepared.dispose();
    f.doc.destroy();
  });
});
