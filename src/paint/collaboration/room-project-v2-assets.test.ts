import { describe, expect, it } from 'vitest';
import { loadSharedRoom, recoverSharedRoom } from './room-project';
import { readDocumentV2 } from './document-v2-read';
import { roomV2Asset, roomV2Fixture, roomV2Pixels } from './room-project-v2-fixture';
import { documentV2Roots, type DocumentV2Operation, type LayerObject } from './document-v2-types';

describe('v2 immutable asset loading', () => {
  it('verifies historical and current result files, binary masks and superseded original sources before attachment', async () => {
    const f = await roomV2Fixture();
    const snapshot = readDocumentV2(f.prepared.doc);
    const first = await roomV2Asset(f, new Uint8Array([0, 0, 0, 0]), 1, 1);
    const second = await roomV2Asset(f, new Uint8Array([9, 8, 7, 255]), 1, 1);
    const mask = await roomV2Asset(f, new Uint8Array([255]), 1, 1, 'mask');
    const historical = await roomV2Asset(f, new Uint8Array(24).fill(42), 3, 2);
    const result = (asset: string, object: LayerObject | null): DocumentV2Operation => ({
      id: crypto.randomUUID(),
      author: f.prepared.record.member!.id,
      epoch: 1,
      layerId: snapshot.layers[0].id,
      kind: 'result',
      asset,
      rect: { x: 0, y: 0, w: 1, h: 1 },
      mask,
      object,
      basedOnRevision: 1,
    });
    f.doc.getArray(documentV2Roots.raster).push([
      result(first, {
        originalRaster: {
          asset: historical,
          width: 3,
          height: 2,
          bounds: { x: 0, y: 0, w: 3, h: 2 },
          matrix: [1, 0, 0, 1, -2, 0],
        },
      }),
      result(second, null),
    ]);
    f.changeState((state) => ({ ...state, revision: 2 }));
    const ready = await loadSharedRoom({ ...f, record: f.prepared.record });
    for (const digest of [first, second, mask, historical])
      expect(f.assets.has(ready.record.id + ':' + digest)).toBe(true);
    expect((await roomV2Pixels(ready)).layers[0].pixels.slice(0, 4)).toEqual(new Uint8ClampedArray([9, 8, 7, 255]));
    const bytes = await ready.readAsset!(historical);
    bytes.fill(0);
    expect((await ready.readAsset!(historical))[0]).toBe(42);
    ready.dispose();
    await expect(ready.readAsset!(first)).rejects.toMatchObject({ name: 'AbortError' });
    f.prepared.dispose();
    f.doc.destroy();
  });
  it('does not advance cached state when any required immutable result is corrupt', async () => {
    const f = await roomV2Fixture();
    const layer = readDocumentV2(f.prepared.doc).layers[0];
    const digest = await roomV2Asset(f, new Uint8Array([1, 2, 3, 255]), 1, 1);
    f.serverAssets.get(digest)!.bytes[0] = 99;
    f.doc.getArray(documentV2Roots.raster).push([
      {
        id: crypto.randomUUID(),
        author: f.prepared.record.member!.id,
        epoch: 1,
        layerId: layer.id,
        kind: 'result',
        asset: digest,
        rect: { x: 0, y: 0, w: 1, h: 1 },
        mask: null,
        object: null,
        basedOnRevision: 1,
      },
    ]);
    f.changeState((state) => ({ ...state, revision: 2 }));
    const record = f.prepared.record;
    await expect(loadSharedRoom({ ...f, record })).rejects.toMatchObject({ code: 'operation' });
    expect(f.records.get(record.id)).toMatchObject({
      document: record.document,
      confirmed: record.confirmed,
      rejected: 'commit',
    });
    const before = f.requests.length;
    const recovery = await recoverSharedRoom({ storage: f.storage, record });
    expect((await roomV2Pixels(recovery)).layers[0].pixels).toEqual(f.source.layers[0].pixels);
    expect(f.requests).toHaveLength(before);
    recovery.dispose();
    f.prepared.dispose();
    f.doc.destroy();
  });
});
