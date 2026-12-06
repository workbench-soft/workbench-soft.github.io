import { afterEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { inkId } from './editor-connection-fixture';
import { encodeRoomBytes } from './room-bytes';
import { roomSessionFixture, unknownId } from './room-session-fixture';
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
