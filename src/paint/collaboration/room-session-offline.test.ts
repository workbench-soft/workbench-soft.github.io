import * as Y from 'yjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { inkId } from './editor-connection-fixture';
import { createSharedMetadata } from './shared-metadata';
import { encodeRoomBytes } from './room-bytes';
import { ack, roomSessionFixture } from './room-session-fixture';

const fixtures: ReturnType<typeof roomSessionFixture>[] = [];
const fixture = (settings?: Parameters<typeof roomSessionFixture>[0]) => {
  const value = roomSessionFixture(settings);
  fixtures.push(value);
  return value;
};
afterEach(async () => {
  for (const value of fixtures.splice(0)) await value.dispose();
});

describe('offline room reload with an authoritative cache', () => {
  it('separates confirmed server bytes from pending artwork and reauthenticates before replay', async () => {
    const first = fixture();
    await first.connect();
    first.online(false);
    createSharedMetadata(first.doc).update(inkId, { name: 'Offline artwork' });
    await first.session.flush();
    const saved = structuredClone(first.saves.at(-1)!);
    const confirmed = new Y.Doc();
    Y.applyUpdate(confirmed, saved.confirmed!.document);
    expect(createSharedMetadata(confirmed).snapshot().layers[0]!.name).toBe('Ink');
    const doc = new Y.Doc();
    Y.applyUpdate(doc, saved.confirmed!.document);
    for (const entry of saved.pending) Y.applyUpdate(doc, entry.update);
    let network = false;
    const second = fixture({
      doc,
      record: saved,
      state: first.state(),
      options: { offline: true, online: () => network },
    });
    await second.session.ready;
    expect(second.session.role()).toBe('editor');
    expect(second.request).not.toHaveBeenCalled();
    expect(second.session.statusSource.getSnapshot()).toMatchObject({
      connection: 'offline',
      localReady: true,
      providerSynced: false,
      pendingOperations: 1,
      durable: false,
    });
    createSharedMetadata(second.doc).update(inkId, { opacity: 0.4 });
    await second.session.flush();
    expect(second.session.record.pending).toHaveLength(2);
    network = true;
    const reconnect = second.session.reconnect();
    const socket = await second.connect();
    await reconnect;
    expect(socket.commits()[0]!.id).toBe(saved.pending[0]!.id);
    expect(second.session.statusSource.getSnapshot().durable).toBe(false);
    socket.receive(ack(socket.commits()[0]!.id as string, 2));
    await vi.waitFor(() => expect(socket.commits()).toHaveLength(2));
    socket.receive(ack(socket.commits()[1]!.id as string, 3));
    await vi.waitFor(() => expect(second.session.statusSource.getSnapshot().durable).toBe(true));
    const durable = structuredClone(second.saves.at(-1)!);
    expect(durable.pending).toEqual([]);
    expect(durable.confirmed!.revision).toBe(durable.revision);
    const final = new Y.Doc();
    Y.applyUpdate(final, durable.confirmed!.document);
    expect(createSharedMetadata(final).snapshot().layers[0]).toMatchObject({ name: 'Offline artwork', opacity: 0.4 });
    const third = fixture({
      doc: final,
      record: durable,
      state: { ...second.state(), revision: durable.revision, update: encodeRoomBytes(durable.confirmed!.document) },
      options: { offline: true, online: () => false },
    });
    await third.session.ready;
    expect(third.session.statusSource.getSnapshot()).toMatchObject({
      pendingOperations: 0,
      localReady: true,
      durable: false,
    });
    expect(third.request).not.toHaveBeenCalled();
    confirmed.destroy();
  });

  it('keeps the last persisted pending ID when storage fails after a durable ACK arrives', async () => {
    const f = fixture();
    const socket = await f.connect();
    createSharedMetadata(f.doc).update(inkId, { name: 'Server accepted' });
    await f.session.flush();
    const id = socket.commits()[0]!.id as string;
    f.storage.save.mockRejectedValueOnce(new Error('Storage unavailable'));
    socket.receive(ack(id, 2));
    await vi.waitFor(() => expect(f.session.statusSource.getSnapshot().error).toBe('storage'));
    expect(f.session.record.pending[0]!.id).toBe(id);
    expect(f.saves.at(-1)!.pending[0]!.id).toBe(id);
    expect(f.saves.at(-1)!.confirmed!.revision).toBe(1);
    expect(f.session.statusSource.getSnapshot().durable).toBe(false);
  });
});
