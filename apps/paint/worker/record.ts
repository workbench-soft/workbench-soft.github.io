import type { Invite, Member, RetainedGenerationInfo } from '../src/protocol';
export type MemberRecord = Member & { hash: string };
export type InviteRecord = Invite & { hash: string };
export type Ticket = { hash: string; memberId: string; origin: string; expiresAt: number };
export type Asset = {
  width: number;
  height: number;
  bytes: number;
  createdAt: number;
  pinned: boolean;
  kind?: 'rgba' | 'mask';
  contentHash?: string;
  retiredAt?: number;
};
export type RetainedEpoch = RetainedGenerationInfo & { assets: string[]; bytes: number; chunks: number };
export type OperationRecord = { author: string; fingerprint: string };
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
  documentVersion?: 1 | 2 | 3;
  epoch?: number;
  operationCount?: number;
  epochAssets?: string[];
  retained?: RetainedEpoch;
  generationReceipts?: string[];
  members: MemberRecord[];
  invites: InviteRecord[];
  tickets: Ticket[];
  assets: Record<string, Asset>;
};
export type Receipt = { fingerprint: string; revision: number; epoch?: number };
export const roomKey = 'room-v1';
export function publicMember({ id, role, expiresAt }: MemberRecord): Member {
  return { id, role, expiresAt };
}
export function freshRecord(
  room: string,
  name: string,
  owner: MemberRecord,
  documentVersion: 1 | 2 | 3 = 1,
): RoomRecord {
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
    ...(documentVersion !== 1
      ? { documentVersion, epoch: 1, operationCount: 0, epochAssets: [], generationReceipts: [] }
      : {}),
    members: [owner],
    invites: [],
    tickets: [],
    assets: {},
  };
}
