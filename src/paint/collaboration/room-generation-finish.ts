import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { decodeRoomBytes } from './room-bytes';
import { serverState } from './room-load-state';
import { readDocumentV2, type DocumentV2Snapshot } from './document-v2-read';
import { validateDocumentV2Transition } from './document-v2-transition';
import { preparedRoom } from './room-load-prepare';
import { sameRoomGeneration, type PendingRoomGeneration } from './room-generation-validation';
import { saveGenerationRecord, storedGenerationRecord } from './room-generation-storage';
import type { PreparedRoomAssets, RoomLoadOptions } from './room-project-types';

export async function finishRoomGeneration(
  options: RoomLoadOptions,
  draft: PendingRoomGeneration,
  candidate: DocumentV2Snapshot,
  ack: { epoch: number; revision: number },
  assets: PreparedRoomAssets,
) {
  const doc = new Y.Doc();
  try {
    const state = serverState(await options.api.room(options.record, '/state'), { ...options.record, ...ack });
    const canonical = decodeRoomBytes(state.update, limits.documentBytes);
    Y.applyUpdate(doc, canonical, 'confirmed-generation');
    const snapshot = readDocumentV2(doc);
    validateDocumentV2Transition(candidate, snapshot);
    await assets.ensureAssets!(snapshot);
    const saved = await storedGenerationRecord(options.storage, options.record, options.api.origin);
    if (
      !saved.pendingGeneration ||
      !sameRoomGeneration(saved.pendingGeneration, draft) ||
      saved.pending.length ||
      saved.epoch !== draft.expectedEpoch ||
      saved.revision !== draft.expectedRevision
    )
      throw new SharedRoomFailure('conflict');
    const { pendingGeneration: _draft, rejected: _rejected, latestEpoch: _latest, ...original } = saved;
    const record = await saveGenerationRecord(options.storage, {
      ...original,
      name: state.name,
      member: state.member,
      epoch: state.epoch,
      revision: state.revision,
      pending: [],
      document: canonical,
      confirmed: { epoch: state.epoch, revision: state.revision, document: new Uint8Array(canonical) },
    });
    return preparedRoom(record, doc, state, assets);
  } catch (error) {
    doc.destroy();
    throw error;
  }
}
