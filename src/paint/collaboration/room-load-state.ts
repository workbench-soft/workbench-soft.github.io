import { limits, type RoomInfo, type State } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { decodeRoomBytes } from './room-bytes';
import { roomKeys, roomObject, serverMember, serverName } from './room-load-values';
import { validatePaintPresence } from './presence-validation';
import type { PresenceSize } from './presence-types';
import type { StoredRoom } from './room-storage-types';

function identity(value: Record<string, unknown>, record: StoredRoom) {
  const member = serverMember(value.member);
  if (
    value.v !== 1 ||
    value.documentVersion !== 1 ||
    value.room !== record.room ||
    (record.member && member.id !== record.member.id)
  )
    throw new SharedRoomFailure('access');
  if (!Number.isSafeInteger(value.revision) || (value.revision as number) < record.revision)
    throw new SharedRoomFailure('operation');
  return { room: record.room, name: serverName(value.name), member, revision: value.revision as number };
}

export function serverInfo(value: unknown, record: StoredRoom): RoomInfo {
  const input = roomObject(value);
  roomKeys(input, ['v', 'room', 'name', 'member', 'initialized', 'revision', 'documentVersion']);
  if (typeof input.initialized !== 'boolean') throw new SharedRoomFailure('operation');
  return { v: 1, ...identity(input, record), initialized: input.initialized, documentVersion: 1 };
}

export function serverState(value: unknown, record: StoredRoom, size?: PresenceSize): State {
  const input = roomObject(value);
  roomKeys(input, [
    'v',
    'type',
    'room',
    'name',
    'member',
    'revision',
    'documentVersion',
    'update',
    'durable',
    'participants',
  ]);
  if (
    input.type !== 'state' ||
    input.durable !== true ||
    !Array.isArray(input.participants) ||
    input.participants.length > limits.peers
  )
    throw new SharedRoomFailure('operation');
  decodeRoomBytes(input.update, limits.documentBytes);
  const seen = new Set<string>();
  const participants = input.participants.map((value) => {
    const peer = roomObject(value);
    roomKeys(peer, ['member', 'presence']);
    const member = serverMember(peer.member);
    if (seen.has(member.id)) throw new SharedRoomFailure('operation');
    seen.add(member.id);
    // Final image bounds are enforced by the presence controller once the document is attached.
    const presence =
      peer.presence === null
        ? null
        : validatePaintPresence(peer.presence, size ?? { width: limits.pixels, height: limits.pixels });
    return { member, presence };
  });
  return {
    v: 1,
    type: 'state',
    ...identity(input, record),
    documentVersion: 1,
    update: input.update as string,
    durable: true,
    participants,
  };
}
