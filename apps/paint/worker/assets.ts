import { limits } from '../src/protocol';
import { requireOwner, requireWriter, activeMember } from './auth';
import { hex, tokenPattern } from './bytes';
import { fail } from './errors';
import type { Asset, MemberRecord } from './record';
import type { PaintRoom } from './room';

export const assetKey = (room: string, digest: string) => room + '/assets/' + digest;
export function assetMatches(stored: R2Object | null, known: Asset, digest: string) {
  return (
    stored &&
    stored.size === known.bytes &&
    stored.customMetadata?.sha256 === digest &&
    stored.customMetadata.width === String(known.width) &&
    stored.customMetadata.height === String(known.height) &&
    stored.checksums.sha256 &&
    hex(new Uint8Array(stored.checksums.sha256)) === digest
  );
}
export async function assetResponse(room: PaintRoom, request: Request, member: MemberRecord, digest: string) {
  if (!tokenPattern.test(digest)) fail(400, 'invalid-asset');
  const record = room.required();
  const known = record.assets[digest];
  const key = assetKey(record.room, digest);
  if (request.method === 'GET') {
    if (!known) fail(404, 'asset-not-found');
    const stored = await room.env.PAINT_ASSETS.get(key);
    if (!stored || !assetMatches(stored, known, digest)) fail(503, 'asset-integrity');
    if (!activeMember(room.record, member.id)) fail(403, 'access-denied');
    return new Response(stored.body, {
      headers: {
        'Content-Type': 'application/vnd.paint.rgba',
        'X-Paint-Width': String(known.width),
        'X-Paint-Height': String(known.height),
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
  if (request.headers.get('Content-Type') !== 'application/vnd.paint.rgba') fail(415, 'invalid-asset-type');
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
    width * height > limits.pixels
  )
    fail(413, 'invalid-asset-dimensions');
  if (known && (known.width !== width || known.height !== height)) fail(409, 'immutable-asset-dimensions');
  const size = width * height * 4;
  const total = Object.values(record.assets).reduce((sum, asset) => sum + asset.bytes, 0);
  if (!known && (Object.keys(record.assets).length >= limits.assets || total + size > limits.roomAssetBytes))
    fail(413, 'asset-quota');
  const declared = request.headers.get('Content-Length');
  if (!request.body || (declared && Number(declared) !== size)) fail(400, 'asset-integrity');
  // R2 verifies SHA-256 before an atomic put. FixedLengthStream enforces exact
  // dimensions without retaining a 32 MB upload and several copies in the isolate.
  const stream = new FixedLengthStream(size);
  const abort = new AbortController();
  const deadline = setTimeout(() => abort.abort(), 60_000);
  try {
    await Promise.all([
      request.body.pipeTo(stream.writable, { signal: abort.signal }),
      room.env.PAINT_ASSETS.put(key, stream.readable, {
        sha256: digest,
        customMetadata: { sha256: digest, width: String(width), height: String(height), version: '1' },
        httpMetadata: { contentType: 'application/vnd.paint.rgba', cacheControl: 'private, no-store' },
      }),
    ]);
  } catch (error) {
    if (abort.signal.aborted) fail(408, 'body-timeout');
    if (error instanceof Error && /checksum|fixed.?length|length|stream.*(?:abort|fail)/i.test(error.message))
      fail(400, 'asset-integrity');
    throw error;
  } finally {
    clearTimeout(deadline);
  }
  if (!activeMember(room.record, member.id)) fail(403, 'access-denied');
  if (!known) {
    const next = structuredClone(record);
    next.assets[digest] = { width, height, bytes: size, createdAt: Date.now(), pinned: false };
    await room.save(next);
    await room.schedule();
  }
  return Response.json(
    { v: 1, hash: digest, width, height, bytes: size, durable: true },
    { status: known ? 200 : 201 },
  );
}
