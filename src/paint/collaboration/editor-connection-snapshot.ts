import type * as Y from 'yjs';
import { validateRasterPatch } from '../../../public/paint/modules/collaboration-raster.js';
import type { DirtyRegion } from '../engine/dirty-region';
import type { SharedCanvasDocument } from './editor-port';
import { createSharedMetadata } from './shared-metadata';
import type { createSharedRasterDocument, RasterPatch } from './shared-raster';
import { compatibleSharedLayers } from './editor-layer-snapshot';

// Own immutable base bytes for the lifetime of this attachment. Displayed Canvas
// pixels and caller-owned buffers must never become the source for undo/replay.
export function captureSharedEditorDocument(
  doc: Y.Doc,
  raster: ReturnType<typeof createSharedRasterDocument>,
  readBase: (layerId: string, region: DirtyRegion) => Uint8ClampedArray,
  metadataOrigin?: unknown,
) {
  const metadata = createSharedMetadata(doc, metadataOrigin);
  const snapshot = metadata.snapshot();
  if (!snapshot.header || !snapshot.layers.length) throw new Error('Shared document is not initialized.');
  const { width, height } = snapshot.header;
  const region = { x: 0, y: 0, w: width, h: height };
  const ids = new Set(snapshot.layers.map((layer) => layer.id));
  const validateRaster = () => {
    for (const operation of doc.getArray<{ layerId: string; patch: RasterPatch }>('paint:raster:v1').toArray()) {
      if (!operation || !ids.has(operation.layerId) || operation.patch?.pixelCount !== width * height)
        throw new Error('Shared raster operation does not match this document.');
      validateRasterPatch(operation.patch, width * height);
    }
  };
  validateRaster();
  const bases = new Map<string, Uint8ClampedArray>();
  for (const layer of snapshot.layers) {
    const base = readBase(layer.id, region);
    if (!(base instanceof Uint8ClampedArray) || base.length !== width * height * 4)
      throw new Error('Shared base pixels are missing or have incorrect dimensions.');
    bases.set(layer.id, new Uint8ClampedArray(base));
  }
  const signature = JSON.stringify(snapshot);
  if (JSON.stringify(metadata.snapshot()) !== signature) throw new Error('Shared document changed while loading.');
  validateRaster();
  const document: SharedCanvasDocument = {
    width,
    height,
    layers: snapshot.layers.map((layer) => ({
      ...layer,
      pixels: raster.renderRegion(layer.id, bases.get(layer.id)!, width, height, region),
    })),
  };
  return {
    document,
    metadata,
    validateRaster,
    validateLayers: () => compatibleSharedLayers(document, metadata.snapshot()),
    signature,
    readBase(id: string, area: DirtyRegion) {
      const base = bases.get(id);
      if (!base) throw new Error('Shared raster refers to an unsupported layer.');
      const pixels = new Uint8ClampedArray(area.w * area.h * 4);
      for (let row = 0; row < area.h; row++) {
        const start = ((area.y + row) * width + area.x) * 4;
        pixels.set(base.subarray(start, start + area.w * 4), row * area.w * 4);
      }
      return pixels;
    },
  };
}
