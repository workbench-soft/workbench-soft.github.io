import { createSharedRoom, joinSharedRoom } from './room-project';
import { roomEngine } from './room-engine';
import { SharedRoomFailure } from './room-api';
import { createRoomSavedActions } from './room-saved-actions';
import type { PresenceIdentity } from './presence-types';
import type { StoredRoom } from './room-storage-types';
import type { ShareCreationInput } from './shared-room-types';
import type { RoomActionOptions } from './room-action-types';

export function createRoomActions(options: RoomActionOptions) {
  const { api, storage } = options;
  const onRecord = (record: StoredRoom) => options.claim(record.id);
  async function engine() {
    options.local();
    return roomEngine(options.target, options.signal);
  }
  return {
    ...createRoomSavedActions(options),
    preview: async () => (await engine()).source.preview(),
    async create(input: ShareCreationInput) {
      if (input.consent !== true) throw new SharedRoomFailure('operation');
      const { editor, source } = await engine();
      await editor.prepare?.();
      options.local();
      const capture = source.capture(input.previewId);
      await options.attach(
        await createSharedRoom({ api, storage, ...input, source: capture, onRecord, documentVersion: 2 }),
      );
    },
    async join(invitation: string, identity: PresenceIdentity) {
      const { editor } = await engine();
      await editor.prepare?.();
      options.local();
      await options.attach(await joinSharedRoom({ api, storage, invitation, identity, onRecord }));
    },
  };
}
