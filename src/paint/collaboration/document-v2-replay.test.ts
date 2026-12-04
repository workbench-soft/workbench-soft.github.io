import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { v2Document, v2Id, v2Layer, v2Member, v2Operations, v2Peer, v2PeerDocument } from './document-v2-fixture';
import { readDocumentV2 } from './document-v2-read';
import { replayDocumentV2 } from './document-v2-replay';
import { documentV2Roots } from './document-v2-types';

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
});
