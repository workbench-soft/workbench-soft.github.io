import { expect, it, vi } from 'vitest';
import { openRoomV3Session } from './room-v3-session';
import { v3SessionServiceFixture } from './room-v3-session-service-fixture';
import { TestRoomSocket } from './room-session-socket-fixture';
import { v2Peer } from './document-v2-fixture';
import { openRoomV3Journal } from './room-v3-journal';
import { emptyPresence, type PaintPresence } from './presence-types';

it('admits ephemeral v3 presence, clears disconnected peers and republishes after reconnect', async () => {
  const f = await v3SessionServiceFixture();
  const sockets: TestRoomSocket[] = [];
  const create = f.options.websocket!;
  const member = { id: v2Peer, role: 'editor' as const, expiresAt: Date.now() + 60_000 };
  const presence: PaintPresence = {
    ...emptyPresence,
    version: 1,
    user: { name: 'Peer', color: '#aabbcc' },
    tool: 'brush',
    cursor: { x: 2, y: 1 },
    stroke: { id: 1, tool: 'brush', width: 2, color: '#112233', opacity: 1, points: [{ x: 2, y: 1 }] },
  };
  f.options.websocket = (url, protocols) => {
    const socket = create(url, protocols) as TestRoomSocket;
    sockets.push(socket);
    const receive = socket.receive.bind(socket);
    socket.receive = (message) =>
      receive(
        (message as { type?: string })?.type === 'state' && sockets.length === 1
          ? { ...(message as object), participants: [{ member, presence }] }
          : message,
      );
    return socket;
  };
  const session = await openRoomV3Session(f.options);
  try {
    await session.connect();
    const { awareness } = session;
    const peer = () => [...awareness.getStates()].find(([id]) => id !== 0)?.[1];
    expect(peer()).toEqual({ paint: presence });
    awareness.setLocalStateField('paint', presence);
    expect(sockets[0]!.sent.at(-1)).toEqual({ v: 1, type: 'presence', presence });
    sockets[0]!.receive({ v: 1, type: 'reject', id: '', reason: 'invalid-presence', revision: 1, epoch: 1 });
    sockets[0]!.receive({ v: 1, type: 'presence', member: { ...member, role: 'viewer' }, presence });
    await vi.waitFor(() => expect(peer()).toEqual({ paint: { ...presence, stroke: null } }));
    expect(session.status().phase, 'An older service refuses a sample, not the room').toBe('ready');
    sockets[0]!.receive({ v: 1, type: 'presence', member, presence: { ...presence, cursor: { x: 99, y: 1 } } });
    await vi.waitFor(() => expect(peer()).toBeUndefined());
    sockets[0]!.receive({ v: 1, type: 'presence', member, presence });
    await vi.waitFor(() => expect(peer()).toBeDefined());
    sockets[0]!.receive({ v: 1, type: 'leave', memberId: member.id });
    await vi.waitFor(() => expect(peer()).toBeUndefined());
    sockets[0]!.receive({ v: 1, type: 'presence', member, presence });
    await vi.waitFor(() => expect(peer()).toBeDefined());
    sockets[0]!.remoteClose();
    await vi.waitFor(() => expect(session.status().phase).toBe('offline'));
    expect(peer()).toBeUndefined();
    await session.connect();
    expect(sockets[1]!.sent.at(-1)).toEqual({ v: 1, type: 'presence', presence });
    expect(peer()).toBeUndefined();
    expect(f.requests).toHaveLength(0);
    const journal = await openRoomV3Journal(
      { origin: f.options.origin!, room: f.options.credential.room, memberId: f.options.memberId },
      f.options.journalName,
    );
    try {
      expect((await journal.checkpoint(1))?.participants).toEqual([]);
    } finally {
      journal.close();
    }
    f.revoke();
    await vi.waitFor(() => expect(session.status().phase).toBe('blocked'));
    expect(peer()).toBeUndefined();
  } finally {
    await session.close();
    expect(session.awareness.getStates().size).toBe(0);
    f.doc.destroy();
  }
});
