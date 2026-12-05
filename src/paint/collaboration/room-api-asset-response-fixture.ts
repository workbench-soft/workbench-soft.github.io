import { roomAssetIdentity } from './room-asset-identity';

export const credential = { room: 'a'.repeat(32), token: 'b'.repeat(64) };
export const rgba = { width: 2, height: 3, kind: 'rgba' as const, documentVersion: 2 as const };
export const pixels = new Uint8Array(24).fill(255);

export async function assetResponse(bytes = pixels, size = rgba, headers: Record<string, string> = {}) {
  const { contentHash } = await roomAssetIdentity(bytes, size, size.documentVersion);
  return new Response(new Uint8Array(bytes), {
    headers: {
      'Content-Type': size.kind === 'rgba' ? 'application/vnd.paint.rgba' : 'application/vnd.paint.mask8',
      'X-Paint-Width': String(size.width),
      'X-Paint-Height': String(size.height),
      'X-Paint-Content-SHA256': contentHash,
      ...headers,
    },
  });
}
