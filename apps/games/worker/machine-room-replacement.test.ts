import { afterEach, describe, expect, it, vi } from 'vitest';
import { replaceRoom } from './machine-room-replacement.ts';
import { restartRun, RUN_ACTOR, RUN_PEER, runRoom, runEnvelope, runHooks } from './machine-run-control-fixture.ts';
import { RoomQueue } from './machine-room-queue.ts';
import { CHECKPOINT_KEY } from './machine-checkpoint-storage.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import type { Replacement, TransportCommand } from '../src/shared/machine-transport-command.ts';

function command(session: MachineRoomSession, op: Replacement = { t: 'reset' }): TransportCommand {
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
afterEach(() => vi.useRealTimers());

describe('Durable room replacements', () => {
  it('replays a lost reset receipt after restart without resetting the newer run', async () => {
    const { session, storage } = await runRoom();
    await session.runCommand(runEnvelope(session), RUN_ACTOR, runHooks);
    const reset = command(session);
    const ack = await replaceRoom(session, reset, RUN_ACTOR);
    expect(ack).toMatchObject({ t: 'run-ack', rev: 6, controlRev: 2, tick: 0 });
    expect(storage.values.get(CHECKPOINT_KEY)).toBeNull();
    const restored = await restartRun(storage);
    await restored.runCommand(runEnvelope(restored), RUN_PEER, runHooks);
    const before = restored.sim.clock.runId;
    const writes = storage.writes;
    expect(await replaceRoom(restored, reset, RUN_ACTOR)).toEqual(ack);
    expect(restored.sim.clock.runId).toBe(before);
    expect(restored.sim.clock.tick).toBe(1);
    expect(storage.writes).toBe(writes);
    expect(await replaceRoom(restored, { ...reset, op: { t: 'level', level: 0 } }, RUN_ACTOR)).toMatchObject({
      reason: 'id-reused',
    });
  });

  it('accepts exactly one of two competing replacements at the same revision', async () => {
    const { session, storage } = await runRoom();
    const first = command(session, { t: 'level', level: 0 });
    const second = command(session);
    const queue = new RoomQueue();
    const writes = storage.writes;
    const [a, b] = await Promise.all([
      queue.run(() => replaceRoom(session, first, RUN_ACTOR)),
      queue.run(() => replaceRoom(session, second, RUN_PEER)),
    ]);
    expect(a).toMatchObject({ t: 'run-ack', rev: 6, controlRev: 1 });
    expect(b).toMatchObject({ t: 'run-reject', reason: 'conflict', rev: 6 });
    expect(storage.writes).toBe(writes + 1);
    expect(session.record.level).toBe(0);
    const restored = await restartRun(storage);
    expect(restored.record).toEqual(session.record);
    expect(await replaceRoom(restored, first, RUN_ACTOR)).toEqual(a);
  });

  it('rejects a stale control epoch and anonymous requests without writing', async () => {
    const { session, storage } = await runRoom();
    const stale = command(session);
    await session.runCommand(runEnvelope(session), RUN_ACTOR, runHooks);
    const writes = storage.writes;
    expect(await replaceRoom(session, stale, RUN_ACTOR)).toMatchObject({ reason: 'conflict' });
    expect(await replaceRoom(session, command(session), undefined)).toMatchObject({ reason: 'invalid' });
    expect(storage.writes).toBe(writes);
  });

  it('does not persist a receipt after a failed replacement and permits the exact retry', async () => {
    const { session, storage } = await runRoom();
    const replace = command(session, { t: 'level', level: 0 });
    const before = structuredClone(session.record);
    storage.fail = true;
    await expect(replaceRoom(session, replace, RUN_ACTOR)).rejects.toThrow('Storage unavailable');
    expect(session.record).toEqual(before);
    expect(session.controls.match(RUN_ACTOR, replace.commandId)).toBeUndefined();
    storage.fail = false;
    expect(await replaceRoom(await restartRun(storage), replace, RUN_ACTOR)).toMatchObject({ t: 'run-ack', rev: 6 });
  });
});
