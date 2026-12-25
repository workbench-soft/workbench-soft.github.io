import { SharedRoomFailure, type RoomApi, type RoomCredential } from './room-api';
import { assetVersion, verifyRoomBackup, type ReadBackupAsset, type RoomBackup } from './room-backup-archive';
import { describeRoomPicture, requireSamePicture } from './room-backup-compare';
import { backupAssets, readBackupDocument } from './room-backup-document';
import { exportRoomBackup } from './room-backup-export';
import { initialBackupDocument } from './room-backup-initial';
import { randomHex } from './room-bytes';
import { roomInvitationUrl } from './room-invitation';
import { roomObject, serverMember } from './room-load-values';

/** The link opens the restored room in the editor for 7 days. It is a secret, like the owner key. */
export async function inviteToRestoredRoom(api: RoomApi, credential: RoomCredential, version: number) {
  const invite = roomObject(
    await api.room(credential, '/invites', 'POST', { role: 'editor', expiresInSeconds: 604_800 }),
  );
  return roomInvitationUrl(credential.room, String(invite.token), version === 3 ? 3 : undefined);
}

async function reserveRoom(api: RoomApi, credential: RoomCredential, { name, documentVersion }: RoomBackup) {
  try {
    return roomObject(await api.json('/rooms', 'POST', { v: 1, ...credential, name, documentVersion }));
  } catch (error) {
    if (documentVersion !== 3 || !(error instanceof SharedRoomFailure) || error.status !== 409) throw error;
    throw new Error('This service does not create version 3 rooms, so this backup stays a backup for now.');
  }
}

/**
 * Restores into a new room and leaves the old one alone. `reserved` keeps the
 * new owner key before any upload, so a stopped restore leaves no lost room.
 */
export async function restoreRoomBackup(
  api: RoomApi,
  backup: RoomBackup,
  read: ReadBackupAsset,
  reserved: (credential: RoomCredential) => Promise<void>,
) {
  const { documentVersion } = backup;
  const document = await verifyRoomBackup(backup, read);
  const credential = { room: randomHex(16), token: randomHex(32) };
  const owner = serverMember((await reserveRoom(api, credential, backup)).member);
  await reserved(credential);
  const initial =
    document.version === 1 ? { update: backup.update, read } : await initialBackupDocument(document, read, owner.id);

  for (const asset of backupAssets(readBackupDocument(initial.update, documentVersion))) {
    const size = { ...asset, documentVersion: assetVersion(documentVersion) } as const;
    await api.asset(credential, asset.digest, size, await initial.read(asset.digest));
  }
  await api.room(credential, '/initialize', 'POST', {
    v: 1,
    id: crypto.randomUUID(),
    update: initial.update,
    ...(documentVersion === 1 ? {} : { epoch: 1 }),
  });

  // Compare what the service gives back, not what was sent.
  const stored = new Map<string, Uint8Array>();
  const restored = await exportRoomBackup(api, credential, async (digest, bytes) => void stored.set(digest, bytes));
  const picture = await describeRoomPicture(readBackupDocument(restored.update, documentVersion), async (digest) =>
    stored.get(digest)!,
  );
  await requireSamePicture(await describeRoomPicture(document, read), picture);
  return { credential, layers: picture.layers.length, assets: stored.size };
}
