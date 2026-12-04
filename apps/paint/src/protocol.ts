import type { PaintPresence } from '../../../src/paint/collaboration/presence-types';
import type { DocumentV2Guard } from '../../../src/paint/collaboration/document-v2-types';

export const protocolVersion = 1;
export const serviceOrigin = 'https://paint-sync.workbench-soft.com';
export const socketProtocol = 'paint.v1';
export const limits = Object.freeze({
  pixels: 8_000_000,
  layerPixels: 32_000_000,
  layers: 32,
  members: 64,
  peers: 32,
  invites: 64,
  assets: 128,
  assetBytes: 32_000_000,
  roomAssetBytes: 128_000_000,
  updateBytes: 4_194_304,
  documentBytes: 8_388_608,
  rasterBytes: 6_291_456,
  operations: 8_192,
  receipts: 16_384,
  presenceBytes: 8_192,
});

export type Role = 'owner' | 'editor' | 'viewer';
export type Member = { id: string; role: Role; expiresAt: number };
export type RoomInfo = {
  v: 1;
  room: string;
  name: string;
  member: Member;
  initialized: boolean;
  revision: number;
  documentVersion: 1 | 2;
  epoch?: number;
};
export type Commit = {
  v: 1;
  type: 'commit';
  id: string;
  update: string;
  expectedRevision?: number;
  epoch?: number;
  guards?: DocumentV2Guard[];
};
export type Ack = { v: 1; type: 'ack'; id: string; revision: number; durable: true; epoch?: number };
export type Rejection = { v: 1; type: 'reject'; id: string; reason: string; revision: number; epoch?: number };
export type State = {
  v: 1;
  type: 'state';
  room: string;
  name: string;
  member: Member;
  revision: number;
  documentVersion: 1 | 2;
  epoch?: number;
  update: string;
  durable: true;
  participants: { member: Member; presence: PaintPresence | null }[];
};
export type Update = {
  v: 1;
  type: 'update';
  id: string;
  revision: number;
  update: string;
  durable: true;
  epoch?: number;
};
export type GenerationReason = 'resize' | 'checkpoint' | 'restore';
export type RetainedGenerationInfo = {
  epoch: number;
  revision: number;
  expiresAt: number;
  reason: GenerationReason;
  width: number;
  height: number;
  layers: number;
};
export type GenerationList = { v: 1; epoch: number; revision: number; retained: RetainedGenerationInfo[] };
export type GenerationCommit = {
  v: 1;
  id: string;
  expectedEpoch: number;
  expectedRevision: number;
  update: string;
  reason: GenerationReason;
  retainPrevious?: boolean;
};
export type GenerationMessage = {
  v: 1;
  type: 'generation';
  id: string;
  epoch: number;
  revision: number;
  documentVersion: 2;
  reason: GenerationReason;
  durable: true;
};
export type PresenceMessage = { v: 1; type: 'presence'; presence: PaintPresence | null };
export type PeerMessage = PresenceMessage & { member: Member };
export type Leave = { v: 1; type: 'leave'; memberId: string };
export type AccessDenied = { v: 1; type: 'access-denied'; reason: 'access-changed' | 'access-expired-or-revoked' };
export type ServerMessage = State | Ack | Rejection | Update | PeerMessage | Leave | AccessDenied | GenerationMessage;
export type Invite = { id: string; role: 'editor' | 'viewer'; expiresAt: number };
