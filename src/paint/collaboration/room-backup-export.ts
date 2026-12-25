import type { RoomApi, RoomCredential } from './room-api';
import { assetVersion, type RoomBackup } from './room-backup-archive';
import { backupAssets, readBackupDocument, type BackupVersion } from './room-backup-document';
import { roomObject } from './room-load-values';

type SaveAsset = (digest: string, bytes: Uint8Array) => Promise<void>;

/** Reads one room version. Pictures don't change under their name, so later edits can't mix in. */
export async function exportRoomBackup(
  api: RoomApi,
  credential: RoomCredential,
  save: SaveAsset,
  now = new Date(),
): Promise<RoomBackup> {
  const state = roomObject(await api.room(credential, '/state'));
  const documentVersion = state.documentVersion as BackupVersion;
  if (
    state.v !== 1 ||
    state.type !== 'state' ||
    state.durable !== true ||
    state.room !== credential.room ||
    ![1, 2, 3].includes(documentVersion) ||
    typeof state.name !== 'string' ||
    typeof state.update !== 'string' ||
    !Number.isSafeInteger(state.revision)
  )
    throw new Error('The room service returned a room that this tool cannot read.');
  const assets = backupAssets(readBackupDocument(state.update, documentVersion));
  for (const asset of assets) {
    const size = { ...asset, documentVersion: assetVersion(documentVersion) } as const;
    await save(asset.digest, await api.asset(credential, asset.digest, size));
  }
  return {
    format: 'paint-room-backup',
    version: 1,
    createdAt: now.toISOString(),
    name: state.name,
    documentVersion,
    epoch: Number.isSafeInteger(state.epoch) ? (state.epoch as number) : null,
    revision: state.revision as number,
    update: state.update,
    assets,
  };
}
