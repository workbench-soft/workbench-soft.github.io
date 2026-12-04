import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { roomAssetIdentity } from './room-asset-identity';
import { validateDocumentV2Header } from './document-v2-schema';
import type { StoredRoomAsset } from './room-storage-types';

export async function verifiedRoomAsset(
  value: StoredRoomAsset,
  roomId: string,
  digest: string,
  size: { width: number; height: number; kind?: 'rgba' | 'mask' },
  documentVersion: 1 | 2 = 1,
): Promise<StoredRoomAsset> {
  validateDocumentV2Header({ version: 1, width: size.width, height: size.height });
  const kind = size.kind ?? 'rgba';
  if (kind !== 'rgba' && kind !== 'mask') throw new SharedRoomFailure('operation');
  const bytes = size.width * size.height * (kind === 'rgba' ? 4 : 1);
  if (
    !value ||
    value.id !== roomId + ':' + digest ||
    value.roomId !== roomId ||
    value.digest !== digest ||
    value.width !== size.width ||
    value.height !== size.height ||
    (value.kind ?? 'rgba') !== kind ||
    !(value.bytes instanceof Uint8Array) ||
    value.bytes.length !== bytes ||
    bytes > limits.assetBytes ||
    !/^[a-f0-9]{64}$/.test(digest)
  )
    throw new SharedRoomFailure('operation');
  const copied = new Uint8Array(value.bytes);
  if (kind === 'mask' && copied.some((byte) => byte !== 0 && byte !== 255)) throw new SharedRoomFailure('operation');
  if ((await roomAssetIdentity(copied, { ...size, kind }, documentVersion)).digest !== digest)
    throw new SharedRoomFailure('operation');
  return { id: value.id, roomId, digest, width: size.width, height: size.height, kind, bytes: copied };
}
