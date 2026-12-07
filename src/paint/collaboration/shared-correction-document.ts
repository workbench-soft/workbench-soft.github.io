import { correctionFields } from '../engine/color-correction-schema';
import { validateLayerId } from './layer-metadata';
import { validateDocumentV2Header } from './document-v2-schema';
import { sharedCorrectionAssets } from './shared-correction-codec';
import { documentV2Limits } from './document-v2-types';
import type { DocumentV2AssetRef, DocumentV2Header, DocumentV2Layer } from './document-v2-types';
import type { SharedCorrectionStack } from './shared-correction-stack';

export type SharedCorrectionBase = {
  epoch: number;
  header: DocumentV2Header;
  layers: readonly DocumentV2Layer[];
  assets: Map<string, DocumentV2AssetRef>;
};
export type SharedCorrectionDocument = {
  version: 1;
  composition: SharedCorrectionStack | null;
  layers: { layerId: string; stack: SharedCorrectionStack }[];
};

// The base is the authoritative, already admitted room snapshot. Count
// correction masks together with its immutable bases, results and originals.
export function admitSharedCorrectionDocument(base: SharedCorrectionBase, value: unknown) {
  const size = validateDocumentV2Header(base.header);
  if (
    !correctionFields(value, ['version', 'composition', 'layers']) ||
    value.version !== 1 ||
    !Array.isArray(value.layers) ||
    value.layers.length > base.layers.length
  )
    throw new TypeError('Invalid shared correction document.');

  const assets = new Map<string, DocumentV2AssetRef>();
  let bytes = 0;
  function add(digest: string, ref: DocumentV2AssetRef) {
    const existing = assets.get(digest);
    if (existing) {
      if (existing.kind !== ref.kind || existing.width !== ref.width || existing.height !== ref.height)
        throw new TypeError('Conflicting shared asset geometry or format.');
      return;
    }
    assets.set(digest, { ...ref });
    bytes += ref.width * ref.height * (ref.kind === 'rgba' ? 4 : 1);
    if (assets.size > documentV2Limits.assets || bytes > documentV2Limits.roomAssetBytes)
      throw new RangeError('Shared assets exceed their resource bounds.');
  }
  for (const [digest, ref] of base.assets) add(digest, ref);

  function admitStack(stack: unknown, target: 'layer' | 'composition') {
    const admitted = sharedCorrectionAssets(stack, size, target);
    for (const [digest, ref] of admitted.assets) add(digest, ref);
    return admitted.stack;
  }
  const composition = value.composition === null ? null : admitStack(value.composition, 'composition');
  const known = new Set(base.layers.map((layer) => layer.id));
  const seen = new Set<string>();
  const layers = Array.from(value.layers, (item: unknown) => {
    if (!correctionFields(item, ['layerId', 'stack'])) throw new TypeError('Invalid correction layer entry.');
    const layerId = validateLayerId(item.layerId as string);
    if (!known.has(layerId) || seen.has(layerId)) throw new TypeError('Unknown or duplicate correction layer.');
    seen.add(layerId);
    return { layerId, stack: admitStack(item.stack, 'layer') };
  });
  // Tombstoned layers retain their metadata for undo until an authorized
  // generation change. Ordering the entries does not reorder their recipes.
  layers.sort((a, b) => (a.layerId < b.layerId ? -1 : a.layerId > b.layerId ? 1 : 0));
  const document: SharedCorrectionDocument = { version: 1, composition, layers };
  return { document, assets, bytes };
}
