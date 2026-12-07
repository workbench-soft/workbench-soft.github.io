import type { State } from '../../../apps/paint/src/protocol';
import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { decodeRoomBytes } from './room-bytes';
import { roomKeys, roomObject, roomUuid, serverMember, cachedServerMember, serverName } from './room-load-values';
import { validatePaintPresence } from './presence-validation';
import type { PresenceSize } from './presence-types';

export type RoomV3State = Omit<State, 'documentVersion' | 'epoch'> & { documentVersion: 3; epoch: number };
export type RoomV3Identity = { room: string; memberId?: string; epoch: number; revision: number };

export function readRoomV3State(
  value: unknown,
  expected: RoomV3Identity,
  size?: PresenceSize,
  cached = false,
): RoomV3State {
  const input = roomObject(value);
  roomKeys(input, [
    'v',
    'type',
    'room',
    'name',
    'member',
    'revision',
    'documentVersion',
    'epoch',
    'update',
    'durable',
    'participants',
  ]);
  const member = (cached ? cachedServerMember : serverMember)(input.member);
  if (
    input.documentVersion !== 3 ||
    input.room !== expected.room ||
    (expected.memberId !== undefined && member.id !== expected.memberId)
  )
    throw new SharedRoomFailure('access');
  if (Number.isSafeInteger(input.epoch) && (input.epoch as number) > expected.epoch)
    throw new SharedRoomFailure('generation');
  if (
    input.v !== 1 ||
    input.type !== 'state' ||
    input.durable !== true ||
    input.epoch !== expected.epoch ||
    !Number.isSafeInteger(input.epoch) ||
    expected.epoch < 1 ||
    !Number.isSafeInteger(input.revision) ||
    (input.revision as number) < Math.max(1, expected.revision) ||
    !Array.isArray(input.participants) ||
    input.participants.length > limits.peers ||
    (cached && input.participants.length !== 0)
  )
    throw new SharedRoomFailure('operation');
  decodeRoomBytes(input.update, limits.documentBytes);
  const seen = new Set<string>();
  const participants = input.participants.map((raw) => {
    const peer = roomObject(raw);
    roomKeys(peer, ['member', 'presence']);
    const member = serverMember(peer.member);
    if (seen.has(member.id)) throw new SharedRoomFailure('operation');
    seen.add(member.id);
    const presence =
      peer.presence === null
        ? null
        : validatePaintPresence(peer.presence, size ?? { width: limits.pixels, height: limits.pixels });
    return { member, presence };
  });
  return {
    v: 1,
    type: 'state',
    room: expected.room,
    name: serverName(input.name),
    member,
    revision: input.revision as number,
    epoch: expected.epoch,
    documentVersion: 3,
    durable: true,
    update: input.update as string,
    participants,
  };
}

export function requireRoomV3Update(raw: unknown, accepted: RoomV3State | undefined, epoch: number) {
  const message = roomObject(raw);
  roomKeys(message, ['v', 'type', 'id', 'epoch', 'revision', 'update', 'durable']);
  if (
    !accepted ||
    message.v !== 1 ||
    message.type !== 'update' ||
    message.durable !== true ||
    typeof message.id !== 'string' ||
    !roomUuid.test(message.id) ||
    message.epoch !== epoch ||
    message.revision !== accepted.revision + 1
  )
    throw new SharedRoomFailure('operation');
  serverMember(accepted.member);
  return accepted;
}
