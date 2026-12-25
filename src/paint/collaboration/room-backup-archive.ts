import { backupAssets, readBackupDocument, type BackupAsset, type BackupVersion } from './room-backup-document';
import { roomAssetIdentity } from './room-asset-identity';

export type RoomBackup = {
  format: 'paint-room-backup';
  version: 1;
  createdAt: string;
  name: string;
  documentVersion: BackupVersion;
  epoch: number | null;
  revision: number;
  update: string;
  assets: BackupAsset[];
};
export type ReadBackupAsset = (digest: string) => Promise<Uint8Array>;

export const assetVersion = (version: BackupVersion) => (version === 1 ? 1 : 2);

/** Checks the document, the list of files and each file. A damaged backup is refused before any request. */
export async function verifyRoomBackup(backup: RoomBackup, read: ReadBackupAsset) {
  if (
    backup.format !== 'paint-room-backup' ||
    backup.version !== 1 ||
    ![1, 2, 3].includes(backup.documentVersion) ||
    typeof backup.name !== 'string' ||
    !backup.name.trim()
  )
    throw new Error('This folder is not a room backup that this tool can read.');
  const document = readBackupDocument(backup.update, backup.documentVersion);
  const assets = backupAssets(document);
  if (JSON.stringify(assets) !== JSON.stringify(backup.assets))
    throw new Error('The backup lists other files than its document needs.');
  for (const asset of assets) {
    const bytes = await read(asset.digest);
    const { digest } = await roomAssetIdentity(bytes, asset, assetVersion(backup.documentVersion));
    if (digest !== asset.digest || bytes.length !== asset.width * asset.height * (asset.kind === 'mask' ? 1 : 4))
      throw new Error(`The backup file ${asset.digest} is damaged.`);
  }
  return document;
}
