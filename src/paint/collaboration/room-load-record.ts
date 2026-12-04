import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { roomUuid } from './room-load-values';
import type { StoredRoom } from './room-storage-types';

export function validateStoredRoom(record: StoredRoom, origin?: string, inspectQueue = true) {
  if (
    !record ||
    typeof record.id !== 'string' ||
    !record.id ||
    record.id.length > 256 ||
    typeof record.origin !== 'string' ||
    !record.origin ||
    (origin && record.origin !== origin) ||
    !/^[a-f0-9]{32}$/.test(record.room) ||
    !/^[a-f0-9]{64}$/.test(record.token)
  )
    throw new SharedRoomFailure('access');
  if (
    !Number.isSafeInteger(record.revision) ||
    record.revision < 0 ||
    typeof record.initialized !== 'boolean' ||
    !(record.document instanceof Uint8Array) ||
    !record.document.length ||
    record.document.length > limits.documentBytes ||
    !Array.isArray(record.pending) ||
    record.pending.length > limits.operations ||
    (record.initializationId && !roomUuid.test(record.initializationId)) ||
    (record.joinInvite && !/^[a-f0-9]{64}$/.test(record.joinInvite)) ||
    (record.initializationId && record.joinInvite) ||
    (record.rejected && !['access', 'storage', 'commit'].includes(record.rejected))
  )
    throw new SharedRoomFailure('operation');
  if (
    record.member &&
    (!roomUuid.test(record.member.id) || !['owner', 'editor', 'viewer'].includes(record.member.role))
  )
    throw new SharedRoomFailure('access');
  if (!inspectQueue) return;
  let bytes = 0;
  const ids = new Set<string>();
  for (const pending of record.pending) {
    if (
      !pending ||
      !roomUuid.test(pending.id) ||
      ids.has(pending.id) ||
      !(pending.update instanceof Uint8Array) ||
      !pending.update.length ||
      pending.update.length > limits.updateBytes
    )
      throw new SharedRoomFailure('operation');
    bytes += pending.update.length;
    if (bytes > limits.documentBytes) throw new SharedRoomFailure('limit');
    ids.add(pending.id);
  }
}
