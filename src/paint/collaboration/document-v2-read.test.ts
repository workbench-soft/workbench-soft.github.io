import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { v2AddLayer, v2Document, v2Id, v2Layer, v2LayerValue, v2Member, v2Operations } from './document-v2-fixture';
import { readDocumentV2 } from './document-v2-read';
import { documentV2Roots } from './document-v2-types';

describe('Version two shared document validation', () => {
  it('reads stable tombstones, immutable result references and effective object metadata', () => {
    const doc = v2Document();
    v2AddLayer(doc, v2LayerValue({ id: 'b'.repeat(32), deleted: true, order: 1 }));
    v2Operations(doc).push([
      {
        id: v2Id(10),
        author: v2Member,
        epoch: 1,
        layerId: v2Layer,
        kind: 'result',
        asset: 'c'.repeat(64),
        rect: { x: 1, y: 0, w: 2, h: 1 },
        mask: 'd'.repeat(64),
        object: { objectLayer: true },
        basedOnRevision: 1,
      },
    ]);
    const state = readDocumentV2(doc);
    expect(state.layers).toHaveLength(2);
    expect(state.assets.get('c'.repeat(64))).toEqual({ width: 2, height: 1, kind: 'rgba' });
    expect(state.assets.get('d'.repeat(64))).toEqual({ width: 2, height: 1, kind: 'mask' });
    expect(state.objects.get(v2Layer)).toEqual({ objectLayer: true });
    doc.destroy();
  });

  it('rejects mixed roots, malformed layer maps, unknown layers, duplicate operation IDs and cross-epoch patches', () => {
    for (const change of [
      (doc: Y.Doc) => doc.getMap('paint:metadata:v1').set('foreign', true),
      (doc: Y.Doc) => doc.getMap<Y.Map<unknown>>(documentV2Roots.layers).get(v2Layer)!.delete('object'),
      (doc: Y.Doc) => v2Operations(doc).push([patch({ layerId: 'f'.repeat(32) })]),
      (doc: Y.Doc) => v2Operations(doc).push([patch(), patch()]),
      (doc: Y.Doc) => v2Operations(doc).push([patch({ epoch: 2 })]),
    ]) {
      const doc = v2Document();
      change(doc);
      expect(() => readDocumentV2(doc)).toThrow();
      doc.destroy();
    }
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
