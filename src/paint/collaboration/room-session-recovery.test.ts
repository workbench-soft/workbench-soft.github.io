import * as Y from 'yjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { inkId, sharedFixtureDocument } from './editor-connection-fixture';
import { createSharedMetadata } from './shared-metadata';
import { encodeRoomBytes } from './room-bytes';
import { ack, deferred, memberId, roomSessionFixture, unknownId } from './room-session-fixture';

const fixtures: ReturnType<typeof roomSessionFixture>[] = [];
const fixture = (settings?: Parameters<typeof roomSessionFixture>[0]) => {
  const value = roomSessionFixture(settings);
  fixtures.push(value);
  return value;
};
afterEach(async () => {
  for (const value of fixtures.splice(0)) await value.dispose();
  vi.useRealTimers();
});

describe('authenticated room reconnect and recovery', () => {
  it('revalidates fresh server state and resends the same durable outbox ID after a lost ACK', async () => {
    const f = fixture();
    const first = await f.connect();
    createSharedMetadata(f.doc).update(inkId, { name: 'Accepted before disconnect' });
    await f.session.flush();
    const sent = first.commits()[0]!;
    const server = new Y.Doc();
    Y.applyUpdate(server, Y.encodeStateAsUpdate(f.doc));
    createSharedMetadata(server).update(inkId, { opacity: 0.6 });
    f.server({ update: encodeRoomBytes(Y.encodeStateAsUpdate(server)), revision: 3 });
    server.destroy();
    first.remoteClose();
    first.receive(ack(sent.id as string, 2));
    expect(f.session.record.pending).toHaveLength(1);
    const reconnect = f.session.reconnect();
    const second = await f.connect(1);
    await reconnect;
    expect(second.commits()).toEqual([sent]);
    expect(f.session.record.pending).toHaveLength(1);
    expect(createSharedMetadata(f.doc).snapshot().layers[0]!.opacity).toBe(0.6);
    expect(f.session.statusSource.getSnapshot().durable).toBe(false);
    // An idempotent receipt retains its original revision even after peers advance the server.
    second.receive(ack(sent.id as string, 2));
    await vi.waitFor(() => expect(f.session.statusSource.getSnapshot().durable).toBe(true));
    expect(f.session.record.revision).toBe(3);
    expect(f.session.record.pending).toEqual([]);
    for (const [url, protocols] of f.createSocket.mock.calls) {
      expect(url).toBe('ws://127.0.0.1:8787/v1/rooms/' + f.record.room + '/socket');
      expect(url).not.toContain(f.record.token);
      expect(protocols).toEqual(['paint.v1', 'ticket.' + 'c'.repeat(64)]);
    }
  });

  it.each(['frame', 'close', 'http'])('quarantines pending changes on access loss through %s', async (kind) => {
    const f = fixture();
    const socket = await f.connect();
    createSharedMetadata(f.doc).update(inkId, { opacity: 0.4 });
    await f.session.flush();
    if (kind === 'frame') socket.receive({ v: 1, type: 'access-denied', reason: 'access-changed' });
    else if (kind === 'close') socket.remoteClose(4403);
    else {
      f.online(false);
      f.request.mockImplementationOnce(async () => new Response(null, { status: 403 }));
      f.online(true);
    }
    await vi.waitFor(() => expect(f.saves.at(-1)!.rejected).toBe('access'));
    expect(f.session.record.pending).toHaveLength(1);
    expect(() => f.session.role()).toThrow('access');
    await expect(f.session.reconnect()).rejects.toThrow('access');
    expect(createSharedMetadata(f.doc).snapshot().layers[0]!.opacity).toBe(0.4);
  });

  it('expires authorization offline and preserves the queued edit for explicit recovery', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-04T00:00:00Z'));
    const f = fixture({ state: { member: { id: memberId, role: 'editor', expiresAt: Date.now() + 5000 } } });
    await f.connect();
    f.online(false);
    createSharedMetadata(f.doc).update(inkId, { name: 'Offline edit' });
    await f.session.flush();
    expect(f.session.role()).toBe('editor');
    await vi.advanceTimersByTimeAsync(5000);
    await f.session.flush();
    expect(f.session.statusSource.getSnapshot()).toMatchObject({
      error: 'access',
      connection: 'offline',
      pendingOperations: 1,
    });
    expect(f.saves.at(-1)!.rejected).toBe('access');
    expect(() => f.session.role()).toThrow();
  });

  it('refuses server rollback and never blesses arbitrary cached data with an empty outbox', async () => {
    const f = fixture();
    await f.connect();
    const before = Y.encodeStateAsUpdate(f.doc);
    f.online(false);
    f.server({ revision: 0 });
    f.online(true);
    await vi.waitFor(() => expect(f.session.statusSource.getSnapshot().error).toBe('commit'));
    expect(Y.encodeStateAsUpdate(f.doc)).toEqual(before);
    const doc = sharedFixtureDocument();
    const initial = encodeRoomBytes(Y.encodeStateAsUpdate(doc));
    createSharedMetadata(doc).update(inkId, { name: 'Untracked cache mutation' });
    expect(() => roomSessionFixture({ doc, state: { update: initial } })).toThrow('operation');
    doc.destroy();
  });

  it('starts rejected records and viewer outboxes in recovery-only mode without network requests', async () => {
    const rejected = fixture({ record: { rejected: 'commit' } });
    await expect(rejected.session.ready).rejects.toThrow('access');
    expect(rejected.request).not.toHaveBeenCalled();
    const doc = sharedFixtureDocument();
    const initial = encodeRoomBytes(Y.encodeStateAsUpdate(doc));
    const vector = Y.encodeStateVector(doc);
    createSharedMetadata(doc).update(inkId, { name: 'Pending editor change' });
    const viewer = fixture({
      doc,
      state: { update: initial, member: { id: memberId, role: 'viewer', expiresAt: Date.now() + 3_600_000 } },
      record: { pending: [{ id: unknownId, update: Y.encodeStateAsUpdate(doc, vector) }] },
    });
    await expect(viewer.session.ready).rejects.toThrow('access');
    expect(viewer.saves.at(-1)!.rejected).toBe('access');
    expect(viewer.request).not.toHaveBeenCalled();
    expect(viewer.session.record.pending).toHaveLength(1);
  });

  it('disposes safely before local storage or HTTP preparation finishes', async () => {
    const f = fixture();
    const saved = deferred();
    f.storage.save.mockImplementationOnce(async (record) => {
      await saved.promise;
      f.saves.push(structuredClone(record));
    });
    const disposed = f.session.dispose();
    createSharedMetadata(f.doc).update(inkId, { name: 'Caller owns the document' });
    saved.resolve();
    await Promise.all([f.session.ready, disposed]);
    expect(f.request).not.toHaveBeenCalled();
    expect(f.session.record.pending).toEqual([]);
    const later = fixture();
    const response = deferred<Response>();
    later.request.mockImplementationOnce(() => response.promise);
    await later.session.ready;
    await vi.waitFor(() => expect(later.request).toHaveBeenCalledOnce());
    await later.session.dispose();
    response.resolve(Response.json(later.state()));
    await vi.waitFor(() => expect(later.session.statusSource.getSnapshot().connection).toBe('offline'));
    expect(later.createSocket).not.toHaveBeenCalled();
    expect(later.saves).toHaveLength(1);
  });
});
