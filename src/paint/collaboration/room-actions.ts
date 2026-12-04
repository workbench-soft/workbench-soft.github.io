import { createSharedRoom, joinSharedRoom, loadSharedRoom, recoverSharedRoom } from './room-project';
import { roomEngine } from './room-engine';
import { SharedRoomFailure, type RoomApi } from './room-api';
import type { PresenceIdentity } from './presence-types';
import type { PreparedRoom } from './room-project-types';
import type { RoomStorage, StoredRoom } from './room-storage-types';
import type { ShareCreationInput } from './shared-room-types';

export function createRoomActions(options: {
  target: Document;
  api: RoomApi;
  storage: RoomStorage;
  signal: AbortSignal;
  local: () => void;
  claim: (id: string) => Promise<void>;
  attach: (prepared: PreparedRoom) => Promise<void>;
}) {
  const { api, storage } = options;
  const onRecord = (record: StoredRoom) => options.claim(record.id);
  async function engine() {
    options.local();
    return roomEngine(options.target, options.signal);
  }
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
  return {
    preview: async () => (await engine()).source.preview(),
    async create(input: ShareCreationInput) {
      if (input.consent !== true) throw new SharedRoomFailure('operation');
      const { editor, source } = await engine();
      await editor.prepare?.();
      const capture = source.capture(input.previewId);
      await options.attach(await createSharedRoom({ api, storage, ...input, source: capture, onRecord }));
    },
    async join(invitation: string, identity: PresenceIdentity) {
      const { editor } = await engine();
      await editor.prepare?.();
      await options.attach(await joinSharedRoom({ api, storage, invitation, identity, onRecord }));
    },
    async resume(id: string) {
      const cached = await record(id);
      const { editor } = await engine();
      await editor.prepare?.();
      await options.attach(await loadSharedRoom({ api, storage, record: cached }));
    },
    async recover(id: string) {
      const cached = await record(id);
      const { editor } = await engine();
      await editor.prepare?.();
      await options.attach(await recoverSharedRoom({ storage, record: cached }));
    },
    async forget(id: string) {
      await record(id);
      try {
        await storage.remove(id);
      } catch {
        throw new SharedRoomFailure('storage');
      }
    },
    async recoveries() {
      let records: StoredRoom[];
      try {
        records = await storage.list();
      } catch {
        throw new SharedRoomFailure('storage');
      }
      return records
        .filter((record) => record.origin === api.origin)
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .map((record) => ({
          id: record.id,
          projectName: record.name,
          pendingOperations: record.pending.length,
          reason: record.rejected,
        }));
    },
  };
}
