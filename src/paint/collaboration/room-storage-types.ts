import type { Member } from '../../../apps/paint/src/protocol';
import type { PresenceIdentity } from './presence-types';
import type { DocumentV2Guard } from './document-v2-types';

export type PendingRoomUpdate = {
  id: string;
  update: Uint8Array;
  epoch?: number;
  expectedRevision?: number;
  guards?: DocumentV2Guard[];
};
export type StoredRoom = {
  id: string;
  origin: string;
  room: string;
  token: string;
  name: string;
  identity: PresenceIdentity;
  member: Member | null;
  initialized: boolean;
  documentVersion?: 1 | 2;
  epoch?: number;
  revision: number;
  document: Uint8Array;
  confirmed?: { revision: number; document: Uint8Array; epoch?: number };
  pending: PendingRoomUpdate[];
  rejected?: 'access' | 'storage' | 'commit';
  latestEpoch?: number;
  pendingGeneration?: {
    id: string;
    expectedEpoch: number;
    expectedRevision: number;
    reason: 'resize' | 'checkpoint' | 'restore';
    document: Uint8Array;
    retainPrevious?: boolean;
    rejected?: 'access' | 'commit';
  };
  initializationId?: string;
  joinInvite?: string;
  active: boolean;
  updatedAt: number;
};
export type StoredRoomAsset = {
  id: string;
  roomId: string;
  digest: string;
  width: number;
  height: number;
  kind?: 'rgba' | 'mask';
  bytes: Uint8Array;
};
export type RoomStorage = {
  save: (record: StoredRoom) => Promise<void>;
  get: (id: string) => Promise<StoredRoom | undefined>;
  list: () => Promise<StoredRoom[]>;
  asset: (roomId: string, digest: string) => Promise<StoredRoomAsset | undefined>;
  saveAsset: (asset: StoredRoomAsset) => Promise<void>;
  remove: (id: string) => Promise<void>;
  close: () => void;
};
