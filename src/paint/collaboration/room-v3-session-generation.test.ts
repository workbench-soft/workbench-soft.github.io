import { expect, it, vi } from 'vitest';
import { openRoomV3Session } from './room-v3-session';
import { openRoomV3Journal } from './room-v3-journal';
import { v3SessionServiceFixture } from './room-v3-session-service-fixture';
import { TestRoomSocket } from './room-session-socket-fixture';
import { v2Layer } from './document-v2-fixture';
import { readRoomV3State } from './room-v3-state';
import { identity, roomV3Fixture } from './room-v3-fixture';

it('stops an old session on a durable V3 generation event without losing its checkpoint or history', async () => {
  const f = await v3SessionServiceFixture();
  const journal = await openRoomV3Journal(
    { origin: f.options.origin!, room: f.options.credential.room, memberId: f.options.memberId },
    f.options.journalName,
  );
  let socket: TestRoomSocket | undefined;
  const create = f.options.websocket!;
  f.options.websocket = (url, protocols) => {
    const result = create(url, protocols);
    if (!(result instanceof TestRoomSocket)) throw new Error('Expected fixture socket');
    socket = result;
    return result;
  };
  const session = await openRoomV3Session(f.options);
  try {
    await session.connect();
    await session.edit({ epoch: 1, revision: 1, target: { kind: 'layer', layerId: v2Layer }, correction: f.local });
    const saved = await journal.cachedCheckpoint(1);
    const histories = await journal.histories();
    const published = vi.mocked(f.options.publish).mock.calls.length;
    expect(session.status().canUndo).toBe(true);
    socket!.receive({
      v: 1,
      type: 'generation',
      id: crypto.randomUUID(),
      epoch: 2,
      revision: 3,
      documentVersion: 3,
      reason: 'checkpoint',
      durable: true,
    });
    await vi.waitFor(() => expect(session.status()).toMatchObject({ phase: 'offline', error: 'generation' }));
    expect(session.status()).toMatchObject({ canUndo: false, canRedo: false, revision: 2 });
    await expect(session.undo()).rejects.toMatchObject({ code: 'conflict' });
    expect(await journal.cachedCheckpoint(1)).toEqual(saved);
    expect(await journal.histories()).toEqual(histories);
    expect(vi.mocked(f.options.publish).mock.calls).toHaveLength(published);
    expect(f.requests).toHaveLength(1);
  } finally {
    await session.close();
    journal.close();
    f.doc.destroy();
  }
});

it('recognizes a newer authenticated epoch without accepting it into the old receiver', async () => {
  const f = await roomV3Fixture();
  try {
    expect(() => readRoomV3State({ ...f.state(2), epoch: 2 }, identity)).toThrow(
      expect.objectContaining({ code: 'generation' }),
    );
    expect(() => readRoomV3State({ ...f.state(2), epoch: 0 }, identity)).toThrow(
      expect.objectContaining({ code: 'operation' }),
    );
    expect(() => readRoomV3State({ ...f.state(2), epoch: 2, room: 'f'.repeat(32) }, identity)).toThrow(
      expect.objectContaining({ code: 'access' }),
    );
  } finally {
    f.doc.destroy();
  }
});
