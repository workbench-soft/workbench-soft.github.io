import type { PresenceIdentity } from './presence-types';
import type { SharedGenerations } from './shared-generation-types';
import type { V3RestoreInput } from './room-v3-session-types';

export type SharedRoomRole = 'owner' | 'editor' | 'viewer';
export type SharedInviteRole = Exclude<SharedRoomRole, 'owner'>;
export type SharedRoomError =
  | 'preview'
  | 'changed'
  | 'conflict'
  | 'generation'
  | 'invitation'
  | 'access'
  | 'network'
  | 'storage'
  | 'tab'
  | 'limit'
  | 'operation';
export type SharedRoomState = Readonly<{
  mode: 'local' | 'joining' | 'creating' | 'shared';
  busy: boolean;
  role?: SharedRoomRole;
  projectName?: string;
  error?: SharedRoomError | null;
  canReconnect?: boolean;
  documentVersion?: 1 | 2 | 3;
  epoch?: number;
  canCheckpoint?: boolean;
  canReplaceGeneration?: boolean;
  canReadGenerations?: boolean;
  canOpenGeneration?: boolean;
}>;
export type SharePreview = Readonly<{
  id: string;
  name: string;
  width: number;
  height: number;
  layers: number;
  bytes: number;
  originals?: number;
  textLayers?: number;
  adjustments?: number;
  correctionMasks?: number;
  correctionMaskBytes?: number;
  reason?: 'busy' | 'unsupported' | 'limit';
}>;
export type SharedRoomMember = Readonly<{ id: string; role: SharedRoomRole; expiresAt: number }>;
export type SharedRoomInvite = Readonly<{ id: string; role: SharedInviteRole; expiresAt: number }>;
export type SharedRoomInvitation = SharedRoomInvite & Readonly<{ url: string }>;
export type SharedRecovery = Readonly<{
  id: string;
  projectName: string;
  pendingOperations: number;
  documentVersion?: 3;
  canRecover?: boolean;
  reason?: 'access' | 'network' | 'storage' | 'commit' | 'generation';
  epoch?: number;
  latestEpoch?: number;
  generationDraft?: Readonly<{ reason: 'resize' | 'checkpoint' | 'restore'; retryable: boolean; discardable?: boolean }>;
}>;
export type ShareCreationInput = Readonly<{
  previewId: string;
  name: string;
  identity: PresenceIdentity;
  consent: true;
}>;

// Credentials and invitation secrets never belong in the observable state or list metadata.
// Only a configured, authenticated coordinator registers this capability.
export type SharedRoomControlsPort = {
  getSnapshot: () => SharedRoomState | null;
  subscribe: (listener: () => void) => () => void;
  preview: () => Promise<SharePreview>;
  create: (input: ShareCreationInput) => Promise<void>;
  join: (invitation: string, identity: PresenceIdentity) => Promise<void>;
  invite: (role: SharedInviteRole, expiresInSeconds: number) => Promise<SharedRoomInvitation>;
  members: () => Promise<readonly SharedRoomMember[]>;
  invites: () => Promise<readonly SharedRoomInvite[]>;
  updateMember: (id: string, role: SharedInviteRole) => Promise<void>;
  revokeMember: (id: string) => Promise<void>;
  revokeInvite: (id: string) => Promise<void>;
  reconnect?: () => Promise<void>;
  recoveries?: () => Promise<readonly SharedRecovery[]>;
  resume?: (id: string) => Promise<void>;
  recover?: (id: string) => Promise<void>;
  forget?: (id: string) => Promise<void>;
  openCurrent?: (id: string) => Promise<void>;
  retryGeneration?: (id: string) => Promise<void>;
  recoverGenerationDraft?: (id: string) => Promise<void>;
  discardGenerationDraft?: (id: string) => Promise<void>;
  checkpoint?: () => Promise<void>;
  generations?: () => Promise<SharedGenerations>;
  recoverGeneration?: (epoch: number, selection?: V3RestoreInput) => Promise<void>;
  restoreGeneration?: (epoch: number, selection?: V3RestoreInput) => Promise<void>;
  retireGeneration?: (epoch: number, selection?: V3RestoreInput) => Promise<void>;
};
