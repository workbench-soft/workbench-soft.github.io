import * as Y from 'yjs';
import { vi, expect } from 'vitest';
import type { State } from '../../../apps/paint/src/protocol';
import { createRoomApi } from './room-api';
import { encodeRoomBytes } from './room-bytes';
import { createRoomSession } from './room-session';
import type { RoomStorage, StoredRoom } from './room-storage-types';
import type { RoomSessionOptions, RoomSocket } from './room-session-types';
import { sharedFixtureDocument } from './editor-connection-fixture';

export const memberId = '00000000-0000-4000-8000-000000000001';
export const peerId = '00000000-0000-4000-8000-000000000002';
export const unknownId = '00000000-0000-4000-8000-000000000099';
export function deferred<T = void>() {
  let resolve!: (value: T | PromiseLike<T>) => void, reject!: (error: unknown) => void;
  const promise = new Promise<T>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}
export class TestRoomSocket extends EventTarget {
  readyState = 0;
  bufferedAmount = 0;
  protocol = 'paint.v1';
  sent: Record<string, unknown>[] = [];
  close = vi.fn(() => {
    this.readyState = 3;
  });
  send(raw: string) {
    if (this.readyState !== 1) throw new Error('Socket is closed');
    this.sent.push(JSON.parse(raw));
  }
  open() {
    this.readyState = 1;
    this.dispatchEvent(new Event('open'));
  }
  receive(value: unknown) {
    this.dispatchEvent(
      new MessageEvent('message', { data: typeof value === 'string' ? value : JSON.stringify(value) }),
    );
  }
  remoteClose(code = 1006) {
    this.readyState = 3;
    this.dispatchEvent(Object.assign(new Event('close'), { code }));
  }
  commits() {
    return this.sent.filter((value) => value.type === 'commit');
  }
}
export function roomSessionFixture(
  settings: {
    record?: Partial<StoredRoom>;
    state?: Partial<State>;
    options?: Partial<RoomSessionOptions>;
    doc?: Y.Doc;
  } = {},
) {
  const doc = settings.doc ?? sharedFixtureDocument();
  let state: State = {
    v: 1,
    type: 'state',
    room: 'a'.repeat(32),
    name: 'Private room',
    member: { id: memberId, role: 'editor', expiresAt: Date.now() + 3_600_000 },
    revision: 1,
    documentVersion: 1,
    update: encodeRoomBytes(Y.encodeStateAsUpdate(doc)),
    durable: true,
    participants: [],
    ...settings.state,
  };
  const record: StoredRoom = {
    id: 'cached-room',
    origin: 'http://127.0.0.1:8787',
    room: state.room,
    token: 'b'.repeat(64),
    name: state.name,
    identity: { name: 'Artist', color: '#123456' },
    member: state.member,
    initialized: true,
    revision: state.revision,
    document: Y.encodeStateAsUpdate(doc),
    pending: [],
    active: true,
    updatedAt: Date.now(),
    ...settings.record,
  };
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
export const ack = (id: string, revision: number) => ({ v: 1, type: 'ack', id, revision, durable: true });
