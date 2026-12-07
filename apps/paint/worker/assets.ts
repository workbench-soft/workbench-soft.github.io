import { requireOwner, requireWriter, activeMember } from './auth';
import { tokenPattern } from './bytes';
import { fail } from './errors';
import type { MemberRecord } from './record';
import type { PaintRoom } from './room';
import { maintain } from './maintenance';
import { assetKey, assetMatches } from './asset-identity';
import { putAsset } from './asset-put';
export { assetKey, assetMatches } from './asset-identity';

export async function assetResponse(room: PaintRoom, request: Request, member: MemberRecord, digest: string) {
  if (!tokenPattern.test(digest)) fail(400, 'invalid-asset');
  let record = room.required();
  if (
    request.method === 'PUT' &&
    (record.documentVersion ?? 1) >= 2 &&
    Object.values(record.assets).some((asset) => !asset.pinned && asset.retiredAt !== undefined)
  ) {
    requireWriter(member);
    await maintain(room);
    record = room.required();
  }
  const known = record.assets[digest];
  const key = assetKey(record.room, digest);
  if (request.method === 'GET') {
    if (!known) fail(404, 'asset-not-found');
    const stored = await room.env.PAINT_ASSETS.get(key);
    if (!stored || !assetMatches(stored, known, digest)) fail(503, 'asset-integrity');
    if (!activeMember(room.record, member.id)) fail(403, 'access-denied');
    return new Response(stored.body, {
      headers: {
        'Content-Type': known.kind === 'mask' ? 'application/vnd.paint.mask8' : 'application/vnd.paint.rgba',
        'X-Paint-Width': String(known.width),
        'X-Paint-Height': String(known.height),
        ...(known.contentHash ? { 'X-Paint-Content-SHA256': known.contentHash } : {}),
        ETag: '"' + digest + '"',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }
  if (request.method === 'DELETE') {
    requireOwner(member);
    if (!known) return new Response(null, { status: 204 });
    if (known.pinned) fail(409, 'asset-retained-for-history');
    const next = structuredClone(record);
    delete next.assets[digest];
    await room.save(next);
    await room.env.PAINT_ASSETS.delete(key);
    return new Response(null, { status: 204 });
  }
  if (request.method !== 'PUT') fail(405, 'method-not-allowed');
  return putAsset(room, request, member, digest);
}
