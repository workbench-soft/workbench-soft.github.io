import { type GenerationList } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure, type RoomApi } from './room-api';
import { layerCapacity } from './layer-metadata';
import { validateDocumentV2Header } from './document-v2-schema';
import { roomKeys, roomObject } from './room-load-values';
import { RoomGenerationChanged } from './room-load-identity';
import type { StoredRoom } from './room-storage-types';

export function validateRoomGenerations(value: unknown, record: StoredRoom): GenerationList {
  if (record.documentVersion !== 2) throw new SharedRoomFailure('operation');
  return validateGenerationList(value, record);
}

export function validateGenerationList(value: unknown, record: Pick<StoredRoom, 'epoch' | 'revision'>): GenerationList {
  const input = roomObject(value);
  roomKeys(input, ['v', 'epoch', 'revision', 'retained']);
  if (
    input.v !== 1 ||
    !Number.isSafeInteger(input.epoch) ||
    (input.epoch as number) < (record.epoch ?? 1) ||
    !Number.isSafeInteger(input.revision) ||
    (input.revision as number) < record.revision ||
    !Array.isArray(input.retained) ||
    input.retained.length > 1
  )
    throw new SharedRoomFailure('operation');
  if (input.epoch !== record.epoch) throw new RoomGenerationChanged(input.epoch as number);
  const retained = input.retained.map((raw) => {
    const item = roomObject(raw);
    roomKeys(item, ['epoch', 'revision', 'expiresAt', 'reason', 'width', 'height', 'layers']);
    const header = validateDocumentV2Header({ version: 1, width: item.width, height: item.height });
    if (
      !Number.isSafeInteger(item.epoch) ||
      (item.epoch as number) < 1 ||
      (item.epoch as number) >= (input.epoch as number) ||
      !Number.isSafeInteger(item.revision) ||
      (item.revision as number) < 1 ||
      (item.revision as number) >= (input.revision as number) ||
      !Number.isSafeInteger(item.expiresAt) ||
      (item.expiresAt as number) <= Date.now() ||
      !['resize', 'checkpoint', 'restore'].includes(item.reason as string) ||
      !Number.isSafeInteger(item.layers) ||
      (item.layers as number) < 1 ||
      (item.layers as number) > layerCapacity(header)
    )
      throw new SharedRoomFailure('operation');
    return {
      epoch: item.epoch as number,
      revision: item.revision as number,
      expiresAt: item.expiresAt as number,
      reason: item.reason as GenerationList['retained'][number]['reason'],
      width: header.width,
      height: header.height,
      layers: item.layers as number,
    };
  });
  return { v: 1, epoch: input.epoch as number, revision: input.revision as number, retained };
}
export async function listRoomGenerations({ api, record }: { api: RoomApi; record: StoredRoom }) {
  if (record.origin !== api.origin || record.documentVersion !== 2) throw new SharedRoomFailure('access');
  return validateRoomGenerations(await api.room(record, '/generations'), record);
}
