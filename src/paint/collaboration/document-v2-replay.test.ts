import * as Y from 'yjs';
import { describe, expect, it, vi } from 'vitest';
import { readDocumentV2 } from './document-v2-read';
import { replayDocumentV2 } from './document-v2-replay';
import { documentV2Roots } from './document-v2-types';
import {
  v2AddLayer,
  v2Document,
  v2Id,
  v2Layer,
  v2LayerValue,
  v2Member,
  v2Operations,
  v2Peer,
  v2PeerDocument,
} from './document-v2-fixture';

describe('Deterministic immutable result replay', () => {
  it('replaces exact RGBA under binary masks, retaining excluded pixels and editable text metadata', async () => {
    const doc = v2Document();
    doc.getMap<Y.Map<unknown>>(documentV2Roots.layers).get(v2Layer)!.set('asset', 'a'.repeat(64));
    const object = {
      text: { value: 'Retained text', font: 'Unavailable font', color: '#ff0000', x: 0, y: 1, sx: 1, sy: 1, size: 10 },
    };
    v2Operations(doc).push([
      {
        id: v2Id(10),
        author: v2Member,
        epoch: 1,
        layerId: v2Layer,
        kind: 'result',
        asset: 'b'.repeat(64),
        rect: { x: 1, y: 0, w: 2, h: 1 },
        mask: 'c'.repeat(64),
        object,
        basedOnRevision: 1,
      },
    ]);
    const assets = new Map([
      ['a'.repeat(64), new Uint8Array(32).fill(255)],
      ['b'.repeat(64), new Uint8Array([20, 30, 40, 255, 50, 60, 70, 0])],
      ['c'.repeat(64), new Uint8Array([0, 255])],
    ]);
    const result = await replayDocumentV2(readDocumentV2(doc), async (id) => assets.get(id)!);
    expect(Array.from(result.layers[0]!.pixels.slice(4, 12))).toEqual([255, 255, 255, 255, 50, 60, 70, 0]);
    expect(result.layers[0]!.object).toEqual(object);
    expect(result.documentVersion).toBe(2);
    doc.destroy();
  });

  it('converges concurrent patches and immutable results using ordered operation records', async () => {
    const first = v2Document(),
      second = v2PeerDocument(first);
    v2Operations(first).push([
      {
        id: v2Id(10),
        author: v2Member,
        epoch: 1,
        layerId: v2Layer,
        kind: 'patch',
        patch: { pixelCount: 8, runs: [{ start: 0, rgba: new Uint8Array([250, 0, 0, 255]) }] },
      },
    ]);
    v2Operations(second).push([
      {
        id: v2Id(11),
        author: v2Peer,
        epoch: 1,
        layerId: v2Layer,
        kind: 'result',
        asset: 'b'.repeat(64),
        rect: { x: 0, y: 0, w: 2, h: 1 },
        mask: null,
        object: null,
        basedOnRevision: 1,
      },
    ]);
    Y.applyUpdate(first, Y.encodeStateAsUpdate(second));
    Y.applyUpdate(second, Y.encodeStateAsUpdate(first));
    const source = async () => new Uint8Array([0, 0, 200, 255, 0, 0, 200, 255]);
    expect(await replayDocumentV2(readDocumentV2(first), source)).toEqual(
      await replayDocumentV2(readDocumentV2(second), source),
    );
    first.destroy();
    second.destroy();
  });

  it('deduplicates effective originals and never loads historical unused original sources or deleted layers', async () => {
    const doc = v2Document();
    const object = {
      originalRaster: {
        asset: 'f'.repeat(64),
        width: 2,
        height: 1,
        bounds: { x: 0, y: 0, w: 2, h: 1 },
        matrix: [1, 0, 0, 1, 0, 0] as [number, number, number, number, number, number],
      },
    };
    doc.getMap<Y.Map<unknown>>(documentV2Roots.layers).get(v2Layer)!.set('object', object);
    v2AddLayer(doc, v2LayerValue({ id: 'b'.repeat(32), object }));
    v2AddLayer(doc, v2LayerValue({ id: 'c'.repeat(32), asset: 'd'.repeat(64), deleted: true }));
    const read = vi.fn(async () => new Uint8Array(8).fill(42));
    const result = await replayDocumentV2(readDocumentV2(doc), read);
    expect(read.mock.calls).toEqual([['f'.repeat(64), undefined]]);
    expect(result.layers[0]!.originalPixels).toBe(result.layers[1]!.originalPixels);
    expect(result.layers).toHaveLength(2);
    doc.destroy();
  });

  it('returns no partial document when an asset is missing, malformed or preparation is cancelled', async () => {
    const doc = v2Document();
    doc.getMap<Y.Map<unknown>>(documentV2Roots.layers).get(v2Layer)!.set('asset', 'a'.repeat(64));
    const snapshot = readDocumentV2(doc);
    await expect(replayDocumentV2(snapshot, async () => new Uint8Array(4))).rejects.toThrow('dimensions');
    await expect(
      replayDocumentV2(snapshot, async () => {
        throw new Error('Unavailable asset');
      }),
    ).rejects.toThrow('Unavailable');
    const controller = new AbortController();
    await expect(
      replayDocumentV2(
        snapshot,
        async () => {
          controller.abort();
          return new Uint8Array(32);
        },
        controller.signal,
      ),
    ).rejects.toThrow();
    doc.destroy();
  });
});
