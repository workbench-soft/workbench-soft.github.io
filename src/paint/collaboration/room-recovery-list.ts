import { SharedRoomFailure } from './room-api';
import type { RoomStorage } from './room-storage-types';
import type { SharedRecovery } from './shared-room-types';

export async function listRoomRecoveries(storage: RoomStorage, origin: string): Promise<readonly SharedRecovery[]> {
  try {
    return (await storage.list())
      .filter((record) => record.origin === origin)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((record) => ({
        id: record.id,
        projectName: record.name,
        pendingOperations: record.pending.length,
        documentVersion: record.documentVersion ?? 1,
        active: record.active,
        updatedAt: record.updatedAt,
        rejected: !!record.rejected,
        reason: record.latestEpoch ? 'generation' : record.rejected,
        epoch: record.epoch,
        latestEpoch: record.latestEpoch,
        ...(record.pendingGeneration
          ? {
              generationDraft: {
                reason: record.pendingGeneration.reason,
                retryable:
                  !record.rejected &&
                  !record.pendingGeneration.rejected &&
                  record.documentVersion === 2 &&
                  record.pending.length === 0 &&
                  record.epoch === record.pendingGeneration.expectedEpoch &&
                  record.revision === record.pendingGeneration.expectedRevision &&
                  record.confirmed?.epoch === record.epoch &&
                  record.confirmed?.revision === record.revision &&
                  !!record.member &&
                  record.member.role !== 'viewer' &&
                  record.member.expiresAt > Date.now() &&
                  ((record.pendingGeneration.reason !== 'checkpoint' &&
                    record.pendingGeneration.retainPrevious !== false) ||
                    record.member.role === 'owner'),
              },
            }
          : {}),
      }));
  } catch {
    throw new SharedRoomFailure('storage');
  }
}
