import { maxLayerPixels } from './layer-metadata';
import {
  documentV2Limits,
  type DocumentV2AssetRef,
  type DocumentV2Header,
  type DocumentV2Layer,
  type DocumentV2Operation,
  type LayerObject,
} from './document-v2-types';

// A digest has one byte format and one geometry within a document. Historical
// references are retained for replay; only effective originals allocate surfaces.
export function documentV2Assets(
  header: DocumentV2Header,
  layers: readonly DocumentV2Layer[],
  operations: readonly DocumentV2Operation[],
) {
  const assets = new Map<string, DocumentV2AssetRef>();
  const objects = new Map<string, LayerObject | null>();
  let bytes = 0;
  const add = (digest: string | null, value: DocumentV2AssetRef) => {
    if (!digest) return;
    const previous = assets.get(digest);
    if (previous) {
      if (previous.kind !== value.kind || previous.width !== value.width || previous.height !== value.height)
        throw new TypeError('An immutable asset has conflicting geometry or format.');
      return;
    }
    assets.set(digest, value);
    bytes += value.width * value.height * (value.kind === 'rgba' ? 4 : 1);
    if (assets.size > documentV2Limits.assets || bytes > documentV2Limits.roomAssetBytes)
      throw new RangeError('Shared assets exceed their resource bounds.');
  };
  const original = (value: LayerObject | null) => {
    if (value?.originalRaster) {
      const { asset, width, height } = value.originalRaster;
      add(asset, { width, height, kind: 'rgba' });
    }
  };
  for (const layer of layers) {
    add(layer.asset, { width: header.width, height: header.height, kind: 'rgba' });
    original(layer.object);
    objects.set(layer.id, layer.object);
  }
  for (const operation of operations) {
    if (operation.kind !== 'result') continue;
    const { w: width, h: height } = operation.rect;
    add(operation.asset, { width, height, kind: 'rgba' });
    add(operation.mask, { width, height, kind: 'mask' });
    original(operation.object);
    objects.set(operation.layerId, operation.object);
  }
  let pixels = 0;
  const retained = new Set<string>();
  for (const layer of layers) {
    if (layer.deleted) continue;
    pixels += header.width * header.height;
    const source = objects.get(layer.id)?.originalRaster;
    if (source && !retained.has(source.asset)) {
      retained.add(source.asset);
      pixels += source.width * source.height;
    }
  }
  if (pixels > maxLayerPixels) throw new RangeError('Shared retained pixels exceed their resource bounds.');
  return { assets, objects };
}
