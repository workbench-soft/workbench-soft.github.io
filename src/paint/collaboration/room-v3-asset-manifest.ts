import type { DocumentV2AssetRef } from './document-v2-types';
import { SharedRoomFailure } from './room-api';

export function newCorrectionAssets(
  current: ReadonlyMap<string, DocumentV2AssetRef>,
  previous?: ReadonlyMap<string, DocumentV2AssetRef>,
) {
  const assets = new Map<string, DocumentV2AssetRef>();
  for (const [digest, ref] of current) {
    const known = previous?.get(digest);
    if (known && (known.kind !== ref.kind || known.width !== ref.width || known.height !== ref.height))
      throw new SharedRoomFailure('operation');
    if (!known) assets.set(digest, ref);
  }
  return assets;
}
