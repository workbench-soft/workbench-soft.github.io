import type { IDBPDatabase } from 'idb';
import type { CorrectionJournalSchema } from './room-v3-journal-types';
import type { RoomV3DraftIdentity } from './room-v3-draft';
import { SharedRoomFailure } from './room-api';
import { admitV3Checkpoint, type V3CheckpointDraft } from './room-v3-checkpoint-draft';
import { requireV3GenerationRejection } from './room-v3-generation-rejection';
import { readRoomV3State } from './room-v3-state';

export function createGenerationRejectionActions(
  database: IDBPDatabase<CorrectionJournalSchema>,
  key: string,
  identity: RoomV3DraftIdentity,
) {
  return {
    async markGenerationRejected(raw: V3CheckpointDraft, proof: unknown) {
      const { draft } = admitV3Checkpoint(raw, identity);
      const rejected = requireV3GenerationRejection(draft, proof);
      const tx = database.transaction('generation', 'readwrite');
      const entry = await tx.store.get(key);
      if (!entry || entry.receipt || JSON.stringify(entry.draft.request) !== JSON.stringify(draft.request)) {
        await tx.done;
        throw new SharedRoomFailure('conflict');
      }
      await tx.store.put({ ...entry, rejected }, key);
      await tx.done;
    },
    async discardRejectedGeneration(id: string) {
      const tx = database.transaction(['generation', 'pending', 'checkpoint'], 'readwrite');
      try {
        const entry = await tx.objectStore('generation').get(key);
        if (!entry || entry.receipt || !entry.rejected || entry.draft.request.id !== id)
          throw new SharedRoomFailure('conflict');
        const { draft } = admitV3Checkpoint(entry.draft, identity);
        requireV3GenerationRejection(draft, entry.rejected);
        if (await tx.objectStore('pending').get(key)) throw new SharedRoomFailure('conflict');
        const checkpoint = await tx.objectStore('checkpoint').get(key);
        if (!checkpoint) throw new SharedRoomFailure('storage');
        readRoomV3State(
          checkpoint,
          { ...identity, epoch: draft.request.expectedEpoch, revision: draft.request.expectedRevision },
          undefined,
          true,
        );
        await tx.objectStore('generation').delete(key);
        await tx.done;
      } catch (error) {
        try {
          tx.abort();
        } catch {}
        await tx.done.catch(() => {});
        throw error;
      }
    },
  };
}
