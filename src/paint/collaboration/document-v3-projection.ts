import type { SharedCanvasDocument } from './editor-port';
import type { DocumentV3Snapshot } from './document-v3-read';
import type { CorrectionStack } from '../engine/color-correction-stack';
import { replayDocumentV2, type ReadDocumentV2Asset } from './document-v2-replay';
import { restoreSharedCorrections } from './shared-correction-codec';
import { sameDocumentV2Operation } from './document-v2-operation-equality';

type RasterLayer = SharedCanvasDocument['layers'][number];
export type SharedCanvasDocumentV3 = Omit<SharedCanvasDocument, 'documentVersion' | 'layers'> & {
  documentVersion: 3;
  layers: readonly (RasterLayer & { colorCorrection?: CorrectionStack })[];
  compositionCorrection?: CorrectionStack;
};
export type CorrectionProjection = {
  snapshot: DocumentV3Snapshot;
  raster: SharedCanvasDocument;
  document: SharedCanvasDocumentV3;
};

function sameRaster(before: DocumentV3Snapshot, after: DocumentV3Snapshot) {
  const a = before.raster;
  const b = after.raster;
  return (
    a.epoch === b.epoch &&
    JSON.stringify(a.header) === JSON.stringify(b.header) &&
    JSON.stringify(a.layers) === JSON.stringify(b.layers) &&
    a.operations.length === b.operations.length &&
    a.operations.every((operation, index) => sameDocumentV2Operation(operation, b.operations[index]!))
  );
}

// All preparation is private until the caller publishes the complete projection.
// The retained raster is read-only: correction-only updates never copy or bake it.
export async function prepareDocumentV3Projection(
  snapshot: DocumentV3Snapshot,
  read: ReadDocumentV2Asset,
  signal: AbortSignal,
  previous?: CorrectionProjection,
): Promise<CorrectionProjection> {
  const guard = () => signal.throwIfAborted();
  guard();
  const raster =
    previous && sameRaster(previous.snapshot, snapshot)
      ? previous.raster
      : await replayDocumentV2(snapshot.raster, read, signal);
  guard();
  const size = snapshot.raster.header;
  const oldLayers = new Map(previous?.document.layers.map((layer) => [layer.id, layer]));
  const oldEntries = previous?.snapshot.entries;
  const current = snapshot.entries;
  const restore = async (key: string, target: 'composition' | 'layer', old?: CorrectionStack) => {
    guard();
    const entry = current.get(key);
    if (!entry?.stack) return;
    if (old && JSON.stringify(oldEntries?.get(key)?.stack) === JSON.stringify(entry.stack)) return old;
    return restoreSharedCorrections(entry.stack, size, target, (digest) => read(digest, signal), guard);
  };
  const compositionCorrection = await restore('composition', 'composition', previous?.document.compositionCorrection);
  const layers: SharedCanvasDocumentV3['layers'][number][] = [];
  for (const layer of raster.layers) {
    const colorCorrection = await restore('layer:' + layer.id, 'layer', oldLayers.get(layer.id)?.colorCorrection);
    guard();
    layers.push({ ...layer, ...(colorCorrection ? { colorCorrection } : {}) });
  }
  guard();
  return {
    snapshot,
    raster,
    document: { ...raster, documentVersion: 3, layers, ...(compositionCorrection ? { compositionCorrection } : {}) },
  };
}
