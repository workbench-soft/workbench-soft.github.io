import type { RoomInfo } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure, type RoomApi } from './room-api';
import { encodeRoomBytes } from './room-bytes';
import { serverInfo } from './room-load-state';
import { roomKeys, roomObject } from './room-load-values';
import type { PendingRoomGeneration } from './room-generation-validation';
import type { StoredRoom } from './room-storage-types';

export async function generationMembership(api: RoomApi, record: StoredRoom) {
  return serverInfo(await api.room(record, '/session'), { ...record, epoch: undefined });
}
export function allowRoomGeneration(info: RoomInfo, draft: PendingRoomGeneration) {
  if (info.documentVersion !== 2 || !info.initialized || (info.epoch as number) < draft.expectedEpoch)
    throw new SharedRoomFailure('operation');
  if (
    info.member.role === 'viewer' ||
    ((draft.reason === 'checkpoint' || draft.retainPrevious === false) && info.member.role !== 'owner')
  )
    throw new SharedRoomFailure('access');
  if (info.epoch === draft.expectedEpoch && info.revision !== draft.expectedRevision)
    throw new SharedRoomFailure('conflict');
}
export async function requestRoomGeneration(api: RoomApi, record: StoredRoom, draft: PendingRoomGeneration) {
  const value = roomObject(
    await api.room(record, '/generations', 'POST', {
      v: 1,
      id: draft.id,
      expectedEpoch: draft.expectedEpoch,
      expectedRevision: draft.expectedRevision,
      reason: draft.reason,
      update: encodeRoomBytes(draft.document),
      ...(draft.retainPrevious !== undefined ? { retainPrevious: draft.retainPrevious } : {}),
    }),
  );
  roomKeys(value, ['v', 'type', 'id', 'revision', 'epoch', 'durable']);
  if (
    value.v !== 1 ||
    value.type !== 'ack' ||
    value.id !== draft.id ||
    value.durable !== true ||
    value.epoch !== draft.expectedEpoch + 1 ||
    value.revision !== draft.expectedRevision + 1
  )
    throw new SharedRoomFailure('operation');
  return { epoch: value.epoch as number, revision: value.revision as number };
}
