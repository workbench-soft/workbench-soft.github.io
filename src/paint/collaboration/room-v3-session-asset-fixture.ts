import { roomAssetIdentity } from './room-asset-identity';
import type { roomV3Fixture } from './room-v3-fixture';

const widths = new Map<string, number>();

export async function v3FixtureAsset(f: Awaited<ReturnType<typeof roomV3Fixture>>, path: string, init?: RequestInit) {
  const digest = path.split('/').at(-1)!;
  const sent = new Headers(init?.headers).get('X-Paint-Width');
  if (init?.method === 'PUT' && sent) widths.set(digest, Number(sent));
  const size = init?.method === 'PUT' ? (init.body as Uint8Array).byteLength : f.assets.get(digest)?.byteLength;
  const width = widths.get(digest) ?? (size === 32 ? 4 : 2),
    height = (size ?? 0) / 4 / width;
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
