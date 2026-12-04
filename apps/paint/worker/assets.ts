import { limits } from '../src/protocol';
import { requireOwner, requireWriter, activeMember } from './auth';
import { hex, tokenPattern } from './bytes';
import { fail } from './errors';
import type { Asset, MemberRecord } from './record';
import type { PaintRoom } from './room';
import { documentV2Limits } from '../../../src/paint/collaboration/document-v2-types';
import { writeAsset } from './asset-upload';
import { maintain } from './maintenance';
import { documentV2AssetId } from '../../../src/paint/collaboration/document-v2-asset';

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
export async function assetResponse(room: PaintRoom, request: Request, member: MemberRecord, digest: string) {
  if (!tokenPattern.test(digest)) fail(400, 'invalid-asset');
  let record = room.required();
  if (
    request.method === 'PUT' &&
    record.documentVersion === 2 &&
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
  requireWriter(member);
  const contentType = request.headers.get('Content-Type');
  const kind =
    contentType === 'application/vnd.paint.rgba'
      ? 'rgba'
      : contentType === 'application/vnd.paint.mask8' && record.documentVersion === 2
        ? 'mask'
        : null;
  if (!kind) fail(415, 'invalid-asset-type');
  const w = request.headers.get('X-Paint-Width') ?? '';
  const h = request.headers.get('X-Paint-Height') ?? '';
  const width = Number(w),
    height = Number(h);
  if (
    !/^\d+$/.test(w) ||
    !/^\d+$/.test(h) ||
    !Number.isSafeInteger(width) ||
    !Number.isSafeInteger(height) ||
    width < 1 ||
    height < 1 ||
    (record.documentVersion === 2 && (width > 8192 || height > 8192)) ||
    width * height > limits.pixels
  )
    fail(413, 'invalid-asset-dimensions');
  if (known && (known.width !== width || known.height !== height || (known.kind ?? 'rgba') !== kind))
    fail(409, 'immutable-asset-dimensions');
  const contentHash = record.documentVersion === 2 ? (request.headers.get('X-Paint-Content-SHA256') ?? '') : digest;
  if (!tokenPattern.test(contentHash)) fail(400, 'invalid-asset-content-hash');
  if (record.documentVersion === 2 && (await documentV2AssetId({ kind, width, height }, contentHash)) !== digest)
    fail(400, 'invalid-asset-identity');
  if (known && (known.contentHash ?? digest) !== contentHash) fail(409, 'immutable-asset-content');
  const size = width * height * (kind === 'mask' ? 1 : 4);
  const total = Object.values(record.assets).reduce((sum, asset) => sum + asset.bytes, 0);
  const budget = record.documentVersion === 2 ? documentV2Limits : limits;
  if (!known && (Object.keys(record.assets).length >= budget.assets || total + size > budget.roomAssetBytes))
    fail(413, 'asset-quota');
  if (
    !known &&
    record.documentVersion === 2 &&
    Object.values(record.assets)
      .filter((asset) => !asset.pinned)
      .reduce((sum, asset) => sum + asset.bytes, 0) +
      size >
      documentV2Limits.stagedAssetBytes
  )
    fail(413, 'staging-quota');
  await writeAsset(room, request, key, digest, width, height, kind, contentHash);
  if (!activeMember(room.record, member.id)) fail(403, 'access-denied');
  if (!known || !known.pinned) {
    const next = structuredClone(record);
    next.assets[digest] = {
      width,
      height,
      bytes: size,
      createdAt: Date.now(),
      pinned: false,
      ...(record.documentVersion === 2 ? { kind, contentHash } : {}),
    };
    await room.save(next);
    await room.schedule();
  }
  return Response.json(
    { v: 1, hash: digest, width, height, bytes: size, durable: true },
    { status: known ? 200 : 201 },
  );
}
