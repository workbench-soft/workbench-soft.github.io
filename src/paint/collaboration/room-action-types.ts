import type { RoomApi } from './room-api';
import type { PreparedRoom } from './room-project-types';
import type { RoomStorage } from './room-storage-types';

export type RoomActionOptions = {
  target: Document;
  api: RoomApi;
  storage: RoomStorage;
  signal: AbortSignal;
  local: () => void;
  claim: (id: string) => Promise<void>;
  attach: (prepared: PreparedRoom) => Promise<void>;
};
