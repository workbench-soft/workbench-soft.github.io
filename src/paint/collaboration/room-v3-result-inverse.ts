import { SharedRoomFailure } from './room-api';
import type { DocumentV2Result } from './document-v2-types';
import { replayDocumentV2, type ReadDocumentV2Asset } from './document-v2-replay';
import type { DocumentV3Snapshot } from './document-v3-read';
import type { RoomAssetInput } from './room-project-types';

export type V3ResultInput = Pick<DocumentV2Result, 'layerId' | 'asset' | 'rect' | 'mask' | 'object'>;

/** The object record of a layer right before one of its operations. */
export function objectBefore({ raster }: DocumentV3Snapshot, layerId: string, index: number) {
  const prior = raster.operations.slice(0, index).findLast((op) => op.layerId === layerId && op.kind === 'result');
  if (prior?.kind === 'result') return prior.object;
  return raster.layers.find((layer) => layer.id === layerId)?.object ?? null;
}

// Undo appends the pixels from before the result. Redo names the stored result again.
export async function inverseV3Result(options: {
  snapshot: DocumentV3Snapshot;
  operationId: string;
  undo: boolean;
  read: ReadDocumentV2Asset;
  stage: (input: RoomAssetInput) => Promise<string>;
  signal: AbortSignal;
}): Promise<V3ResultInput> {
  const { snapshot, undo, read, stage, signal } = options;
  const { raster } = snapshot;
  const index = raster.operations.findIndex((op) => op.id === options.operationId);
  const result = raster.operations[index];
  if (result?.kind !== 'result') throw new SharedRoomFailure('conflict');
  const { layerId, asset, rect, mask, object } = result;
  if (!undo) return { layerId, asset, rect, mask, object };
  const layers = raster.layers.filter((layer) => layer.id === layerId);
  const operations = raster.operations.slice(0, index).filter((op) => op.layerId === layerId);
  const earlier = await replayDocumentV2({ ...raster, layers, operations, objects: new Map() }, read, signal);
  const { pixels } = earlier.layers[0]!;
  const bytes = new Uint8ClampedArray(rect.w * rect.h * 4);
  for (let row = 0; row < rect.h; row++) {
    const start = ((rect.y + row) * raster.header.width + rect.x) * 4;
    bytes.set(pixels.subarray(start, start + rect.w * 4), row * rect.w * 4);
  }
  const digest = await stage({ kind: 'rgba', width: rect.w, height: rect.h, bytes });
  return { layerId, asset: digest, rect, mask: null, object: objectBefore(snapshot, layerId, index) };
}
