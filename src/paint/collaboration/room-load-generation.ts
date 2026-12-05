import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { decodeRoomBytes } from './room-bytes';
import { listRoomGenerations } from './room-generations';
import { serverState } from './room-load-state';
import { readDocumentV2 } from './document-v2-read';
import { prepareRoomAssets } from './room-load-assets';
import { preparedRoom } from './room-load-prepare';
import type { RoomLoadOptions, PreparedRoomAssets } from './room-project-types';
import type { StoredRoom } from './room-storage-types';

export async function recoverServerGeneration(
  options: RoomLoadOptions & { epoch: number; onRecord?: (record: StoredRoom) => Promise<void> },
) {
  if (!Number.isSafeInteger(options.epoch) || options.epoch < 1) throw new SharedRoomFailure('operation');
  const versions = await listRoomGenerations(options);
  const info = versions.retained.find((generation) => generation.epoch === options.epoch);
  if (!info) throw new SharedRoomFailure('operation');
  const {
    initializationId: _init,
    joinInvite: _invite,
    confirmed: _confirmed,
    pendingGeneration: _draft,
    ...identity
  } = options.record;
  const candidate: StoredRoom = {
    ...identity,
    id: crypto.randomUUID(),
    epoch: info.epoch,
    revision: info.revision,
    document: new Uint8Array([0, 0]),
    pending: [],
    active: false,
    rejected: 'commit',
    latestEpoch: versions.epoch,
    updatedAt: Date.now(),
  };
  await options.onRecord?.(candidate);
  const doc = new Y.Doc();
  let assets: PreparedRoomAssets | undefined;
  try {
    const state = serverState(await options.api.room(candidate, '/generations/' + info.epoch), candidate);
    if (state.revision !== info.revision) throw new SharedRoomFailure('operation');
    const canonical = decodeRoomBytes(state.update, limits.documentBytes);
    Y.applyUpdate(doc, canonical, 'retained-generation');
    const snapshot = readDocumentV2(doc);
    if (
      snapshot.epoch !== info.epoch ||
      snapshot.header.width !== info.width ||
      snapshot.header.height !== info.height ||
      snapshot.layers.filter((layer) => !layer.deleted).length !== info.layers
    )
      throw new SharedRoomFailure('operation');
    const record = { ...candidate, name: state.name, member: state.member, document: canonical };
    assets = await prepareRoomAssets({ ...options, record }, snapshot, snapshot, { writable: false });
    try {
      await options.storage.save(record);
    } catch {
      throw new SharedRoomFailure('storage');
    }
    return preparedRoom(record, doc, null, assets);
  } catch (error) {
    assets?.dispose();
    doc.destroy();
    try {
      await options.storage.remove(candidate.id);
    } catch {
      /* Keep existing local copies untouched. */
    }
    throw error;
  }
}
