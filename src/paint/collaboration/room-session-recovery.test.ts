import { afterEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { inkId, sharedFixtureDocument } from './editor-connection-fixture';
import { encodeRoomBytes } from './room-bytes';
import { ack, roomSessionFixture } from './room-session-fixture';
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
});
