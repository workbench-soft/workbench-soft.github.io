import type { RoomApi } from './room-api';
import type { RoomStorage } from './room-storage-types';

export type SharedRoomCoordinatorOptions = {
  target: Document;
  api?: RoomApi;
  storage?: RoomStorage;
  locks?: LockManager;
};
