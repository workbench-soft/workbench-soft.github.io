import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-failure';
import type { RoomCredential, createRoomHttp } from './room-http';
import { roomAssetIdentity } from './room-asset-identity';

type AssetSize = { width: number; height: number; kind?: 'rgba' | 'mask'; documentVersion?: 1 | 2 };
type Http = ReturnType<typeof createRoomHttp>;
export function createRoomAssetApi(
  http: Pick<Http, 'send' | 'read'>,
  path: (credential: RoomCredential, suffix: string) => string,
) {
  return async (
    credential: RoomCredential,
    digest: string,
    size: AssetSize,
    bytes?: Uint8Array,
    signal?: AbortSignal,
  ) => {
    const kind = size.kind ?? 'rgba';
    const documentVersion = size.documentVersion ?? 1;
    const length = size.width * size.height * (kind === 'rgba' ? 4 : 1);
    if (
      !/^[a-f0-9]{64}$/.test(digest) ||
      !['rgba', 'mask'].includes(kind) ||
      ![1, 2].includes(documentVersion) ||
      (kind === 'mask' && documentVersion !== 2) ||
      !Number.isSafeInteger(size.width) ||
      !Number.isSafeInteger(size.height) ||
      size.width < 1 ||
      size.height < 1 ||
      size.width > 8192 ||
      size.height > 8192 ||
      size.width * size.height > limits.pixels ||
      (bytes && bytes.length !== length)
    )
      throw new SharedRoomFailure('operation');
    const type = kind === 'mask' ? 'application/vnd.paint.mask8' : 'application/vnd.paint.rgba';
    const submitted = bytes ? new Uint8Array(bytes) : undefined;
    const checksum = submitted ? await roomAssetIdentity(submitted, { ...size, kind }, documentVersion) : undefined;
    if (checksum && checksum.digest !== digest) throw new SharedRoomFailure('operation');
    signal?.throwIfAborted();
    return http.send(
      path(credential, '/assets/' + digest),
      submitted ? 'PUT' : 'GET',
      submitted,
      credential,
      submitted
        ? {
            'Content-Type': type,
            'X-Paint-Width': String(size.width),
            'X-Paint-Height': String(size.height),
            ...(documentVersion === 2 ? { 'X-Paint-Content-SHA256': checksum!.contentHash } : {}),
          }
        : {},
      async (response) => {
        if (submitted) {
          await response.body?.cancel();
          return submitted;
        }
        if (
          response.headers.get('Content-Type')?.split(';')[0] !== type ||
          Number(response.headers.get('X-Paint-Width')) !== size.width ||
          Number(response.headers.get('X-Paint-Height')) !== size.height
        ) {
          await response.body?.cancel();
          throw new SharedRoomFailure('operation');
        }
        const received = await http.read(response, length);
        if (received.length !== length) throw new SharedRoomFailure('operation');
        const verified = await roomAssetIdentity(received, { ...size, kind }, documentVersion);
        if (
          verified.digest !== digest ||
          (documentVersion === 2 && response.headers.get('X-Paint-Content-SHA256') !== verified.contentHash)
        )
          throw new SharedRoomFailure('operation');
        return received;
      },
      signal,
    );
  };
}
