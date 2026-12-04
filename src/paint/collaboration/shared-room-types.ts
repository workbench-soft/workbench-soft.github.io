import type { PresenceIdentity } from './presence-types';

export type SharedRoomRole = 'owner' | 'editor' | 'viewer';
export type SharedInviteRole = Exclude<SharedRoomRole, 'owner'>;
export type SharedRoomError =
  | 'preview'
  | 'changed'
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
}>;
export type SharePreview = Readonly<{
  id: string;
  name: string;
  width: number;
  height: number;
  layers: number;
  bytes: number;
  reason?: 'busy' | 'unsupported' | 'limit';
}>;
export type SharedRoomMember = Readonly<{ id: string; role: SharedRoomRole; expiresAt: number }>;
export type SharedRoomInvite = Readonly<{ id: string; role: SharedInviteRole; expiresAt: number }>;
export type SharedRoomInvitation = SharedRoomInvite & Readonly<{ url: string }>;
export type SharedRecovery = Readonly<{
  id: string;
  projectName: string;
  pendingOperations: number;
  reason?: 'access' | 'network' | 'storage' | 'commit';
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
};
