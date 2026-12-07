import type * as Y from 'yjs';
import {
  admitDocumentV3Corrections,
  documentV3CorrectionRoot,
} from '../../../src/paint/collaboration/document-v3-correction-schema';
import { compareLayers } from '../../../src/paint/collaboration/layer-metadata';
import { validateV3Raster } from './schema-v2';
import type { Asset } from './record';
import { fail } from './errors';

// Explicit v3 admission using the service's own Yjs installation. The common
// correction validator has no dependency on the browser package.
export function validateV3(doc: Y.Doc, available: Record<string, Asset>, expectedEpoch: number) {
  const base = validateV3Raster(doc, available, expectedEpoch);
  if (!doc.share.has(documentV3CorrectionRoot)) fail(400, 'malformed-document');
  const raster = { ...base, version: 2 as const, assets: base.refs, layers: base.layers.sort(compareLayers) };
  let schema;
  try {
    schema = admitDocumentV3Corrections(raster, doc.getMap<unknown>(documentV3CorrectionRoot));
  } catch (error) {
    if (error instanceof TypeError || error instanceof RangeError) fail(400, 'malformed-document');
    throw error;
  }
  for (const [digest, ref] of schema.assets) {
    const asset = available[digest];
    if (
      !asset ||
      asset.width !== ref.width ||
      asset.height !== ref.height ||
      (asset.kind ?? 'rgba') !== ref.kind ||
      asset.bytes !== ref.width * ref.height * (ref.kind === 'rgba' ? 4 : 1)
    )
      fail(400, 'missing-or-mismatched-asset');
  }
  return { ...schema, refs: schema.assets, assets: new Set(schema.assets.keys()) };
}
export type V3Schema = ReturnType<typeof validateV3>;
