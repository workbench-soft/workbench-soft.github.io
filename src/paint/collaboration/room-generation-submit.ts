import type { RoomInfo } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { prepareRoomAssets } from './room-load-assets';
import { readRoomGeneration } from './room-generation-validation';
import { storedGenerationRecord } from './room-generation-storage';
import { allowRoomGeneration, generationMembership, requestRoomGeneration } from './room-generation-request';
import { preserveGenerationFailure } from './room-generation-failure';
import { finishRoomGeneration } from './room-generation-finish';
import type { RoomLoadOptions, PreparedRoomAssets } from './room-project-types';

// The coordinator holds the record lease and has stopped/drained its previous session.
export async function submitRoomGeneration(options: RoomLoadOptions) {
  const record = await storedGenerationRecord(options.storage, options.record, options.api.origin);
  if (!record.pendingGeneration) throw new SharedRoomFailure('operation');
  if (record.rejected || record.pendingGeneration.rejected)
    throw new SharedRoomFailure(
      record.rejected === 'access' || record.pendingGeneration.rejected === 'access'
        ? 'access'
        : record.rejected === 'storage'
          ? 'storage'
          : 'conflict',
    );
  const candidate = readRoomGeneration(record.pendingGeneration);
  let assets: PreparedRoomAssets | undefined, info: RoomInfo | undefined, acceptedEpoch: number | undefined;
  try {
    if (
      record.pending.length ||
      record.epoch !== candidate.draft.expectedEpoch ||
      record.revision !== candidate.draft.expectedRevision ||
      record.confirmed?.epoch !== record.epoch ||
      record.confirmed?.revision !== record.revision
    )
      throw new SharedRoomFailure('conflict');
    info = await generationMembership(options.api, record);
    allowRoomGeneration(info, candidate.draft);
    assets = await prepareRoomAssets({ ...options, record }, candidate.snapshot, undefined, { cacheOnly: true });
    // A newer epoch may already be our lost acknowledgement. The exact receipt retry cannot create another generation.
    if (info.epoch === candidate.draft.expectedEpoch) await assets.uploadAssets!(candidate.snapshot);
    const ack = await requestRoomGeneration(options.api, record, candidate.draft);
    acceptedEpoch = ack.epoch;
    const prepared = await finishRoomGeneration(
      { ...options, record },
      candidate.draft,
      candidate.snapshot,
      ack,
      assets,
    );
    assets = undefined;
    return prepared;
  } catch (cause) {
    if (cause instanceof SharedRoomFailure && cause.status === 409)
      info = await generationMembership(options.api, record).catch(() => info);
    return preserveGenerationFailure({
      storage: options.storage,
      record,
      draft: candidate.draft,
      cause,
      info,
      acceptedEpoch,
    });
  } finally {
    assets?.dispose();
    candidate.doc.destroy();
  }
}
