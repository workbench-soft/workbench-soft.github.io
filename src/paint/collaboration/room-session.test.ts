import { afterEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { inkId } from './editor-connection-fixture';
import { ack, deferred, roomSessionFixture, unknownId } from './room-session-fixture';
import { createSharedMetadata } from './shared-metadata';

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
});
