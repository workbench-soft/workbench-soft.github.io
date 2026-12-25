import { roomAssetIdentity } from './room-asset-identity';
import type { roomV3Fixture } from './room-v3-fixture';

export async function v3FixtureAsset(f: Awaited<ReturnType<typeof roomV3Fixture>>, path: string, init?: RequestInit) {
  const digest = path.split('/').at(-1)!;
  const uploaded = init?.method === 'PUT' ? (init.body as Uint8Array).byteLength : f.assets.get(digest)?.byteLength;
  const width = uploaded === 32 ? 4 : 2,
    height = 2;
  if (init?.method === 'PUT') {
    const bytes = new Uint8Array(init.body as Uint8Array);
    const identity = await roomAssetIdentity(bytes, { width, height, kind: 'rgba' }, 2);
    if (identity.digest !== digest) return new Response(null, { status: 400 });
    f.assets.set(digest, bytes);
    return new Response(null, { status: 204 });
  }
  const bytes = f.assets.get(digest);
  if (!bytes) return new Response(null, { status: 404 });
  const { contentHash } = await roomAssetIdentity(bytes, { width, height, kind: 'rgba' }, 2);
  return new Response(new Uint8Array(bytes), {
    headers: {
      'Content-Type': 'application/vnd.paint.rgba',
      'X-Paint-Width': String(width),
      'X-Paint-Height': String(height),
      'X-Paint-Content-SHA256': contentHash,
    },
  });
}
