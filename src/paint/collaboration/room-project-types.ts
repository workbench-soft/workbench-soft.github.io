import type * as Y from 'yjs';
import type { State } from '../../../apps/paint/src/protocol';
import type { DirtyRegion } from '../engine/dirty-region';
import type { RoomApi } from './room-api';
import type { RoomStorage, StoredRoom } from './room-storage-types';
import type { SharedHeader, SharedLayer } from './layer-metadata';

export type RoomDocument = { header: SharedHeader; layers: SharedLayer[]; assets: Set<string> };
export type PreparedRoom = {
  record: StoredRoom;
  doc: Y.Doc;
  state: State | null;
  offline?: boolean;
  readBase: (layerId: string, region: DirtyRegion) => Uint8ClampedArray;
  dispose: () => void;
};
export type RoomLoadOptions = { api: RoomApi; storage: RoomStorage; record: StoredRoom };
export type RoomPreparation = RoomLoadOptions;
