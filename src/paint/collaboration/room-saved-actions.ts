import {
  loadSharedRoom,
  recoverSharedRoom,
  loadCurrentSharedRoom,
  submitRoomGeneration,
  recoverRoomGenerationDraft,
  discardRoomGenerationDraft,
} from './room-project';
import { roomEngine } from './room-engine';
import { SharedRoomFailure } from './room-api';
import { listRoomRecoveries } from './room-recovery-list';
import type { RoomActionOptions } from './room-action-types';
import type { StoredRoom } from './room-storage-types';
import type { PreparedRoom } from './room-project-types';

export function createRoomSavedActions(options: RoomActionOptions) {
  const { api, storage } = options;
  async function record(id: string) {
    options.local();
    await options.claim(id);
    let found: StoredRoom | undefined;
    try {
      found = await storage.get(id);
    } catch {
      throw new SharedRoomFailure('storage');
    }
    if (!found || found.origin !== api.origin) throw new SharedRoomFailure('access');
    return found;
  }
  async function open(id: string, load: (record: StoredRoom) => Promise<PreparedRoom>) {
    const cached = await record(id);
    const { editor } = await roomEngine(options.target, options.signal);
    await editor.prepare?.();
    options.local();
    await options.attach(await load(cached));
  }
  return {
    resume: (id: string) => open(id, (record) => loadSharedRoom({ api, storage, record })),
    recover: (id: string) => open(id, (record) => recoverSharedRoom({ storage, record })),
    openCurrent: (id: string) =>
      open(id, (record) => loadCurrentSharedRoom({ api, storage, record, onRecord: (next) => options.claim(next.id) })),
    retryGeneration: (id: string) => open(id, (record) => submitRoomGeneration({ api, storage, record })),
    recoverGenerationDraft: (id: string) => open(id, (record) => recoverRoomGenerationDraft({ storage, record })),
    async discardGenerationDraft(id: string) {
      await discardRoomGenerationDraft({ storage, record: await record(id) });
    },
    async forget(id: string) {
      await record(id);
      try {
        await storage.remove(id);
      } catch {
        throw new SharedRoomFailure('storage');
      }
    },
    recoveries: () => listRoomRecoveries(storage, api.origin),
  };
}
