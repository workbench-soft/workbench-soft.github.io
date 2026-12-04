import { describe, expect, it } from 'vitest';
import { roomV2Fixture } from './room-project-v2-fixture';
import { readDocumentV2 } from './document-v2-read';
import { documentV2Roots } from './document-v2-types';
import { loadSharedRoom } from './room-project';

describe('locally staged immutable result files', () => {
  it('copies before yielding, sends no request until explicit upload, and uploads each new digest once', async () => {
    const f = await roomV2Fixture();
    const before = f.requests.length;
    const bytes = new Uint8ClampedArray([40, 30, 20, 255]);
    const staging = f.prepared.stageAsset!({ kind: 'rgba', width: 1, height: 1, bytes });
    bytes.fill(0);
    const digest = await staging;
    expect(f.requests).toHaveLength(before);
    const cached = await f.storage.asset(f.prepared.record.id, digest);
    expect([...cached!.bytes]).toEqual([40, 30, 20, 255]);
    const snapshot = readDocumentV2(f.prepared.doc);
    f.prepared.doc.getArray(documentV2Roots.raster).push([
      {
        id: crypto.randomUUID(),
        author: f.prepared.record.member!.id,
        epoch: 1,
        layerId: snapshot.layers[0].id,
        kind: 'result',
        asset: digest,
        rect: { x: 0, y: 0, w: 1, h: 1 },
        mask: null,
        object: null,
        basedOnRevision: 1,
      },
    ]);
    const updated = readDocumentV2(f.prepared.doc);
    await f.prepared.uploadAssets!(updated);
    await f.prepared.uploadAssets!(updated);
    expect(f.requests.slice(before).map((request) => request.method)).toEqual(['PUT']);
    expect(f.serverAssets.get(digest)?.bytes).toEqual(cached!.bytes);
    f.prepared.dispose();
    f.doc.destroy();
  });
  it('gives identical bytes different identities for different formats and rejects nonbinary masks', async () => {
    const f = await roomV2Fixture();
    const bytes = new Uint8Array([255, 255, 255, 255]);
    const digest = await f.prepared.stageAsset!({ kind: 'rgba', width: 1, height: 1, bytes });
    const mask = await f.prepared.stageAsset!({ kind: 'mask', width: 2, height: 2, bytes });
    expect(mask).not.toBe(digest);
    expect(await f.storage.asset(f.prepared.record.id, digest)).toMatchObject({
      kind: 'rgba',
      width: 1,
      height: 1,
      bytes,
    });
    await expect(
      f.prepared.stageAsset!({ kind: 'mask', width: 1, height: 1, bytes: new Uint8Array([128]) }),
    ).rejects.toMatchObject({ code: 'operation' });
    f.prepared.dispose();
    f.doc.destroy();
  });
  it('keeps local staging available after an editable offline reload and cancels all staging after disposal', async () => {
    const f = await roomV2Fixture();
    f.flags.failState = true;
    const offline = await loadSharedRoom({ ...f, record: f.prepared.record });
    expect(offline.offline).toBe(true);
    const before = f.requests.length;
    const digest = await offline.stageAsset!({ kind: 'mask', width: 1, height: 1, bytes: new Uint8Array([255]) });
    expect(await f.storage.asset(offline.record.id, digest)).toMatchObject({
      kind: 'mask',
      bytes: new Uint8Array([255]),
    });
    expect(f.requests).toHaveLength(before);
    offline.dispose();
    await expect(
      offline.stageAsset!({ kind: 'mask', width: 1, height: 1, bytes: new Uint8Array([0]) }),
    ).rejects.toMatchObject({ name: 'AbortError' });
    f.prepared.dispose();
    f.doc.destroy();
  });
});
