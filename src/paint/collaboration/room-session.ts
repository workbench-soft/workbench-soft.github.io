import { createRoomAwareness } from './room-awareness';
import { createRoomSessionCache, type RoomSessionCache } from './room-session-cache';
import { createRoomTransport, type RoomTransport } from './room-session-transport';
import { prepareRoomSession } from './room-session-seed';
import { createRoomSessionPublication } from './room-session-publication';
import { createRoomSessionLifecycle } from './room-session-lifecycle';
import { createRoomSessionRemote } from './room-session-remote';
import { createRoomSessionEdits } from './room-session-edits';
import { activateRoomSession } from './room-session-active';
import type { RoomSessionOptions } from './room-session-types';

// The caller has authenticated and supplied verified immutable bases. Transport
// only sends locally completed Yjs updates after their atomic outbox checkpoint.
export function createRoomSession(options: RoomSessionOptions) {
  const seed = prepareRoomSession(options);
  let cache: RoomSessionCache, transport: RoomTransport | undefined;
  const publication = createRoomSessionPublication(
    seed,
    () => cache,
    () => transport,
  );
  const lifecycle = createRoomSessionLifecycle(
    seed,
    () => cache,
    () => transport,
    publication.refresh,
  );
  cache = createRoomSessionCache({
    ...options,
    now: seed.now,
    uuid: options.uuid ?? (() => crypto.randomUUID()),
    record: seed.record,
    changed: publication.refresh,
    failed: () => {
      void lifecycle.pause('storage').catch(() => {});
    },
  });
  const awareness = createRoomAwareness({
    member: () => cache.record.member,
    size: seed.projection.size,
    now: seed.now,
    send: (value) => transport?.presence(value),
  });
  const remote = createRoomSessionRemote(seed, cache, lifecycle, awareness, publication.refresh);
  transport = createRoomTransport({
    ...remote,
    api: options.api,
    cache,
    scheduler: seed.scheduler,
    now: seed.now,
    role: lifecycle.role,
    pause: lifecycle.pause,
    generation: lifecycle.generation,
    online: options.online ?? (() => typeof navigator === 'undefined' || navigator.onLine),
    create: options.websocket ?? ((url, protocols) => new WebSocket(url, protocols)),
    events: options.events ?? (typeof window === 'undefined' ? undefined : window),
    disabled: () => seed.runtime.disposed || !!seed.runtime.paused,
  });
  const edits = createRoomSessionEdits(seed, cache, lifecycle, publication.refresh);
  return activateRoomSession(seed, cache, transport, awareness, publication, lifecycle, edits);
}
export type RoomSession = ReturnType<typeof createRoomSession>;
