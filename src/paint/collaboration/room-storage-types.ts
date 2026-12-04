import type { Member } from '../../../apps/paint/src/protocol';
import type { PresenceIdentity } from './presence-types';

export type PendingRoomUpdate = { id: string; update: Uint8Array };
export type StoredRoom = {
  id: string;
  origin: string;
  room: string;
  token: string;
  name: string;
  identity: PresenceIdentity;
  member: Member | null;
  initialized: boolean;
  revision: number;
  document: Uint8Array;
  confirmed?: { revision: number; document: Uint8Array };
  pending: PendingRoomUpdate[];
  rejected?: 'access' | 'storage' | 'commit';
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
