import { afterEach, describe, expect, it, vi } from 'vitest';
import { replaceRoom } from './machine-room-replacement.ts';
import { restartRun, RUN_ACTOR, RUN_PEER, runRoom, runEnvelope, runHooks } from './machine-run-control-fixture.ts';
import { CHECKPOINT_KEY } from './machine-checkpoint-storage.ts';
import { CHECKPOINT_UNSAVED } from './machine-checkpoint-recovery.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import type { TransportCommand, TransportOperation } from '../src/shared/machine-transport-command.ts';

function command(session: MachineRoomSession, op: TransportOperation): TransportCommand {
  return {
    t: 'transport-command',
    v: 1,
    commandId: crypto.randomUUID(),
    expectedRev: session.record.rev,
    expectedControlRev: session.controls.revision,
    runId: session.sim.clock.runId,
    op,
  };
}
const send = (session: MachineRoomSession, value: TransportCommand, actor = RUN_ACTOR) =>
  replaceRoom(session, value, actor, undefined, runHooks);
afterEach(() => vi.useRealTimers());

describe('Durable phase transport', () => {
  it('commits Play before starting physics and replays the original receipt without auto-resume', async () => {
    vi.useFakeTimers();
    const { session, storage } = await runRoom();
    const play = command(session, { t: 'play', restart: false });
    const ack = await send(session, play);
    try {
      expect(ack).toMatchObject({ t: 'run-ack', rev: 5, controlRev: 1, tick: 0 });
      expect(session.sim.running).toBe(true);
      expect(storage.values.get(CHECKPOINT_KEY)).toMatchObject({ runId: session.sim.clock.runId, tick: 0 });
      session.sim.stop();
      const restored = await restartRun(storage);
      const writes = storage.writes;
      expect(await send(restored, play)).toEqual(ack);
      expect(restored.sim.phase).toBe('paused');
      expect(storage.writes).toBe(writes);
    } finally {
      session.sim.stop();
    }
  });

  it('retains the exact paused checkpoint and allows an interrupted Pause to retry', async () => {
    vi.useFakeTimers();
    const { session, storage } = await runRoom();
    await send(session, command(session, { t: 'play', restart: false }));
    try {
      vi.advanceTimersByTime(600);
      const pause = command(session, { t: 'pause' });
      storage.fail = true;
      await expect(send(session, pause)).rejects.toThrow('Storage unavailable');
      expect(session.sim.phase).toBe('paused');
      expect(session.sim.recoveryNotice).toBe(CHECKPOINT_UNSAVED);
      const tick = session.sim.clock.tick;
      storage.fail = false;
      const ack = await send(session, pause);
      expect(ack).toMatchObject({ t: 'run-ack', controlRev: 2, tick });
      const restored = await restartRun(storage);
      expect(restored.sim.live).toEqual(session.sim.live);
      expect(restored.sim.clock.timing()).toEqual(session.sim.clock.timing());
      expect(await send(restored, pause)).toEqual(ack);
      expect(await send(restored, { ...pause, commandId: crypto.randomUUID() }, RUN_PEER)).toMatchObject({
        reason: 'conflict',
      });
    } finally {
      session.sim.stop();
    }
  });

  it('atomically starts a new run after victory while retaining the previous result on failure', async () => {
    const design = { parts: [{ id: 'challenge-ball', kind: 'ball' as const, x: 650, y: 400, a: 0 }], links: [] };
    const { session, storage } = await runRoom(design, 0);
    await session.runCommand(runEnvelope(session), RUN_ACTOR, runHooks);
    const oldRun = session.sim.clock.runId;
    const play = command(session, { t: 'play', restart: true });
    storage.fail = true;
    await expect(send(session, play)).rejects.toThrow('Storage unavailable');
    expect(session.record.won).toBe(true);
    expect(session.sim.clock.runId).toBe(oldRun);
    storage.fail = false;
    const ack = await send(session, play);
    session.sim.stop();
    expect(ack).toMatchObject({ t: 'run-ack', rev: 7, controlRev: 2, tick: 0 });
    expect(session.sim.clock.runId).not.toBe(oldRun);
    const restored = await restartRun(storage);
    expect(restored.record.won).toBe(false);
    expect(restored.sim.clock.runId).toBe(session.sim.clock.runId);
    expect(await send(restored, play)).toEqual(ack);
    expect(restored.sim.phase).toBe('paused');
  });
});
