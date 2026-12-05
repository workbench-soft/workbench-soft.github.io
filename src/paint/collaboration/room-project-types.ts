import type * as Y from 'yjs';
import type { State } from '../../../apps/paint/src/protocol';
import type { DirtyRegion } from '../engine/dirty-region';
import type { RoomApi } from './room-api';
import type { RoomStorage, StoredRoom } from './room-storage-types';
import type { SharedHeader, SharedLayer } from './layer-metadata';
import type { DocumentV2Snapshot } from './document-v2-read';

export type RoomDocument = { header: SharedHeader; layers: SharedLayer[]; assets: Set<string> };
export type RoomSnapshot = RoomDocument | DocumentV2Snapshot;
export type RoomAssetInput = {
  kind: 'rgba' | 'mask';
  width: number;
  height: number;
  bytes: Uint8Array | Uint8ClampedArray;
};
export type PreparedRoom = {
  record: StoredRoom;
  doc: Y.Doc;
  state: State | null;
  offline?: boolean;
  recovery?: 'generation';
  volatile?: boolean;
  documentVersion?: 1 | 2;
  readBase: (layerId: string, region: DirtyRegion) => Uint8ClampedArray;
  ensureAssets?: (snapshot: DocumentV2Snapshot, signal?: AbortSignal) => Promise<void>;
  readAsset?: (digest: string, signal?: AbortSignal) => Promise<Uint8Array>;
  stageAsset?: (input: RoomAssetInput, signal?: AbortSignal) => Promise<string>;
  uploadAssets?: (snapshot: DocumentV2Snapshot, signal?: AbortSignal) => Promise<void>;
  dispose: () => void;
};
export type RoomLoadOptions = { api: RoomApi; storage: RoomStorage; record: StoredRoom };
export type RoomPreparation = RoomLoadOptions;
export type PreparedRoomAssets = Pick<
  PreparedRoom,
  'readBase' | 'ensureAssets' | 'readAsset' | 'stageAsset' | 'uploadAssets' | 'dispose'
>;
