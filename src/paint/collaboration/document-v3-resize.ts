import type { DocumentV2Header, DocumentV2Layer, LayerObject } from './document-v2-types';

type ResizeRaster = {
  header: DocumentV2Header;
  layers: readonly DocumentV2Layer[];
  objects: ReadonlyMap<string, LayerObject | null>;
  operations: readonly unknown[];
};
type ResizeDocument = { raster: ResizeRaster; entries: { size: number } };

export function isV3Resize(previous: ResizeDocument, next: ResizeDocument, memberId: string) {
  const before = previous.raster;
  const after = next.raster;
  const layer = after.layers[0];
  return (
    !next.entries.size &&
    !after.operations.length &&
    (before.header.width !== after.header.width || before.header.height !== after.header.height) &&
    after.layers.length === 1 &&
    !!layer &&
    layer.createdBy === memberId &&
    !layer.deleted &&
    !before.layers.some(({ id }) => id === layer.id) &&
    layer.visible &&
    !layer.locked &&
    layer.opacity === 1 &&
    layer.blend === 'source-over' &&
    !after.objects.get(layer.id)
  );
}
