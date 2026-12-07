import type * as Y from 'yjs';
import { readDocumentV3 } from '../../../src/paint/collaboration/document-v3-read';
import type { Asset } from './record';
import { fail } from './errors';

// Explicit v3 admission for the future negotiated room handler. Asset
// membership is checked here; R2 integrity and durable commit checks
// must still run in the owning room transaction.
export function validateV3(doc: Y.Doc, available: Record<string, Asset>, expectedEpoch: number) {
  let schema: ReturnType<typeof readDocumentV3>;
  try {
    schema = readDocumentV3(doc);
  } catch (error) {
    if (error instanceof TypeError || error instanceof RangeError) fail(400, 'malformed-document');
    throw error;
  }
  if (schema.raster.epoch !== expectedEpoch) fail(409, 'epoch-changed');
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
