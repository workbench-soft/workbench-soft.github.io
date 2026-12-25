import type { DocumentV2Layer, DocumentV2Result } from './document-v2-types';
import type { LayerEditSnapshot, LayerWriter } from './document-v3-layer-fields';
import { sameDocumentV2Operation } from './document-v2-operation-equality';

/** A result can target text and objects too, unlike a brush patch. */
export const acceptsV3Result = (layer: DocumentV2Layer | undefined) =>
  !!layer && !layer.deleted && !layer.locked && layer.visible;

/** The only new operation of a layer edit: complete pixels for one existing layer. */
export function appendedResult(
  before: LayerEditSnapshot,
  after: LayerEditSnapshot,
  writer: LayerWriter,
  requestId: unknown,
): DocumentV2Result | undefined {
  const prior = before.raster.operations;
  const { operations } = after.raster;
  const result = operations[prior.length];
  if (
    before.raster.epoch !== after.raster.epoch ||
    JSON.stringify(before.raster.header) !== JSON.stringify(after.raster.header) ||
    operations.length < prior.length ||
    operations.length > prior.length + 1 ||
    (result && result.kind !== 'result') ||
    prior.some((operation, index) => !sameDocumentV2Operation(operation, operations[index]!))
  )
    throw new Error('Layer edits cannot mix raster edits.');
  if (!result) return undefined;
  if (result.id !== requestId || result.author !== writer.memberId || result.basedOnRevision !== writer.revision)
    throw new Error('Unsupported layer edit.');
  const target = (snapshot: LayerEditSnapshot) => snapshot.raster.layers.find((layer) => layer.id === result.layerId);
  if (!acceptsV3Result(target(before)) || !acceptsV3Result(target(after))) throw new Error('Layer target locked.');
  return result;
}
