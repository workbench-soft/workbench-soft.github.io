import type { RoomApi } from './room-api';
import type { RoomStorage } from './room-storage-types';
import type { PreparedRoom } from './room-project-types';

export type AttachRoomOptions = {
  target: Document;
  api: RoomApi;
  storage: RoomStorage;
  prepared: PreparedRoom;
  changed: () => void;
  left: (error?: unknown) => void | Promise<void>;
};
