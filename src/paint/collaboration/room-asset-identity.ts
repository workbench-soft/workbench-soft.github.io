import { documentV2AssetId } from './document-v2-asset';
import type { DocumentV2AssetRef } from './document-v2-types';
import { sha256 } from './room-bytes';

export async function roomAssetIdentity(bytes: Uint8Array, ref: DocumentV2AssetRef, documentVersion: 1 | 2 = 1) {
  const contentHash = await sha256(bytes);
  return { contentHash, digest: documentVersion === 2 ? await documentV2AssetId(ref, contentHash) : contentHash };
}
