import type { IDBPDatabase } from 'idb';
import type { CorrectionJournalSchema } from './room-v3-journal-types';
import type { RoomV3DraftIdentity } from './room-v3-draft';
import { SharedRoomFailure } from './room-api';
import { admitRoomV3Command } from './room-v3-command-draft';
import { readRoomV3State } from './room-v3-state';

// Only a server-rejected exact request with a newer verified canonical
// checkpoint may be released. Never clear an ambiguous or acknowledged draft.
export function createRejectedDraftActions(
  database: IDBPDatabase<CorrectionJournalSchema>,
  key: string,
  identity: RoomV3DraftIdentity,
) {
  async function change(id: string, discard: boolean) {
    const tx = database.transaction(['pending', 'checkpoint'], 'readwrite');
    const pending = tx.objectStore('pending');
    try {
      const entry = await pending.get(key);
      if (!entry || entry.receipt || entry.draft.commit.id !== id || (discard && entry.rejected !== true))
        throw new SharedRoomFailure('conflict');
      const { draft } = admitRoomV3Command(entry.draft, identity).value;
      const checkpoint = await tx.objectStore('checkpoint').get(key);
      if (
        !checkpoint ||
        checkpoint.epoch !== draft.commit.epoch ||
        checkpoint.revision <= draft.commit.expectedRevision
      )
        throw new SharedRoomFailure('conflict');
      readRoomV3State(
        checkpoint,
        { ...identity, epoch: draft.commit.epoch, revision: draft.commit.expectedRevision + 1 },
        undefined,
        true,
      );
      if (discard) await pending.delete(key);
      else await pending.put({ ...entry, rejected: true });
      await tx.done;
    } catch (error) {
      try {
        tx.abort();
      } catch {}
      await tx.done.catch(() => {});
      throw error;
    }
  }
  return {
    markRejected: (id: string) => change(id, false),
    discardRejected: (id: string) => change(id, true),
  };
}
