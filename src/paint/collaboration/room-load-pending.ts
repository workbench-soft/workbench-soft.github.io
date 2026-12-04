import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { roomKeys, roomObject, roomUuid } from './room-load-values';
import type { StoredRoom } from './room-storage-types';

export function validateRoomPending(record: StoredRoom) {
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
    if (record.documentVersion !== 2) {
      if (pending.epoch !== undefined || pending.expectedRevision !== undefined || pending.guards !== undefined)
        throw new SharedRoomFailure('operation');
      continue;
    }
    if (
      pending.epoch !== record.epoch ||
      (pending.expectedRevision !== undefined &&
        (!Number.isSafeInteger(pending.expectedRevision) || pending.expectedRevision < 1))
    )
      throw new SharedRoomFailure('operation');
    if (pending.guards === undefined) continue;
    if (!Array.isArray(pending.guards) || !pending.guards.length || pending.guards.length > 128)
      throw new SharedRoomFailure('operation');
    const seen = new Set<string>();
    for (const raw of pending.guards) {
      const guard = roomObject(raw),
        item = roomObject(guard.item);
      roomKeys(guard, ['layerId', 'field', 'item']);
      roomKeys(item, ['client', 'clock']);
      const key = `${guard.layerId}:${guard.field}`;
      if (
        !/^[a-f0-9]{32}$/.test(guard.layerId as string) ||
        !['name', 'visible', 'locked', 'opacity', 'blend', 'order', 'deleted'].includes(guard.field as string) ||
        !Number.isSafeInteger(item.client) ||
        (item.client as number) < 0 ||
        (item.client as number) > 0xffffffff ||
        !Number.isSafeInteger(item.clock) ||
        (item.clock as number) < 0 ||
        seen.has(key)
      )
        throw new SharedRoomFailure('operation');
      seen.add(key);
    }
  }
}
