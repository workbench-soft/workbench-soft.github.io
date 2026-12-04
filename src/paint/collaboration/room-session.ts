import { SharedRoomFailure } from './room-api';
import { createRoomAwareness } from './room-awareness';
import { serverState } from './room-load-state';
import { createRoomSessionCache } from './room-session-cache';
import { createRoomDocumentProjection } from './room-session-document';
import { createRoomDocumentV2Projection } from './room-session-document-v2';
import { getDocumentV2Conditions, type DocumentV2Conditions } from './document-v2-context';
import { prepareRoomUpdateAssets } from './room-session-assets';
import { createRoomSessionStatus } from './room-session-status';
import { createRoomTransport } from './room-session-transport';
import { roomScheduler, type RoomPauseReason, type RoomSessionOptions } from './room-session-types';
import type { SharedRole } from './editor-port';
import type * as Y from 'yjs';
import { validateRejectedRoomDocument } from './room-session-rejected';

// The caller has authenticated and supplied verified immutable bases. Transport
// only sends locally completed Yjs updates after their atomic outbox checkpoint.
export function createRoomSession(options: RoomSessionOptions) {
  if (options.record.pendingGeneration) throw new SharedRoomFailure('generation');
  if (options.record.origin !== options.api.origin) throw new SharedRoomFailure('access');
  options.api.path(options.record);
  const now = options.now ?? Date.now,
    scheduler = options.scheduler ?? roomScheduler;
  const remote = Symbol('authenticated-room-update');
  const initial = serverState(options.state, options.record);
  let paused =
    options.record.rejected ??
    (initial.member.role === 'viewer' && options.record.pending.length ? 'access' : undefined);
  let disposed = false,
    expiry: unknown = null;
  let preserved = false;
  let drafts = 0;
  const staging = new AbortController();
  const projection =
    initial.documentVersion === 2
      ? createRoomDocumentV2Projection(options.doc, remote, {
          record: options.record,
          active: () => !disposed && !paused,
          signal: staging.signal,
          ensureAssets:
            options.ensureAssets ??
            (async (snapshot) => {
              if (snapshot.assets.size) throw new SharedRoomFailure('operation');
            }),
        })
      : createRoomDocumentProjection(options.doc, remote);
  const confirmed = paused
    ? options.record.confirmed
    : {
        revision: initial.revision,
        document: projection.initialize(initial, options.record.pending),
        ...(initial.documentVersion === 2 ? { epoch: initial.epoch } : {}),
      };
  let connection: 'connecting' | 'connected' | 'offline' = options.offline ? 'offline' : 'connecting',
    synced = false;
  let transport: ReturnType<typeof createRoomTransport> | undefined;
  let pausing: Promise<void> | undefined, disposing: Promise<void> | undefined;
  const status = createRoomSessionStatus({ projectName: initial.name, role: initial.member.role, connection });
  const refresh = () => {
    status.update({
      projectName: cache.record.name,
      role: cache.record.member!.role,
      connection,
      providerSynced: synced,
      localReady: cache.localReady && !drafts,
      pendingOperations: cache.record.pending.length + drafts,
      durable:
        synced && connection === 'connected' && cache.localReady && !cache.record.pending.length && !paused && !drafts,
      error: cache.failed
        ? 'storage'
        : cache.record.latestEpoch
          ? 'conflict'
          : (paused ?? (connection === 'offline' ? 'connection' : null)),
    });
    transport?.pump();
  };
  const cache = createRoomSessionCache({
    ...options,
    now,
    uuid: options.uuid ?? (() => crypto.randomUUID()),
    record: {
      ...options.record,
      name: initial.name,
      member: initial.member,
      revision: initial.revision,
      documentVersion: initial.documentVersion,
      ...(initial.documentVersion === 2 ? { epoch: initial.epoch } : {}),
      confirmed,
      ...(paused ? { rejected: paused } : {}),
    },
    changed: refresh,
    failed: () => {
      void pause('storage').catch(() => {});
    },
  });
  const awareness = createRoomAwareness({
    member: () => cache.record.member,
    size: projection.size,
    now,
    send: (value) => transport?.presence(value),
  });
  function pause(reason: RoomPauseReason): Promise<void> {
    if (disposed) return Promise.resolve();
    paused ??= reason;
    if (reason === 'storage') cache.unrecorded();
    if (expiry !== null) scheduler.cancel(expiry);
    expiry = null;
    staging.abort();
    transport?.stop();
    refresh();
    return (pausing ??= cache.reject(reason));
  }
  function generation(epoch: number) {
    if (disposed) return Promise.resolve();
    if (cache.record.documentVersion !== 2 || !Number.isSafeInteger(epoch) || epoch <= cache.record.epoch!)
      return pause('commit');
    cache.record.latestEpoch = Math.max(cache.record.latestEpoch ?? 0, epoch);
    return pause('commit');
  }
  const armExpiry = () => {
    if (expiry !== null) scheduler.cancel(expiry);
    expiry = null;
    if (disposed || paused) return;
    const remaining = cache.record.member!.expiresAt - now();
    if (remaining <= 0) {
      void pause('access').catch(() => {});
      return;
    }
    expiry = scheduler.schedule(armExpiry, Math.min(remaining, 2_147_483_647));
  };
  const role = (): SharedRole => {
    if (disposed || paused || cache.failed) throw new SharedRoomFailure(cache.failed ? 'storage' : 'access');
    if (cache.record.member!.expiresAt <= now()) {
      void pause('access').catch(() => {});
      throw new SharedRoomFailure('access');
    }
    return cache.record.member!.role;
  };
  const state = async (value: unknown) => {
    const next = serverState(value, cache.record, projection.size());
    if (next.member.role === 'viewer' && cache.record.pending.length) {
      await pause('access');
      throw new SharedRoomFailure('access');
    }
    const server = await projection.state(next, () => cache.record.pending);
    if (disposed || paused) throw new SharedRoomFailure('network');
    await cache.state(next, server);
    armExpiry();
    awareness.replace(next.participants);
  };
  transport = createRoomTransport({
    api: options.api,
    cache,
    scheduler,
    now,
    role,
    pause,
    generation,
    ...(initial.documentVersion === 2
      ? {
          prepare: (entry: { id: string }, signal: AbortSignal) =>
            prepareRoomUpdateAssets(
              cache.record,
              entry.id,
              options.uploadAssets ??
                (async (snapshot) => {
                  if (snapshot.assets.size) throw new SharedRoomFailure('operation');
                }),
              signal,
            ),
        }
      : {}),
    state,
    online: options.online ?? (() => typeof navigator === 'undefined' || navigator.onLine),
    create: options.websocket ?? ((url, protocols) => new WebSocket(url, protocols)),
    events: options.events ?? (typeof window === 'undefined' ? undefined : window),
    disabled: () => disposed || !!paused,
    async update(message) {
      const server = await projection.update(message.update, cache.record.confirmed!.document);
      if (disposed || paused) throw new SharedRoomFailure('network');
      await cache.remote(message.revision, server);
    },
    async acknowledge(id, revision) {
      const update = cache.record.pending.find((entry) => entry.id === id)!.update;
      const confirmed = projection.acknowledge(update, revision, cache.record.confirmed!);
      await cache.acknowledge(id, revision, confirmed);
    },
    presence(message) {
      if (message.type === 'leave') awareness.leave(message.memberId);
      else awareness.receive(message.member, message.presence);
    },
    clearPresence: awareness.clearRemote,
    republish: awareness.republish,
    changed(next, ready) {
      connection = next;
      synced = ready;
      refresh();
    },
  });
  const local = (update: Uint8Array, origin: unknown, _doc: Y.Doc, transaction: Y.Transaction) => {
    if (origin === remote || disposed || preserved) return;
    try {
      projection.validate();
      const allowed = !paused && cache.record.member!.role !== 'viewer' && cache.record.member!.expiresAt > now();
      const conditions = getDocumentV2Conditions(transaction);
      if (cache.record.documentVersion === 2 && conditions?.epoch !== cache.record.epoch)
        throw new SharedRoomFailure('operation');
      void cache.append(update, conditions).catch(() => {});
      if (!allowed) void pause('access').catch(() => {});
      else if (cache.record.rejected) void pause(cache.record.rejected).catch(() => {});
    } catch {
      cache.unrecorded();
      void pause('commit').catch(() => {});
    }
  };
  options.doc.on('update', local);
  const ready = cache.checkpoint().then(() => {
    if (disposed) return;
    if (paused) throw new SharedRoomFailure(paused === 'storage' ? 'storage' : 'access');
    armExpiry();
    if (options.offline) transport!.retryOffline();
    else void transport!.reconnect().catch(() => {});
  });
  return {
    doc: options.doc,
    statusSource: status.source,
    awareness: awareness.awareness,
    role,
    ready,
    canReconnect: () => !disposed && !paused && !cache.failed && cache.record.member!.expiresAt > now(),
    get record() {
      return structuredClone(cache.record);
    },
    reconnect: () => transport!.reconnect(),
    pause,
    generationChanged: generation,
    async preserveRejected(
      change: (() => void) | { document: Uint8Array; update: Uint8Array; conditions: DocumentV2Conditions },
    ) {
      if (disposed) throw new SharedRoomFailure('access');
      const rejection = pause('commit');
      void rejection.catch(() => {});
      if (typeof change === 'function') change();
      else {
        validateRejectedRoomDocument(change.document, cache.record);
        preserved = true;
        await cache.preserve(change.document, change.update, change.conditions);
      }
      await rejection;
      await cache.flush();
    },
    checkpoint: () => {
      return cache.record.documentVersion === 2 &&
        synced &&
        connection === 'connected' &&
        cache.localReady &&
        !cache.record.pending.length &&
        !disposed &&
        !paused
        ? { epoch: cache.record.epoch!, revision: cache.record.revision }
        : null;
    },
    memberId: () => cache.record.member!.id,
    trackDraft() {
      role();
      drafts++;
      refresh();
      let finished = false;
      return () => {
        if (finished) return;
        finished = true;
        drafts--;
        refresh();
      };
    },
    flush: cache.flush,
    dispose(): Promise<void> {
      if (disposing) return disposing;
      disposed = true;
      staging.abort();
      options.doc.off('update', local);
      if (expiry !== null) scheduler.cancel(expiry);
      expiry = null;
      transport!.stop();
      awareness.dispose();
      disposing = cache.flush().finally(status.dispose);
      return disposing;
    },
  };
}
export type RoomSession = ReturnType<typeof createRoomSession>;
