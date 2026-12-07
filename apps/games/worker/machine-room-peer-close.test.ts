import { afterEach, describe, expect, it, vi } from 'vitest';
import { publicationRoom } from './machine-run-publication-fixture.ts';
import { restartRun, RUN_ACTOR, RUN_PEER, runDesign } from './machine-run-control-fixture.ts';
import { closeRoomPeer } from './machine-room-peer-close.ts';
import { CHECKPOINT_KEY } from './machine-checkpoint-storage.ts';

afterEach(() => vi.useRealTimers());

async function workshop() {
  const room = await publicationRoom(runDesign, -1);
  const failure = vi.fn<() => void>();
  const close = (ws: WebSocket) =>
    closeRoomPeer(room.session, room.peers, room.queue, ws, room.sendState, failure);
  const join = (participantId: string, role: 'editor' | 'viewer' = 'editor') => {
    const ws = room.socket();
    room.peers.accept(ws, { participantId, role });
    room.sendState(ws);
    return ws;
  };
  return { ...room, close, join, failure };
}

describe('Shared workshop disconnect and restart recovery', () => {
  it.each([2, 4, 12])('preserves progress across %i participants, rejoin and final disconnect', async (count) => {
    vi.useFakeTimers();
    const { session, storage, existing, peers, close, join, hooks, sent, failure } = await workshop();
    const others = Array.from({ length: count - 1 }, () => join(crypto.randomUUID()));
    expect(peers.sockets()).toHaveLength(count);
    await session.transport({ t: 'play' }, hooks, RUN_ACTOR);
    try {
      vi.advanceTimersByTime(600);
      const before = session.sim.clock.tick;
      const writes = storage.writes;
      await close(existing);
      await close(existing); // Both error and close may arrive for the same socket.
      expect(storage.writes).toBe(writes);
      expect(peers.sockets()).toHaveLength(count - 1);
      expect(peers.parse(existing, JSON.stringify({ t: 'pause' }))).toBeUndefined();
      vi.advanceTimersByTime(600);
      expect(session.sim.clock.tick).toBeGreaterThan(before);
      expect(session.sim.running).toBe(true);
      const returned = join(RUN_ACTOR);
      const snapshot = sent.findLast(({ ws, message }) => ws === returned && message.t === 'state');
      expect(snapshot?.message).toMatchObject({
        count,
        rev: session.record.rev,
        runControl: { tick: session.sim.clock.tick, phase: 'running' },
      });
      for (const ws of others) await close(ws);
      expect(session.sim.running).toBe(true);
      await close(returned);
      const tick = session.sim.clock.tick;
      const timing = session.sim.clock.timing();
      expect(session.sim.phase).toBe('paused');
      expect(storage.values.get(CHECKPOINT_KEY)).toMatchObject({ tick, timing, phase: 'paused' });
      const finalWrites = storage.writes;
      await close(returned);
      expect(storage.writes).toBe(finalWrites);
      expect(failure).not.toHaveBeenCalled();
      vi.advanceTimersByTime(15000);
      const restored = await restartRun(storage);
      expect(restored.record).toEqual(session.record);
      expect(restored.sim.live).toEqual(session.sim.live);
      expect(restored.sim.clock.timing()).toEqual(timing);
      expect(restored.sim.clock.tick).toBe(tick);
      expect(restored.sim.phase).toBe('paused');
    } finally {
      session.sim.stop();
    }
  });

  it('pauses after the final editor leaves even when a viewer is still connected', async () => {
    vi.useFakeTimers();
    const { session, storage, existing, close, join, hooks, sent } = await workshop();
    const viewer = join(RUN_PEER, 'viewer');
    await session.transport({ t: 'play' }, hooks, RUN_ACTOR);
    try {
      vi.advanceTimersByTime(600);
      await close(existing);
      const snapshot = sent.findLast(({ ws, message }) => ws === viewer && message.t === 'state');
      expect(snapshot?.message).toMatchObject({ count: 1, runControl: { phase: 'paused' } });
      const timing = session.sim.clock.timing();
      await session.transport({ t: 'play' }, hooks);
      vi.advanceTimersByTime(10000);
      expect(session.sim.phase).toBe('paused');
      expect(session.sim.clock.timing()).toEqual(timing);
      expect((await restartRun(storage)).sim.clock.timing()).toEqual(timing);
    } finally {
      session.sim.stop();
    }
  });
});
