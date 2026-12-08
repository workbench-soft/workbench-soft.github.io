import type { IDBPDatabase } from 'idb';
import type { CorrectionJournalSchema } from './room-v3-journal-types';
import type { RoomV3DraftIdentity } from './room-v3-draft';
import { SharedRoomFailure } from './room-api';
import { admitV3Checkpoint, requireCheckpointReceipt, type V3CheckpointReceipt } from './room-v3-checkpoint-draft';
import { readRoomV3State } from './room-v3-state';

export function createGenerationJournal(
  database: IDBPDatabase<CorrectionJournalSchema>,
  key: string,
  identity: RoomV3DraftIdentity,
) {
  return {
    async readGeneration() {
      const entry = await database.get('generation', key);
      if (entry) {
        admitV3Checkpoint(entry.draft, identity);
        if (entry.receipt) requireCheckpointReceipt(entry.draft, entry.receipt);
      }
      return entry;
    },
    async enqueueGeneration(raw: unknown) {
      const { draft } = admitV3Checkpoint(raw, identity);
      const tx = database.transaction(['generation', 'pending', 'checkpoint'], 'readwrite');
      const generation = tx.objectStore('generation');
      try {
        if ((await generation.get(key)) || (await tx.objectStore('pending').get(key)))
          throw new SharedRoomFailure('conflict');
        const saved = readRoomV3State(await tx.objectStore('checkpoint').get(key), {
          ...identity,
          epoch: draft.request.expectedEpoch,
          revision: draft.request.expectedRevision,
        });
        if (saved.member.role === 'viewer' || (draft.request.reason === 'checkpoint' && saved.member.role !== 'owner'))
          throw new SharedRoomFailure('access');
        if (saved.revision !== draft.request.expectedRevision || saved.update !== draft.base)
          throw new SharedRoomFailure('conflict');
        await generation.add({ draft }, key);
        await tx.done;
      } catch (error) {
        try {
          tx.abort();
        } catch {}
        await tx.done.catch(() => {});
        throw error;
      }
    },
    async acknowledgeGeneration(receipt: V3CheckpointReceipt) {
      const tx = database.transaction('generation', 'readwrite');
      const entry = await tx.store.get(key);
      if (!entry) throw new SharedRoomFailure('storage');
      requireCheckpointReceipt(entry.draft, receipt);
      await tx.store.put({ ...entry, receipt: structuredClone(receipt) }, key);
      await tx.done;
    },
  };
}
