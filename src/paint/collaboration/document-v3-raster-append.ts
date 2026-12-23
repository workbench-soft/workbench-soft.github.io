import type { DocumentV2Header, DocumentV2Layer, DocumentV2Operation, LayerObject } from './document-v2-types';
import { sameDocumentV2Operation } from './document-v2-operation-equality';
import { v2Uuid } from './document-v2-object';

type RasterBasis = {
  epoch: number;
  header: DocumentV2Header;
  layers: readonly DocumentV2Layer[];
  operations: readonly DocumentV2Operation[];
  objects: ReadonlyMap<string, LayerObject | null>;
};
type Writer = { memberId: string; role: 'owner' | 'editor' | 'viewer'; revision: number };

/** An opened or merged layer keeps an empty object record such as { text: null }. It is still plain pixels. */
export function isV3PlainRaster(object: LayerObject | null | undefined) {
  if (!object) return object === null;
  const { text, objectLayer, objectSourceKey, objectOrigin, originalRaster } = object;
  return !text && !objectLayer && objectSourceKey === undefined && objectOrigin === undefined && !originalRaster;
}

export function requireV3RasterTarget(raster: RasterBasis, layerId: string, writer: Writer) {
  if (!v2Uuid(writer.memberId) || (writer.role !== 'owner' && writer.role !== 'editor'))
    throw new Error('Raster writer denied.');
  const layer = raster.layers.find((item) => item.id === layerId);
  if (!layer || layer.deleted || layer.locked || !layer.visible || !isV3PlainRaster(raster.objects.get(layerId)))
    throw new Error('Raster target unavailable.');
}

export function admitV3RasterAppend(
  before: RasterBasis,
  next: RasterBasis,
  writer: Writer,
  expectedRevision: unknown,
  requestId: unknown,
) {
  if (!Number.isSafeInteger(writer.revision) || writer.revision < 1 || expectedRevision !== writer.revision)
    throw new Error('Raster revision conflict.');
  if (
    before.epoch !== next.epoch ||
    JSON.stringify(before.header) !== JSON.stringify(next.header) ||
    JSON.stringify(before.layers) !== JSON.stringify(next.layers) ||
    next.operations.length !== before.operations.length + 1 ||
    before.operations.some((operation, index) => !sameDocumentV2Operation(operation, next.operations[index]!))
  )
    throw new Error('Raster append must preserve the previous document.');
  const op = next.operations.at(-1)!;
  if (op.kind !== 'patch' || !v2Uuid(requestId) || op.id !== requestId || op.author !== writer.memberId)
    throw new Error('Raster operation identity mismatch.');
  requireV3RasterTarget(before, op.layerId, writer);
  return op;
}
