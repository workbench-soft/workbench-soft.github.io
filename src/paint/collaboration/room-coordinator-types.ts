import type { RoomApi } from './room-api';
import type { V3CoordinatorSettings } from './room-v3-coordinator-types';
import type { RoomStorage } from './room-storage-types';

export type SharedRoomCoordinatorOptions = {
  target: Document;
  api?: RoomApi;
  storage?: RoomStorage;
  locks?: LockManager;
  v3?: V3CoordinatorSettings;
};
