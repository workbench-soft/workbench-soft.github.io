import type { PaintRoom } from './room';
import { fail } from './errors';
export async function writeAsset(
  room: PaintRoom,
  request: Request,
  key: string,
  digest: string,
  width: number,
  height: number,
  kind: 'rgba' | 'mask',
  contentHash = digest,
) {
  const size = width * height * (kind === 'mask' ? 1 : 4);
  const declared = request.headers.get('Content-Length');
  if (!request.body || (declared && Number(declared) !== size)) fail(400, 'asset-integrity');
  const stream = new FixedLengthStream(size),
    abort = new AbortController();
  const deadline = setTimeout(() => abort.abort(), 60_000);
  let invalidMask = false;
  const source =
    kind === 'mask'
      ? request.body.pipeThrough(
          new TransformStream<Uint8Array, Uint8Array>({
            transform(chunk, controller) {
              for (const byte of chunk)
                if (byte !== 0 && byte !== 255) {
                  invalidMask = true;
                  fail(400, 'invalid-mask');
                }
              controller.enqueue(chunk);
            },
          }),
        )
      : request.body;
  try {
    await Promise.all([
      source.pipeTo(stream.writable, { signal: abort.signal }),
      room.env.PAINT_ASSETS.put(key, stream.readable, {
        sha256: contentHash,
        customMetadata: {
          sha256: digest,
          contentSha256: contentHash,
          width: String(width),
          height: String(height),
          kind,
          version: (room.required().documentVersion ?? 1) >= 2 ? '2' : '1',
        },
        httpMetadata: {
          contentType: kind === 'rgba' ? 'application/vnd.paint.rgba' : 'application/vnd.paint.mask8',
          cacheControl: 'private, no-store',
        },
      }),
    ]);
  } catch (error) {
    if (invalidMask) fail(400, 'invalid-mask');
    if (abort.signal.aborted) fail(408, 'body-timeout');
    if (error instanceof Error && /checksum|fixed.?length|length|stream.*(?:abort|fail)/i.test(error.message))
      fail(400, 'asset-integrity');
    throw error;
  } finally {
    clearTimeout(deadline);
  }
}
