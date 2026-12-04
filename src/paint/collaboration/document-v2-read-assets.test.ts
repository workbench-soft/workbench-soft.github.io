import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { v2AddLayer, v2Document, v2Id, v2Layer, v2LayerValue, v2Member, v2Operations } from './document-v2-fixture';
import { readDocumentV2 } from './document-v2-read';
import { documentV2Roots, type LayerObject } from './document-v2-types';

describe('Version two shared document validation', () => {
  it('owns operation bytes and rejects asset geometry collisions', () => {
    const doc = v2Document();
    const operation = patch();
    v2Operations(doc).push([operation]);
    const snapshot = readDocumentV2(doc);
    if (snapshot.operations[0]!.kind !== 'patch') throw new Error('Expected patch');
    snapshot.operations[0]!.patch.runs[0]!.rgba[0] = 99;
    expect(operation.patch.runs[0]!.rgba[0]).toBe(10);
    doc.getMap<Y.Map<unknown>>(documentV2Roots.layers).get(v2Layer)!.set('asset', 'a'.repeat(64));
    v2Operations(doc).push([
      {
        id: v2Id(11),
        author: v2Member,
        epoch: 1,
        layerId: v2Layer,
        kind: 'result',
        asset: 'a'.repeat(64),
        rect: { x: 0, y: 0, w: 1, h: 1 },
        mask: null,
        object: null,
        basedOnRevision: 1,
      },
    ]);
    expect(() => readDocumentV2(doc)).toThrow('conflicting geometry');
    doc.destroy();
  });

  it('counts only effective active original sources and deduplicates shared sources', () => {
    const doc = v2Document(4000, 2000);
    const object: LayerObject = {
      originalRaster: {
        asset: 'f'.repeat(64),
        width: 4000,
        height: 2000,
        bounds: { x: 0, y: 0, w: 4000, h: 2000 },
        matrix: [1, 0, 0, 1, 0, 0],
      },
    };
    doc.getMap<Y.Map<unknown>>(documentV2Roots.layers).get(v2Layer)!.set('object', object);
    v2AddLayer(doc, v2LayerValue({ id: 'b'.repeat(32), object }));
    v2AddLayer(doc, v2LayerValue({ id: 'c'.repeat(32), object }));
    expect(() => readDocumentV2(doc)).not.toThrow();
    v2AddLayer(doc, v2LayerValue({ id: 'd'.repeat(32), object }));
    expect(() => readDocumentV2(doc)).toThrow('retained pixels');
    for (const [index, id] of [v2Layer, 'b'.repeat(32), 'c'.repeat(32), 'd'.repeat(32)].entries())
      v2Operations(doc).push([
        {
          id: v2Id(20 + index),
          author: v2Member,
          epoch: 1,
          layerId: id,
          kind: 'result',
          asset: 'e'.repeat(64),
          rect: { x: 0, y: 0, w: 1, h: 1 },
          mask: null,
          object: null,
          basedOnRevision: 1,
        },
      ]);
    expect(readDocumentV2(doc).assets.has('f'.repeat(64))).toBe(true);
    doc.destroy();
  });
});
function patch(changes: Record<string, unknown> = {}) {
  return {
    id: v2Id(10),
    author: v2Member,
    epoch: 1,
    layerId: v2Layer,
    kind: 'patch' as const,
    patch: { pixelCount: 8, runs: [{ start: 0, rgba: new Uint8Array([10, 20, 30, 255]) }] },
    ...changes,
  };
}
