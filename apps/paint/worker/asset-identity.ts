import { hex } from './bytes';
import type { Asset } from './record';

export const assetKey = (room: string, digest: string) => room + '/assets/' + digest;
export function assetMatches(stored: R2Object | null, known: Asset, digest: string) {
  return (
    stored &&
    stored.size === known.bytes &&
    stored.customMetadata?.sha256 === digest &&
    stored.customMetadata.width === String(known.width) &&
    stored.customMetadata.height === String(known.height) &&
    (stored.customMetadata.kind ?? 'rgba') === (known.kind ?? 'rgba') &&
    (!known.contentHash || stored.customMetadata.contentSha256 === known.contentHash) &&
    stored.checksums.sha256 &&
    hex(new Uint8Array(stored.checksums.sha256)) === (known.contentHash ?? digest)
  );
}
