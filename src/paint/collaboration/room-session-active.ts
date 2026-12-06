import { SharedRoomFailure } from './room-api';
import type { RoomSessionSeed } from './room-session-seed';
import type { RoomSessionCache } from './room-session-cache';
import type { RoomSessionLifecycle } from './room-session-lifecycle';
import type { RoomSessionPublication } from './room-session-publication';
import type { RoomSessionEdits } from './room-session-edits';
import type { RoomTransport } from './room-session-transport';
import type { createRoomAwareness } from './room-awareness';

export function activateRoomSession(
  seed: RoomSessionSeed,
  cache: RoomSessionCache,
  transport: RoomTransport,
  awareness: ReturnType<typeof createRoomAwareness>,
  publication: RoomSessionPublication,
  lifecycle: RoomSessionLifecycle,
  edits: RoomSessionEdits,
) {
  const { options, runtime, now, staging } = seed;
  const ready = cache.checkpoint().then(() => {
    if (runtime.disposed) return;
    if (runtime.paused) throw new SharedRoomFailure(runtime.paused === 'storage' ? 'storage' : 'access');
    lifecycle.armExpiry();
    if (options.offline) transport.retryOffline();
    else void transport.reconnect().catch(() => {});
  });
  let disposing: Promise<void> | undefined;
  return {
    doc: options.doc,
    statusSource: publication.status.source,
    awareness: awareness.awareness,
    role: lifecycle.role,
    ready,
    canReconnect: () => !runtime.disposed && !runtime.paused && !cache.failed && cache.record.member!.expiresAt > now(),
    get record() {
      return structuredClone(cache.record);
    },
    reconnect: () => transport.reconnect(),
    pause: lifecycle.pause,
    generationChanged: lifecycle.generation,
    preserveRejected: edits.preserveRejected,
    checkpoint: () =>
      cache.record.documentVersion === 2 &&
      runtime.synced &&
      runtime.connection === 'connected' &&
      cache.localReady &&
      !cache.record.pending.length &&
      !runtime.disposed &&
      !runtime.paused
        ? { epoch: cache.record.epoch!, revision: cache.record.revision }
        : null,
    memberId: () => cache.record.member!.id,
    trackDraft: edits.trackDraft,
    flush: cache.flush,
    dispose(): Promise<void> {
      if (disposing) return disposing;
      runtime.disposed = true;
      staging.abort();
      edits.dispose();
      lifecycle.stopExpiry();
      transport.stop();
      awareness.dispose();
      disposing = cache.flush().finally(publication.status.dispose);
      return disposing;
    },
  };
}
