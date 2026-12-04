import { describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { v2AddLayer, v2Document, v2Layer, v2LayerValue } from './document-v2-fixture';
import { readDocumentV2 } from './document-v2-read';
import { replayDocumentV2 } from './document-v2-replay';
import { documentV2Roots } from './document-v2-types';

describe('Deterministic immutable result replay', () => {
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
