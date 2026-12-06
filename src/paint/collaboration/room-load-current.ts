import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { decodeRoomBytes } from './room-bytes';
import { serverState } from './room-load-state';
import { readRoomDocument } from './room-load-version';
import { prepareRoomAssets } from './room-load-assets';
import { preparedRoom } from './room-load-prepare';
import { validateStoredRoom } from './room-load-record';
import type { RoomLoadOptions, PreparedRoomAssets } from './room-project-types';
import type { StoredRoom } from './room-storage-types';

// Explicit action only: the old generation and FIFO remain a separate export-only recovery record.
export async function loadCurrentSharedRoom(
  options: RoomLoadOptions & { onRecord?: (record: StoredRoom) => Promise<void> },
) {
  let saved: StoredRoom | undefined;
  try {
    saved = await options.storage.get(options.record.id);
  } catch {
    throw new SharedRoomFailure('storage');
  }
  if (!saved) throw new SharedRoomFailure('storage');
  validateStoredRoom(saved, options.api.origin, false);
  if (
    saved.room !== options.record.room ||
    saved.token !== options.record.token ||
    saved.documentVersion !== 2 ||
    !saved.initialized ||
    !saved.member ||
    saved.rejected !== 'commit' ||
    !saved.latestEpoch
  )
    throw new SharedRoomFailure('operation');
  const {
    initializationId: _init,
    joinInvite: _invite,
    rejected: _rejected,
    latestEpoch: _latest,
    confirmed: _confirmed,
    pendingGeneration: _draft,
    ...identity
  } = saved;
  const candidate: StoredRoom = {
    ...identity,
    id: crypto.randomUUID(),
    epoch: undefined,
    document: new Uint8Array([0, 0]),
    pending: [],
    active: false,
    updatedAt: Date.now(),
  };
  await options.onRecord?.(candidate);
  const doc = new Y.Doc();
  let assets: PreparedRoomAssets | undefined;
  try {
    const state = serverState(await options.api.room(candidate, '/state'), candidate);
    if (state.documentVersion !== 2 || (state.epoch as number) < saved.latestEpoch)
      throw new SharedRoomFailure('operation');
    const canonical = decodeRoomBytes(state.update, limits.documentBytes);
    Y.applyUpdate(doc, canonical, 'server-current-generation');
    const snapshot = readRoomDocument(doc, state);
    const record: StoredRoom = {
      ...candidate,
      name: state.name,
      member: state.member,
      epoch: state.epoch,
      revision: state.revision,
      document: canonical,
      confirmed: { epoch: state.epoch, revision: state.revision, document: new Uint8Array(canonical) },
    };
    assets = await prepareRoomAssets({ ...options, record }, snapshot, snapshot);
    try {
      await options.storage.save(record);
    } catch {
      throw new SharedRoomFailure('storage');
    }
    return preparedRoom(record, doc, state, assets);
  } catch (error) {
    assets?.dispose();
    doc.destroy();
    try {
      await options.storage.remove(candidate.id);
    } catch {
      /* Keep the original recovery record untouched. */
    }
    throw error;
  }
}
