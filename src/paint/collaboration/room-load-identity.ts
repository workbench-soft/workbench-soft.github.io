import { SharedRoomFailure } from './room-api';
import { serverMember, serverName } from './room-load-values';
import type { StoredRoom } from './room-storage-types';

export class RoomGenerationChanged extends SharedRoomFailure {
  constructor(readonly latestEpoch: number) {
    super('generation');
  }
}

export function roomStateIdentity(value: Record<string, unknown>, record: StoredRoom) {
  const member = serverMember(value.member);
  const version = value.documentVersion;
  const expected = record.documentVersion ?? (record.joinInvite && !record.member ? undefined : 1);
  if (
    value.v !== 1 ||
    ![1, 2].includes(version as number) ||
    value.room !== record.room ||
    (expected !== undefined && version !== expected) ||
    (record.member && member.id !== record.member.id)
  )
    throw new SharedRoomFailure('access');
  const epoch = value.epoch;
  if (version === 2) {
    if (!Number.isSafeInteger(epoch) || (epoch as number) < 1) throw new SharedRoomFailure('operation');
    if (record.epoch !== undefined && epoch !== record.epoch) {
      if ((epoch as number) > record.epoch) throw new RoomGenerationChanged(epoch as number);
      throw new SharedRoomFailure('operation');
    }
  } else if (epoch !== undefined) throw new SharedRoomFailure('operation');
  if (!Number.isSafeInteger(value.revision) || (value.revision as number) < record.revision)
    throw new SharedRoomFailure('operation');
  return {
    room: record.room,
    name: serverName(value.name),
    member,
    revision: value.revision as number,
    documentVersion: version as 1 | 2,
    ...(version === 2 ? { epoch: epoch as number } : {}),
  };
}
