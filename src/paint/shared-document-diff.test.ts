import { describe, expect, it } from 'vitest';
import { sharedDocumentDiff } from './engine/shared-document-diff';
import { createRasterTransformCache } from './engine/raster-transform-source';
import { sharedCanvas, sharedCanvasLayer } from './shared-canvas-fixture';

const state = (layers: ReturnType<typeof sharedCanvasLayer>[]) => ({ width: 2, height: 1, layers });
describe('shared document result diff', () => {
  it('captures only changed surfaces or object metadata and preserves immutable source detail', () => {
    const first = sharedCanvasLayer('a'),
      second = sharedCanvasLayer('b', 1024);
    const replacement = sharedCanvas(2, 1, Uint8ClampedArray.from([1, 2, 3, 255, 0, 0, 0, 0]));
    const source = sharedCanvas(3, 1);
    const cache = createRasterTransformCache();
    cache.restore(replacement.canvas, {
      canvas: source.canvas,
      bounds: { x: 0, y: 0, w: 3, h: 1 },
      matrix: [1, 0, 0, 1, -1, 0],
    });
    const edit = sharedDocumentDiff(
      state([first, second]),
      state([{ ...first, canvas: replacement.canvas }, second]),
      cache,
    );
    expect(edit.add).toEqual([]);
    expect(edit.remove).toEqual([]);
    expect(edit.orders).toEqual([]);
    expect(edit.results).toHaveLength(1);
    expect(edit.results[0]).toMatchObject({
      layerId: first.layerKey,
      region: { x: 0, y: 0, w: 2, h: 1 },
      object: { originalRaster: { width: 3, height: 1, matrix: [1, 0, 0, 1, -1, 0] } },
    });
    const metadata = sharedDocumentDiff(state([first]), state([{ ...first, objectLayer: true }]), cache);
    expect(metadata.results[0]!.object).toEqual({ objectLayer: true });
  });
  it.each([
    [0, 1024],
    [0, 0],
    [1, 1 + Number.EPSILON],
    [Number.MAX_SAFE_INTEGER - 1, Number.MAX_SAFE_INTEGER],
  ])('preserves requested insertion order between ranks %s and %s', (left, right) => {
    const a = sharedCanvasLayer('a', left),
      b = sharedCanvasLayer('b', right),
      inserted = sharedCanvasLayer('f');
    const edit = sharedDocumentDiff(state([a, b]), state([a, inserted, b]), createRasterTransformCache());
    const orders = new Map(edit.orders.map((value) => [value.id, value.order]));
    const merged = [a, b].map((layer) => ({
      id: layer.layerKey,
      order: orders.get(layer.layerKey) ?? layer.sharedOrder!,
    }));
    merged.push(...edit.add.map(({ id, order }) => ({ id, order })));
    expect(merged.sort((x, y) => x.order - y.order || x.id.localeCompare(y.id)).map((layer) => layer.id)).toEqual([
      a.layerKey,
      inserted.layerKey,
      b.layerKey,
    ]);
    expect(edit.orders.length > 0).toBe(left === right || right - left < 2);
  });
  it('emits new stable identity and tombstones for a flattened merge', () => {
    const a = sharedCanvasLayer('a'),
      b = sharedCanvasLayer('b', 1024),
      merged = sharedCanvasLayer('c');
    const edit = sharedDocumentDiff(state([a, b]), state([merged]), createRasterTransformCache());
    expect(edit.add.map((layer) => layer.id)).toEqual([merged.layerKey]);
    expect(edit.remove).toEqual([a.layerKey, b.layerKey]);
    expect(edit.results).toEqual([]);
  });
});
