import { expect, it } from 'vitest';
import { requireV3RasterTarget } from './document-v3-raster-append';
import { createV3EditorRasterTarget } from './room-v3-editor-raster-target';
import { editableRasterChain } from './room-v3-raster-history-plan';
import { v2Id, v2Layer, v2Peer } from './document-v2-fixture';
import type { LayerObject } from './document-v2-types';

const text = { value: 'A', font: 'Arial', color: '#000000', x: 0, y: 0, sx: 1, sy: 1, size: 12 };
const originalRaster = {
  asset: 'a'.repeat(64),
  width: 1,
  height: 1,
  bounds: { x: 0, y: 0, w: 1, h: 1 },
  matrix: [1, 0, 0, 1, 0, 0] as [number, number, number, number, number, number],
};

function admitted(object: LayerObject | null | undefined) {
  const layer = { id: v2Layer, deleted: false, locked: false, visible: true };
  const op = { id: v2Id(9), author: v2Peer, layerId: v2Layer, kind: 'patch' };
  const objects = new Map(object === undefined ? [] : [[v2Layer, object]]);
  const raster = { epoch: 1, header: {}, layers: [layer], operations: [op], objects } as never;
  const targets = createV3EditorRasterTarget();
  targets.accept({ snapshot: { raster } } as never, { revision: 1 } as never);
  const chain = { layerId: v2Layer, head: op.id } as never;
  let write = true;
  try {
    requireV3RasterTarget(raster, v2Layer, { memberId: v2Peer, role: 'editor', revision: 1 });
  } catch {
    write = false;
  }
  return [targets.allowed(v2Layer, 1), write, editableRasterChain(chain, { raster } as never)];
}

it('treats an empty object record from an opened or merged layer as plain pixels', () => {
  for (const object of [null, {}, { text: null }, { text: null, objectLayer: false }])
    expect(admitted(object), JSON.stringify(object)).toEqual([true, true, true]);
});

it('treats a lifted object and its source layer as plain pixels', () => {
  for (const object of [
    { objectLayer: true, objectOrigin: 'origin' },
    { text: null, objectSourceKey: 'origin' },
  ])
    expect(admitted(object), JSON.stringify(object)).toEqual([true, true, true]);
});

it('still refuses text, a retained original, and an unknown layer', () => {
  for (const object of [undefined, { text }, { originalRaster }])
    expect(admitted(object), JSON.stringify(object)).toEqual([false, false, false]);
});
