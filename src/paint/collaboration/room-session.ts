import { SharedRoomFailure } from './room-api';
import { createRoomAwareness } from './room-awareness';
import { serverState } from './room-load-state';
import { createRoomSessionCache } from './room-session-cache';
import { createRoomDocumentProjection } from './room-session-document';
import { createRoomSessionStatus } from './room-session-status';
import { createRoomTransport } from './room-session-transport';
import { roomScheduler, type RoomPauseReason, type RoomSessionOptions } from './room-session-types';
import type { SharedRole } from './editor-port';

// The caller has authenticated and supplied verified immutable bases. Transport
// only sends locally completed Yjs updates after their atomic outbox checkpoint.
export function createRoomSession(options: RoomSessionOptions) {
  if (options.record.origin !== options.api.origin) throw new SharedRoomFailure('access');
  options.api.path(options.record);
  const now = options.now ?? Date.now,
    scheduler = options.scheduler ?? roomScheduler;
  const remote = Symbol('authenticated-room-update');
  const initial = serverState(options.state, options.record);
  const projection = createRoomDocumentProjection(options.doc, remote);
  let paused =
    options.record.rejected ??
    (initial.member.role === 'viewer' && options.record.pending.length ? 'access' : undefined);
  const confirmed = paused
    ? options.record.confirmed
    : {
        revision: initial.revision,
        document: projection.state(initial, options.record.pending),
      };
  let disposed = false,
    expiry: unknown = null;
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
      localReady: cache.localReady,
      pendingOperations: cache.record.pending.length,
      durable: synced && connection === 'connected' && cache.localReady && !cache.record.pending.length && !paused,
      error: cache.failed ? 'storage' : (paused ?? (connection === 'offline' ? 'connection' : null)),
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
    paused ??= reason;
    if (expiry !== null) scheduler.cancel(expiry);
    expiry = null;
    transport?.stop();
    refresh();
    return (pausing ??= cache.reject(reason));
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
    const server = projection.state(next, cache.record.pending);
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
    state,
    online: options.online ?? (() => typeof navigator === 'undefined' || navigator.onLine),
    create: options.websocket ?? ((url, protocols) => new WebSocket(url, protocols)),
    events: options.events ?? (typeof window === 'undefined' ? undefined : window),
    disabled: () => disposed || !!paused,
    async update(message) {
      const server = projection.update(message.update, cache.record.confirmed!.document);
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
  const local = (update: Uint8Array, origin: unknown) => {
    if (origin === remote || disposed) return;
    try {
      projection.validate();
      const allowed = !paused && cache.record.member!.role !== 'viewer' && cache.record.member!.expiresAt > now();
      void cache.append(update).catch(() => {});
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
    flush: cache.flush,
    dispose(): Promise<void> {
      if (disposing) return disposing;
      disposed = true;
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
