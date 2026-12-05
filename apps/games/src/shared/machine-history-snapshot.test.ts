import { describe, expect, it, vi } from 'vitest';
import { sendRoomSnapshot, type SnapshotPeers } from '../../worker/machine-room-snapshot.ts';
import type { HistoryView } from './machine-history-command.ts';
import {
  historyRoom,
  historyDo,
  historyView,
  HISTORY_ACTOR,
  HISTORY_PEER,
} from '../../worker/machine-history-fixture.ts';

describe('Participant-specific history snapshots', () => {
  it('sends only the recipient history heads and keeps ordinary shared state identical', async () => {
    const { session } = await historyRoom();
    for (const [index, actor] of [
      [0, HISTORY_ACTOR],
      [2, HISTORY_PEER],
    ] as const) {
      const base = session.record.design.parts[index];
      await historyDo(session, { t: 'edit', base, part: { ...base, y: base.y + 2 } }, actor);
    }
    const sockets = [1, 2, 3] as unknown as WebSocket[];
    const sent = new Map<WebSocket, { history?: HistoryView; design: unknown; editCapabilities: string[] }>();
    const peers: SnapshotPeers = {
      sockets: () => sockets,
      actorId: (socket: WebSocket) =>
        socket === sockets[0] ? HISTORY_ACTOR : socket === sockets[1] ? HISTORY_PEER : undefined,
      send: (value: unknown, socket?: WebSocket) => {
        if (socket) sent.set(socket, value as Parameters<typeof sent.set>[1]);
      },
    };
    sendRoomSnapshot(session, peers);
    expect(sent.get(sockets[0])?.history).toEqual(historyView(session));
    expect(sent.get(sockets[1])?.history).toEqual(historyView(session, HISTORY_PEER));
    expect(sent.get(sockets[2])?.history).toBeUndefined();
    for (const value of sent.values()) {
      expect(value.design).toEqual(session.record.design);
      expect(value.editCapabilities).toContain('undo-redo');
      expect(Object.hasOwn(value.history ?? {}, 'entries')).toBe(false);
    }
    expect(JSON.stringify(sent.get(sockets[0]))).not.toContain(historyView(session, HISTORY_PEER).undo!.id);
    expect(JSON.stringify(sent.get(sockets[1]))).not.toContain(historyView(session).undo!.id);
    sent.clear();
    sendRoomSnapshot(session, peers, sockets[1]);
    expect([...sent.keys()]).toEqual([sockets[1]]);
  });

  it('continues publishing to healthy peers when another socket fails during individualized delivery', async () => {
    const { session } = await historyRoom();
    const close = vi.fn<WebSocket['close']>(),
      broken = { close } as unknown as WebSocket;
    const healthy = {} as WebSocket,
      delivered: WebSocket[] = [];
    const peers: SnapshotPeers = {
      sockets: () => [broken, healthy],
      actorId: () => undefined,
      send: (_value, socket) => {
        if (socket === broken) throw new Error('Socket failed');
        if (socket) delivered.push(socket);
      },
    };
    sendRoomSnapshot(session, peers);
    expect(close).toHaveBeenCalledWith(1011, 'Socket unavailable');
    expect(delivered).toEqual([healthy]);
  });
});
