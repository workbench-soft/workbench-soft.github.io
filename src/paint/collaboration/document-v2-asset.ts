import type { DocumentV2AssetRef } from './document-v2-types';

// Bind a verified raw checksum to its interpretation while keeping R2 uploads streamed.
export async function documentV2AssetId(ref: DocumentV2AssetRef, contentHash: string): Promise<string> {
  if (
    (ref.kind !== 'rgba' && ref.kind !== 'mask') ||
    !Number.isSafeInteger(ref.width) ||
    !Number.isSafeInteger(ref.height) ||
    ref.width < 1 ||
    ref.height < 1 ||
    ref.width > 8192 ||
    ref.height > 8192 ||
    ref.width * ref.height > 8_000_000 ||
    !/^[a-f0-9]{64}$/.test(contentHash)
  )
    throw new TypeError('Invalid immutable asset identity.');
  const domain = `paint-asset-v2:${ref.kind}:${ref.width}:${ref.height}:${contentHash}`;
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(domain)));
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('');
}
