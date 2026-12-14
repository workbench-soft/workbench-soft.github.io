import { SharedRoomFailure } from './room-api';
import { roomKeys, roomObject, serverMember, serverName, roomUuid } from './room-load-values';
import type { V3Membership } from './room-v3-membership-types';

export function readV3MembershipInfo(value: unknown, record: V3Membership) {
  const input = roomObject(value);
  roomKeys(input, ['v', 'room', 'name', 'member', 'initialized', 'revision', 'documentVersion', 'epoch']);
  const member = serverMember(input.member);
  if (
    input.v !== 1 ||
    input.documentVersion !== 3 ||
    input.room !== record.room ||
    (record.member && member.id !== record.member.id)
  )
    throw new SharedRoomFailure('access');
  if (
    !Number.isSafeInteger(input.epoch) ||
    (input.epoch as number) < record.epoch ||
    (!!record.initialization && input.epoch !== record.epoch) ||
    (input.epoch !== record.epoch && record.initialized && (input.revision as number) <= record.revision) ||
    !Number.isSafeInteger(input.revision) ||
    (input.revision as number) < record.revision ||
    typeof input.initialized !== 'boolean' ||
    (input.initialized ? (input.revision as number) < 1 : input.revision !== 0) ||
    (record.initialized && !input.initialized)
  )
    throw new SharedRoomFailure('operation');
  return {
    ...record,
    member,
    name: serverName(input.name),
    epoch: input.epoch as number,
    revision: input.revision as number,
    initialized: input.initialized,
    updatedAt: Date.now(),
  };
}

export function requireV3Membership(record: V3Membership, origin: string) {
  if (
    record.origin !== origin ||
    (record.active !== undefined && typeof record.active !== 'boolean') ||
    !roomUuid.test(record.id) ||
    !/^[a-f0-9]{32}$/.test(record.room) ||
    !/^[a-f0-9]{64}$/.test(record.token) ||
    !Number.isSafeInteger(record.epoch) ||
    record.epoch < 1 ||
    (!!record.initialization && record.epoch !== 1) ||
    !Number.isSafeInteger(record.revision) ||
    record.revision < 0 ||
    typeof record.initialized !== 'boolean' ||
    (record.initialized && !record.member) ||
    (record.invitation && !/^[a-f0-9]{64}$/.test(record.invitation)) ||
    (record.invitationKey !== undefined && !/^[a-f0-9]{64}$/.test(record.invitationKey)) ||
    (record.invitation && !record.invitationKey) ||
    (record.invitation && record.initialization) ||
    (record.initialization &&
      (!roomUuid.test(record.initialization.id) ||
        !roomUuid.test(record.initialization.author) ||
        !(record.initialization.document instanceof Uint8Array)))
  )
    throw new SharedRoomFailure('access');
  return record;
}
