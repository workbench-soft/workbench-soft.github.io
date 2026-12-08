import * as Y from 'yjs';
import { describe, expect, it } from 'vitest';
import { createVersionedShareSource } from './engine/shared-source-versioned';
import { createRasterTransformCache } from './engine/raster-transform-source';
import { sharedCanvas, sharedCanvasLayer } from './shared-canvas-fixture';
import { roomV3Fixture } from './collaboration/room-v3-fixture';
import { captureRoomSourceV3 } from './collaboration/room-v3-initial-document';
import { captureRoomSource } from './collaboration/room-project-source';
import { captureRoomSourceV2 } from './collaboration/room-project-source-v2';
import { readDocumentV3 } from './collaboration/document-v3-read';
import { prepareDocumentV3Projection } from './collaboration/document-v3-projection';
import { v2Member } from './collaboration/document-v2-fixture';

describe('version-aware corrected source consent', () => {
  it('captures unbaked pixels and immutable adjustment metadata only for v3', async () => {
    const f = await roomV3Fixture();
    f.doc.destroy();
    const canvas = sharedCanvas(4, 2, new Uint8ClampedArray(f.pixels));
    const stack = structuredClone(f.local);
    const composition = {
      version: 3 as const,
      records: stack.records.map(({ mask: _mask, ...record }) => ({ ...structuredClone(record), enabled: false })),
    };
    const state = {
      width: 4,
      height: 2,
      layers: [{ ...sharedCanvasLayer(), canvas: canvas.canvas, colorCorrection: stack }],
      compositionCorrection: composition,
    };
    let revision = Symbol();
    const port = createVersionedShareSource({
      busy: () => false,
      local: () => true,
      revision: () => revision,
      settle: () => {},
      id: () => crypto.randomUUID(),
      name: () => 'Corrected artwork',
      state: () => state,
      cache: createRasterTransformCache<HTMLCanvasElement>(),
    });
    expect(port.preview().reason).toBe('unsupported');
    const review = port.preview(3);
    expect(review).toMatchObject({ bytes: 48, adjustments: 2, correctionMasks: 1, correctionMaskBytes: 16 });
    expect(review.reason).toBeUndefined();
    expect(canvas.read).not.toHaveBeenCalled();
    expect(() => port.capture(review.id)).toThrow('changed');
    expect(() => port.capture(review.id, 3)).toThrow('changed');
    const stale = port.preview(3);
    revision = Symbol();
    expect(() => port.capture(stale.id, 3)).toThrow('changed');
    const confirmed = port.capture(port.preview(3).id, 3);
    expect(canvas.read).toHaveBeenCalledOnce();
    expect(confirmed.layers[0]!.pixels).toEqual(new Uint8ClampedArray(f.pixels));
    stack.records[0]!.recipe.values.exposure = 2;
    composition.records[0]!.recipe.values.exposure = -1;
    canvas.pixels()[0] = 0;
    expect(confirmed.layers[0]!.colorCorrection).toEqual(f.local);
    expect(confirmed.compositionCorrection?.records[0]?.recipe.values.exposure).toBe(1);
    for (const version of [1, 2] as const)
      await expect(captureRoomSource(confirmed, 'legacy', version)).rejects.toMatchObject({ code: 'operation' });
    await expect(captureRoomSourceV2(confirmed, 'legacy')).rejects.toMatchObject({ code: 'operation' });
    const staged = await captureRoomSourceV3(confirmed, 'v3', v2Member);
    const doc = new Y.Doc();
    try {
      Y.applyUpdate(doc, staged.document);
      const restored = await prepareDocumentV3Projection(
        readDocumentV3(doc),
        async (digest) => staged.assets.get(digest)!.bytes,
        new AbortController().signal,
      );
      expect(staged.assets.size).toBe(2);
      expect(restored.document.layers[0]!.pixels).toEqual(new Uint8ClampedArray(f.pixels));
      expect(restored.document.layers[0]!.colorCorrection).toEqual(confirmed.layers[0]!.colorCorrection);
      expect(restored.document.compositionCorrection).toEqual(confirmed.compositionCorrection);
    } finally {
      doc.destroy();
    }
  });
});
