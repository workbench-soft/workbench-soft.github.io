import type * as Y from 'yjs';
import type { RoomStorage, StoredRoom } from './room-storage-types';

export type RoomCacheOptions = {
  doc: Y.Doc;
  record: StoredRoom;
  storage: RoomStorage;
  now: () => number;
  uuid: () => string;
  changed: () => void;
  failed: () => void;
};
