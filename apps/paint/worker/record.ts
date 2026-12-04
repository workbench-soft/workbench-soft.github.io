import type { Invite, Member } from '../src/protocol';
export type MemberRecord = Member & { hash: string };
export type InviteRecord = Invite & { hash: string };
export type Ticket = { hash: string; memberId: string; origin: string; expiresAt: number };
export type Asset = { width: number; height: number; bytes: number; createdAt: number; pinned: boolean };
export type RoomRecord = {
  version: 1;
  room: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  initialized: boolean;
  deleted?: boolean;
  revision: number;
  checkpointRevision: number;
  snapshotChunks: number;
  snapshotBytes: number;
  logCount: number;
  logBytes: number;
  receipts: number;
  members: MemberRecord[];
  invites: InviteRecord[];
  tickets: Ticket[];
  assets: Record<string, Asset>;
};
export type Receipt = { fingerprint: string; revision: number };
export const roomKey = 'room-v1';
export function publicMember({ id, role, expiresAt }: MemberRecord): Member {
  return { id, role, expiresAt };
}
export function freshRecord(room: string, name: string, owner: MemberRecord): RoomRecord {
  const now = Date.now();
  return {
    version: 1,
    room,
    name,
    createdAt: now,
    updatedAt: now,
    initialized: false,
    revision: 0,
    checkpointRevision: 0,
    snapshotChunks: 0,
    snapshotBytes: 0,
    logCount: 0,
    logBytes: 0,
    receipts: 0,
    members: [owner],
    invites: [],
    tickets: [],
    assets: {},
  };
}
