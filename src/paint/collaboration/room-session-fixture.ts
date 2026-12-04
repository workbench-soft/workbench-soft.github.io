import { vi, expect } from 'vitest';
import type { State } from '../../../apps/paint/src/protocol';
import { createRoomApi } from './room-api';
import { createRoomSession } from './room-session';
import type { RoomStorage, StoredRoom } from './room-storage-types';
import type { RoomSocket } from './room-session-types';
import { sharedFixtureDocument } from './editor-connection-fixture';
import { roomSessionTestState, type RoomSessionFixtureOptions } from './room-session-state-fixture';
import { TestRoomSocket } from './room-session-socket-fixture';
export { memberId, peerId, unknownId } from './room-session-state-fixture';
export { deferred, TestRoomSocket, ack } from './room-session-socket-fixture';

export function roomSessionFixture(settings: RoomSessionFixtureOptions = {}) {
  const doc = settings.doc ?? sharedFixtureDocument();
  const seed = roomSessionTestState(doc, settings);
  let state = seed.state;
  const record = seed.record;
  const saves: StoredRoom[] = [];
  const storage = {
    save: vi.fn<RoomStorage['save']>(async (value) => {
      saves.push(structuredClone(value));
    }),
    get: vi.fn<RoomStorage['get']>(async () => saves.at(-1)),
    list: vi.fn(async () => saves.slice(-1)),
    asset: vi.fn(async () => undefined),
    saveAsset: vi.fn(async () => {}),
    remove: vi.fn(async () => {}),
    close: vi.fn(),
  } satisfies RoomStorage;
  const request = vi.fn<typeof fetch>(async (input) => {
    const path = new URL(String(input)).pathname;
    if (path.endsWith('/state')) return Response.json(state);
    if (path.endsWith('/tickets'))
      return Response.json({ v: 1, ticket: 'c'.repeat(64), expiresAt: Date.now() + 30_000 });
    return new Response(null, { status: 404 });
  });
  const api = createRoomApi({ origin: record.origin, fetch: request });
  const sockets: TestRoomSocket[] = [];
  const createSocket = vi.fn((_url: string, _protocols: string[]) => {
    const socket = new TestRoomSocket();
    sockets.push(socket);
    return socket as RoomSocket;
  });
  const events = new EventTarget();
  let online = true;
  const session = createRoomSession({
    api,
    storage,
    record,
    doc,
    state,
    websocket: createSocket,
    events,
    online: () => online,
    ...settings.options,
  });
  return {
    doc,
    record,
    session,
    storage,
    saves,
    request,
    sockets,
    createSocket,
    events,
    state: () => structuredClone(state),
    server(value: Partial<State>) {
      state = { ...state, ...value };
    },
    online(value: boolean) {
      online = value;
      events.dispatchEvent(new Event(value ? 'online' : 'offline'));
    },
    async connect(index = sockets.length ? sockets.length - 1 : 0) {
      await session.ready;
      await vi.waitFor(() => expect(sockets[index]).toBeDefined());
      sockets[index]!.open();
      sockets[index]!.receive(state);
      await vi.waitFor(() => expect(session.statusSource.getSnapshot().connection).toBe('connected'));
      return sockets[index]!;
    },
    async dispose() {
      await session.dispose().catch(() => {});
      doc.destroy();
    },
  };
}
