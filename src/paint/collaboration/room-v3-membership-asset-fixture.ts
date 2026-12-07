import type * as Y from 'yjs';
import { readDocumentV3 } from './document-v3-read';
import { roomAssetIdentity } from './room-asset-identity';

export async function membershipAssetResponse(doc: Y.Doc, assets: Map<string, Uint8Array>, path: string, init: RequestInit | undefined, body: Uint8Array, reply: (value: unknown) => Response) {
      const digest = path.split('/').at(-1)!;
      if (init?.method === 'PUT') {
        assets.set(digest, new Uint8Array(body));
        return reply({ v: 1, durable: true });
      }
      const ref = readDocumentV3(doc).assets.get(digest)!;
      const bytes = assets.get(digest)!;
      return new Response(new Uint8Array(bytes), { headers: {
        'Content-Type': 'application/vnd.paint.rgba', 'X-Paint-Width': String(ref.width),
        'X-Paint-Height': String(ref.height), 'X-Paint-Content-SHA256': (await roomAssetIdentity(bytes, ref, 2)).contentHash,
      } });
}
