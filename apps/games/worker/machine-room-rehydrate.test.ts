import { afterEach, describe, expect, it, vi } from 'vitest';
import { publicationRoom } from './machine-run-publication-fixture.ts';
import { restartRun, RUN_ACTOR, RUN_PEER, runDesign, runEnvelope, runHooks } from './machine-run-control-fixture.ts';
import { reconcileRecoveredPeers } from './machine-room-rehydrate.ts';
import { runControlState } from './machine-run-control-view.ts';
import type { Peer } from './machine-peer-access.ts';

afterEach(() => vi.useRealTimers());

describe('Surviving sockets after Worker reconstruction', () => {
  it.each([2, 4, 12])('preserves %i sockets already observing the exact saved idle state', async (count) => {
    const { session, storage, peers, existing, socket, sendState } = await publicationRoom(runDesign, -1);
    await session.runCommand(runEnvelope(session), RUN_ACTOR, runHooks);
    const sockets = [existing];
    for (let i = 1; i < count; i++) {
      const ws = socket();
      peers.accept(ws, { participantId: crypto.randomUUID(), role: 'editor' }, true);
      sockets.push(ws);
    }
    sendState();
    const closes = sockets.map((ws) => vi.spyOn(ws, 'close'));
    const writes = sockets.map((ws) => vi.spyOn(ws, 'serializeAttachment'));
    const restored = await restartRun(storage);
    const storageWrites = storage.writes;
    expect(reconcileRecoveredPeers(restored, peers)).toBe(0);
    expect(peers.sockets()).toEqual(sockets);
    expect(storage.writes).toBe(storageWrites);
    for (const close of closes) expect(close).not.toHaveBeenCalled();
    // Identical state publication doesn't rewrite connection attachments.
    sendState();
    for (const write of writes) expect(write).not.toHaveBeenCalled();
  });

  it('closes every stale running socket before admitting another command after reconstruction', async () => {
    vi.useFakeTimers();
    const { session, storage, peers, existing, socket, hooks, sendState } = await publicationRoom(runDesign, -1);
    const viewer = socket();
    peers.accept(viewer, { participantId: RUN_PEER, role: 'viewer' }, true);
    await session.transport({ t: 'play' }, hooks, RUN_ACTOR);
    try {
      sendState();
      vi.advanceTimersByTime(900);
      const oldTick = session.sim.clock.tick;
      session.sim.stop();
      const restored = await restartRun(storage);
      expect(restored.sim.clock.tick).toBeLessThan(oldTick);
      expect(restored.sim.phase).toBe('paused');
      const closed = [existing, viewer].map((ws) => vi.spyOn(ws, 'close'));
      expect(reconcileRecoveredPeers(restored, peers)).toBe(2);
      expect(peers.sockets()).toEqual([]);
      for (const close of closed) expect(close).toHaveBeenCalledWith(1012, expect.any(String));
      expect(peers.parse(existing, JSON.stringify({ t: 'reset' }))).toBeUndefined();
      const returned = socket();
      peers.accept(returned, { participantId: RUN_ACTOR, role: 'editor' }, true);
      expect(peers.sockets()).toEqual([returned]);
      expect((returned.deserializeAttachment() as Peer).frameWindow).toEqual({ sent: 0, acknowledged: 0 });
    } finally {
      session.sim.stop();
    }
  });

  it('recognizes run-state publications and reconnects only unstamped legacy sockets', async () => {
    const { session, storage, peers, existing, socket, sent } = await publicationRoom(runDesign, -1);
    await session.runCommand(runEnvelope(session), RUN_ACTOR, runHooks);
    peers.send(runControlState(session), existing);
    const unknown = socket();
    peers.accept(unknown, { participantId: RUN_PEER, role: 'editor' });
    const closed = vi.spyOn(unknown, 'close');
    const restored = await restartRun(storage);
    expect(reconcileRecoveredPeers(restored, peers)).toBe(1);
    expect(closed).toHaveBeenCalledWith(1012, expect.any(String));
    expect(peers.sockets()).toEqual([existing]);
    expect(sent.at(-1)?.message).toMatchObject({ t: 'peers', count: 1 });
  });
});
