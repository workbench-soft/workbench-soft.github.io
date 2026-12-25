import type * as Y from 'yjs';
import { readDocumentV3Raster } from './document-v2-read';
import { documentV2Roots } from './document-v2-types';
import { readDocumentItems } from './document-v3-layer-items';
import { admitDocumentV3Corrections, documentV3CorrectionRoot } from './document-v3-correction-schema';

export { correctionTargetKey, correctionKeyTarget, documentV3CorrectionRoot } from './document-v3-correction-schema';
export type { CorrectionEntry, CorrectionTarget } from './document-v3-correction-schema';

export function readDocumentV3(doc: Y.Doc) {
  const raster = readDocumentV3Raster(doc);
  if (!doc.share.has(documentV3CorrectionRoot)) throw new TypeError('Missing version-three correction root.');
  const corrections = doc.getMap<unknown>(documentV3CorrectionRoot);
  const admitted = admitDocumentV3Corrections(raster, corrections);
  const items = readDocumentItems(doc.getMap<Y.Map<unknown>>(documentV2Roots.layers), corrections);
  return { ...admitted, items };
}
export type DocumentV3Snapshot = ReturnType<typeof readDocumentV3>;
