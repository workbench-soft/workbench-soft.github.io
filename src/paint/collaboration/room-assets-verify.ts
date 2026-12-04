import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { sha256 } from './room-bytes';
import { validateHeader, type SharedHeader } from './layer-metadata';
import type { StoredRoomAsset } from './room-storage-types';

export async function verifiedRoomAsset(
  value: StoredRoomAsset,
  roomId: string,
  digest: string,
  size: SharedHeader,
): Promise<StoredRoomAsset> {
  validateHeader(size);
  const bytes = size.width * size.height * 4;
  if (
    !value ||
    value.id !== roomId + ':' + digest ||
    value.roomId !== roomId ||
    value.digest !== digest ||
    value.width !== size.width ||
    value.height !== size.height ||
    !(value.bytes instanceof Uint8Array) ||
    value.bytes.length !== bytes ||
    bytes > limits.assetBytes ||
    !/^[a-f0-9]{64}$/.test(digest)
  )
    throw new SharedRoomFailure('operation');
  const copied = new Uint8Array(value.bytes);
  if ((await sha256(copied)) !== digest) throw new SharedRoomFailure('operation');
  return { id: value.id, roomId, digest, width: size.width, height: size.height, bytes: copied };
}
