import type * as Y from 'yjs';
import { SharedRoomFailure } from './room-api';
import { getDocumentV2Conditions, type DocumentV2Conditions } from './document-v2-context';
import { validateRejectedRoomDocument } from './room-session-rejected';
import type { RoomSessionSeed } from './room-session-seed';
import type { RoomSessionCache } from './room-session-cache';
import type { RoomSessionLifecycle } from './room-session-lifecycle';

export function createRoomSessionEdits(
  seed: RoomSessionSeed,
  cache: RoomSessionCache,
  lifecycle: RoomSessionLifecycle,
  refresh: () => void,
) {
  const { options, runtime, projection, remote, now } = seed;
  const local = (update: Uint8Array, origin: unknown, _doc: Y.Doc, transaction: Y.Transaction) => {
    if (origin === remote || runtime.disposed || runtime.preserved) return;
    try {
      projection.validate();
      const allowed =
        !runtime.paused && cache.record.member!.role !== 'viewer' && cache.record.member!.expiresAt > now();
      const conditions = getDocumentV2Conditions(transaction);
      if (cache.record.documentVersion === 2 && conditions?.epoch !== cache.record.epoch)
        throw new SharedRoomFailure('operation');
      void cache.append(update, conditions).catch(() => {});
      if (!allowed) void lifecycle.pause('access').catch(() => {});
      else if (cache.record.rejected) void lifecycle.pause(cache.record.rejected).catch(() => {});
    } catch {
      cache.unrecorded();
      void lifecycle.pause('commit').catch(() => {});
    }
  };
  options.doc.on('update', local);
  return {
    dispose: () => options.doc.off('update', local),
    async preserveRejected(
      change: (() => void) | { document: Uint8Array; update: Uint8Array; conditions: DocumentV2Conditions },
    ) {
      if (runtime.disposed) throw new SharedRoomFailure('access');
      const rejection = lifecycle.pause('commit');
      void rejection.catch(() => {});
      if (typeof change === 'function') change();
      else {
        validateRejectedRoomDocument(change.document, cache.record);
        runtime.preserved = true;
        await cache.preserve(change.document, change.update, change.conditions);
      }
      await rejection;
      await cache.flush();
    },
    trackDraft() {
      lifecycle.role();
      runtime.drafts++;
      refresh();
      let finished = false;
      return () => {
        if (finished) return;
        finished = true;
        runtime.drafts--;
        refresh();
      };
    },
  };
}
export type RoomSessionEdits = ReturnType<typeof createRoomSessionEdits>;
