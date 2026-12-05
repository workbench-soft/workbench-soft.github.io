import type {
  DocumentV2Layer,
  DocumentV2Operation,
  DocumentV2Header,
  LayerObject,
  DocumentV2AssetRef,
} from '../../../src/paint/collaboration/document-v2-types';
import type { Asset } from './record';
import { fail } from './errors';

export function v2AssetReferences(
  header: DocumentV2Header,
  layers: DocumentV2Layer[],
  operations: DocumentV2Operation[],
  available: Record<string, Asset>,
) {
  const refs = new Map<string, DocumentV2AssetRef>();
  const objects = new Map(layers.map((layer) => [layer.id, layer.object]));
  function add(digest: string, width: number, height: number, kind: 'rgba' | 'mask') {
    const asset = available[digest];
    if (!asset || asset.width !== width || asset.height !== height || (asset.kind ?? 'rgba') !== kind)
      fail(400, 'missing-or-mismatched-asset');
    refs.set(digest, { width, height, kind });
  }
  function original(object: LayerObject | null) {
    const source = object?.originalRaster;
    if (source) add(source.asset, source.width, source.height, 'rgba');
  }
  for (const layer of layers) {
    if (layer.asset) add(layer.asset, header.width, header.height, 'rgba');
    original(layer.object);
  }
  for (const op of operations)
    if (op.kind === 'result') {
      add(op.asset, op.rect.w, op.rect.h, 'rgba');
      if (op.mask) add(op.mask, op.rect.w, op.rect.h, 'mask');
      original(op.object);
      objects.set(op.layerId, op.object);
    }
  const active = layers.filter((layer) => !layer.deleted);
  let pixels = active.length * header.width * header.height;
  const sources = new Set<string>();
  for (const layer of active) {
    const source = objects.get(layer.id)?.originalRaster;
    if (source && !sources.has(source.asset)) {
      pixels += source.width * source.height;
      sources.add(source.asset);
    }
  }
  if (pixels > 32_000_000) fail(413, 'retained-source-quota');
  return { assets: new Set(refs.keys()), refs, objects };
}
