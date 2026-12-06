import type { RoomInfo } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { sameRoomGeneration, type PendingRoomGeneration } from './room-generation-validation';
import { saveGenerationRecord, storedGenerationRecord } from './room-generation-storage';
import type { RoomStorage, StoredRoom } from './room-storage-types';

export async function preserveGenerationFailure(options: {
  storage: RoomStorage;
  record: StoredRoom;
  draft: PendingRoomGeneration;
  cause: unknown;
  info?: RoomInfo;
  acceptedEpoch?: number;
}): Promise<never> {
  const error = options.cause instanceof SharedRoomFailure ? options.cause : new SharedRoomFailure('operation');
  if (error.code !== 'network') {
    const record = await storedGenerationRecord(options.storage, options.record);
    if (record.pendingGeneration && sameRoomGeneration(record.pendingGeneration, options.draft)) {
      const latestEpoch = Math.max(options.info?.epoch ?? 0, options.acceptedEpoch ?? 0, record.latestEpoch ?? 0);
      await saveGenerationRecord(options.storage, {
        ...record,
        ...(options.info ? { member: options.info.member, name: options.info.name } : {}),
        ...(latestEpoch > record.epoch! ? { latestEpoch, rejected: record.rejected ?? 'commit' } : {}),
        ...([401, 403].includes(error.status)
          ? { rejected: 'access' as const }
          : error.code === 'storage'
            ? { rejected: 'storage' as const }
            : {}),
        pendingGeneration: { ...record.pendingGeneration, rejected: error.code === 'access' ? 'access' : 'commit' },
      });
    }
  }
  throw error;
}
