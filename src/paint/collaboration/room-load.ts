import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { decodeRoomBytes } from './room-bytes';
import { loadRoomAssets } from './room-assets';
import { serverState } from './room-load-state';
import { validateRoomDocument } from './room-load-document';
import { applyRoomPending } from './room-load-merge';
import { prepareOfflineRoom } from './room-load-offline';
import { preparedRoom } from './room-load-prepare';
import { prepareRoomMembership } from './room-project-initialize';
import { preserveRoomFailure, savePreparedRecord, validateStoredRoom } from './room-project-record';
import type { RoomLoadOptions } from './room-project-types';
import type { RoomStorage, StoredRoom } from './room-storage-types';

export async function loadSharedRoom(options: RoomLoadOptions) {
  if (options.record.origin !== options.api.origin) throw new SharedRoomFailure('access');
  let saved: StoredRoom | undefined;
  try {
    saved = await options.storage.get(options.record.id);
  } catch {
    throw new SharedRoomFailure('storage');
  }
  if (!saved) throw new SharedRoomFailure('storage');
  if (saved.room !== options.record.room || saved.token !== options.record.token || saved.origin !== options.api.origin)
    throw new SharedRoomFailure('access');
  const context = { ...options, record: structuredClone(saved) };
  if (context.record.rejected)
    throw new SharedRoomFailure(context.record.rejected === 'commit' ? 'operation' : context.record.rejected);
  const doc = new Y.Doc();
  try {
    validateStoredRoom(context.record, options.api.origin);
    await prepareRoomMembership(context);
    const state = serverState(await context.api.room(context.record, '/state'), context.record);
    const canonical = decodeRoomBytes(state.update, limits.documentBytes);
    Y.applyUpdate(doc, canonical, 'server');
    const document = applyRoomPending(doc, context.record.pending, state.member.role);
    const assets = await loadRoomAssets({ ...context, document });
    await savePreparedRecord(context, {
      ...context.record,
      member: state.member,
      name: state.name,
      initialized: true,
      revision: state.revision,
      document: Y.encodeStateAsUpdate(doc),
      confirmed: { revision: state.revision, document: canonical },
      updatedAt: Date.now(),
    });
    return preparedRoom(context.record, doc, state, document, assets);
  } catch (error) {
    doc.destroy();
    if (error instanceof SharedRoomFailure && error.code === 'network') {
      const offline = await prepareOfflineRoom(context).catch((cause) => preserveRoomFailure(context, cause));
      if (offline) return offline;
    }
    return preserveRoomFailure(context, error);
  }
}

export async function recoverSharedRoom({ storage, record: input }: { storage: RoomStorage; record: StoredRoom }) {
  const record = structuredClone(input);
  validateStoredRoom(record, undefined, false);
  const doc = new Y.Doc();
  try {
    Y.applyUpdate(doc, record.document, 'cached-recovery');
    const document = validateRoomDocument(doc);
    const assets = await loadRoomAssets({ storage, record, document });
    return preparedRoom(record, doc, null, document, assets);
  } catch (error) {
    doc.destroy();
    throw error;
  }
}
