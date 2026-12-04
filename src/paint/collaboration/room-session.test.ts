import * as Y from 'yjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { inkId } from './editor-connection-fixture';
import { createSharedMetadata } from './shared-metadata';
import { ack, deferred, roomSessionFixture, unknownId } from './room-session-fixture';
import { encodeRoomBytes } from './room-bytes';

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

describe('authenticated room outbox', () => {
  it('persists each complete update before sending, and deletes only an acknowledged in-flight ID after persistence', async () => {
    const f = fixture();
    const socket = await f.connect();
    const gate = deferred();
    f.storage.save.mockImplementationOnce(async (record) => {
      await gate.promise;
      f.saves.push(structuredClone(record));
    });
    createSharedMetadata(f.doc).update(inkId, { name: 'First local command' });
    await Promise.resolve();
    expect(socket.commits()).toHaveLength(0);
    expect(f.session.statusSource.getSnapshot()).toMatchObject({
      pendingOperations: 1,
      durable: false,
      localReady: false,
    });
    gate.resolve();
    await f.session.flush();
    expect(socket.commits()).toHaveLength(1);
    const first = socket.commits()[0]!;
    expect(f.saves.at(-1)!.pending[0]!.id).toBe(first.id);
    const recovered = new Y.Doc();
    Y.applyUpdate(recovered, f.saves.at(-1)!.document);
    expect(createSharedMetadata(recovered).snapshot().layers[0]!.name).toBe('First local command');
    recovered.destroy();
    createSharedMetadata(f.doc).update(inkId, { opacity: 0.5 });
    await f.session.flush();
    expect(socket.commits()).toHaveLength(1);
    socket.receive(ack(unknownId, 999));
    await Promise.resolve();
    expect(f.session.record.pending).toHaveLength(2);
    const acknowledged = deferred();
    f.storage.save.mockImplementationOnce(async (record) => {
      await acknowledged.promise;
      f.saves.push(structuredClone(record));
    });
    socket.receive(ack(first.id as string, 2));
    await vi.waitFor(() => expect(f.storage.save).toHaveBeenCalledTimes(6));
    expect(f.session.record.pending).toHaveLength(2);
    expect(socket.commits()).toHaveLength(1);
    socket.receive(ack(first.id as string, 2));
    acknowledged.resolve();
    await vi.waitFor(() => expect(socket.commits()).toHaveLength(2));
    const second = socket.commits()[1]!;
    expect(f.session.record.pending.map((entry) => entry.id)).toEqual([second.id]);
    expect(f.saves.at(-1)!.pending.map((entry) => entry.id)).toEqual([second.id]);
    socket.receive(ack(second.id as string, 3));
    await vi.waitFor(() => expect(f.session.statusSource.getSnapshot().durable).toBe(true));
    expect(f.session.record.pending).toEqual([]);
    expect(f.session.record.revision).toBe(3);
  });

  it('freezes on quota failure without sending or claiming local readiness', async () => {
    const f = fixture();
    const socket = await f.connect();
    f.storage.save.mockRejectedValueOnce(new DOMException('Quota exceeded', 'QuotaExceededError'));
    createSharedMetadata(f.doc).update(inkId, { name: 'Preserved in memory' });
    await expect(f.session.flush()).rejects.toThrow('storage');
    expect(socket.commits()).toHaveLength(0);
    expect(f.session.record).toMatchObject({ rejected: 'storage', pending: [expect.any(Object)] });
    expect(f.session.statusSource.getSnapshot()).toMatchObject({ error: 'storage', localReady: false, durable: false });
    expect(() => f.session.role()).toThrow();
    expect(createSharedMetadata(f.doc).snapshot().layers[0]!.name).toBe('Preserved in memory');
    await expect(f.session.reconnect()).rejects.toThrow('access');
  });

  it('persists commit rejection and never retries the rejected outbox automatically', async () => {
    const f = fixture();
    const socket = await f.connect();
    createSharedMetadata(f.doc).update(inkId, { opacity: 0.4 });
    await f.session.flush();
    const sent = socket.commits()[0]!;
    socket.receive({ v: 1, type: 'reject', id: sent.id, reason: 'operation-quota', revision: 1 });
    await vi.waitFor(() => expect(f.saves.at(-1)!.rejected).toBe('commit'));
    expect(f.session.record.pending[0]!.id).toBe(sent.id);
    expect(f.session.statusSource.getSnapshot()).toMatchObject({ error: 'commit', durable: false });
    const requests = f.request.mock.calls.length;
    await expect(f.session.reconnect()).rejects.toThrow('access');
    f.online(true);
    await Promise.resolve();
    expect(f.request).toHaveBeenCalledTimes(requests);
    expect(() => f.session.role()).toThrow();
  });

  it('bounds malformed remote frames and rejects unsupported document changes before touching the live document', async () => {
    const f = fixture();
    const socket = await f.connect();
    const before = Y.encodeStateAsUpdate(f.doc);
    socket.receive({ v: 1, type: 'update', id: unknownId, revision: 2, update: 'not base64', durable: true });
    await vi.waitFor(() => expect(f.session.statusSource.getSnapshot().error).toBe('commit'));
    expect(Y.encodeStateAsUpdate(f.doc)).toEqual(before);
    expect(f.session.record.pending).toEqual([]);
    expect(f.saves.at(-1)!.rejected).toBe('commit');
  });

  it('waits for backpressure and removes socket listeners when disposed', async () => {
    const f = fixture();
    const socket = await f.connect();
    socket.bufferedAmount = 300_000;
    createSharedMetadata(f.doc).update(inkId, { locked: true });
    await f.session.flush();
    expect(socket.commits()).toHaveLength(0);
    socket.bufferedAmount = 0;
    await vi.waitFor(() => expect(socket.commits()).toHaveLength(1));
    const id = socket.commits()[0]!.id as string;
    await f.session.dispose();
    socket.receive(ack(id, 2));
    createSharedMetadata(f.doc).update(inkId, { locked: false });
    expect(f.session.record.pending).toHaveLength(1);
    expect(f.storage.close).not.toHaveBeenCalled();
    expect(f.doc.isDestroyed).toBe(false);
    expect(f.session.dispose()).toBe(f.session.dispose());
  });

  it('projects durable peer deltas without creating an outbox and refuses unsupported immutable-header changes', async () => {
    const f = fixture();
    const socket = await f.connect();
    const peer = new Y.Doc();
    Y.applyUpdate(peer, Y.encodeStateAsUpdate(f.doc));
    let vector = Y.encodeStateVector(peer);
    createSharedMetadata(peer).update(inkId, { opacity: 0.6 });
    socket.receive({
      v: 1,
      type: 'update',
      id: unknownId,
      revision: 2,
      update: encodeRoomBytes(Y.encodeStateAsUpdate(peer, vector)),
      durable: true,
    });
    await vi.waitFor(() => expect(f.session.record.revision).toBe(2));
    await f.session.flush();
    expect(f.session.record.pending).toEqual([]);
    expect(f.session.record.confirmed!.revision).toBe(2);
    expect(createSharedMetadata(f.doc).snapshot().layers[0]!.opacity).toBe(0.6);
    const before = Y.encodeStateAsUpdate(f.doc);
    vector = Y.encodeStateVector(peer);
    peer.getMap('paint:metadata:v1').set('header', { version: 1, width: 5, height: 2 });
    socket.receive({
      v: 1,
      type: 'update',
      id: unknownId,
      revision: 3,
      update: encodeRoomBytes(Y.encodeStateAsUpdate(peer, vector)),
      durable: true,
    });
    await vi.waitFor(() => expect(f.session.statusSource.getSnapshot().error).toBe('commit'));
    expect(Y.encodeStateAsUpdate(f.doc)).toEqual(before);
    peer.destroy();
  });

  it('reconnects after a revision gap without applying the incomplete update or replaying prematurely', async () => {
    const f = fixture();
    const socket = await f.connect();
    createSharedMetadata(f.doc).update(inkId, { opacity: 0.4 });
    await f.session.flush();
    const before = Y.encodeStateAsUpdate(f.doc);
    socket.receive({ v: 1, type: 'update', id: unknownId, revision: 3, update: 'AAA=', durable: true });
    await vi.waitFor(() => expect(f.session.statusSource.getSnapshot().connection).toBe('offline'));
    f.online(false);
    expect(f.session.record.rejected).toBeUndefined();
    expect(f.session.record.pending).toHaveLength(1);
    expect(f.session.record.revision).toBe(1);
    expect(Y.encodeStateAsUpdate(f.doc)).toEqual(before);
    expect(f.session.role()).toBe('editor');
  });
});
