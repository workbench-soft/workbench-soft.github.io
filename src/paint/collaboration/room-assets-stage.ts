import { SharedRoomFailure } from './room-api';
import { validateDocumentV2Header } from './document-v2-schema';
import { roomAssetIdentity } from './room-asset-identity';
import type { RoomAssetInput } from './room-project-types';
import type { RoomAssetContext } from './room-assets-fetch';
import type { DocumentV2AssetRef } from './document-v2-types';

export async function stageRoomAsset(
  context: RoomAssetContext,
  input: RoomAssetInput,
  signal: AbortSignal,
  reserve?: (digest: string, ref: DocumentV2AssetRef) => void,
) {
  signal.throwIfAborted();
  const { width, height, kind } = input;
  validateDocumentV2Header({ version: 1, width, height });
  if (
    !['rgba', 'mask'].includes(kind) ||
    !(input.bytes instanceof Uint8Array || input.bytes instanceof Uint8ClampedArray) ||
    input.bytes.length !== width * height * (kind === 'rgba' ? 4 : 1)
  )
    throw new SharedRoomFailure('operation');
  const bytes = new Uint8Array(input.bytes);
  if (kind === 'mask' && bytes.some((byte) => byte !== 0 && byte !== 255)) throw new SharedRoomFailure('operation');
  const { digest } = await roomAssetIdentity(bytes, { kind, width, height }, 2);
  signal.throwIfAborted();
  const roomId = context.record.id;
  const asset = { id: roomId + ':' + digest, roomId, digest, width, height, kind, bytes };
  reserve?.(digest, { width, height, kind });
  let existing;
  try {
    existing = await context.storage.asset(roomId, digest);
  } catch {
    throw new SharedRoomFailure('storage');
  }
  signal.throwIfAborted();
  if (existing && ((existing.kind ?? 'rgba') !== kind || existing.width !== width || existing.height !== height))
    throw new SharedRoomFailure('operation');
  try {
    await context.storage.saveAsset(asset);
  } catch {
    throw new SharedRoomFailure('storage');
  }
  signal.throwIfAborted();
  return asset;
}
