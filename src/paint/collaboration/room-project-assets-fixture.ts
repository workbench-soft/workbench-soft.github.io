import { sha256 } from './room-bytes';

export function roomProjectAssetsFixture(documentVersion: 1 | 2, flags: { corruptAsset: boolean }) {
  const assets = new Map<
    string,
    {
      bytes: Uint8Array;
      width: number;
      height: number;
      kind?: 'rgba' | 'mask';
      contentHash?: string;
    }
  >();
  return {
    assets,
    async request(digest: string, method: string, headers: Headers, body?: Uint8Array) {
      if (method === 'PUT') {
        assets.set(digest, {
          bytes: new Uint8Array(body!),
          width: Number(headers.get('X-Paint-Width')),
          height: Number(headers.get('X-Paint-Height')),
          kind: headers.get('Content-Type') === 'application/vnd.paint.mask8' ? 'mask' : 'rgba',
          contentHash: headers.get('X-Paint-Content-SHA256') ?? undefined,
        });
        return new Response(null, { status: 204 });
      }
      const asset = assets.get(digest);
      if (!asset) return new Response(null, { status: 404 });
      const bytes = new Uint8Array(asset.bytes);
      if (flags.corruptAsset) bytes[0] ^= 255;
      return new Response(bytes, {
        headers: {
          'Content-Type': asset.kind === 'mask' ? 'application/vnd.paint.mask8' : 'application/vnd.paint.rgba',
          'X-Paint-Width': String(asset.width),
          'X-Paint-Height': String(asset.height),
          ...(documentVersion === 2
            ? { 'X-Paint-Content-SHA256': asset.contentHash ?? (await sha256(asset.bytes)) }
            : {}),
        },
      });
    },
  };
}
