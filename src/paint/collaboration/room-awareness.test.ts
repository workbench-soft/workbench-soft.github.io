import * as Y from 'yjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { peerId, roomSessionFixture } from './room-session-fixture';

const peers: ReturnType<typeof roomSessionFixture>[] = [];
afterEach(async () => {
  for (const peer of peers.splice(0)) await peer.dispose();
});
const presence = {
  version: 1,
  user: { name: '<img src=x>', color: '#123456' },
  tool: 'brush',
  cursor: { x: 1, y: 1 },
  selection: null,
  stroke: { id: 1, tool: 'brush', width: 2, color: '#123456', opacity: 1, points: [{ x: 1, y: 1 }] },
};
describe('authenticated room awareness adapter', () => {
  it('publishes only after the state handshake, derives stable peer IDs from server members and clears on disconnect', async () => {
    const f = roomSessionFixture();
    peers.push(f);
    const before = Y.encodeStateAsUpdate(f.doc);
    f.session.awareness.setLocalStateField('paint', presence);
    await f.session.ready;
    await vi.waitFor(() => expect(f.sockets).toHaveLength(1));
    expect(f.sockets[0]!.sent).toEqual([]);
    const socket = await f.connect();
    expect(socket.sent[0]).toMatchObject({ v: 1, type: 'presence', presence });
    const member = { id: peerId, role: 'editor', expiresAt: Date.now() + 3_600_000 };
    socket.receive({ v: 1, type: 'presence', member, presence });
    await vi.waitFor(() => expect(f.session.awareness.getStates().size).toBe(2));
    const id = [...f.session.awareness.getStates().keys()].find((id) => id !== 0)!;
    socket.receive({ v: 1, type: 'presence', member, presence: { ...presence, cursor: { x: 2, y: 1 } } });
    await vi.waitFor(() =>
      expect(f.session.awareness.getStates().get(id)).toMatchObject({ paint: { cursor: { x: 2 } } }),
    );
    expect([...f.session.awareness.getStates().keys()]).toEqual([0, id]);
    expect(Y.encodeStateAsUpdate(f.doc)).toEqual(before);
    expect(f.session.record.pending).toEqual([]);
    socket.remoteClose();
    expect([...f.session.awareness.getStates().keys()]).toEqual([0]);
  });

  it('strips viewer stroke previews and ignores unvalidated peer payloads without writing artwork', async () => {
    const f = roomSessionFixture();
    peers.push(f);
    f.server({ member: { ...f.state().member, role: 'viewer' } });
    const socket = await f.connect();
    expect(f.session.role()).toBe('viewer');
    f.session.awareness.setLocalStateField('paint', presence);
    expect(socket.sent.at(-1)).toMatchObject({ type: 'presence', presence: { cursor: { x: 1 }, stroke: null } });
    const member = { id: peerId, role: 'viewer', expiresAt: Date.now() + 3_600_000 };
    socket.receive({ v: 1, type: 'presence', member, presence: { ...presence, cursor: { x: Infinity, y: 1 } } });
    await Promise.resolve();
    expect(f.session.awareness.getStates().size).toBe(1);
    expect(f.session.record.pending).toEqual([]);
  });
});
