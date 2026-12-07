import type { Member } from '../../../apps/paint/src/protocol';
import type { RoomCredential } from './room-api';
import type { PresenceIdentity } from './presence-types';
import type { StoredRoomAsset } from './room-storage-types';
import type { ShareSource } from './share-source-types';
import type { LayerColorCorrection } from '../engine/color-correction-layer';
import type { CorrectionStack } from '../engine/color-correction-stack';

export type V3ShareSource = Omit<ShareSource, 'layers'> & {
  layers: (ShareSource['layers'][number] & { colorCorrection?: LayerColorCorrection })[];
  compositionCorrection?: CorrectionStack;
};
export type V3Membership = RoomCredential & {
  id: string;
  origin: string;
  name: string;
  identity: PresenceIdentity;
  member: Member | null;
  epoch: number;
  revision: number;
  initialized: boolean;
  initialization?: { id: string; document: Uint8Array; author: string };
  invitation?: string;
  invitationKey?: string;
  updatedAt: number;
};
export type V3MembershipStorage = {
  create: (record: V3Membership, assets: readonly StoredRoomAsset[]) => Promise<void>;
  save: (record: V3Membership) => Promise<void>;
  get: (id: string) => Promise<V3Membership | undefined>;
  list: () => Promise<V3Membership[]>;
  asset: (id: string, digest: string) => Promise<StoredRoomAsset | undefined>;
  complete: (record: V3Membership) => Promise<void>;
  remove: (id: string) => Promise<void>;
  close: () => void;
};
