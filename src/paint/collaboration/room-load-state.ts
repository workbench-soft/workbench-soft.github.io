import { limits, type RoomInfo, type State } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { decodeRoomBytes } from './room-bytes';
import { roomKeys, roomObject, serverMember } from './room-load-values';
import { roomStateIdentity } from './room-load-identity';
import { validatePaintPresence } from './presence-validation';
import type { PresenceSize } from './presence-types';
import type { StoredRoom } from './room-storage-types';

export function serverInfo(value: unknown, record: StoredRoom): RoomInfo {
  const input = roomObject(value);
  roomKeys(input, [
    'v',
    'room',
    'name',
    'member',
    'initialized',
    'revision',
    'documentVersion',
    ...(input.documentVersion === 2 ? ['epoch'] : []),
  ]);
  if (typeof input.initialized !== 'boolean') throw new SharedRoomFailure('operation');
  return { v: 1, ...roomStateIdentity(input, record), initialized: input.initialized };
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
    ...(input.documentVersion === 2 ? ['epoch'] : []),
  ]);
  if (
    input.type !== 'state' ||
    input.durable !== true ||
    !Number.isSafeInteger(input.revision) ||
    (input.revision as number) < 1 ||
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
    ...roomStateIdentity(input, record),
    update: input.update as string,
    durable: true,
    participants,
  };
}
